const pool = require('../config/db');

/**
 * Middleware to verify Admin Role
 * Assumes verifyToken has already run and attached req.user
 */
exports.verifyAdmin = async (req, res, next) => {
    try {
        // 1. Check if verifyToken ran
        if (!req.user || !req.user.uid) {
            return res.status(401).json({ error: "Unauthorized: No user identifiers found" });
        }

        // 2. Check if dbUser is already attached (Optimization)
        let role = req.dbUser ? req.dbUser.role : null;

        // 3. If no dbUser, query the DB
        if (!role) {
            const result = await pool.query(
                "SELECT role FROM users WHERE firebase_uid = $1",
                [req.user.uid]
            );
            if (result.rows.length === 0) {
                return res.status(403).json({ error: "Forbidden: User not found in database" });
            }
            role = result.rows[0].role;
        }

        // 4. Verify Role
        if (role !== 'admin') {
            return res.status(403).json({ error: "Access Denied: Admins only" });
        }

        next();
    } catch (err) {
        console.error("verifyAdmin Error:", err);
        res.status(500).json({ error: "Server error during role verification" });
    }
};

/**
 * Middleware to verify Instructor Role
 */
exports.verifyInstructor = async (req, res, next) => {
    try {
        if (!req.user || !req.user.uid) return res.status(401).json({ error: "Unauthorized" });

        let role = req.dbUser ? req.dbUser.role : null;

        if (!role) {
            const result = await pool.query("SELECT role FROM users WHERE firebase_uid = $1", [req.user.uid]);
            if (result.rows.length === 0) return res.status(403).json({ error: "Forbidden" });
            role = result.rows[0].role;
        }

        // Allow Admins to act as Instructors? Usually yes for debugging, but let's be strict if needed.
        // For now, strict: instructor or admin.
        if (role !== 'instructor' && role !== 'admin') {
            return res.status(403).json({ error: "Access Denied: Instructors only" });
        }

        next();
    } catch (err) {
        console.error("verifyInstructor Error:", err);
        res.status(500).json({ error: "Server error" });
    }
};
