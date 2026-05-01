const pool = require('../config/db');
const OpenAI = require('openai');
require('dotenv').config();

const client = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
        'HTTP-Referer': 'http://localhost:3000',
        'X-Title': 'SmartPrice Energy'
    }
});

const MODEL = 'openai/gpt-oss-120b:free';

// ============================================
// Rechercher les prix dans MySQL
// ============================================
async function rechercherPrix(article, marque, pays) {
    try {
        let query = `
            SELECT 
                a.nom AS article_nom,
                a.description AS article_description,
                a.reference,
                a.unite,
                m.nom AS marque_nom,
                p.nom AS pays_nom,
                p.devise,
                p.symbole_devise,
                pa.prix_min,
                pa.prix_max,
                pa.prix_moyen,
                pa.source,
                pa.date_mise_a_jour,
                pa.fiabilite,
                c.nom AS categorie_nom
            FROM prix_articles pa
            JOIN articles a ON pa.article_id = a.id
            JOIN pays p ON pa.pays_id = p.id
            LEFT JOIN marques m ON a.marque_id = m.id
            LEFT JOIN categories c ON a.categorie_id = c.id
            WHERE 1=1
        `;

        const params = [];

        if (article) {
            const mots = article.toLowerCase().split(' ').filter(m => m.length > 2);
            if (mots.length > 0) {
                const conditions = mots.map(() => 'LOWER(a.nom) LIKE ?');
                query += ` AND (${conditions.join(' OR ')})`;
                mots.forEach(mot => params.push(`%${mot}%`));
            }
        }

        if (pays) {
            query += ' AND LOWER(p.nom) LIKE ?';
            params.push(`%${pays.toLowerCase()}%`);
        }

        if (marque) {
            query += ' AND LOWER(m.nom) LIKE ?';
            params.push(`%${marque.toLowerCase()}%`);
        }

        query += ' ORDER BY pa.fiabilite ASC LIMIT 10';

        const [rows] = await pool.execute(query, params);
        return rows;

    } catch (error) {
        console.error('Erreur recherche prix:', error.message);
        return [];
    }
}

// ============================================
// Extraire les informations
// ============================================
async function extraireInfos(question) {
    try {
        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `Analyse la question et retourne UNIQUEMENT un JSON valide.
Format : {"article": "...", "marque": null, "pays": null, "quantite": 1}
JSON uniquement, rien d'autre, pas d'explication.`
                },
                {
                    role: 'user',
                    content: question
                }
            ],
            temperature: 0.1,
            max_tokens: 150
        });

        const contenu = response.choices[0].message.content.trim();
        console.log('📋 Infos extraites:', contenu);

        const jsonMatch = contenu.match(/\{.*\}/s);
        if (jsonMatch) return JSON.parse(jsonMatch[0]);
        return JSON.parse(contenu);

    } catch (error) {
        console.error('Erreur extraction:', error.message);
        return null;
    }
}

// ============================================
// Sauvegarder automatiquement dans MySQL
// si le prix n'existe pas encore
// ============================================
async function sauvegarderPrixAuto(infos, prixEstime) {
    try {
        // Vérifier si l'article existe
        let [articles] = await pool.execute(
            'SELECT id FROM articles WHERE LOWER(nom) LIKE ?',
            [`%${infos.article.toLowerCase()}%`]
        );

        let articleId;

        if (articles.length === 0) {
            // Créer l'article automatiquement
            const [result] = await pool.execute(
                `INSERT INTO articles (nom, description, unite) 
                 VALUES (?, ?, 'pièce')`,
                [
                    infos.article,
                    `Article ajouté automatiquement par l'IA`
                ]
            );
            articleId = result.insertId;
            console.log(`✅ Nouvel article créé: ${infos.article} (ID: ${articleId})`);
        } else {
            articleId = articles[0].id;
        }

        // Vérifier si le pays existe
        let [pays] = await pool.execute(
            'SELECT id, symbole_devise FROM pays WHERE LOWER(nom) LIKE ?',
            [`%${infos.pays.toLowerCase()}%`]
        );

        let paysId;
        let symboleDevise = '';

        if (pays.length === 0) {
            // Créer le pays automatiquement
            const [result] = await pool.execute(
                `INSERT INTO pays (nom, code_iso, devise, symbole_devise) 
                 VALUES (?, ?, ?, ?)`,
                [
                    infos.pays,
                    infos.pays.substring(0, 3).toUpperCase(),
                    'Devise locale',
                    ''
                ]
            );
            paysId = result.insertId;
            console.log(`✅ Nouveau pays créé: ${infos.pays} (ID: ${paysId})`);
        } else {
            paysId = pays[0].id;
            symboleDevise = pays[0].symbole_devise;
        }

        // Vérifier si le prix existe déjà pour cet article + pays
        const [prixExistant] = await pool.execute(
            'SELECT id FROM prix_articles WHERE article_id = ? AND pays_id = ?',
            [articleId, paysId]
        );

        if (prixExistant.length === 0) {
            // Sauvegarder le prix estimé par l'IA
            await pool.execute(
                `INSERT INTO prix_articles 
                (article_id, pays_id, prix_min, prix_max, prix_moyen, source, date_mise_a_jour, fiabilite) 
                VALUES (?, ?, ?, ?, ?, ?, CURDATE(), 'basse')`,
                [
                    articleId,
                    paysId,
                    prixEstime.prix_min,
                    prixEstime.prix_max,
                    prixEstime.prix_moyen,
                    'Estimation IA - OpenRouter'
                ]
            );
            console.log(`✅ Prix sauvegardé automatiquement dans MySQL`);
            return true;
        } else {
            console.log(`ℹ️ Prix déjà existant pour ${infos.article} en ${infos.pays}`);
            return false;
        }

    } catch (error) {
        console.error('❌ Erreur sauvegarde auto:', error.message);
        return false;
    }
}

