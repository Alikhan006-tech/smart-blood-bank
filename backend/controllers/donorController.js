const pool = require('../config/db');

// @desc    Get donor profile
// @route   GET /api/donors/profile
// @access  Private (donor only)
const getDonorProfile = async (req, res) => {
  try {
    const donorResult = await pool.query(
      `SELECT u.id, u.name, u.email, d.blood_group, d.city, d.phone, 
              d.date_of_birth, d.weight, d.last_donation_date, 
              d.is_eligible, d.health_score
       FROM users u
       JOIN donors d ON u.id = d.user_id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (donorResult.rows.length === 0) {
      return res.status(404).json({ message: 'Donor profile not found' });
    }

    res.json(donorResult.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update donor profile
// @route   PUT /api/donors/profile
// @access  Private (donor only)
// const updateDonorProfile = async (req, res) => {
//   const { blood_group, city, phone, date_of_birth, weight } = req.body;

//   try {
//     // Update donors table
//     await pool.query(
//       `UPDATE donors 
//        SET blood_group = COALESCE($1, blood_group),
//            city = COALESCE($2, city),
//            phone = COALESCE($3, phone),
//            date_of_birth = COALESCE($4, date_of_birth),
//            weight = COALESCE($5, weight)
//        WHERE user_id = $6`,
//       [blood_group, city, phone, date_of_birth, weight, req.user.id]
//     );

//     // Optionally recalculate eligibility based on new data
//     // For now, just return updated profile
//     const updated = await pool.query(
//       `SELECT u.id, u.name, u.email, d.blood_group, d.city, d.phone, 
//               d.date_of_birth, d.weight, d.last_donation_date, 
//               d.is_eligible, d.health_score
//        FROM users u
//        JOIN donors d ON u.id = d.user_id
//        WHERE u.id = $1`,
//       [req.user.id]
//     );

//     res.json(updated.rows[0]);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Server error' });
//   }
// };

// @desc    Update donor profile
// @route   PUT /api/donors/profile
// @access  Private (donor only)
const updateDonorProfile = async (req, res) => {
  const { name, blood_group, city, phone, date_of_birth, weight } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Update users table if name is provided
    if (name) {
      await client.query(
        'UPDATE users SET name = $1 WHERE id = $2',
        [name, req.user.id]
      );
    }

    // Update donors table
    await client.query(
      `UPDATE donors 
       SET blood_group = COALESCE($1, blood_group),
           city = COALESCE($2, city),
           phone = COALESCE($3, phone),
           date_of_birth = COALESCE($4, date_of_birth),
           weight = COALESCE($5, weight)
       WHERE user_id = $6`,
      [blood_group, city, phone, date_of_birth, weight, req.user.id]
    );

    await client.query('COMMIT');

    // Return updated profile
    const updated = await pool.query(
      `SELECT u.id, u.name, u.email, d.blood_group, d.city, d.phone, 
              d.date_of_birth, d.weight, d.last_donation_date, 
              d.is_eligible, d.health_score, d.credits
       FROM users u
       JOIN donors d ON u.id = d.user_id
       WHERE u.id = $1`,
      [req.user.id]
    );

    res.json(updated.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

// @desc    Get donor donation history
// @route   GET /api/donors/history
// @access  Private (donor only)
const getDonationHistory = async (req, res) => {
  try {
    const history = await pool.query(
      `SELECT d.id, d.donation_date, d.units_donated, h.name AS hospital_name, h.city
       FROM donations d
       JOIN hospitals h ON d.hospital_id = h.user_id
       WHERE d.donor_id = $1
       ORDER BY d.donation_date DESC`,
      [req.user.id]
    );

    res.json(history.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update donor eligibility (cron job or after donation)
// @route   POST /api/donors/check-eligibility
// @access  Private (donor, or internal)
const checkEligibility = async (req, res) => {
  try {
    // Get donor's last donation date and other health factors
    const donor = await pool.query(
      'SELECT last_donation_date, health_score FROM donors WHERE user_id = $1',
      [req.user.id]
    );

    if (donor.rows.length === 0) {
      return res.status(404).json({ message: 'Donor not found' });
    }

    const lastDonation = donor.rows[0].last_donation_date;
    const healthScore = donor.rows[0].health_score || 100;

    // Eligibility rules:
    // 1. At least 90 days since last donation
    // 2. Health score >= 70 (example threshold)
    let eligible = true;
    let reason = '';

    if (lastDonation) {
      const daysSince = Math.floor((new Date() - new Date(lastDonation)) / (1000 * 60 * 60 * 24));
      if (daysSince < 90) {
        eligible = false;
        reason = `Must wait ${90 - daysSince} more days.`;
      }
    }

    if (healthScore < 70) {
      eligible = false;
      reason = reason ? reason + ' Health score too low.' : 'Health score too low.';
    }

    // Update the database
    await pool.query(
      'UPDATE donors SET is_eligible = $1 WHERE user_id = $2',
      [eligible, req.user.id]
    );

    res.json({ eligible, reason: reason || 'Eligible to donate' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getDonorProfile,
  updateDonorProfile,
  getDonationHistory,
  checkEligibility,
};