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

// Ton modèle gratuit
const MODEL = 'openai/gpt-oss-120b:free';

async function test() {
    try {
        console.log('🔑 Clé API:', process.env.OPENROUTER_API_KEY ? '✅ Trouvée' : '❌ Manquante');
        console.log('📡 Test de connexion OpenRouter...');

        const response = await client.chat.completions.create({
            model: MODEL,
            messages: [
                {
                    role: 'user',
                    content: 'Dis juste : bonjour'
                }
            ]
        });

        console.log('✅ OpenRouter fonctionne !');
        console.log('Réponse:', response.choices[0].message.content);

    } catch (error) {
        console.error('❌ Erreur:', error.message);
    }
}

test();