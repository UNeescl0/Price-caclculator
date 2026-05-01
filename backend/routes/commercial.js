const express = require('express');
const router = express.Router();

const {
    calculerPrixCommercial,
    calculerPrixManuel,
    getHistoriqueCalculs,
    updateTauxChange
} = require('../controllers/commercialController');

router.post('/calculer', calculerPrixCommercial);
router.post('/calculer-manuel', calculerPrixManuel);
router.get('/historique', getHistoriqueCalculs);
router.put('/taux', updateTauxChange);

module.exports = router;