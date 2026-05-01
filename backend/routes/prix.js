const express = require('express');
const router = express.Router();
const {
    getAllPrix,
    createPrix,
    updatePrix,
    deletePrix,
    getStats
} = require('../controllers/prixController');

router.get('/', getAllPrix);
router.get('/stats', getStats);
router.post('/', createPrix);
router.put('/:id', updatePrix);
router.delete('/:id', deletePrix);

module.exports = router;