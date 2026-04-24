const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { createDonorRequest, getMyRequests } = require('../controllers/donorRequestController');

router.use(protect, authorize('donor'));

router.post('/', createDonorRequest);
router.get('/', getMyRequests);

module.exports = router;