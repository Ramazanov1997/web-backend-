const path = require('path');

const viewPath = (name) => path.join(__dirname, '..', 'views', name);

const home = (req, res) => {
    res.sendFile(viewPath('index.html'));
};

const about = (req, res) => {
    res.sendFile(viewPath('about.html'));
};

module.exports = { home, about };
