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

// Articles par catégorie (liste complète)
const ARTICLES_PAR_CATEGORIE = {
    'Disjoncteurs & Protection': [
        'Disjoncteur 6A', 'Disjoncteur 10A', 'Disjoncteur 16A',
        'Disjoncteur 20A', 'Disjoncteur 25A', 'Disjoncteur 32A',
        'Disjoncteur 40A', 'Disjoncteur 50A', 'Disjoncteur 63A',
        'Disjoncteur 80A', 'Disjoncteur 100A', 'Disjoncteur 125A',
        'Disjoncteur différentiel 25A 30mA', 'Disjoncteur différentiel 40A 30mA',
        'Disjoncteur différentiel 63A 300mA', 'Disjoncteur moteur 10A',
        'Fusible 10A', 'Fusible 16A', 'Fusible 25A', 'Fusible 32A',
        'Fusible 63A', 'Fusible NH 100A', 'Fusible NH 200A',
        'Parafoudre monophasé', 'Parafoudre triphasé',
        'Relais thermique 10A', 'Relais thermique 25A',
        'Contacteur 9A', 'Contacteur 16A', 'Contacteur 25A',
        'Contacteur 40A', 'Contacteur 63A',
        'Sectionneur 32A', 'Sectionneur 63A', 'Sectionneur 100A'
    ],
    'Câbles & Fils': [
        'Câble 1.5mm²', 'Câble 2.5mm²', 'Câble 4mm²', 'Câble 6mm²',
        'Câble 10mm²', 'Câble 16mm²', 'Câble 25mm²', 'Câble 35mm²',
        'Câble 50mm²', 'Câble 70mm²', 'Câble 95mm²', 'Câble 120mm²',
        'Câble 150mm²', 'Câble 185mm²', 'Câble 240mm²',
        'Câble souple 1.5mm²', 'Câble souple 2.5mm²', 'Câble souple 4mm²',
        'Câble souple 6mm²', 'Câble souple 10mm²',
        'Câble blindé 2x1.5mm²', 'Câble blindé 3x1.5mm²',
        'Câble triphasé 4x6mm²', 'Câble triphasé 4x10mm²',
        'Câble triphasé 4x16mm²', 'Câble triphasé 4x25mm²',
        'Câble solaire PV 4mm²', 'Câble solaire PV 6mm²',
        'Gaine ICTA 16mm', 'Gaine ICTA 20mm', 'Gaine ICTA 25mm',
        'Gaine ICTA 32mm', 'Gaine rigide 16mm', 'Gaine rigide 20mm',
        'Câble RJ45 Cat6', 'Câble coaxial 75Ω', 'Câble téléphonique'
    ],
    'Panneaux Solaires': [
        'Panneau solaire 100W monocristallin', 'Panneau solaire 150W monocristallin',
        'Panneau solaire 200W monocristallin', 'Panneau solaire 250W monocristallin',
        'Panneau solaire 300W monocristallin', 'Panneau solaire 350W monocristallin',
        'Panneau solaire 400W monocristallin', 'Panneau solaire 450W monocristallin',
        'Panneau solaire 500W monocristallin', 'Panneau solaire 550W monocristallin',
        'Panneau solaire 600W monocristallin', 'Panneau solaire 650W bifacial',
        'Panneau solaire 100W polycristallin', 'Panneau solaire 250W polycristallin',
        'Panneau solaire 300W polycristallin', 'Panneau solaire 400W polycristallin',
        'Onduleur solaire 1kW', 'Onduleur solaire 2kW', 'Onduleur solaire 3kW',
        'Onduleur solaire 5kW', 'Onduleur solaire 8kW', 'Onduleur solaire 10kW',
        'Onduleur solaire 15kW', 'Onduleur solaire 20kW', 'Onduleur solaire 30kW',
        'Onduleur hybride 3kW', 'Onduleur hybride 5kW', 'Onduleur hybride 10kW',
        'Régulateur MPPT 20A', 'Régulateur MPPT 30A', 'Régulateur MPPT 40A',
        'Régulateur MPPT 60A', 'Régulateur PWM 10A', 'Régulateur PWM 30A',
        'Structure fixation panneau solaire', 'Câblage kit solaire complet'
    ],
    'Éclairage LED': [
        'Ampoule LED E27 5W', 'Ampoule LED E27 7W', 'Ampoule LED E27 9W',
        'Ampoule LED E27 12W', 'Ampoule LED E27 15W', 'Ampoule LED E27 20W',
        'Ampoule LED E14 5W', 'Ampoule LED E14 7W', 'Ampoule LED GU10 5W',
        'Ampoule LED GU10 7W', 'Tube LED T8 9W 60cm', 'Tube LED T8 18W 120cm',
        'Tube LED T8 24W 150cm', 'Tube LED T5 14W', 'Tube LED T5 21W',
        'Spot LED encastré 5W', 'Spot LED encastré 7W', 'Spot LED encastré 10W',
        'Spot LED encastré 15W', 'Spot LED encastré 20W',
        'Panneau LED 12W', 'Panneau LED 18W', 'Panneau LED 24W',
        'Panneau LED 36W', 'Panneau LED 48W',
        'Projecteur LED 10W', 'Projecteur LED 20W', 'Projecteur LED 30W',
        'Projecteur LED 50W', 'Projecteur LED 100W', 'Projecteur LED 150W',
        'Projecteur LED 200W', 'Projecteur LED 300W',
        'Réglette LED 18W', 'Réglette LED 36W', 'Réglette LED 58W',
        'Lampadaire LED solaire 30W', 'Lampadaire LED solaire 60W',
        'Ruban LED 5050 5m', 'Ruban LED 3528 5m', 'Ruban LED RGB 5m',
        'Driver LED 20W', 'Driver LED 50W', 'Driver LED 100W'
    ],
    'Tableaux Électriques': [
        'Coffret 4 modules', 'Coffret 6 modules', 'Coffret 8 modules',
        'Coffret 12 modules', 'Coffret 18 modules', 'Coffret 24 modules',
        'Coffret 36 modules', 'Coffret 48 modules',
        'Tableau encastré 12 modules', 'Tableau encastré 24 modules',
        'Tableau encastré 36 modules', 'Tableau saillie 12 modules',
        'Tableau saillie 24 modules', 'Tableau saillie 36 modules',
        'Armoire électrique 60x40cm', 'Armoire électrique 80x60cm',
        'Armoire électrique 100x80cm', 'Armoire électrique 120x80cm',
        'Armoire étanche IP65 300x400mm', 'Armoire étanche IP65 400x500mm',
        'Rail DIN 35mm 1m', 'Bornier 10A', 'Bornier 25A', 'Bornier 63A',
        'Peigne de raccordement 12 modules', 'Peigne de raccordement 24 modules'
    ],
    'Prises & Interrupteurs': [
        'Interrupteur simple', 'Interrupteur double', 'Interrupteur va-et-vient',
        'Interrupteur double va-et-vient', 'Interrupteur poussoir',
        'Variateur d\'éclairage 300W', 'Variateur d\'éclairage 600W',
        'Variateur LED 100W', 'Variateur LED 400W',
        'Prise 2P 10A', 'Prise 2P+T 16A', 'Prise 2P+T 20A',
        'Prise 3P+T 16A', 'Prise 3P+T 32A', 'Prise 3P+N+T 16A',
        'Prise double 2P+T 16A', 'Prise triple 2P+T 16A',
        'Prise étanche IP44 16A', 'Prise étanche IP67 16A',
        'Prise USB 5V 2A', 'Prise USB-C 65W',
        'Prise informatique RJ45 Cat6', 'Prise téléphonique RJ11',
        'Détecteur de mouvement 360°', 'Détecteur de mouvement 180°',
        'Minuterie électronique', 'Programmateur horaire',
        'Interrupteur crépusculaire', 'Interrupteur horaire',
        'Thermostat électronique', 'Thermostat d\'ambiance'
    ],
    'Transformateurs': [
        'Transformateur 100VA', 'Transformateur 250VA',
        'Transformateur 500VA', 'Transformateur 1kVA',
        'Transformateur 2kVA', 'Transformateur 5kVA',
        'Transformateur 10kVA', 'Transformateur 25kVA',
        'Transformateur 50kVA', 'Transformateur 100kVA',
        'Transformateur 160kVA', 'Transformateur 250kVA',
        'Transformateur 315kVA', 'Transformateur 400kVA',
        'Transformateur 630kVA', 'Transformateur 1000kVA',
        'Transformateur torique 100VA', 'Transformateur torique 500VA',
        'Transformateur d\'isolement 1kVA', 'Transformateur d\'isolement 5kVA',
        'Auto-transformateur 220V/110V 1kVA', 'Auto-transformateur 220V/110V 5kVA',
        'Convertisseur DC/DC 12V/24V', 'Convertisseur DC/AC 12V 300W',
        'Convertisseur DC/AC 24V 1000W', 'Convertisseur DC/AC 48V 3000W'
    ],
    'Batteries & Stockage': [
        'Batterie plomb 12V 7Ah', 'Batterie plomb 12V 18Ah',
        'Batterie plomb 12V 38Ah', 'Batterie plomb 12V 65Ah',
        'Batterie plomb 12V 100Ah', 'Batterie plomb 12V 150Ah',
        'Batterie plomb 12V 200Ah', 'Batterie plomb 24V 100Ah',
        'Batterie lithium LiFePO4 12V 50Ah', 'Batterie lithium LiFePO4 12V 100Ah',
        'Batterie lithium LiFePO4 12V 200Ah', 'Batterie lithium LiFePO4 24V 100Ah',
        'Batterie lithium LiFePO4 48V 50Ah', 'Batterie lithium LiFePO4 48V 100Ah',
        'Batterie lithium 5kWh', 'Batterie lithium 10kWh',
        'Batterie lithium 15kWh', 'Batterie lithium 20kWh',
        'Chargeur batterie 12V 10A', 'Chargeur batterie 12V 20A',
        'Chargeur batterie 24V 10A', 'BMS 12V 100A',
        'BMS 24V 100A', 'BMS 48V 100A'
    ],
    'Moteurs Électriques': [
        'Moteur monophasé 0.25kW', 'Moteur monophasé 0.37kW',
        'Moteur monophasé 0.55kW', 'Moteur monophasé 0.75kW',
        'Moteur monophasé 1.1kW', 'Moteur monophasé 1.5kW',
        'Moteur monophasé 2.2kW', 'Moteur triphasé 0.37kW',
        'Moteur triphasé 0.55kW', 'Moteur triphasé 0.75kW',
        'Moteur triphasé 1.1kW', 'Moteur triphasé 1.5kW',
        'Moteur triphasé 2.2kW', 'Moteur triphasé 3kW',
        'Moteur triphasé 4kW', 'Moteur triphasé 5.5kW',
        'Moteur triphasé 7.5kW', 'Moteur triphasé 11kW',
        'Moteur triphasé 15kW', 'Moteur triphasé 22kW',
        'Variateur de vitesse 0.75kW', 'Variateur de vitesse 1.5kW',
        'Variateur de vitesse 2.2kW', 'Variateur de vitesse 4kW',
        'Variateur de vitesse 7.5kW', 'Variateur de vitesse 11kW',
        'Variateur de vitesse 15kW', 'Variateur de vitesse 22kW',
        'Démarreur progressif 5.5kW', 'Démarreur progressif 11kW',
        'Démarreur progressif 22kW', 'Pompe submersible 0.5kW',
        'Pompe submersible 1.1kW', 'Pompe submersible 2.2kW'
    ],
    'Compteurs & Mesure': [
        'Compteur monophasé électronique', 'Compteur triphasé électronique',
        'Compteur monophasé prepayé', 'Compteur triphasé prepayé',
        'Compteur d\'énergie DIN monophasé', 'Compteur d\'énergie DIN triphasé',
        'Multimètre numérique', 'Multimètre de précision',
        'Pince ampèremétrique AC 400A', 'Pince ampèremétrique AC/DC 600A',
        'Wattmètre numérique', 'Analyseur de réseau monophasé',
        'Analyseur de réseau triphasé', 'Testeur d\'isolement 500V',
        'Testeur d\'isolement 1000V', 'Testeur de continuité',
        'Voltmètre numérique DIN', 'Ampèremètre numérique DIN',
        'Transformateur de courant 100/5A', 'Transformateur de courant 200/5A',
        'Transformateur de courant 400/5A', 'Transformateur de courant 600/5A',
        'Capteur de courant 50A', 'Capteur de courant 100A',
        'Thermocouple type K', 'Sonde de température PT100',
        'Manomètre 0-10 bar', 'Débitmètre électromagnétique'
    ]
};

