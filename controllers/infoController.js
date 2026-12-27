const pkg = require('../package.json');

const getInfo = (req, res) => {
    res.json({
        name: 'DST (Design Style Text)',
        team: ['Ramazanov Madiyar', 'Omirkhan Miras'],
        version: pkg.version
    });
};

module.exports = { getInfo };
