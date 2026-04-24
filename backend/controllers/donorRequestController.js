const pool = require('../config/db');

// @desc    Create a blood request by a donor (patient)
// @route   POST /api/requests/donor
// @access  Private (donor only)
const createDonorRequest = async (req, res) => {
  const { blood_group, units_needed, urgency, patient_name, notes } = req.body;

  if (!blood_group || !units_needed || !urgency) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Insert request with donor_id
    const result = await client.query(
      `INSERT INTO requests (donor_id, blood_group, units_needed, urgency, patient_name, notes, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending') RETURNING *`,
      [req.user.id, blood_group, units_needed, urgency, patient_name, notes]
    );

    const request = result.rows[0];

    // Get donor's city for matching
    const donorCity = await client.query(
      'SELECT city FROM donors WHERE user_id = $1',
      [req.user.id]
    );
    const city = donorCity.rows[0]?.city;

    // Find eligible donors (excluding self, and same city, compatible blood)
    const eligibleDonors = await client.query(
      `SELECT d.user_id FROM donors d
       WHERE d.user_id != $1
         AND d.is_eligible = true
         AND d.city = $2
         AND (d.blood_group = $3 OR d.blood_group = 'O-')`,
      [req.user.id, city, blood_group]
    );

    // Create notifications for eligible donors
    for (const donor of eligibleDonors.rows) {
      await client.query(
        `INSERT INTO notifications (user_id, message, type)
         VALUES ($1, $2, $3)`,
        [donor.user_id, `New patient request for ${blood_group} (${urgency}) in your city.`, 'request']
      );
    }

    await client.query('COMMIT');

    res.status(201).json(request);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

// @desc    Get requests made by the logged-in donor
// @route   GET /api/requests/donor
// @access  Private (donor only)
const getMyRequests = async (req, res) => {
  try {
    const requests = await pool.query(
      'SELECT * FROM requests WHERE donor_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(requests.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { createDonorRequest, getMyRequests };