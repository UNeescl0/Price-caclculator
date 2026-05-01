const pool = require('../config/db');

async function getAllArticles(req, res) {
    try {
        const [rows] = await pool.execute(`
            SELECT 
                a.id, a.nom, a.description, a.reference, a.unite,
                c.nom AS categorie,
                m.nom AS marque
            FROM articles a
            LEFT JOIN categories c ON a.categorie_id = c.id
            LEFT JOIN marques m ON a.marque_id = m.id
            ORDER BY a.nom
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function createArticle(req, res) {
    try {
        const { nom, description, categorie_id, marque_id, reference, unite } = req.body;
        const [result] = await pool.execute(
            'INSERT INTO articles (nom, description, categorie_id, marque_id, reference, unite) VALUES (?, ?, ?, ?, ?, ?)',
            [nom, description, categorie_id, marque_id, reference, unite || 'pièce']
        );
        res.status(201).json({
            success: true,
            message: 'Article créé avec succès',
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function updateArticle(req, res) {
    try {
        const { nom, description, categorie_id, marque_id, reference, unite } = req.body;
        await pool.execute(
            'UPDATE articles SET nom=?, description=?, categorie_id=?, marque_id=?, reference=?, unite=? WHERE id=?',
            [nom, description, categorie_id, marque_id, reference, unite, req.params.id]
        );
        res.json({ success: true, message: 'Article modifié avec succès' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function deleteArticle(req, res) {
    try {
        await pool.execute('DELETE FROM prix_articles WHERE article_id = ?', [req.params.id]);
        await pool.execute('DELETE FROM articles WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Article supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

module.exports = {
    getAllArticles,
    createArticle,
    updateArticle,
    deleteArticle
};