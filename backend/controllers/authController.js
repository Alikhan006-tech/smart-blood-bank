const bcrypt = require("bcrypt");
const pool = require("../config/db");
const generateToken = require("../utils/generateToken");

// @desc    Register a new user (donor or hospital)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { email, password, name, role, ...extra } = req.body;

  // Basic validation
  if (!email || !password || !name || !role) {
    return res
      .status(400)
      .json({ message: "Please provide all required fields" });
  }

  if (role !== "donor" && role !== "hospital") {
    return res.status(400).json({ message: "Role must be donor or hospital" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Check if user already exists
    const existingUser = await client.query(
      "SELECT id FROM users WHERE email = $1",
      [email],
    );
    if (existingUser.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Insert into users table
    const newUser = await client.query(
      "INSERT INTO users (email, password, role, name) VALUES ($1, $2, $3, $4) RETURNING id, email, role, name",
      [email, hashedPassword, role, name],
    );

    const userId = newUser.rows[0].id;

    if (role === "donor") {
      // Extra fields required for donor
      const {
        blood_group,
        city,
        phone,
        date_of_birth,
        weight,
        referrer_email,
      } = extra;
      if (!blood_group || !city || !phone) {
        await client.query("ROLLBACK");
        return res.status(400).json({
          message: "Blood group, city, and phone are required for donors",
        });
      }

      await client.query(
        `INSERT INTO donors (user_id, blood_group, city, phone, date_of_birth, weight)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          userId,
          blood_group,
          city,
          phone,
          date_of_birth || null,
          weight || null,
        ],
      );

      // Handle referral (only for donors)
      // Handle referral (only for donors)
      console.log("Referrer email received:", referrer_email);
      if (referrer_email) {
        // Case-insensitive email match
        const referrer = await client.query(
          "SELECT d.user_id FROM donors d JOIN users u ON d.user_id = u.id WHERE u.email ILIKE $1",
          [referrer_email],
        );
        console.log("Referrer query result:", referrer.rows);
        if (referrer.rows.length > 0) {
          const referrerId = referrer.rows[0].user_id;
          // Update new donor's referrer_id
          await client.query(
            "UPDATE donors SET referrer_id = $1 WHERE user_id = $2",
            [referrerId, userId],
          );
          // Give referrer +5 credits
          await client.query(
            "UPDATE donors SET credits = credits + 5 WHERE user_id = $1",
            [referrerId],
          );
          // Create notification for referrer
          await client.query(
            `INSERT INTO notifications (user_id, message, type)
       VALUES ($1, $2, $3)`,
            [
              referrerId,
              `You earned 5 credits for referring ${name}!`,
              "referral",
            ],
          );
          console.log("Referral processed successfully");
        } else {
          console.log("Referrer not found for email:", referrer_email);
        }
      }

      // Optionally initialize health score and eligibility (defaults already set)
    } else if (role === "hospital") {
      // Extra fields for hospital
      const { hospital_name, address, city, phone, registration_number } =
        extra;
      // Use hospital_name if provided, otherwise fallback to name (which is required)
      const finalName = hospital_name || name;
      if (!city || !phone) {
        await client.query("ROLLBACK");
        return res
          .status(400)
          .json({ message: "City and phone are required for hospitals" });
      }

      await client.query(
        `INSERT INTO hospitals (user_id, name, address, city, phone, registration_number)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          userId,
          finalName,
          address || null,
          city,
          phone,
          registration_number || null,
        ],
      );

      // Initialize blood inventory for all blood groups with 0 units
      const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
      for (const group of bloodGroups) {
        await client.query(
          "INSERT INTO blood_inventory (hospital_id, blood_group, units) VALUES ($1, $2, 0)",
          [userId, group],
        );
      }
    }

    await client.query("COMMIT");

    // Generate token
    const token = generateToken(userId, role);

    res.status(201).json({
      id: userId,
      name: newUser.rows[0].name,
      email: newUser.rows[0].email,
      role: newUser.rows[0].role,
      token,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error(error);
    res.status(500).json({ message: "Server error" });
  } finally {
    client.release();
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide email and password" });
  }

  try {
    // Find user by email
    const userResult = await pool.query(
      "SELECT id, email, password, role, name FROM users WHERE email = $1",
      [email],
    );

    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = userResult.rows[0];

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate token
    const token = generateToken(user.id, user.role);

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    // User is already attached by auth middleware
    const user = req.user;

    // Fetch additional details based on role
    let profile = { ...user };
    if (user.role === "donor") {
      const donorResult = await pool.query(
        `SELECT blood_group, city, phone, date_of_birth, weight, last_donation_date, 
                is_eligible, health_score, credits, referrer_id
         FROM donors WHERE user_id = $1`,
        [user.id],
      );
      if (donorResult.rows.length > 0) {
        profile = { ...profile, ...donorResult.rows[0] };
      }
    } else if (user.role === "hospital") {
      const hospitalResult = await pool.query(
        "SELECT name, address, city, phone, registration_number FROM hospitals WHERE user_id = $1",
        [user.id],
      );
      if (hospitalResult.rows.length > 0) {
        profile = { ...profile, ...hospitalResult.rows[0] };
      }
    }

    res.json(profile);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { registerUser, loginUser, getMe };
