const express = require('express');
const { getItem } = require('../controllers/itemController');

const router = express.Router();

router.get('/item/:id', getItem);

module.exports = router;
