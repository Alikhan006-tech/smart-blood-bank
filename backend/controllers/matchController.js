const pool = require('../config/db');

// @desc    Get eligible donors for a specific request (works for both hospital and donor requests)
// @route   GET /api/requests/:id/matches
// @access  Private (any authenticated user who owns the request)
const getRequestMatches = async (req, res) => {
  const { id } = req.params;

  try {
    // Get request details
    const request = await pool.query(
      'SELECT * FROM requests WHERE id = $1',
      [id]
    );
    if (request.rows.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }
    const requestData = request.rows[0];

    // Check if the logged-in user is authorized (owner)
    if (requestData.hospital_id && requestData.hospital_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (requestData.donor_id && requestData.donor_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { blood_group, donor_id } = requestData;

    // Get city of requester
    let city;
    if (requestData.hospital_id) {
      const hospital = await pool.query(
        'SELECT city FROM hospitals WHERE user_id = $1',
        [requestData.hospital_id]
      );
      city = hospital.rows[0]?.city;
    } else if (requestData.donor_id) {
      const donor = await pool.query(
        'SELECT city FROM donors WHERE user_id = $1',
        [requestData.donor_id]
      );
      city = donor.rows[0]?.city;
    }

    // Find eligible donors:
    // - Same city
    // - Compatible blood group (exact or O-)
    // - is_eligible = true
    // - Exclude the requester if they are a donor
    // - Sort by credits (higher first) then health_score, then last donation date
    const donors = await pool.query(
      `SELECT d.user_id, u.name, d.blood_group, d.city, d.phone, 
              d.last_donation_date, d.health_score, d.credits
       FROM donors d
       JOIN users u ON d.user_id = u.id
       WHERE d.is_eligible = true
         AND d.city = $1
         AND (d.blood_group = $2 OR d.blood_group = 'O-')
         ${donor_id ? 'AND d.user_id != $3' : ''}
       ORDER BY d.credits DESC, d.health_score DESC, d.last_donation_date NULLS FIRST`,
      donor_id ? [city, blood_group, donor_id] : [city, blood_group]
    );

    res.json(donors.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getRequestMatches };