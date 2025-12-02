const serverless = require('serverless-http');
const express = require('express');
const cors = require('cors');

// Firebase Admin
const admin = require('firebase-admin');

// Initialize Firebase
let firebaseError = null;
if (!admin.apps.length) {
  try {
    let serviceAccountJson = '';
    
    // Try Base64 encoded version first
    if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
      serviceAccountJson = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8');
    } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
    }
    
    if (serviceAccountJson) {
      const serviceAccount = JSON.parse(serviceAccountJson);
      if (serviceAccount.project_id) {
        admin.initializeApp({
          credential: admin.credential.cert(serviceAccount)
        });
        console.log('Firebase initialized successfully for project:', serviceAccount.project_id);
      } else {
        firebaseError = 'No project_id found in service account';
        console.log('Firebase not configured - running in demo mode');
      }
    } else {
      firebaseError = 'No Firebase credentials provided';
    }
  } catch (error) {
    firebaseError = error.message;
    console.error('Firebase init error:', error.message);
  }
}

const db = admin.apps.length ? admin.firestore() : null;

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'wrc-presale-secret-key-2025';
const jwt = require('jsonwebtoken');

// Auth Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// ============ ROUTES ============

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    firebase: db ? 'connected' : 'not configured',
    firebaseError: firebaseError,
    envSet: !!process.env.FIREBASE_SERVICE_ACCOUNT
  });
});

// Nonce storage (in-memory for serverless)
const nonceStore = new Map();

// Auth - Get Nonce
app.get('/api/auth/nonce/:address', (req, res) => {
  const { address } = req.params;
  const nonce = `Sign this message to authenticate with WRC Protocol: ${Date.now()}-${Math.random().toString(36).substring(7)}`;
  nonceStore.set(address, { nonce, timestamp: Date.now() });
  res.json({ nonce });
});

// Auth - Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { address, signature } = req.body;
    
    if (!address || !signature) {
      return res.status(400).json({ error: 'Address and signature required' });
    }
    
    const storedData = nonceStore.get(address);
    if (!storedData) {
      return res.status(400).json({ error: 'No nonce found. Please request a new nonce.' });
    }
    
    // For demo/testing - skip signature verification
    // In production, verify the signature using tweetnacl
    
    // Create or get user in Firestore
    if (db) {
      const userRef = db.collection('users').doc(address);
      const userDoc = await userRef.get();
      
      if (!userDoc.exists) {
        await userRef.set({
          walletAddress: address,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          wrcBalance: 0,
          totalPurchased: 0,
          referralCode: Math.random().toString(36).substring(2, 8).toUpperCase()
        });
      }
    }
    
    // Generate JWT
    const token = jwt.sign({ address }, JWT_SECRET, { expiresIn: '7d' });
    
    nonceStore.delete(address);
    
    res.json({ success: true, token });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// User Profile
