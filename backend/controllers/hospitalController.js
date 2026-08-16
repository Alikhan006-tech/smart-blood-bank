const pool = require('../config/db');

// @desc    Get hospital profile
// @route   GET /api/hospitals/profile
// @access  Private (hospital only)
const getHospitalProfile = async (req, res) => {
  try {
    const hospital = await pool.query(
      `SELECT u.id, u.email, u.name, h.address, h.city, h.phone, h.registration_number
       FROM users u
       JOIN hospitals h ON u.id = h.user_id
       WHERE u.id = $1`,
      [req.user.id]
    );

    if (hospital.rows.length === 0) {
      return res.status(404).json({ message: 'Hospital profile not found' });
    }

    res.json(hospital.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update hospital profile
// @route   PUT /api/hospitals/profile
// @access  Private (hospital only)
// const updateHospitalProfile = async (req, res) => {
//   const { address, city, phone, registration_number } = req.body;

//   try {
//     await pool.query(
//       `UPDATE hospitals
//        SET address = COALESCE($1, address),
//            city = COALESCE($2, city),
//            phone = COALESCE($3, phone),
//            registration_number = COALESCE($4, registration_number)
//        WHERE user_id = $5`,
//       [address, city, phone, registration_number, req.user.id]
//     );

//     const updated = await pool.query(
//       `SELECT u.id, u.email, u.name, h.address, h.city, h.phone, h.registration_number
//        FROM users u
//        JOIN hospitals h ON u.id = h.user_id
//        WHERE u.id = $1`,
//       [req.user.id]
//     );

//     res.json(updated.rows[0]);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Server error' });
//   }
// };
// @desc    Update hospital profile
// @route   PUT /api/hospitals/profile
// @access  Private (hospital only)
const updateHospitalProfile = async (req, res) => {
  const { name, address, city, phone, registration_number } = req.body;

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

    // Update hospitals table
    await client.query(
      `UPDATE hospitals
       SET address = COALESCE($1, address),
           city = COALESCE($2, city),
           phone = COALESCE($3, phone),
           registration_number = COALESCE($4, registration_number)
       WHERE user_id = $5`,
      [address, city, phone, registration_number, req.user.id]
    );

    await client.query('COMMIT');

    // Fetch updated profile
    const updated = await pool.query(
      `SELECT u.id, u.email, u.name, h.address, h.city, h.phone, h.registration_number
       FROM users u
       JOIN hospitals h ON u.id = h.user_id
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

// @desc    Get hospital inventory
// @route   GET /api/hospitals/inventory
// @access  Private (hospital only)
const getInventory = async (req, res) => {
  try {
    const inventory = await pool.query(
      'SELECT blood_group, units, last_updated FROM blood_inventory WHERE hospital_id = $1 ORDER BY blood_group',
      [req.user.id]
    );
    res.json(inventory.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update inventory (add/remove units)
// @route   PUT /api/hospitals/inventory
// @access  Private (hospital only)
const updateInventory = async (req, res) => {
  const { blood_group, units } = req.body; // units can be positive (add) or negative (remove)

  if (!blood_group || units === undefined) {
    return res.status(400).json({ message: 'Blood group and units required' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Check current units
    const current = await client.query(
      'SELECT units FROM blood_inventory WHERE hospital_id = $1 AND blood_group = $2',
      [req.user.id, blood_group]
    );

    if (current.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Blood group not found in inventory' });
    }

    const newUnits = current.rows[0].units + units;
    if (newUnits < 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Insufficient units' });
    }

    await client.query(
      'UPDATE blood_inventory SET units = $1, last_updated = NOW() WHERE hospital_id = $2 AND blood_group = $3',
      [newUnits, req.user.id, blood_group]
    );

    await client.query('COMMIT');

    res.json({ blood_group, units: newUnits });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};

// @desc    Create a blood request
// @route   POST /api/hospitals/requests
// @access  Private (hospital only)
// const createRequest = async (req, res) => {
//   const { blood_group, units_needed, urgency, patient_name, notes } = req.body;

//   if (!blood_group || !units_needed || !urgency) {
//     return res.status(400).json({ message: 'Missing required fields' });
//   }

//   try {
//     const result = await pool.query(
//       `INSERT INTO requests (hospital_id, blood_group, units_needed, urgency, patient_name, notes)
//        VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
//       [req.user.id, blood_group, units_needed, urgency, patient_name, notes]
//     );

//     // Create notifications for matching donors (optional – can be done via trigger or later)
//     res.status(201).json(result.rows[0]);
//   } catch (error) {
//     console.error(error);
//     res.status(500).json({ message: 'Server error' });
//   }
// };

const createRequest = async (req, res) => {
  const { blood_group, units_needed, urgency, patient_name, notes } = req.body;

  if (!blood_group || !units_needed || !urgency) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Insert the request
    const result = await client.query(
      `INSERT INTO requests (hospital_id, blood_group, units_needed, urgency, patient_name, notes)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.id, blood_group, units_needed, urgency, patient_name, notes]
    );
    const request = result.rows[0];

    // 2. Get hospital's city and name for notifications
    const hospitalInfo = await client.query(
      'SELECT city, name FROM hospitals WHERE user_id = $1',
      [req.user.id]
    );
    const hospitalCity = hospitalInfo.rows[0]?.city;
    const hospitalName = hospitalInfo.rows[0]?.name || 'A hospital';

    // 3. Find eligible donors in the same city with compatible blood
    const donors = await client.query(
      `SELECT d.user_id FROM donors d
       WHERE d.is_eligible = true
         AND d.city = $1
         AND (d.blood_group = $2 OR d.blood_group = 'O-')`,
      [hospitalCity, blood_group]
    );

    // 4. Create notifications for each donor
    for (const donor of donors.rows) {
      await client.query(
        `INSERT INTO notifications (user_id, message, type)
         VALUES ($1, $2, $3)`,
        [
          donor.user_id,
          `New blood request for ${blood_group} (${urgency}) at ${hospitalName}.`,
          'request'
        ]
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

// @desc    Get all requests for this hospital (own + donor requests in same city)
// @route   GET /api/hospitals/requests
// @access  Private (hospital only)
const getRequests = async (req, res) => {
  try {
    // Get hospital's city
    const hospitalCity = await pool.query(
      'SELECT city FROM hospitals WHERE user_id = $1',
      [req.user.id]
    );
    const city = hospitalCity.rows[0]?.city;

    if (!city) {
      return res.status(404).json({ message: 'Hospital city not found' });
    }

    // Fetch requests:
    // 1. Own requests (hospital_id = req.user.id)
    // 2. Donor/patient requests (hospital_id IS NULL) from donors in the same city
    const requests = await pool.query(
      `SELECT r.* 
       FROM requests r
       LEFT JOIN donors d ON r.donor_id = d.user_id
       WHERE r.hospital_id = $1 
          OR (r.hospital_id IS NULL AND d.city = $2)
       ORDER BY 
         CASE r.urgency 
           WHEN 'emergency' THEN 1
           WHEN 'urgent' THEN 2
           ELSE 3
         END,
         r.created_at DESC`,
      [req.user.id, city]
    );

    res.json(requests.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update request status (fulfill/cancel)
// @route   PUT /api/hospitals/requests/:id
// @access  Private (hospital only)
const updateRequestStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['fulfilled', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    // Get the request and check if the hospital is allowed to update it
    // Allowed if: hospital owns the request OR it's a donor request in the same city
    const request = await pool.query(
      `SELECT r.*, h.city AS hospital_city 
       FROM requests r
       LEFT JOIN hospitals h ON r.hospital_id = h.user_id
       LEFT JOIN donors d ON r.donor_id = d.user_id
       WHERE r.id = $1`,
      [id]
    );

    if (request.rows.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    const reqData = request.rows[0];

    // Get hospital's city
    const hospitalCity = await pool.query(
      'SELECT city FROM hospitals WHERE user_id = $1',
      [req.user.id]
    );
    const city = hospitalCity.rows[0]?.city;

    // Check authorization:
    // 1. Hospital owns the request
    // 2. OR it's a donor request (hospital_id IS NULL) and the donor's city matches the hospital's city
    const isOwnRequest = reqData.hospital_id === req.user.id;
    const isDonorRequestSameCity = reqData.hospital_id === null && reqData.city === city;

    if (!isOwnRequest && !isDonorRequestSameCity) {
      return res.status(403).json({ message: 'Forbidden: You cannot manage this request' });
    }

    // Update the status
    await pool.query(
      'UPDATE requests SET status = $1 WHERE id = $2',
      [status, id]
    );

    res.json({ message: 'Request updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get eligible donors for a specific request (matching algorithm)
// @route   GET /api/hospitals/requests/:id/matches
// @access  Private (hospital only)
const getRequestMatches = async (req, res) => {
  const { id } = req.params;

  try {
    // Get request details
    const request = await pool.query(
      'SELECT * FROM requests WHERE id = $1 AND hospital_id = $2',
      [id, req.user.id]
    );
    if (request.rows.length === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }
    const { blood_group, units_needed } = request.rows[0];

    // Find eligible donors:
    // - Same blood group (or universal donors O- can donate to anyone)
    // - Within same city (or nearby – we'll use city for simplicity)
    // - is_eligible = true
    // - Last donation > 90 days ago (handled by is_eligible)
    // - Order by health_score, proximity (city match)
    const hospitalCity = await pool.query(
      'SELECT city FROM hospitals WHERE user_id = $1',
      [req.user.id]
    );
    const city = hospitalCity.rows[0]?.city;

    const donors = await pool.query(
      `SELECT d.user_id, u.name, d.blood_group, d.city, d.phone, 
              d.last_donation_date, d.health_score
       FROM donors d
       JOIN users u ON d.user_id = u.id
       WHERE d.is_eligible = true
         AND (d.blood_group = $1 OR d.blood_group = 'O-')
         AND d.city = $2
       ORDER BY 
         CASE WHEN d.blood_group = $1 THEN 1 ELSE 2 END,  -- exact match first
         d.health_score DESC,
         d.last_donation_date NULLS FIRST`,
      [blood_group, city]
    );

    res.json(donors.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Record a donation (from a donor to this hospital)
// @route   POST /api/hospitals/donations
// @access  Private (hospital only)
// @desc    Record a donation (from a donor to this hospital)
// @route   POST /api/hospitals/donations
// @access  Private (hospital only)
const recordDonation = async (req, res) => {
  const { donor_id, donation_date, units_donated } = req.body;

  if (!donor_id || !donation_date || !units_donated) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify donor exists and get their blood group
    const donorCheck = await client.query(
      'SELECT user_id, blood_group, last_donation_date, is_eligible FROM donors WHERE user_id = $1',
      [donor_id]
    );
    if (donorCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Donor not found' });
    }
    const donor = donorCheck.rows[0];
    const bloodGroup = donor.blood_group;

    // Insert donation record
    const donationResult = await client.query(
      `INSERT INTO donations (donor_id, hospital_id, donation_date, units_donated)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [donor_id, req.user.id, donation_date, units_donated]
    );

    // Update donor's last donation date and eligibility
    await client.query(
      `UPDATE donors 
       SET last_donation_date = $1,
           is_eligible = false,
           credits = credits + 10
       WHERE user_id = $2`,
      [donation_date, donor_id]
    );

    // Update hospital inventory (increase units)
    await client.query(
      `UPDATE blood_inventory 
       SET units = units + $1, last_updated = NOW()
       WHERE hospital_id = $2 AND blood_group = $3`,
      [units_donated, req.user.id, bloodGroup]
    );

    // Create notifications – both now include blood group
    // For donor
    await client.query(
      `INSERT INTO notifications (user_id, message, type)
       VALUES ($1, $2, $3)`,
      [
        donor_id,
        `Your donation of ${units_donated} unit(s) (${bloodGroup}) at ${req.user.name} on ${donation_date} was recorded. Thank you!`,
        'donation'
      ]
    );
    // For hospital
    await client.query(
      `INSERT INTO notifications (user_id, message, type)
       VALUES ($1, $2, $3)`,
      [
        req.user.id,
        `Donation of ${units_donated} unit(s) (${bloodGroup}) from donor ID ${donor_id} recorded.`,
        'donation'
      ]
    );

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Donation recorded successfully',
      donation_id: donationResult.rows[0].id
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  } finally {
    client.release();
  }
};



module.exports = {
  getHospitalProfile,
  updateHospitalProfile,
  getInventory,
  updateInventory,
  createRequest,
  getRequests,
  updateRequestStatus,
  getRequestMatches,
  recordDonation
};