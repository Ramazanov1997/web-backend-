const express = require('express');
const { showForm, submitForm } = require('../controllers/contactController');

const router = express.Router();

router.get('/contact', showForm);
router.post('/contact', submitForm);

module.exports = router;
