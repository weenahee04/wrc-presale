
const { db } = require('../config/firebase');

exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.uid;
    
    const snapshot = await db.collection('notifications')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    const notifications = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(notifications);
  } catch (error) {
    console.error("Notif Error:", error);
    res.json([]); // Return empty array on error/empty
  }
};

exports.getReferrals = async (req, res) => {
  try {
    const userId = req.user.uid;
    
    // 1. Get Current User Data
    const userRef = db.collection('users').doc(userId);
    const userDoc = await userRef.get();
    
    if (!userDoc.exists) return res.status(404).json({ error: "User not found" });
    
    let userData = userDoc.data();
    let myCode = userData.referralCode;

    // Generate referral code if missing
    if (!myCode) {
        myCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        await userRef.update({ referralCode: myCode });
    }

    // 2. Find users referred by me
    const referralsSnapshot = await db.collection('users')
      .where('referredBy', '==', myCode)
      .get();

    let totalRefEarnings = 0;
    const history = [];

    // 3. Calculate Earnings from Transaction History
    // For each referred user, sum their 'Buy' transactions to calculate commission
    for (const doc of referralsSnapshot.docs) {
        const refUser = doc.data();
        const refUserId = doc.id;

        const txSnapshot = await db.collection('transactions')
            .where('userId', '==', refUserId)
            .where('type', '==', 'Buy')
            .get();

        let userTotalBuy = 0;
        txSnapshot.forEach(tx => {
            const txData = tx.data();
            userTotalBuy += Number(txData.amount || 0);
        });

        if (userTotalBuy > 0) {
            const commission = userTotalBuy * 0.05; // 5% Commission
            totalRefEarnings += commission;

            history.push({
                id: doc.id,
                // Safe access to walletAddress to prevent backend crashes
                user: refUser.walletAddress 
                    ? `${refUser.walletAddress.substring(0, 6)}...${refUser.walletAddress.slice(-4)}` 
                    : 'Unknown User',
                date: refUser.createdAt ? new Date(refUser.createdAt).toISOString().split('T')[0] : 'N/A',
                amount: `${userTotalBuy.toLocaleString()} WRC`,
                earn: `${commission.toLocaleString()} WRC`
            });
        }
    }

    // 4. Dynamic Tier Calculation
    let tier = 'BRONZE';
    const referralCount = referralsSnapshot.size;
    
    // Tier Thresholds:
    // DIAMOND: 50+ referrals OR 100,000+ WRC earned
    // GOLD: 20+ referrals OR 25,000+ WRC earned
    // SILVER: 5+ referrals OR 5,000+ WRC earned
    
    if (referralCount >= 50 || totalRefEarnings >= 100000) {
        tier = 'DIAMOND';
    } else if (referralCount >= 20 || totalRefEarnings >= 25000) {
        tier = 'GOLD';
    } else if (referralCount >= 5 || totalRefEarnings >= 5000) {
        tier = 'SILVER';
    }

    // Update user tier if changed
    if (tier !== userData.tierLevel) {
        await userRef.update({ tierLevel: tier });
    }

    // Update total earnings in DB for caching
    if (totalRefEarnings !== userData.referralEarnings) {
        await userRef.update({ referralEarnings: totalRefEarnings });
    }

    const referralStats = {
      totalReferred: referralCount,
      totalEarned: totalRefEarnings,
      referralCode: myCode,
      tier: tier,
      history: history
    };

    res.json(referralStats);
  } catch (error) {
    console.error("Referral Error:", error);
    res.status(500).json({ error: "Failed to fetch referral data" });
  }
};