app.get('/api/user/me', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    
    if (!db) {
      return res.json({
        walletAddress: address,
        wrcBalance: 0,
        totalPurchased: 0,
        referralCode: 'DEMO01'
      });
    }
    
    const userDoc = await db.collection('users').doc(address).get();
    
    if (!userDoc.exists) {
      return res.json({
        walletAddress: address,
        wrcBalance: 0,
        totalPurchased: 0,
        referralCode: Math.random().toString(36).substring(2, 8).toUpperCase()
      });
    }
    
    res.json(userDoc.data());
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Dashboard Stats (authenticated)
app.get('/api/dashboard/stats', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    
    if (!db) {
      return res.json({
        total_wrc: 0,
        staked_wrc: 0,
        referral_usd: 0,
        balance_usdt: 0,
        total_sol_contributed: 0
      });
    }
    
    const userDoc = await db.collection('users').doc(address).get();
    const userData = userDoc.exists ? userDoc.data() : {};
    
    res.json({
      total_wrc: userData.wrcBalance || 0,
      staked_wrc: userData.stakedBalance || 0,
      referral_usd: userData.referralEarnings || 0,
      balance_usdt: 0,
      total_sol_contributed: userData.totalSolContributed || 0
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to get dashboard stats' });
  }
});

// Presale Stats (public)
app.get('/api/presale/stats', async (req, res) => {
  try {
    const defaultStats = {
      totalSold: 0,
      totalRaised: 0,
      participants: 0,
      presaleGoal: 50000000,
      currentRate: 2000,
      minBuy: 0.1,
      maxBuy: 100
    };
    
    if (!db) {
      return res.json(defaultStats);
    }
    
    // Get config
    const configDoc = await db.collection('config').doc('presale').get();
    const config = configDoc.exists ? configDoc.data() : {};
    
    // Get aggregated stats
    const statsDoc = await db.collection('stats').doc('presale').get();
    const stats = statsDoc.exists ? statsDoc.data() : {};
    
    res.json({
      totalSold: stats.totalWrcSold || 0,
      totalRaised: stats.totalSolRaised || 0,
      participants: stats.uniqueBuyers || 0,
      presaleGoal: config.presaleGoal || 50000000,
      currentRate: config.currentRate || 2000,
      minBuy: config.minBuy || 0.1,
      maxBuy: config.maxBuy || 100
    });
  } catch (error) {
    console.error('Presale stats error:', error);
    res.status(500).json({ error: 'Failed to get presale stats' });
  }
});

// User Transactions
app.get('/api/transactions', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    
    if (!db) {
      return res.json([]);
    }
    
    const snapshot = await db.collection('transactions')
      .where('walletAddress', '==', address)
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();
    
    const transactions = [];
    snapshot.forEach(doc => {
      transactions.push({ id: doc.id, ...doc.data() });
    });
    
    res.json(transactions);
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ error: 'Failed to get transactions' });
  }
});

// Record Purchase
app.post('/api/transactions/purchase', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    const { txHash, solAmount, wrcAmount, referralCode, payoutWallet } = req.body;
    
    if (!db) {
      return res.json({ 
        success: true, 
        message: 'Demo mode - purchase recorded',
        wrcAmount 
      });
    }
    
    // Check duplicate
    const existingTx = await db.collection('transactions')
      .where('txHash', '==', txHash)
      .limit(1)
      .get();
    
    if (!existingTx.empty) {
      return res.status(400).json({ error: 'Transaction already processed' });
    }
    
    // Record transaction
    const txRef = await db.collection('transactions').add({
      walletAddress: address,
      payoutWallet: payoutWallet || address,
      txHash,
      type: 'Purchase',
      solAmount,
      wrcAmount,
      referralCode: referralCode || null,
      status: 'Verified',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    // Update user balance
    const userRef = db.collection('users').doc(address);
    await userRef.update({
      wrcBalance: admin.firestore.FieldValue.increment(wrcAmount),
      totalPurchased: admin.firestore.FieldValue.increment(wrcAmount)
    });
    
    // Update global stats
    const statsRef = db.collection('stats').doc('presale');
    await statsRef.set({
      totalWrcSold: admin.firestore.FieldValue.increment(wrcAmount),
      totalSolRaised: admin.firestore.FieldValue.increment(solAmount)
    }, { merge: true });
    
    // Handle referral commission (5%)
    if (referralCode) {
      const referrerSnapshot = await db.collection('users')
        .where('referralCode', '==', referralCode)
        .limit(1)
        .get();
      
      if (!referrerSnapshot.empty) {
        const referrerDoc = referrerSnapshot.docs[0];
        const commission = wrcAmount * 0.05;
        
        await referrerDoc.ref.update({
          wrcBalance: admin.firestore.FieldValue.increment(commission),
          referralEarnings: admin.firestore.FieldValue.increment(commission)
        });
        
        await db.collection('transactions').add({
          walletAddress: referrerDoc.id,
          type: 'ReferralCommission',
          wrcAmount: commission,
          fromUser: address,
          status: 'Verified',
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
      }
    }
    
    res.json({ 
      success: true, 
      transactionId: txRef.id,
      wrcAmount 
    });
  } catch (error) {
    console.error('Purchase error:', error);
    res.status(500).json({ error: 'Failed to record purchase' });
  }
});

// Referral Stats
app.get('/api/user/referral-stats', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    
    if (!db) {
      return res.json({
        referralCode: 'DEMO01',
        totalReferrals: 0,
        totalEarnings: 0,
        tier: 'BRONZE'
      });
    }
    
    const userDoc = await db.collection('users').doc(address).get();
    const userData = userDoc.exists ? userDoc.data() : {};
    
    // Count referrals
    const referralsSnapshot = await db.collection('users')
      .where('referredBy', '==', userData.referralCode || '')
      .get();
    
    const totalReferrals = referralsSnapshot.size;
    const totalEarnings = userData.referralEarnings || 0;
    
    // Calculate tier
    let tier = 'BRONZE';
    if (totalReferrals >= 50 || totalEarnings >= 50000) tier = 'DIAMOND';
    else if (totalReferrals >= 20 || totalEarnings >= 20000) tier = 'GOLD';
    else if (totalReferrals >= 5 || totalEarnings >= 5000) tier = 'SILVER';
    
    res.json({
      referralCode: userData.referralCode || 'NONE',
      totalReferrals,
      totalEarnings,
      tier
    });
  } catch (error) {
    console.error('Referral stats error:', error);
    res.status(500).json({ error: 'Failed to get referral stats' });
  }
});

