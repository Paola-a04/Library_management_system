const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/auth');
const requireAdmin = require('../middleware/admin');
const { getInsights } = require('../controllers/insightController');

router.get('/', verifyToken, requireAdmin, getInsights);

module.exports = router;