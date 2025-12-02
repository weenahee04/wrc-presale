
const { db } = require('../config/firebase');
const jwt = require('jsonwebtoken');
const bs58 = require('bs58');
const nacl = require('tweetnacl');
const { JWT_SECRET } = require('../middleware/auth');

// 1. Generate Nonce (Challenge)
exports.getNonce = async (req, res) => {
  try {
    const { address } = req.params;
    if (!address) return res.status(400).json({ error: "Address required" });

    const userId = address; // Solana addresses are case-sensitive, usually kept as is
    
    // Generate a random nonce
    const nonce = `Sign this message to login to WRC Protocol: ${Math.floor(Math.random() * 1000000)}`;
    
    const userRef = db.collection('users').doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      // Temporary placeholder for new users
      await userRef.set({
        walletAddress: userId,
        nonce: nonce,
        createdAt: new Date().toISOString()
      }, { merge: true });
    } else {
      // Update existing user nonce
      await userRef.update({ nonce: nonce });
    }

    res.json({ nonce });
  } catch (error) {
    console.error("Nonce Error:", error);
    res.status(500).json({ error: "Failed to generate nonce" });
  }
};

// 2. Verify Signature & Login (Solana Ed25519)
exports.login = async (req, res) => {
  try {
    const { address, signature } = req.body;
    
    if (!address || !signature) {
      return res.status(400).json({ error: "Address and signature required" });
    }

    const userId = address;
    const userRef = db.collection('users').doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ error: "User not found. Request nonce first." });
    }

    const userData = userSnap.data();
    const nonce = userData.nonce;

    if (!nonce) {
      return res.status(400).json({ error: "No nonce found. Please request nonce again." });
    }

    // Verify Signature using TweetNaCl (Solana Standard)
    try {
      const messageBytes = new TextEncoder().encode(nonce);
      const signatureBytes = bs58.decode(signature);
      const publicKeyBytes = bs58.decode(address);

      const isValid = nacl.sign.detached.verify(
        messageBytes,
        signatureBytes,
        publicKeyBytes
      );

      if (!isValid) {
        return res.status(401).json({ error: "Invalid signature" });
      }

    } catch (e) {
      console.error("Sig Verification Error", e);
      return res.status(400).json({ error: "Signature verification failed format" });
    }

    // Initialize full profile if this is first real login
    if (!userData.displayName) {
        await userRef.update({
            displayName: `User-${userId.substring(0, 6)}`,
            email: "",
            tierLevel: "BRONZE",
            kycStatus: "NONE",
            referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
            nonce: null // Clear nonce
        });
    } else {
        // Clear nonce
        await userRef.update({ nonce: null });
    }

    // Generate JWT
    const token = jwt.sign(
      { uid: userId, role: 'user' },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ 
      success: true, 
      token, 
      user: {
        walletAddress: userId,
        tierLevel: userData.tierLevel || "BRONZE"
      } 
    });

  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Authentication failed" });
  }
};

// 3. Get Current User Profile (Protected)
exports.getProfile = async (req, res) => {
  try {
    // req.user comes from JWT middleware
    const userId = req.user.uid;
    const userRef = db.collection('users').doc(userId);
    const doc = await userRef.get();
    
    if (!doc.exists) {
      return res.status(404).json({ error: "User not found" });
    }

    // Don't send internal fields like nonce
    const { nonce, ...safeData } = doc.data();
    res.json(safeData);
  } catch (error) {
    res.status(500).json({ error: "Profile fetch failed" });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.uid; // From Token
    const data = req.body;
    
    // Validation
    if (!data.displayName || data.displayName.trim().length < 3) {
      return res.status(400).json({ error: "Display name must be at least 3 characters" });
    }
    
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return res.status(400).json({ error: "Invalid email address format" });
    }

    // Security: prevent updating sensitive fields directly
    const safeUpdate = {
      displayName: data.displayName,
      email: data.email
    };

    const userRef = db.collection('users').doc(userId);
    await userRef.update(safeUpdate);
    
    res.json({ success: true, message: "Profile updated successfully" });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({ error: "Failed to update profile" });
  }
};
