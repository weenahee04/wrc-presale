
const { db } = require('../config/firebase');

exports.getStats = async (req, res) => {
  try {
    const userId = req.user.uid; 
    if (!userId) return res.status(400).json({ error: "User ID missing" });

    // 1. Get User Profile (for balances)
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data() || {};

    // 2. Get Active Staking
    const stakeRef = db.collection('staking_positions');
    const stakeSnapshot = await stakeRef
      .where('userId', '==', userId)
      .where('status', '==', 'ACTIVE')
      .get();
    
    let stakedWrc = 0;
    stakeSnapshot.docs.forEach(doc => {
        stakedWrc += Number(doc.data().amountStaked || 0);
    });

    // 3. Return Real Data
    res.json({
      total_wrc: Number(userData.wrcBalance || 0),
      staked_wrc: stakedWrc,
      referral_usd: Number(userData.referralEarnings || 0),
      balance_usdt: Number(userData.usdtBalance || 0),
      total_sol_contributed: Number(userData.totalSolContributed || 0)
    });

  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};
