const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');
const { askQuery } = require('../controllers/aiQueryController');

router.post('/query', verifyToken, askQuery);

module.exports = router;