// Récupérer toutes les catégories
async function getCategories(req, res) {
    try {
        const [rows] = await pool.execute(
            'SELECT * FROM categories_articles ORDER BY id'
        );

        // Ajouter le nombre d'articles par catégorie
        const categoriesAvecArticles = rows.map(cat => ({
            ...cat,
            nombre_articles: ARTICLES_PAR_CATEGORIE[cat.nom]?.length || 0
        }));

        res.json({ success: true, data: categoriesAvecArticles });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

// Récupérer les articles d'une catégorie
async function getArticlesParCategorie(req, res) {
    try {
        const { categorie } = req.params;
        const decodedCategorie = decodeURIComponent(categorie);
        const articles = ARTICLES_PAR_CATEGORIE[decodedCategorie] || [];

        res.json({
            success: true,
            categorie: decodedCategorie,
            data: articles,
            total: articles.length
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

// Rechercher un article et obtenir son prix depuis la Chine
async function getPrixArticleChine(req, res) {
    try {
        const { article, quantite = 1, paysVente = 'Maroc' } = req.body;

        if (!article) {
            return res.status(400).json({
                success: false,
                message: 'Article obligatoire.'
            });
        }

        // Headers SSE
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('Access-Control-Allow-Origin', '*');

        console.log(`\n🔍 Recherche prix Chine: ${article} x${quantite}`);

        // Étape 1 : L'IA donne le prix depuis la Chine
        // On ne cherche PAS dans MySQL — on demande directement à l'IA
        const prixResponse = await client.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `Tu es un expert en commerce international et en prix des articles électriques en Chine.
Tu connais parfaitement les prix de gros sur Alibaba, Made-in-China, et les marchés de Yiwu, Guangzhou, Shenzhen.

Donne des prix RÉALISTES et PRÉCIS en CNY (Yuan chinois) pour des achats en gros depuis la Chine.
Tiens compte de :
- Le type d'article et ses spécifications
- La quantité commandée (économies d'échelle)
- La qualité standard exportation
- Les prix actuels du marché chinois

Réponds UNIQUEMENT avec ce JSON :
{
  "prix_unitaire_min_cny": X,
  "prix_unitaire_max_cny": Y,
  "prix_unitaire_moyen_cny": Z,
  "description_produit": "...",
  "fabricants_recommandes": ["...", "..."],
  "notes": "..."
}
Remplace X, Y, Z par des nombres réels. Rien d'autre que le JSON.`
                },
                {
                    role: 'user',
                    content: `Donne-moi le prix de gros en Chine pour : "${article}"
Quantité commandée : ${quantite} unité(s)
Je suis un importateur marocain.`
                }
            ],
            temperature: 0.2,
            max_tokens: 400
        });

        const prixText = prixResponse.choices[0].message.content.trim();
        console.log('📦 Prix Chine brut:', prixText);

        const jsonMatch = prixText.match(/\{[\s\S]*\}/);
        let prixData = {
            prix_unitaire_min_cny: 10,
            prix_unitaire_max_cny: 50,
            prix_unitaire_moyen_cny: 30,
            description_produit: article,
            fabricants_recommandes: [],
            notes: ''
        };

        if (jsonMatch) {
            try {
                prixData = JSON.parse(jsonMatch[0]);
            } catch (e) {
                console.error('Erreur parsing JSON:', e.message);
            }
        }

        // Récupérer le taux CNY/MAD
        const [tauxRows] = await pool.execute(
            'SELECT taux FROM taux_change WHERE devise_source = "CNY" AND devise_cible = "MAD"'
        );
        const tauxCNYMAD = tauxRows.length > 0 ? parseFloat(tauxRows[0].taux) : 1.41;

        // Calculer les prix en MAD
        const prixMinMAD = (prixData.prix_unitaire_min_cny * quantite * tauxCNYMAD).toFixed(2);
        const prixMaxMAD = (prixData.prix_unitaire_max_cny * quantite * tauxCNYMAD).toFixed(2);
        const prixMoyenMAD = (prixData.prix_unitaire_moyen_cny * quantite * tauxCNYMAD).toFixed(2);

        // Récupérer les frais d'importation Chine → Maroc
        const [fraisRows] = await pool.execute(
            `SELECT type_frais, valeur, description 
             FROM frais_importation 
             WHERE pays_source = 'Chine' AND pays_destination = 'Maroc'
             AND type_frais != 'transport_aerien'`
        );

        let totalFraisPourcentage = 0;
        fraisRows.forEach(f => { totalFraisPourcentage += parseFloat(f.valeur); });

        const prixFinalMinMAD = (parseFloat(prixMinMAD) * (1 + totalFraisPourcentage / 100)).toFixed(2);
        const prixFinalMaxMAD = (parseFloat(prixMaxMAD) * (1 + totalFraisPourcentage / 100)).toFixed(2);
        const prixFinalMoyenMAD = (parseFloat(prixMoyenMAD) * (1 + totalFraisPourcentage / 100)).toFixed(2);

        // Envoyer les données structurées
        res.write(`data: ${JSON.stringify({
            type: 'prix',
            data: {
                article,
                quantite,
                prixChine: {
                    min_cny: prixData.prix_unitaire_min_cny,
                    max_cny: prixData.prix_unitaire_max_cny,
                    moyen_cny: prixData.prix_unitaire_moyen_cny
                },
                tauxCNYMAD,
                prixMADAvantFrais: {
                    min: prixMinMAD,
                    max: prixMaxMAD,
                    moyen: prixMoyenMAD
                },
                fraisImportation: {
                    total_pourcentage: totalFraisPourcentage,
                    details: fraisRows
                },
                prixFinalMAD: {
                    min: prixFinalMinMAD,
                    max: prixFinalMaxMAD,
                    moyen: prixFinalMoyenMAD
                },
                description: prixData.description_produit,
                fabricants: prixData.fabricants_recommandes,
                notes: prixData.notes
            }
        })}\n\n`);

        // Sauvegarder dans MySQL
        try {
            // Vérifier si article existe
            let [arts] = await pool.execute(
                'SELECT id FROM articles WHERE LOWER(nom) LIKE ?',
                [`%${article.toLowerCase()}%`]
            );

            let articleId;
            if (arts.length === 0) {
                const [result] = await pool.execute(
                    'INSERT INTO articles (nom, description, unite) VALUES (?, ?, ?)',
                    [article, prixData.description_produit, 'pièce']
                );
                articleId = result.insertId;
            } else {
                articleId = arts[0].id;
            }

            // Vérifier si prix Maroc existe
            const [paysRows] = await pool.execute(
                'SELECT id FROM pays WHERE nom = "Maroc"'
            );

            if (paysRows.length > 0) {
                const paysId = paysRows[0].id;
                const [prixExistant] = await pool.execute(
                    'SELECT id FROM prix_articles WHERE article_id = ? AND pays_id = ?',
                    [articleId, paysId]
                );

                if (prixExistant.length === 0) {
                    await pool.execute(
                        `INSERT INTO prix_articles 
                        (article_id, pays_id, prix_min, prix_max, prix_moyen, source, date_mise_a_jour, fiabilite)
                        VALUES (?, ?, ?, ?, ?, ?, CURDATE(), 'moyenne')`,
                        [articleId, paysId, prixFinalMinMAD, prixFinalMaxMAD, prixFinalMoyenMAD, 'Prix Chine + frais importation']
                    );
                    console.log('✅ Prix sauvegardé dans MySQL');
                }
            }
        } catch (saveError) {
            console.error('Erreur sauvegarde:', saveError.message);
        }

        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();

    } catch (error) {
        console.error('❌ Erreur:', error.message);
        res.write(`data: ${JSON.stringify({
            type: 'error',
            message: error.message
        })}\n\n`);
        res.end();
    }
}

module.exports = {
    getCategories,
    getArticlesParCategorie,
    getPrixArticleChine
};