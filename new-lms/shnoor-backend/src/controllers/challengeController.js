const pool = require('../config/db');

// --- 1. GET ALL CHALLENGES (With User Status) ---
exports.getAllChallenges = async (req, res) => {
    const { uid } = req.user;
    try {
        const query = `
      SELECT c.*, uc.status 
      FROM challenges c
      LEFT JOIN user_challenges uc ON c.challenge_id = uc.challenge_id AND uc.user_id = $1
      ORDER BY c.challenge_id ASC
    `;
        const result = await pool.query(query, [uid]);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};

// --- 2. GET CHALLENGE BY ID ---
exports.getChallengeById = async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query("SELECT * FROM challenges WHERE challenge_id = $1", [id]);
        if (result.rows.length === 0) return res.status(404).json({ error: "Challenge not found" });
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
};

// --- 3. SUBMIT CHALLENGE ---
exports.submitChallenge = async (req, res) => {
    const { uid } = req.user;
    const { id } = req.params;
    const { submission, status } = req.body; // status = 'Solved' or 'Attempted'

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        const query = `
      INSERT INTO user_challenges (user_id, challenge_id, status, submission, completed_at)
      VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
      ON CONFLICT (user_id, challenge_id)
      DO UPDATE SET status = EXCLUDED.status, submission = EXCLUDED.submission, completed_at = CURRENT_TIMESTAMP
    `;
        await client.query(query, [uid, id, status, submission]);

        // Award XP if first time solved? (Logic can be added here)
        if (status === 'Solved') {
            // Optional: Check if already solved to avoid double XP
            // For MVP, we just record it.
        }

        await client.query('COMMIT');
        res.json({ success: true });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: "Server error" });
    } finally {
        client.release();
    }
};
