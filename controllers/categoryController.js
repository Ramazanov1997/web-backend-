const { pool } = require('../db');

const getCategories = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, name, description FROM style_categories ORDER BY id'
        );
        res.json(result.rows);
    } catch (err) {
        console.error('getCategories:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

module.exports = { getCategories };
