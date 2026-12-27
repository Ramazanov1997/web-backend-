require('dotenv').config();

const express = require('express');
const path = require('path');
const logger = require('./middleware/logger');
const { apiNotFound, apiErrorHandler } = require('./middleware/apiErrors');
const pagesRoutes = require('./routes/pages');
const contactRoutes = require('./routes/contact');
const searchRoutes = require('./routes/search');
const itemRoutes = require('./routes/item');
const apiRoutes = require('./routes/api');
const { notFound } = require('./controllers/errorController');
const { initDb } = require('./db');

const app = express();
const PORT = 3000;

app.use(logger);
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use('/', pagesRoutes);
app.use('/', contactRoutes);
app.use('/', searchRoutes);
app.use('/', itemRoutes);
app.use('/api', apiRoutes);

app.use('/api', apiNotFound);
app.use(notFound);
app.use(apiErrorHandler);

const start = async () => {
    try {
        await initDb();
        console.log('Database tables are ready');
    } catch (err) {
        console.error('Database initialisation failed:', err.message);
    }

    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
};

start();