// Admin Config (public read)
app.get('/api/admin/config', async (req, res) => {
  try {
    const defaultConfig = {
      currentRate: 2000,
      minBuy: 0.1,
      maxBuy: 100,
      presaleGoal: 50000000,
      bonusPercent: 5,
      referralPercent: 5,
      network: process.env.SOLANA_NETWORK || 'devnet', // ⚠️ Set SOLANA_NETWORK=mainnet-beta for production
      projectWallet: process.env.PROJECT_WALLET || 'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW'
    };
    
    if (!db) {
      return res.json(defaultConfig);
    }
    
    const configDoc = await db.collection('config').doc('presale').get();
    
    if (!configDoc.exists) {
      return res.json(defaultConfig);
    }
    
    res.json({ ...defaultConfig, ...configDoc.data() });
  } catch (error) {
    console.error('Get config error:', error);
    res.status(500).json({ error: 'Failed to get config' });
  }
});

// Admin Config Update (protected)
app.put('/api/admin/config', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    const adminWallets = [
      process.env.ADMIN_WALLET_1,
      'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW'
    ].filter(Boolean);
    
    if (!adminWallets.includes(address)) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const updates = req.body;
    const allowedFields = ['currentRate', 'minBuy', 'maxBuy', 'presaleGoal', 'bonusPercent', 
                          'referralPercent', 'isPaused', 'network', 'projectWallet'];
    
    const filteredUpdates = {};
    for (const key of allowedFields) {
      if (updates[key] !== undefined) {
        filteredUpdates[key] = updates[key];
      }
    }
    
    filteredUpdates.updatedAt = admin.firestore.FieldValue.serverTimestamp();
    filteredUpdates.updatedBy = address;
    
    if (!db) {
      return res.json({ success: true, config: filteredUpdates });
    }
    
    await db.collection('config').doc('presale').set(filteredUpdates, { merge: true });
    
    // Log admin action
    await db.collection('adminLogs').add({
      adminWallet: address,
      action: 'UPDATE_CONFIG',
      details: filteredUpdates,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    const updatedDoc = await db.collection('config').doc('presale').get();
    res.json({ success: true, config: updatedDoc.data() });
  } catch (error) {
    console.error('Update config error:', error);
    res.status(500).json({ error: 'Failed to update config' });
  }
});

