const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const {
  getHospitalProfile,
  updateHospitalProfile,
  getInventory,
  updateInventory,
  createRequest,
  getRequests,
  updateRequestStatus,
  getRequestMatches,
  recordDonation
} = require('../controllers/hospitalController');

router.use(protect, authorize('hospital'));

router.route('/profile')
  .get(getHospitalProfile)
  .put(updateHospitalProfile);

router.route('/inventory')
  .get(getInventory)
  .put(updateInventory);

router.route('/requests')
  .get(getRequests)
  .post(createRequest);

router.route('/requests/:id')
  .put(updateRequestStatus);

router.get('/requests/:id/matches', getRequestMatches);
router.post('/donations', recordDonation);

module.exports = router;