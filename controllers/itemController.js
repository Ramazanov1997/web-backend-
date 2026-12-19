const getItem = (req, res) => {
    res.type('text/plain').send(`Item id: ${req.params.id}`);
};

module.exports = { getItem };
