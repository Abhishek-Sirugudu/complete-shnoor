const pool = require('../config/db');

// 1. Get Dashboard Stats (Safe Mode with Debugging)
exports.getDashboardStats = async (req, res) => {
  const client = await pool.connect();
  try {
    // A. Basic Counters
    const countsQuery = `
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM users WHERE account_status = 'pending') as pending_users,
        (SELECT COUNT(*) FROM users WHERE role = 'instructor' AND account_status = 'active') as active_instructors,
        (SELECT COUNT(*) FROM enrollments) as total_enrollments
    `;
    const countsRes = await client.query(countsQuery);
    const counts = countsRes.rows[0] || {};

    // B. Chart 1: Top Categories (Safe Cast)
    const categoriesQuery = `
        SELECT c.category, COUNT(e.enrollment_id)::int as value
        FROM courses c
        JOIN enrollments e ON c.course_id = e.course_id
        GROUP BY c.category
        ORDER BY value DESC
        LIMIT 5
    `;
    const catRes = await client.query(categoriesQuery);

    // C. Chart 2: Enrollments Last 7 Days (Filter NULLs)
    const activityQuery = `
        SELECT TO_CHAR(enrolled_at, 'Mon DD') as label, COUNT(*)::int as value
        FROM enrollments
        WHERE enrolled_at IS NOT NULL 
          AND enrolled_at >= NOW() - INTERVAL '7 days'
        GROUP BY label, DATE(enrolled_at)
        ORDER BY DATE(enrolled_at) ASC
    `;
    const actRes = await client.query(activityQuery);

    // D. Recent Activity Feed (Safe Union)
    // Note: We cast literals to text to ensure type matching in UNION
    const recentQuery = `
        (SELECT 'New User: ' || full_name as text, 'user'::text as type, created_at FROM users WHERE created_at IS NOT NULL ORDER BY created_at DESC LIMIT 3)
        UNION ALL
        (SELECT 'New Course: ' || title as text, 'course'::text as type, created_at FROM courses WHERE created_at IS NOT NULL ORDER BY created_at DESC LIMIT 3)
        ORDER BY created_at DESC
        LIMIT 5
    `;
    const recentRes = await client.query(recentQuery);

    // ✅ SEND RESPONSE
    res.json({
      stats: {
        totalUsers: parseInt(counts.total_users || 0),
        pendingUsers: parseInt(counts.pending_users || 0),
        activeInstructors: parseInt(counts.active_instructors || 0),
        totalEnrollments: parseInt(counts.total_enrollments || 0)
      },
      charts: {
        categories: catRes.rows || [],
        activity: actRes.rows || []
      },
      recentActivity: recentRes.rows || []
    });

  } catch (err) {
    // 🚨 LOG THE EXACT SQL ERROR TO TERMINAL
    console.error("❌ SQL ERROR in Admin Stats:", err.message);
    console.error("Detail:", err.detail);
    
    // Return empty data instead of crashing frontend
    res.json({
        stats: { totalUsers: 0, pendingUsers: 0, activeInstructors: 0, totalEnrollments: 0 },
        charts: { categories: [], activity: [] },
        recentActivity: []
    });
  } finally {
    client.release();
  }
};

// 2. Get All Users
exports.getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT user_id, firebase_uid, full_name, email, role, account_status, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching users:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};

// 3. Update User Status
exports.updateUserStatus = async (req, res) => {
  const { userId } = req.params; 
  const { account_status } = req.body;

  try {
    const result = await pool.query(
      "UPDATE users SET account_status = $1 WHERE firebase_uid = $2 OR user_id::text = $2 RETURNING *",
      [account_status, userId]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating user status:", err.message);
    res.status(500).json({ error: "Server error" });
  }
};