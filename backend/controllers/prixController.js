const pool = require('../config/db');

async function getAllPrix(req, res) {
    try {
        const [rows] = await pool.execute(`
            SELECT 
                pa.id,
                a.nom AS article,
                m.nom AS marque,
                p.nom AS pays,
                pa.prix_min,
                pa.prix_max,
                pa.prix_moyen,
                p.symbole_devise AS devise,
                pa.source,
                pa.date_mise_a_jour,
                pa.fiabilite
            FROM prix_articles pa
            JOIN articles a ON pa.article_id = a.id
            JOIN pays p ON pa.pays_id = p.id
            LEFT JOIN marques m ON a.marque_id = m.id
            ORDER BY a.nom, p.nom
        `);
        res.json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function createPrix(req, res) {
    try {
        const { article_id, pays_id, prix_min, prix_max, source, fiabilite } = req.body;
        const prix_moyen = (parseFloat(prix_min) + parseFloat(prix_max)) / 2;

        const [result] = await pool.execute(
            `INSERT INTO prix_articles 
            (article_id, pays_id, prix_min, prix_max, prix_moyen, source, date_mise_a_jour, fiabilite) 
            VALUES (?, ?, ?, ?, ?, ?, CURDATE(), ?)`,
            [article_id, pays_id, prix_min, prix_max, prix_moyen, source, fiabilite || 'moyenne']
        );
        res.status(201).json({
            success: true,
            message: 'Prix ajouté avec succès',
            id: result.insertId
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function updatePrix(req, res) {
    try {
        const { prix_min, prix_max, source, fiabilite } = req.body;
        const prix_moyen = (parseFloat(prix_min) + parseFloat(prix_max)) / 2;

        await pool.execute(
            `UPDATE prix_articles 
            SET prix_min=?, prix_max=?, prix_moyen=?, source=?, date_mise_a_jour=CURDATE(), fiabilite=? 
            WHERE id=?`,
            [prix_min, prix_max, prix_moyen, source, fiabilite, req.params.id]
        );
        res.json({ success: true, message: 'Prix modifié avec succès' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function deletePrix(req, res) {
    try {
        await pool.execute('DELETE FROM prix_articles WHERE id = ?', [req.params.id]);
        res.json({ success: true, message: 'Prix supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

async function getStats(req, res) {
    try {
        const [articles] = await pool.execute('SELECT COUNT(*) AS total FROM articles');
        const [prix] = await pool.execute('SELECT COUNT(*) AS total FROM prix_articles');
        const [pays] = await pool.execute('SELECT COUNT(*) AS total FROM pays');
        const [recherches] = await pool.execute('SELECT COUNT(*) AS total FROM historique_recherches');

        res.json({
            success: true,
            data: {
                total_articles: articles[0].total,
                total_prix: prix[0].total,
                total_pays: pays[0].total,
                total_recherches: recherches[0].total
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
}

module.exports = {
    getAllPrix,
    createPrix,
    updatePrix,
    deletePrix,
    getStats
};