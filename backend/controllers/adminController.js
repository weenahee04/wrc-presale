
const { db } = require('../config/firebase');

// List of admin wallet addresses (add your wallet here)
const ADMIN_WALLETS = [
  process.env.ADMIN_WALLET_1 || '',
  process.env.ADMIN_WALLET_2 || ''
].filter(Boolean);

// Check if user is admin
const isAdmin = (userId) => {
  return ADMIN_WALLETS.length === 0 || ADMIN_WALLETS.includes(userId);
};

// Get Presale Config
exports.getConfig = async (req, res) => {
  try {
    const doc = await db.collection('presale_config').doc('main').get();
    
    // Default values if config doesn't exist yet
    const defaults = {
      rate: 2000, // 1 SOL = 2000 WRC
      minBuy: 0.1,
      maxBuy: 100,
      projectWallet: process.env.PROJECT_WALLET || "",
      isActive: true,
      bonusPercent: 5,
      network: 'devnet' // 'devnet' or 'mainnet-beta'
    };

    if (!doc.exists) {
      return res.json(defaults);
    }
    
    // Merge defaults with saved config to ensure all fields exist
    res.json({ ...defaults, ...doc.data() });
  } catch (error) {
    console.error("Get Config Error:", error);
    res.status(500).json({ error: "Failed to fetch config" });
  }
};

// Update Config (Admin Only)
exports.updateConfig = async (req, res) => {
  try {
    const userId = req.user.uid;
    
    // Check admin permission
    if (!isAdmin(userId)) {
      return res.status(403).json({ error: "Admin access required" });
    }

    const data = req.body;
    
    // Basic validation
    if (!data.projectWallet || data.projectWallet.length < 32) {
      return res.status(400).json({ error: "Valid project wallet address required" });
    }
    if (!data.rate || data.rate < 1) {
      return res.status(400).json({ error: "Rate must be at least 1" });
    }

    await db.collection('presale_config').doc('main').set({
      rate: Number(data.rate),
      minBuy: Number(data.minBuy) || 0.1,
      maxBuy: Number(data.maxBuy) || 100,
      bonusPercent: Number(data.bonusPercent) || 5,
      projectWallet: data.projectWallet,
      isActive: Boolean(data.isActive),
      network: data.network || 'devnet',
      updatedAt: new Date().toISOString(),
      updatedBy: userId
    }, { merge: true });

    res.json({ success: true, message: "Configuration updated" });
  } catch (error) {
    console.error("Update Config Error:", error);
    res.status(500).json({ error: "Failed to update config" });
  }
};