// ============================================
// VERSION STREAM — Réponse mot par mot
// ============================================
async function traiterQuestionStream(req, res) {
    try {
        const { question } = req.body;

        if (!question || question.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Veuillez poser une question.'
            });
        }

        console.log('\n📝 Question:', question);

        // Headers pour Server-Sent Events
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('Access-Control-Allow-Origin', '*');

        // Étape 1 : Extraire les infos
        const infos = await extraireInfos(question);

        if (!infos) {
            res.write(`data: ${JSON.stringify({
                type: 'error',
                message: 'Impossible d\'analyser la question.'
            })}\n\n`);
            res.end();
            return;
        }

        console.log('📋 Infos:', infos);

        // Étape 2 : Chercher dans MySQL
        const donneesPrix = await rechercherPrix(
            infos.article,
            infos.marque,
            infos.pays
        );
        console.log(`📊 ${donneesPrix.length} résultat(s) dans MySQL`);

        // Déterminer la source des données
        const sourceLocale = donneesPrix.length > 0;

        // Envoyer métadonnées
        res.write(`data: ${JSON.stringify({
            type: 'meta',
            infos: infos,
            nombre_resultats: donneesPrix.length,
            prix_trouves: donneesPrix,
            source: sourceLocale ? 'base_de_donnees' : 'estimation_ia'
        })}\n\n`);

        // Étape 3 : Préparer le prompt selon la source
        let systemPrompt = '';

        if (sourceLocale) {
            // ✅ Données trouvées dans MySQL
            let contextePrix = 'DONNÉES RÉELLES DE LA BASE DE DONNÉES :\n\n';
            donneesPrix.forEach((prix, i) => {
                contextePrix += `${i + 1}. ${prix.article_nom}`;
                if (prix.marque_nom) contextePrix += ` (${prix.marque_nom})`;
                contextePrix += `\n   Pays: ${prix.pays_nom}`;
                contextePrix += `\n   Prix: ${prix.prix_min} - ${prix.prix_max} ${prix.symbole_devise}`;
                contextePrix += `\n   Moyen: ${prix.prix_moyen} ${prix.symbole_devise}`;
                contextePrix += `\n   Source: ${prix.source}`;
                contextePrix += `\n   Fiabilité: ${prix.fiabilite}\n\n`;
            });

            systemPrompt = `Tu es SmartPrice Energy, assistant professionnel
en prix d'articles électriques et énergétiques.

RÈGLES :
1. Utilise UNIQUEMENT les données fournies ci-dessous
2. Précise que ce sont des estimations
3. Indique la devise
4. Réponds en français
5. Sois professionnel

${contextePrix}`;

        } else {
            // ❌ Pas de données dans MySQL → L'IA estime
            console.log('🤖 Pas de données locales, estimation par l\'IA...');

            systemPrompt = `Tu es SmartPrice Energy, assistant professionnel
en prix d'articles électriques et énergétiques.

IMPORTANT : Aucune donnée n'a été trouvée dans notre base de données pour cette recherche.
Tu dois donner une ESTIMATION basée sur tes connaissances générales du marché.

RÈGLES :
1. Donne une estimation réaliste du prix
2. Précise clairement que c'est une ESTIMATION IA
3. Indique la devise du pays demandé
4. Donne un prix minimum et maximum
5. Réponds en français
6. Mentionne que le prix peut varier selon le fournisseur
7. À la fin de ta réponse, ajoute cette ligne EXACTEMENT :
   [PRIX_ESTIME:{"prix_min": X, "prix_max": Y, "prix_moyen": Z}]
   Remplace X, Y, Z par les valeurs numériques que tu estimes (sans devise, juste le nombre)`;
        }

        // Étape 4 : Stream la réponse
        const stream = await client.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: question
                }
            ],
            temperature: 0.3,
            max_tokens: 700,
            stream: true
        });

        // Envoyer chaque mot au frontend
        let reponseComplete = '';
        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
                reponseComplete += content;

                // Ne pas afficher la ligne [PRIX_ESTIME:...] à l'utilisateur
                if (!content.includes('[PRIX_ESTIME:')) {
                    res.write(`data: ${JSON.stringify({
                        type: 'content',
                        content: content
                    })}\n\n`);
                }
            }
        }

        // Étape 5 : Si estimation IA, extraire et sauvegarder dans MySQL
        if (!sourceLocale && infos.pays) {
            const prixMatch = reponseComplete.match(/\[PRIX_ESTIME:\s*(\{.*?\})\s*\]/s);
            if (prixMatch) {
                try {
                    const prixEstime = JSON.parse(prixMatch[1]);
                    console.log('💾 Prix estimé à sauvegarder:', prixEstime);

                    const sauvegarde = await sauvegarderPrixAuto(infos, prixEstime);

                    if (sauvegarde) {
                        // Informer le frontend que le prix a été sauvegardé
                        res.write(`data: ${JSON.stringify({
                            type: 'sauvegarde',
                            message: '💾 Ce prix a été sauvegardé dans la base de données pour les prochaines recherches.'
                        })}\n\n`);
                    }
                } catch (e) {
                    console.error('Erreur parsing prix estimé:', e.message);
                }
            }
        }

        // Sauvegarder dans historique
        await pool.execute(
            `INSERT INTO historique_recherches 
            (question_utilisateur, article_detecte, pays_detecte, reponse_ia) 
            VALUES (?, ?, ?, ?)`,
            [question, infos.article, infos.pays, reponseComplete]
        );

        // Signal de fin
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();

        console.log('✅ Réponse envoyée');

    } catch (error) {
        console.error('❌ Erreur:', error.message);
        res.write(`data: ${JSON.stringify({
            type: 'error',
            message: error.message
        })}\n\n`);
        res.end();
    }
}

