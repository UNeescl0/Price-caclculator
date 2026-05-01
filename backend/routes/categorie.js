const express = require('express');
const router = express.Router();
const {
    getCategories,
    getArticlesParCategorie,
    getPrixArticleChine
} = require('../controllers/categorieController');

router.get('/', getCategories);
router.get('/:categorie/articles', getArticlesParCategorie);
router.post('/prix', getPrixArticleChine);

module.exports = router;