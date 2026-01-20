const pool = require('../config/db');

// --- 1. GET USER STATS (XP, Rank, Streak) ---
exports.getUserStats = async (req, res) => {
    const { uid } = req.user; // This is the Firebase UID (String)
    try {
        // ✅ FIX: Query using 'firebase_uid' instead of 'user_id'
        const userRes = await pool.query("SELECT * FROM users WHERE firebase_uid = $1", [uid]);
        
        // If user doesn't exist yet (rare race condition), return default 0 stats
        if (userRes.rows.length === 0) {
            return res.json({ xp: 0, rank: 'Novice', streak: 0 });
        }

        const user = userRes.rows[0];
        const now = new Date();
        const today = now.toISOString().split('T')[0];

        // Streak Logic
        let newStreak = user.streak_days || 0;
        let lastActive = user.last_active_date ? new Date(user.last_active_date).toISOString().split('T')[0] : null;

        if (lastActive !== today) {
            const yesterday = new Date(now);
            yesterday.setDate(now.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            if (lastActive === yesterdayStr) {
                newStreak += 1;
            } else {
                newStreak = 1; // Reset streak if they missed a day
            }

            // ✅ FIX: Update using 'firebase_uid'
            await pool.query("UPDATE users SET streak_days = $1, last_active_date = $2 WHERE firebase_uid = $3",
                [newStreak, today, uid]);
        }

        // Rank Logic
        const xp = user.xp || 0;
        let rank = 'Novice';
        if (xp >= 1000) rank = 'Master';
        else if (xp >= 500) rank = 'Scholar';
        else if (xp >= 100) rank = 'Apprentice';

        res.json({ xp, rank, streak: newStreak });
    } catch (err) {
        console.error("Get Stats Error:", err.message);
        res.status(500).json({ error: "Server error fetching stats" });
    }
};

// --- 2. AWARD XP (Internal or Admin) ---
exports.awardXP = async (req, res) => {
    const { uid } = req.user;
    const { amount, reason } = req.body;

    try {
        // ✅ FIX: Update using 'firebase_uid'
        await pool.query("UPDATE users SET xp = xp + $1 WHERE firebase_uid = $2", [amount, uid]);
        res.json({ success: true, message: `Awarded ${amount} XP` });
    } catch (err) {
        console.error("Award XP Error:", err.message);
        res.status(500).json({ error: "Server error awarding XP" });
    }
};

// --- 3. GET LEADERBOARD ---
exports.getLeaderboard = async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT full_name, xp,
       CASE 
         WHEN xp >= 1000 THEN 'Master'
         WHEN xp >= 500 THEN 'Scholar'
         WHEN xp >= 100 THEN 'Apprentice'
         ELSE 'Novice'
       END as rank
       FROM users 
       ORDER BY xp DESC 
       LIMIT 10`
        );
        res.json(result.rows);
    } catch (err) {
        console.error("Leaderboard Error:", err.message);
        res.status(500).json({ error: "Server error fetching leaderboard" });
    }
};

// --- 4. GET MY CERTIFICATES ---
exports.getMyCertificates = async (req, res) => {
    const { uid } = req.user;
    try {
        // ✅ FIX: Ensure this queries by the correct String ID column.
        // Assuming your 'certificates' table stores the firebase_uid in its 'user_id' column
        const result = await pool.query("SELECT * FROM certificates WHERE user_id = $1 ORDER BY created_at DESC", [uid]);
        res.json(result.rows);
    } catch (err) {
        console.error("Certificates Error:", err.message);
        res.status(500).json({ error: "Server error fetching certificates" });
    }
};