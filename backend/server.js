const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Log des requêtes
app.use((req, res, next) => {
    console.log(
        `${new Date().toLocaleTimeString()} | ${req.method} ${req.url}`
    );
    next();
});

// Routes
app.use('/api/chat', require('./routes/chat'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/prix', require('./routes/prix'));

// Route de test
app.get('/', (req, res) => {
    res.json({
        message: '⚡ SmartPrice Energy API',
        version: '1.0.0',
        status: 'En ligne',
        endpoints: {
            chat: 'POST /api/chat',
            chat_stream: 'POST /api/chat/stream',
            articles: 'GET /api/articles',
            prix: 'GET /api/prix',
            stats: 'GET /api/prix/stats',
            historique: 'GET /api/chat/historique'
        }
    });
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log('');
    console.log('⚡ ================================== ⚡');
    console.log('   SmartPrice Energy API');
    console.log(`   Serveur démarré sur le port ${PORT}`);
    console.log(`   http://localhost:${PORT}`);
    console.log('⚡ ================================== ⚡');
    console.log('');
});

// Routes existantes
app.use('/api/chat', require('./routes/chat'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/prix', require('./routes/prix'));

// Nouvelle route commerciale
app.use('/api/commercial', require('./routes/commercial'));

app.use('/api/chat', require('./routes/chat'));
app.use('/api/articles', require('./routes/articles'));
app.use('/api/prix', require('./routes/prix'));
app.use('/api/commercial', require('./routes/commercial'));

// Nouvelle route catégories
app.use('/api/categories', require('./routes/categorie'));