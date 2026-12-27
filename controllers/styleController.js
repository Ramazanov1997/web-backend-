const { pool } = require('../db');

const COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const FK_VIOLATION = '23503';

const parseId = (raw) => {
    if (!/^\d+$/.test(String(raw))) return null;
    const n = Number(raw);
    return Number.isSafeInteger(n) && n >= 1 && n <= 2147483647 ? n : null;
};

const isBlank = (v) => v === undefined || v === null || String(v).trim() === '';

const validateStyle = (body) => {
    const required = ['title', 'font_family', 'font_size', 'category_id'];
    const missing = required.filter((field) => isBlank(body[field]));
    if (missing.length > 0) {
        return { error: `Missing required fields: ${missing.join(', ')}` };
    }

    const title = String(body.title).trim();
    const fontFamily = String(body.font_family).trim();
    if (title.length > 100) return { error: 'title must be at most 100 characters' };
    if (fontFamily.length > 100) return { error: 'font_family must be at most 100 characters' };

    if (typeof body.font_size !== 'number' || !Number.isInteger(body.font_size)
        || body.font_size < 1 || body.font_size > 200) {
        return { error: 'font_size must be an integer between 1 and 200' };
    }

    const color = isBlank(body.color) ? '#000000' : String(body.color).trim();
    if (!COLOR_RE.test(color)) return { error: 'color must be in #RRGGBB format' };

    const categoryId = parseId(body.category_id);
    if (categoryId === null) return { error: 'Invalid category_id' };

    return { values: [title, fontFamily, body.font_size, color, categoryId] };
};

const STYLE_WITH_CATEGORY = `
    SELECT s.id, s.title, s.font_family, s.font_size, s.color,
           s.category_id, c.name AS category_name
    FROM text_styles s
    JOIN style_categories c ON c.id = s.category_id`;

const getStyles = async (req, res) => {
    try {
        const result = await pool.query(`${STYLE_WITH_CATEGORY} ORDER BY s.id`);
        res.json(result.rows);
    } catch (err) {
        console.error('getStyles:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

const getStyle = async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid id' });

    try {
        const result = await pool.query(`${STYLE_WITH_CATEGORY} WHERE s.id = $1`, [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Style not found' });
        res.json(result.rows[0]);
    } catch (err) {
        console.error('getStyle:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

const createStyle = async (req, res) => {
    const validated = validateStyle(req.body ?? {});
    if (validated.error) return res.status(400).json({ error: validated.error });

    try {
        const result = await pool.query(
            `WITH ins AS (
                INSERT INTO text_styles (title, font_family, font_size, color, category_id)
                VALUES ($1, $2, $3, $4, $5)
                RETURNING *)
             SELECT ins.id, ins.title, ins.font_family, ins.font_size, ins.color,
                    ins.category_id, c.name AS category_name
             FROM ins JOIN style_categories c ON c.id = ins.category_id`,
            validated.values
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        if (err.code === FK_VIOLATION) {
            return res.status(400).json({ error: 'Category with this category_id does not exist' });
        }
        console.error('createStyle:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

const updateStyle = async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid id' });

    const validated = validateStyle(req.body ?? {});
    if (validated.error) return res.status(400).json({ error: validated.error });

    try {
        const result = await pool.query(
            `WITH upd AS (
                UPDATE text_styles
                SET title = $1, font_family = $2, font_size = $3, color = $4, category_id = $5
                WHERE id = $6
                RETURNING *)
             SELECT upd.id, upd.title, upd.font_family, upd.font_size, upd.color,
                    upd.category_id, c.name AS category_name
             FROM upd JOIN style_categories c ON c.id = upd.category_id`,
            [...validated.values, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ error: 'Style not found' });
        res.json(result.rows[0]);
    } catch (err) {
        if (err.code === FK_VIOLATION) {
            return res.status(400).json({ error: 'Category with this category_id does not exist' });
        }
        console.error('updateStyle:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

const deleteStyle = async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid id' });

    try {
        const result = await pool.query('DELETE FROM text_styles WHERE id = $1 RETURNING id', [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Style not found' });
        res.json({ message: 'Style deleted', id: result.rows[0].id });
    } catch (err) {
        console.error('deleteStyle:', err);
        res.status(500).json({ error: 'Database error' });
    }
};

module.exports = { getStyles, getStyle, createStyle, updateStyle, deleteStyle };
