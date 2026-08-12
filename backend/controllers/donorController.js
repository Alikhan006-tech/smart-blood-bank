const pool = require("../config/db");

// ---------- Health Score Calculator ----------
const calculateHealthScore = (donor) => {
  let score = 100;

  // Calculate age from date_of_birth
  let age = null;
  if (donor.date_of_birth) {
    const birthDate = new Date(donor.date_of_birth);
    const today = new Date();
    age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
  }

  // Age penalties
  if (age !== null) {
    if (age < 18 || age > 65) score -= 30;
    else if (age > 50) score -= 10;
  }

  // Weight penalties
  if (donor.weight) {
    if (donor.weight < 50) score -= 20;
    else if (donor.weight < 60) score -= 10;
  }

  // Medical history penalty
  if (donor.medical_history && donor.medical_history.trim() !== "") score -= 30;

  // Last donation within 90 days penalty
  if (donor.last_donation_date) {
    const daysSince = Math.floor(
      (new Date() - new Date(donor.last_donation_date)) / (1000 * 60 * 60 * 24),
    );
    if (daysSince < 90) score -= 30;
  }

  return Math.max(0, Math.min(100, score));
};
// ---------------------------------------------

// @desc    Get donor profile
// @route   GET /api/donors/profile
// @access  Private (donor only)
const getDonorProfile = async (req, res) => {
  try {
    const donorResult = await pool.query(
      `SELECT u.id, u.name, u.email, d.blood_group, d.city, d.phone, 
              d.date_of_birth, d.weight, d.last_donation_date, 
              d.is_eligible, d.health_score, d.credits, d.medical_history
       FROM users u
       JOIN donors d ON u.id = d.user_id
       WHERE u.id = $1`,
      [req.user.id],
    );

    if (donorResult.rows.length === 0) {
      return res.status(404).json({ message: "Donor profile not found" });
    }

    res.json(donorResult.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Update donor profile
// @route   PUT /api/donors/profile
// @access  Private (donor only)
const updateDonorProfile = async (req, res) => {
  const {
    name,
    blood_group,
    city,
    phone,
    date_of_birth,
    weight,
    medical_history,
  } = req.body;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    // Update users table if name provided
    if (name) {
      await client.query("UPDATE users SET name = $1 WHERE id = $2", [
        name,
        req.user.id,
      ]);
    }

    // Update donors table – include medical_history
    await client.query(
      `UPDATE donors 
       SET blood_group = COALESCE($1, blood_group),
           city = COALESCE($2, city),
           phone = COALESCE($3, phone),
           date_of_birth = COALESCE($4, date_of_birth),
           weight = COALESCE($5, weight),
           medical_history = COALESCE($6, medical_history)
       WHERE user_id = $7`,
      [
        blood_group,
        city,
        phone,
        date_of_birth,
        weight,
        medical_history,
        req.user.id,
      ],
    );

    // Fetch updated donor for health score recalculation
    const donorRecord = await client.query(
      "SELECT date_of_birth, weight, medical_history, last_donation_date FROM donors WHERE user_id = $1",
      [req.user.id],
    );
    const donor = donorRecord.rows[0];
    const newScore = calculateHealthScore(donor);

    // Determine eligibility: score >= 50 AND (last donation > 90 days or null)
    let isEligible = true;
    if (donor.last_donation_date) {
      const daysSince = Math.floor(
        (new Date() - new Date(donor.last_donation_date)) /
          (1000 * 60 * 60 * 24),
      );
      if (daysSince < 90) isEligible = false;
    }
    if (newScore < 50) isEligible = false;

    // Update health_score and is_eligible
    await client.query(
      "UPDATE donors SET health_score = $1, is_eligible = $2 WHERE user_id = $3",
      [newScore, isEligible, req.user.id],
    );

    await client.query("COMMIT");

    // Return updated profile
    const updated = await pool.query(
      `SELECT u.id, u.name, u.email, d.blood_group, d.city, d.phone, 
              d.date_of_birth, d.weight, d.last_donation_date, 
              d.is_eligible, d.health_score, d.credits, d.medical_history
       FROM users u
       JOIN donors d ON u.id = d.user_id
       WHERE u.id = $1`,
      [req.user.id],
    );
    res.json(updated.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Update donor error:", error);
    res.status(500).json({ message: "Server error" });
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
      [req.user.id],
    );
    res.json(history.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Check donor eligibility (and recalc score)
// @route   POST /api/donors/check-eligibility
// @access  Private (donor only)
const checkEligibility = async (req, res) => {
  try {
    const donor = await pool.query(
      "SELECT date_of_birth, weight, medical_history, last_donation_date FROM donors WHERE user_id = $1",
      [req.user.id],
    );
    if (donor.rows.length === 0)
      return res.status(404).json({ message: "Donor not found" });
    const currentDonor = donor.rows[0];
    const newScore = calculateHealthScore(currentDonor);
    let eligible = true;
    if (currentDonor.last_donation_date) {
      const daysSince = Math.floor(
        (new Date() - new Date(currentDonor.last_donation_date)) /
          (1000 * 60 * 60 * 24),
      );
      if (daysSince < 90) eligible = false;
    }
    if (newScore < 50) eligible = false;
    // Update database
    await pool.query(
      "UPDATE donors SET health_score = $1, is_eligible = $2 WHERE user_id = $3",
      [newScore, eligible, req.user.id],
    );
    res.json({
      eligible,
      reason: eligible
        ? "Eligible to donate"
        : "Not eligible due to health score or recent donation",
      score: newScore,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getDonorProfile,
  updateDonorProfile,
  getDonationHistory,
  checkEligibility,
};
