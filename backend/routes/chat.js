const express = require('express');
const router = express.Router();
const {
    traiterQuestion,
    traiterQuestionStream,
    getHistorique
} = require('../controllers/chatController');

// Version normale
router.post('/', traiterQuestion);

// Version stream (mot par mot)
router.post('/stream', traiterQuestionStream);

// Historique
router.get('/historique', getHistorique);

module.exports = router;