// ============================================
// VERSION NORMALE — Sans stream
// ============================================
async function traiterQuestion(req, res) {
    try {
        const { question } = req.body;

        if (!question || question.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Veuillez poser une question.'
            });
        }

        console.log('\n📝 Question:', question);

        const infos = await extraireInfos(question);
        if (!infos) {
            return res.status(500).json({
                success: false,
                message: 'Impossible d\'analyser la question.'
            });
        }

        const donneesPrix = await rechercherPrix(
            infos.article,
            infos.marque,
            infos.pays
        );

        const sourceLocale = donneesPrix.length > 0;
        let systemPrompt = '';

        if (sourceLocale) {
            let contextePrix = 'DONNÉES RÉELLES :\n';
            donneesPrix.forEach((prix, i) => {
                contextePrix += `\n${i + 1}. ${prix.article_nom}`;
                if (prix.marque_nom) contextePrix += ` (${prix.marque_nom})`;
                contextePrix += `\n   Pays: ${prix.pays_nom}`;
                contextePrix += `\n   Prix: ${prix.prix_min}-${prix.prix_max} ${prix.symbole_devise}`;
                contextePrix += `\n   Fiabilité: ${prix.fiabilite}\n`;
            });

            systemPrompt = `Tu es SmartPrice Energy.
Utilise UNIQUEMENT les données fournies.
Réponds en français.
${contextePrix}`;

        } else {
            systemPrompt = `Tu es SmartPrice Energy, assistant professionnel
en prix d'articles électriques et énergétiques.

Aucune donnée trouvée dans la base de données.
Donne une estimation réaliste basée sur tes connaissances.
Précise que c'est une ESTIMATION IA.
Réponds en français.
À la fin ajoute : [PRIX_ESTIME:{"prix_min": X, "prix_max": Y, "prix_moyen": Z}]`;
        }

        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: question }
            ],
            temperature: 0.3,
            max_tokens: 600
        });

        let reponse = response.choices[0].message.content;

        // Sauvegarder si estimation IA
        if (!sourceLocale && infos.pays) {
            const prixMatch = reponse.match(/\[PRIX_ESTIME:\s*(\{.*?\})\s*\]/s);
            if (prixMatch) {
                try {
                    const prixEstime = JSON.parse(prixMatch[1]);
                    await sauvegarderPrixAuto(infos, prixEstime);
                } catch (e) {
                    console.error('Erreur parsing:', e.message);
                }
            }
            // Retirer la ligne technique de la réponse
            reponse = reponse.replace(/\[PRIX_ESTIME:.*?\]/s, '').trim();
        }

        await pool.execute(
            `INSERT INTO historique_recherches 
            (question_utilisateur, article_detecte, pays_detecte, reponse_ia) 
            VALUES (?, ?, ?, ?)`,
            [question, infos.article, infos.pays, reponse]
        );

        res.json({
            success: true,
            data: {
                reponse: reponse,
                infos_extraites: infos,
                nombre_resultats: donneesPrix.length,
                prix_trouves: donneesPrix,
                source: sourceLocale ? 'base_de_donnees' : 'estimation_ia'
            }
        });

    } catch (error) {
        console.error('❌ Erreur:', error.message);
        res.status(500).json({
            success: false,
            message: 'Une erreur est survenue.'
        });
    }
}

// ============================================
// Historique
// ============================================
async function getHistorique(req, res) {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM historique_recherches ORDER BY created_at DESC LIMIT 50'
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

module.exports = {
    traiterQuestion,
    traiterQuestionStream,
    getHistorique
};