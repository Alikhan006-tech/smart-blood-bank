const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getDonorProfile,
  updateDonorProfile,
  getDonationHistory,
  checkEligibility,
} = require('../controllers/donorController');

// All routes require donor role
router.use(protect, authorize('donor'));

router.route('/profile')
  .get(getDonorProfile)
  .put(updateDonorProfile);

router.get('/history', getDonationHistory);
router.post('/check-eligibility', checkEligibility);

module.exports = router;