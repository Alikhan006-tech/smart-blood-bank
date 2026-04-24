const pool = require('../config/db');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (admin only)
const getAllUsers = async (req, res) => {
  try {
    const users = await pool.query(
      'SELECT id, email, role, name, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private (admin only)
const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if user exists
    const user = await pool.query('SELECT id FROM users WHERE id = $1', [id]);
    if (user.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Cascade delete will remove related records (donors/hospitals, etc.)
    await pool.query('DELETE FROM users WHERE id = $1', [id]);

    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get summary stats for admin dashboard
// @route   GET /api/admin/stats
// @access  Private (admin only)
const getStats = async (req, res) => {
  try {
    const totalUsers = await pool.query('SELECT COUNT(*) FROM users');
    const totalDonors = await pool.query('SELECT COUNT(*) FROM donors');
    const totalHospitals = await pool.query('SELECT COUNT(*) FROM hospitals');
    const totalRequests = await pool.query('SELECT COUNT(*) FROM requests');
    const pendingRequests = await pool.query('SELECT COUNT(*) FROM requests WHERE status = $1', ['pending']);
    const fulfilledRequests = await pool.query('SELECT COUNT(*) FROM requests WHERE status = $1', ['fulfilled']);
    const totalDonations = await pool.query('SELECT COUNT(*) FROM donations');
    const totalBloodUnits = await pool.query('SELECT SUM(units) FROM blood_inventory');

    res.json({
      totalUsers: parseInt(totalUsers.rows[0].count),
      totalDonors: parseInt(totalDonors.rows[0].count),
      totalHospitals: parseInt(totalHospitals.rows[0].count),
      totalRequests: parseInt(totalRequests.rows[0].count),
      pendingRequests: parseInt(pendingRequests.rows[0].count),
      fulfilledRequests: parseInt(fulfilledRequests.rows[0].count),
      totalDonations: parseInt(totalDonations.rows[0].count),
      totalBloodUnits: parseInt(totalBloodUnits.rows[0].sum) || 0,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getAllUsers, deleteUser, getStats };