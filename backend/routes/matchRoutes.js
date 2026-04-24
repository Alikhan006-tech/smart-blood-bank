const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { getRequestMatches } = require('../controllers/matchController');

router.get('/requests/:id/matches', protect, getRequestMatches);

module.exports = router;