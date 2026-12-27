const apiNotFound = (req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};

const apiErrorHandler = (err, req, res, next) => {
    if (!req.originalUrl.startsWith('/api')) return next(err);

    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Invalid JSON body' });
    }

    const status = err.status ?? err.statusCode;
    if (status >= 400 && status < 500) {
        return res.status(status).json({ error: err.expose ? err.message : 'Bad request' });
    }

    console.error('API error:', err);
    res.status(500).json({ error: 'Server error' });
};

module.exports = { apiNotFound, apiErrorHandler };
