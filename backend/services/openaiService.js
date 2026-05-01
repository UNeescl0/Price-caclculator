const { OpenRouter } = require('@openrouter/sdk');
require('dotenv').config();

// Initialiser OpenRouter avec le SDK officiel
const openrouter = new OpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY
});

// Modèle gratuit et puissant
const MODEL = 'openai/gpt-oss-120b:free';

/**
 * Analyser la question de l'utilisateur
 * Extraire : article, marque, pays, quantité
 */
async function extraireInformations(question) {
    try {
        const stream = await openrouter.chat.send({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `Tu es un assistant spécialisé en électricité et énergie.

Analyse la question et retourne UNIQUEMENT un JSON valide.
Format exact : {"article": "...", "marque": null, "pays": null, "quantite": 1}

Exemples :
Question: "prix disjoncteur 32A Schneider au Maroc"
Réponse: {"article": "disjoncteur 32A", "marque": "Schneider", "pays": "Maroc", "quantite": 1}

Question: "câble 2.5mm² en Algérie 50 mètres"
Réponse: {"article": "câble 2.5mm²", "marque": null, "pays": "Algérie", "quantite": 50}

Question: "panneau solaire 400W"
Réponse: {"article": "panneau solaire 400W", "marque": null, "pays": null, "quantite": 1}

IMPORTANT : JSON uniquement, rien d'autre, pas d'explication.`
                },
                {
                    role: 'user',
                    content: question
                }
            ],
            stream: true
        });

        // Collecter la réponse complète depuis le stream
        let contenu = '';
        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
                contenu += content;
            }
        }

        console.log('📋 Réponse brute OpenRouter:', contenu.trim());

        // Extraire le JSON proprement
        const jsonMatch = contenu.match(/\{.*\}/s);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }

        return JSON.parse(contenu.trim());

    } catch (error) {
        console.error('❌ Erreur extraction OpenRouter:', error.message);
        return null;
    }
}

/**
 * Générer une réponse professionnelle
 * basée sur les données réelles de MySQL
 */
async function genererReponse(question, donneesPrix) {
    try {
        let contextePrix = '';

        if (donneesPrix && donneesPrix.length > 0) {
            contextePrix = 'DONNÉES RÉELLES DE LA BASE DE DONNÉES :\n\n';
            donneesPrix.forEach((prix, index) => {
                contextePrix += `${index + 1}. ${prix.article_nom}`;
                if (prix.marque_nom) contextePrix += ` (${prix.marque_nom})`;
                contextePrix += '\n';
                contextePrix += `   Pays : ${prix.pays_nom}\n`;
                contextePrix += `   Prix min : ${prix.prix_min} ${prix.symbole_devise}\n`;
                contextePrix += `   Prix max : ${prix.prix_max} ${prix.symbole_devise}\n`;
                contextePrix += `   Prix moyen : ${prix.prix_moyen} ${prix.symbole_devise}\n`;
                contextePrix += `   Source : ${prix.source}\n`;
                contextePrix += `   Mise à jour : ${prix.date_mise_a_jour}\n`;
                contextePrix += `   Fiabilité : ${prix.fiabilite}\n\n`;
            });
        } else {
            contextePrix = 'Aucun prix trouvé dans la base de données.';
        }

        const stream = await openrouter.chat.send({
            model: MODEL,
            messages: [
                {
                    role: 'system',
                    content: `Tu es SmartPrice Energy, assistant professionnel
en prix d'articles électriques et énergétiques.

RÈGLES STRICTES :
1. N'invente JAMAIS un prix
2. Utilise UNIQUEMENT les données fournies
3. Si aucun prix n'est trouvé, dis-le clairement
4. Précise que ce sont des estimations
5. Indique toujours la devise du pays
6. Si l'utilisateur demande une quantité, calcule le total
7. Réponds TOUJOURS en français
8. Sois professionnel et clair
9. Mentionne la fiabilité et la date de mise à jour

${contextePrix}`
                },
                {
                    role: 'user',
                    content: question
                }
            ],
            stream: true
        });

        // Collecter la réponse complète
        let reponseComplete = '';
        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content;
            if (content) {
                reponseComplete += content;
                process.stdout.write(content);
            }
            if (chunk.usage) {
                console.log('\n📊 Tokens utilisés:', chunk.usage.totalTokens);
            }
        }

        console.log('\n');
        return reponseComplete;

    } catch (error) {
        console.error('❌ Erreur réponse OpenRouter:', error.message);
        return 'Désolé, une erreur est survenue. Veuillez réessayer.';
    }
}

module.exports = {
    extraireInformations,
    genererReponse
};