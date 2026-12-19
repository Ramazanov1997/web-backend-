const search = (req, res) => {
    const { q } = req.query;

    if (!q) {
        return res.status(400).send('Query parameter q is required');
    }

    res.type('text/plain').send(`Search results for: ${q}`);
};

module.exports = { search };
