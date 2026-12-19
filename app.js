const express = require('express');
const path = require('path');
const logger = require('./middleware/logger');
const pagesRoutes = require('./routes/pages');
const contactRoutes = require('./routes/contact');
const searchRoutes = require('./routes/search');
const itemRoutes = require('./routes/item');
const { notFound } = require('./controllers/errorController');

const app = express();
const PORT = 3000;

app.use(logger);
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

app.use('/', pagesRoutes);
app.use('/', contactRoutes);
app.use('/', searchRoutes);
app.use('/', itemRoutes);

app.use(notFound);

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
