const admin = require('firebase-admin');

// Refactored to use Environment Variables for Production Deployment
// We expect FIREBASE_SERVICE_ACCOUNT to be a JSON string of the credentials
if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
  console.error("❌ FATAL: FIREBASE_SERVICE_ACCOUNT environment variable is missing.");
  console.error("Please add the JSON content of serviceAccountKey.json to your environment variables.");
  process.exit(1);
}

let serviceAccount;

try {
  serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
} catch (error) {
  console.error("❌ FATAL: Failed to parse FIREBASE_SERVICE_ACCOUNT JSON.");
  console.error("Ensure the environment variable contains valid JSON string.");
  console.error(error.message);
  process.exit(1);
}

// Initialize the Admin SDK
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

console.log("🔥 Firebase Admin Initialized via Environment Variables");

module.exports = admin;