const express = require('express');
const styles = require('../controllers/styleController');
const { getCategories } = require('../controllers/categoryController');
const { getInfo } = require('../controllers/infoController');
const { getExternal } = require('../controllers/externalController');

const router = express.Router();

router.get('/info', getInfo);
router.get('/external', getExternal);
router.get('/categories', getCategories);

router.get('/styles', styles.getStyles);
router.get('/styles/:id', styles.getStyle);
router.post('/styles', styles.createStyle);
router.put('/styles/:id', styles.updateStyle);
router.delete('/styles/:id', styles.deleteStyle);

module.exports = router;