// Admin Stats
app.get('/api/admin/stats', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    const adminWallets = [
      process.env.ADMIN_WALLET_1,
      'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW'
    ].filter(Boolean);
    
    if (!adminWallets.includes(address)) {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    if (!db) {
      return res.json({
        totalSolRaised: 0,
        totalWrcSold: 0,
        uniqueBuyers: 0,
        verifiedTransactions: 0,
        totalStaked: 0,
        totalReferralsPaid: 0
      });
    }
    
    const statsDoc = await db.collection('stats').doc('presale').get();
    const stats = statsDoc.exists ? statsDoc.data() : {};
    
    // Count unique buyers
    const usersSnapshot = await db.collection('users')
      .where('totalPurchased', '>', 0)
      .get();
    
    // Count verified transactions
    const txSnapshot = await db.collection('transactions')
      .where('status', '==', 'Verified')
      .where('type', '==', 'Purchase')
      .get();
    
    res.json({
      totalSolRaised: stats.totalSolRaised || 0,
      totalWrcSold: stats.totalWrcSold || 0,
      uniqueBuyers: usersSnapshot.size,
      verifiedTransactions: txSnapshot.size,
      totalStaked: stats.totalStaked || 0,
      totalReferralsPaid: stats.totalReferralsPaid || 0
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ error: 'Failed to get admin stats' });
  }
});

// User Notifications
app.get('/api/user/notifications', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    
    if (!db) {
      return res.json([]);
    }
    
    // Get user-specific and broadcast notifications
    const userNotifs = await db.collection('notifications')
      .where('walletAddress', '==', address)
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();
    
    const broadcastNotifs = await db.collection('notifications')
      .where('walletAddress', '==', null)
      .orderBy('createdAt', 'desc')
      .limit(10)
      .get();
    
    const notifications = [];
    userNotifs.forEach(doc => notifications.push({ id: doc.id, ...doc.data() }));
    broadcastNotifs.forEach(doc => notifications.push({ id: doc.id, ...doc.data() }));
    
    // Sort by date
    notifications.sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt);
      return dateB - dateA;
    });
    
    res.json(notifications.slice(0, 20));
  } catch (error) {
    console.error('Notifications error:', error);
    res.json([]);
  }
});

// Mark notification as read
app.put('/api/user/notifications/:id/read', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!db) {
      return res.json({ success: true });
    }
    
    await db.collection('notifications').doc(id).update({
      isRead: true,
      readAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Mark read error:', error);
    res.status(500).json({ error: 'Failed to mark as read' });
  }
});

// Staking - Get Positions
app.get('/api/staking/positions', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    
    if (!db) {
      return res.json({ positions: [], totalStaked: 0, totalRewards: 0, claimableRewards: 0 });
    }
    
    const snapshot = await db.collection('stakes')
      .where('walletAddress', '==', address)
      .where('status', '==', 'Active')
      .get();
    
    const positions = [];
    let totalStaked = 0;
    let totalRewards = 0;
    
    snapshot.forEach(doc => {
      const data = doc.data();
      const position = { id: doc.id, ...data };
      
      // Calculate current rewards
      const startDate = data.startDate?.toDate?.() || new Date(data.startDate);
      const now = new Date();
      const daysElapsed = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
      const dailyRate = (data.apy / 100) / 365;
      position.earnedRewards = Math.floor(data.amount * dailyRate * daysElapsed * 100) / 100;
      position.claimableRewards = position.earnedRewards - (data.claimedRewards || 0);
      
      positions.push(position);
      totalStaked += data.amount;
      totalRewards += position.earnedRewards;
    });
    
    res.json({ 
      positions, 
      totalStaked, 
      totalRewards: Math.floor(totalRewards * 100) / 100,
      claimableRewards: Math.floor((totalRewards - positions.reduce((sum, p) => sum + (p.claimedRewards || 0), 0)) * 100) / 100
    });
  } catch (error) {
    console.error('Get stakes error:', error);
    res.status(500).json({ error: 'Failed to get staking positions' });
  }
});