// Get Presale Statistics (Admin)
exports.getPresaleStats = async (req, res) => {
  try {
    const userId = req.user.uid;
    if (!isAdmin(userId)) {
      return res.status(403).json({ error: "Admin access required" });
    }

    // Fetch all verified purchases
    const snapshot = await db.collection('transactions')
      .where('type', '==', 'Buy')
      .get();

    let totalSol = 0;
    let totalWrc = 0;
    let verifiedCount = 0;
    let demoCount = 0;
    const uniqueBuyers = new Set();

    snapshot.docs.forEach(doc => {
      const data = doc.data();
      totalSol += Number(data.solAmount) || 0;
      totalWrc += Number(data.amount) || 0;
      uniqueBuyers.add(data.payoutWallet || data.userId);
      
      if (data.status === 'Verified') verifiedCount++;
      if (data.status === 'Demo') demoCount++;
    });

    res.json({
      totalSolRaised: totalSol,
      totalWrcSold: totalWrc,
      totalTransactions: snapshot.size,
      verifiedTransactions: verifiedCount,
      demoTransactions: demoCount,
      uniqueBuyers: uniqueBuyers.size
    });
  } catch (error) {
    console.error("Stats Error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};

// Get Public Presale Progress (no admin required)
exports.getPublicStats = async (req, res) => {
  try {
    // Fetch presale config for target
    const configDoc = await db.collection('presale_config').doc('main').get();
    const config = configDoc.exists ? configDoc.data() : {};
    const targetSol = config.targetSol || 5000;
    const wrcPrice = config.wrcPrice || 0.0005; // Price per WRC in USD

    // Fetch all purchases
    const snapshot = await db.collection('transactions')
      .where('type', '==', 'Buy')
      .get();

    let totalSol = 0;
    let totalWrc = 0;
    const uniqueBuyers = new Set();

    snapshot.docs.forEach(doc => {
      const data = doc.data();
      if (data.status === 'Verified' || data.status === 'Demo') {
        totalSol += Number(data.solAmount) || 0;
        totalWrc += Number(data.amount) || 0;
        uniqueBuyers.add(data.payoutWallet || data.userId);
      }
    });

    const progress = Math.min((totalSol / targetSol) * 100, 100);

    res.json({
      totalSolRaised: totalSol,
      totalWrcSold: totalWrc,
      targetSol: targetSol,
      progress: progress,
      participants: uniqueBuyers.size,
      wrcPrice: wrcPrice,
      stage: progress < 33 ? 1 : progress < 66 ? 2 : 3
    });
  } catch (error) {
    console.error("Public Stats Error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};

// Export Purchases (CSV) - For Token Distribution
exports.exportPurchases = async (req, res) => {
  try {
    const userId = req.user.uid;
    if (!isAdmin(userId)) {
      return res.status(403).json({ error: "Admin access required" });
    }

    // Fetch all Buy transactions (only verified for real distribution)
    const snapshot = await db.collection('transactions')
      .where('type', '==', 'Buy')
      .where('status', '==', 'Verified') // Only verified on-chain transactions
      .get();

    // Aggregate by Payout Wallet
    const aggregation = {};

    snapshot.docs.forEach(doc => {
        const data = doc.data();
        // Use payoutWallet if set, otherwise fallback to payment wallet (userId)
        const payout = data.payoutWallet || data.userId; 
        
        const solVal = Number(data.solAmount) || 0;
        const wrcVal = Number(data.amount) || 0;

        if (!aggregation[payout]) {
            aggregation[payout] = {
                wrcTotal: 0,
                solTotal: 0,
                txCount: 0,
                lastPurchase: ''
            };
        }
        
        aggregation[payout].wrcTotal += wrcVal;
        aggregation[payout].solTotal += solVal;
        aggregation[payout].txCount += 1;
        
        // Track most recent purchase
        if (!aggregation[payout].lastPurchase || data.createdAt > aggregation[payout].lastPurchase) {
          aggregation[payout].lastPurchase = data.createdAt;
        }
    });

    // Generate CSV Content (Compatible with Solana multi-sender tools)
    let csv = 'wallet_address,wrc_amount,sol_contributed,purchase_count,last_purchase\n';
    
    for (const [wallet, data] of Object.entries(aggregation)) {
        csv += `${wallet},${data.wrcTotal.toFixed(2)},${data.solTotal.toFixed(4)},${data.txCount},${data.lastPurchase}\n`;
    }

    // Send as file download
    res.header('Content-Type', 'text/csv');
    res.attachment(`wrc_distribution_${new Date().toISOString().split('T')[0]}.csv`);
    return res.send(csv);

  } catch (error) {
    console.error("Export Error:", error);
    res.status(500).json({ error: "Export failed" });
  }
};

// Export All Purchases (Including Demo - for full records)
exports.exportAllPurchases = async (req, res) => {
  try {
    const userId = req.user.uid;
    if (!isAdmin(userId)) {
      return res.status(403).json({ error: "Admin access required" });
    }

    const snapshot = await db.collection('transactions')
      .where('type', '==', 'Buy')
      .orderBy('createdAt', 'desc')
      .get();

    let csv = 'tx_hash,payout_wallet,payment_wallet,sol_amount,wrc_amount,status,rate_used,created_at\n';
    
    snapshot.docs.forEach(doc => {
      const d = doc.data();
      csv += `${d.hash},${d.payoutWallet || d.userId},${d.userId},${d.solAmount},${d.amount},${d.status},${d.rateUsed},${d.createdAt}\n`;
    });

    res.header('Content-Type', 'text/csv');
    res.attachment(`wrc_all_purchases_${new Date().toISOString().split('T')[0]}.csv`);
    return res.send(csv);

  } catch (error) {
    console.error("Export Error:", error);
    res.status(500).json({ error: "Export failed" });
  }
};
