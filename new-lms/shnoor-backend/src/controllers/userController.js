const pool = require('../config/db');

exports.syncUser = async (req, res) => {
  const { firebase_uid, email, full_name, role } = req.body;

  if (!firebase_uid || !email) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    // Upsert: Create if new, Update if exists
    // We set default account_status to 'pending' for new users so Admins must approve them
    const query = `
      INSERT INTO users (firebase_uid, email, full_name, role, account_status)
      VALUES ($1, $2, $3, $4, 'pending')
      ON CONFLICT (firebase_uid) 
      DO UPDATE SET email = EXCLUDED.email, full_name = EXCLUDED.full_name
      RETURNING *;
    `;
    
    const result = await pool.query(query, [firebase_uid, email, full_name, role || 'student']);
    res.json(result.rows[0]);
    
  } catch (err) {
    console.error("Sync User Error:", err.message);
    res.status(500).json({ error: "Database error" });
  }
};