// Staking - Create Stake
app.post('/api/staking/stake', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    const { amount, lockPeriod } = req.body;
    
    // Validate lock period and get APY
    const apyMap = { 0: 4, 30: 8, 90: 12, 180: 25 };
    const apy = apyMap[lockPeriod];
    
    if (apy === undefined) {
      return res.status(400).json({ error: 'Invalid lock period. Use 0, 30, 90, or 180 days.' });
    }
    
    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid stake amount' });
    }
    
    if (!db) {
      return res.json({ 
        success: true, 
        stake: { id: 'demo', amount, lockPeriod, apy }
      });
    }
    
    // Check user balance
    const userDoc = await db.collection('users').doc(address).get();
    const userData = userDoc.exists ? userDoc.data() : {};
    
    if ((userData.wrcBalance || 0) < amount) {
      return res.status(400).json({ error: 'Insufficient WRC balance' });
    }
    
    // Calculate end date
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + lockPeriod * 24 * 60 * 60 * 1000);
    
    // Create stake
    const stakeRef = await db.collection('stakes').add({
      walletAddress: address,
      amount,
      lockPeriod,
      apy,
      status: 'Active',
      startDate: admin.firestore.FieldValue.serverTimestamp(),
      endDate: admin.firestore.Timestamp.fromDate(endDate),
      earnedRewards: 0,
      claimedRewards: 0,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    // Update user balance
    await db.collection('users').doc(address).update({
      wrcBalance: admin.firestore.FieldValue.increment(-amount),
      stakedBalance: admin.firestore.FieldValue.increment(amount)
    });
    
    // Record transaction
    await db.collection('transactions').add({
      walletAddress: address,
      type: 'Stake',
      amount,
      lockPeriod,
      apy,
      stakeId: stakeRef.id,
      status: 'Verified',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({ 
      success: true, 
      stake: { id: stakeRef.id, amount, lockPeriod, apy, endDate: endDate.toISOString() }
    });
  } catch (error) {
    console.error('Stake error:', error);
    res.status(500).json({ error: 'Failed to create stake' });
  }
});

// Staking - Unstake
app.post('/api/staking/unstake', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    const { stakeId } = req.body;
    
    if (!db) {
      return res.json({ success: true, unstaked: 0, rewards: 0 });
    }
    
    const stakeDoc = await db.collection('stakes').doc(stakeId).get();
    
    if (!stakeDoc.exists) {
      return res.status(404).json({ error: 'Stake not found' });
    }
    
    const stake = stakeDoc.data();
    
    if (stake.walletAddress !== address) {
      return res.status(403).json({ error: 'Not your stake' });
    }
    
    if (stake.status !== 'Active') {
      return res.status(400).json({ error: 'Stake is not active' });
    }
    
    // Check if lock period has passed
    const endDate = stake.endDate?.toDate?.() || new Date(stake.endDate);
    const now = new Date();
    let penalty = 0;
    
    if (now < endDate && stake.lockPeriod > 0) {
      // Early unstake - 10% penalty
      penalty = stake.amount * 0.1;
    }
    
    // Calculate final rewards
    const startDate = stake.startDate?.toDate?.() || new Date(stake.startDate);
    const daysElapsed = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
    const dailyRate = (stake.apy / 100) / 365;
    const totalRewards = Math.floor(stake.amount * dailyRate * daysElapsed * 100) / 100;
    const unclaimedRewards = totalRewards - (stake.claimedRewards || 0);
    
    const returnAmount = stake.amount - penalty + unclaimedRewards;
    
    // Update stake status
    await db.collection('stakes').doc(stakeId).update({
      status: 'Completed',
      completedAt: admin.firestore.FieldValue.serverTimestamp(),
      finalRewards: unclaimedRewards,
      penalty
    });
    
    // Update user balance
    await db.collection('users').doc(address).update({
      wrcBalance: admin.firestore.FieldValue.increment(returnAmount),
      stakedBalance: admin.firestore.FieldValue.increment(-stake.amount)
    });
    
    // Record transaction
    await db.collection('transactions').add({
      walletAddress: address,
      type: 'Unstake',
      amount: stake.amount,
      rewards: unclaimedRewards,
      penalty,
      stakeId,
      status: 'Verified',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({ 
      success: true, 
      unstaked: stake.amount,
      rewards: unclaimedRewards,
      penalty,
      totalReturned: returnAmount
    });
  } catch (error) {
    console.error('Unstake error:', error);
    res.status(500).json({ error: 'Failed to unstake' });
  }
});

// Staking - Claim Rewards
app.post('/api/staking/claim', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    const { stakeId } = req.body;
    
    if (!db) {
      return res.json({ success: true, claimed: 0 });
    }
    
    const stakeDoc = await db.collection('stakes').doc(stakeId).get();
    
    if (!stakeDoc.exists) {
      return res.status(404).json({ error: 'Stake not found' });
    }
    
    const stake = stakeDoc.data();
    
    if (stake.walletAddress !== address) {
      return res.status(403).json({ error: 'Not your stake' });
    }
    
    // Calculate claimable rewards
    const startDate = stake.startDate?.toDate?.() || new Date(stake.startDate);
    const now = new Date();
    const daysElapsed = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));
    const dailyRate = (stake.apy / 100) / 365;
    const totalRewards = Math.floor(stake.amount * dailyRate * daysElapsed * 100) / 100;
    const claimable = totalRewards - (stake.claimedRewards || 0);
    
    if (claimable <= 0) {
      return res.status(400).json({ error: 'No rewards to claim' });
    }
    
    // Update stake
    await db.collection('stakes').doc(stakeId).update({
      claimedRewards: admin.firestore.FieldValue.increment(claimable),
      lastClaimAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    // Update user balance
    await db.collection('users').doc(address).update({
      wrcBalance: admin.firestore.FieldValue.increment(claimable)
    });
    
    // Record transaction
    await db.collection('transactions').add({
      walletAddress: address,
      type: 'Claim',
      amount: claimable,
      stakeId,
      status: 'Verified',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({ success: true, claimed: claimable });
  } catch (error) {
    console.error('Claim error:', error);
    res.status(500).json({ error: 'Failed to claim rewards' });
  }
});

// Dashboard Presale Progress
app.get('/api/dashboard/presale-progress', async (req, res) => {
  try {
    const defaultProgress = {
      totalSolRaised: 0,
      totalWrcSold: 0,
      targetSol: 25000,
      progress: 0,
      participants: 0,
      wrcPrice: 0.0005,
      stage: 1
    };
    
    if (!db) {
      return res.json(defaultProgress);
    }
    
    const statsDoc = await db.collection('stats').doc('presale').get();
    const stats = statsDoc.exists ? statsDoc.data() : {};
    
    const configDoc = await db.collection('config').doc('presale').get();
    const config = configDoc.exists ? configDoc.data() : {};
    
    const targetSol = (config.presaleGoal || 50000000) / (config.currentRate || 2000);
    const progress = ((stats.totalSolRaised || 0) / targetSol) * 100;
    
    res.json({
      totalSolRaised: stats.totalSolRaised || 0,
      totalWrcSold: stats.totalWrcSold || 0,
      targetSol,
      progress: Math.min(progress, 100),
      participants: stats.uniqueBuyers || 0,
      wrcPrice: 1 / (config.currentRate || 2000),
      stage: config.currentStage || 1
    });
  } catch (error) {
    console.error('Presale progress error:', error);
    res.status(500).json({ error: 'Failed to get presale progress' });
  }
});

// Referral History
app.get('/api/user/referral-history', authenticateToken, async (req, res) => {
  try {
    const { address } = req.user;
    
    if (!db) {
      return res.json([]);
    }
    
    const userDoc = await db.collection('users').doc(address).get();
    const userData = userDoc.exists ? userDoc.data() : {};
    
    if (!userData.referralCode) {
      return res.json([]);
    }
    
    // Get referral commission transactions
    const commissions = await db.collection('transactions')
      .where('walletAddress', '==', address)
      .where('type', '==', 'ReferralCommission')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();
    
    const history = [];
    commissions.forEach(doc => {
      const data = doc.data();
      history.push({
        id: doc.id,
        user: data.fromUser ? `${data.fromUser.substring(0, 4)}...${data.fromUser.slice(-4)}` : 'Unknown',
        date: data.createdAt?.toDate?.().toISOString().split('T')[0] || 'N/A',
        amount: `${(data.wrcAmount / 0.05).toFixed(0)} WRC`,
        earn: `${data.wrcAmount.toFixed(0)} WRC`
      });
    });
    
    res.json(history);
  } catch (error) {
    console.error('Referral history error:', error);
    res.json([]);
  }
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found', path: req.path });
});

// Export handler
module.exports.handler = serverless(app);