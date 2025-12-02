
const admin = require('firebase-admin');
const dotenv = require('dotenv');
const path = require('path');

// Load .env from backend directory
dotenv.config({ path: path.join(__dirname, '..', '.env') });

let db;
let auth;

try {
  if (!process.env.FIREBASE_SERVICE_ACCOUNT) {
    throw new Error('❌ FIREBASE_SERVICE_ACCOUNT is missing in .env file.');
  }

  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  }

  db = admin.firestore();
  auth = admin.auth();
  
  console.log('🔥 Firebase Firestore Connected Successfully');

} catch (error) {
  console.error('---------------------------------------------------');
  console.error('🔴 FIREBASE CONNECTION ERROR');
  console.error(error.message);
  console.error('Please download serviceAccountKey.json from Firebase Console');
  console.error('and set it as FIREBASE_SERVICE_ACCOUNT in backend/.env');
  console.error('---------------------------------------------------');
  process.exit(1); // Stop server if DB fails
}

module.exports = { db, auth, admin };
