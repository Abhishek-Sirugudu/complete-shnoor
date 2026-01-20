const admin = require('../config/firebase');
const pool = require('../config/db');

/**
 * Middleware to verify Firebase ID Token in HTTP headers
 * Usage: router.get('/protected-route', verifyToken, controller.action);
 */
const verifyToken = async (req, res, next) => {
  // 1. Check if Authorization header exists
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }

  // 2. Extract the token (Remove "Bearer " prefix)
  const token = authHeader.split(' ')[1];

  try {
    // 3. Verify token with Firebase (Checks signature, expiration, etc.)
    const decodedToken = await admin.auth().verifyIdToken(token);
    
    // 4. Attach Firebase info to request object
    req.user = decodedToken; 
    // req.user.uid is the most important field here

    // 5. (Production Step) Cross-reference with PostgreSQL
    // We fetch the SQL ID so we don't have to query it again in the controller.
    // This connects your "Auth User" (Firebase) to your "Data User" (Postgres)
    const dbUser = await pool.query(
      "SELECT user_id, role, account_status FROM users WHERE firebase_uid = $1", 
      [decodedToken.uid]
    );

    if (dbUser.rows.length > 0) {
      req.dbUser = dbUser.rows[0]; // Attach SQL data (e.g., req.dbUser.user_id)
      
      // OPTIONAL: Ban check
      // If user is suspended in DB, block request even if Firebase token is valid
      if (req.dbUser.account_status === 'suspended') {
        return res.status(403).json({ error: "Account Suspended" });
      }
    } else {
      // User is authenticated in Firebase but not in our DB yet.
      // This happens on the very first "Sync" call.
      req.dbUser = null; 
    }

    // 6. Pass control to the next function (the controller)
    next();

  } catch (error) {
    console.error("Token Verification Failed:", error.code);
    return res.status(403).json({ error: "Forbidden: Invalid or Expired Token" });
  }
};

module.exports = verifyToken;