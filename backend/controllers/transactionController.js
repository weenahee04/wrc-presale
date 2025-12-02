
const { db, admin } = require('../config/firebase');
const solanaWeb3 = require('@solana/web3.js');

// Solana RPC Connection - Use mainnet-beta for production
const SOLANA_RPC = process.env.SOLANA_RPC_URL || 'https://api.devnet.solana.com';
const connection = new solanaWeb3.Connection(SOLANA_RPC, 'confirmed');

/**
 * Verify Solana Transaction On-Chain
 * - Checks tx exists and is confirmed
 * - Validates sender, recipient, and amount
 */
async function verifySolanaTransaction(txHash, expectedSender, expectedRecipient, expectedAmountSol) {
  try {
    // 1. Fetch transaction from Solana
    const txInfo = await connection.getTransaction(txHash, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0
    });

    if (!txInfo) {
      return { valid: false, error: 'Transaction not found on Solana network. Please wait for confirmation.' };
    }

    if (txInfo.meta?.err) {
      return { valid: false, error: 'Transaction failed on-chain' };
    }

    // 2. Parse transaction details
    const message = txInfo.transaction.message;
    const accountKeys = message.staticAccountKeys || message.accountKeys;
    
    // Get pre and post balances to calculate transfer amount
    const preBalances = txInfo.meta.preBalances;
    const postBalances = txInfo.meta.postBalances;

    // Find sender (first account that lost SOL)
    let senderIndex = -1;
    let receiverIndex = -1;
    let transferAmount = 0;

    for (let i = 0; i < accountKeys.length; i++) {
      const diff = preBalances[i] - postBalances[i];
      if (diff > 0 && senderIndex === -1) {
        senderIndex = i;
        // Transfer = diff minus fees (last account pays fee)
        transferAmount = diff - (i === 0 ? (txInfo.meta.fee || 5000) : 0);
      }
    }

    // Find receiver (account that gained SOL)
    for (let i = 0; i < accountKeys.length; i++) {
      const diff = postBalances[i] - preBalances[i];
      if (diff > 0) {
        receiverIndex = i;
        transferAmount = diff; // More accurate
        break;
      }
    }

    if (senderIndex === -1 || receiverIndex === -1) {
      return { valid: false, error: 'Could not parse transaction transfers' };
    }

    const sender = accountKeys[senderIndex].toBase58();
    const receiver = accountKeys[receiverIndex].toBase58();
    const amountLamports = transferAmount;
    const amountSol = amountLamports / solanaWeb3.LAMPORTS_PER_SOL;

    // 3. Validate sender
    if (sender.toLowerCase() !== expectedSender.toLowerCase()) {
      return { valid: false, error: `Sender mismatch. Expected ${expectedSender.substring(0,8)}..., got ${sender.substring(0,8)}...` };
    }

    // 4. Validate recipient (project wallet)
    if (receiver.toLowerCase() !== expectedRecipient.toLowerCase()) {
      return { valid: false, error: `Recipient mismatch. Expected project wallet ${expectedRecipient.substring(0,8)}..., got ${receiver.substring(0,8)}...` };
    }

    // 5. Validate amount (allow 1% tolerance for fees)
    const tolerance = expectedAmountSol * 0.01;
    if (Math.abs(amountSol - expectedAmountSol) > tolerance) {
      return { valid: false, error: `Amount mismatch. Expected ${expectedAmountSol} SOL, got ${amountSol.toFixed(4)} SOL` };
    }

    return { 
      valid: true, 
      confirmedAmount: amountSol,
      sender,
      receiver,
      slot: txInfo.slot,
      blockTime: txInfo.blockTime
    };

  } catch (error) {
    console.error('Solana verification error:', error);
    return { valid: false, error: `Verification failed: ${error.message}` };
  }
}

exports.getRecent = async (req, res) => {
  try {
    const userId = req.user.uid;

    // Simple query without compound index requirement
    const snapshot = await db.collection('transactions')
      .where('userId', '==', userId)
      .limit(20)
      .get();

    // Sort in memory
    const txs = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10);

    console.log(`📜 Fetched ${txs.length} transactions for user ${userId.substring(0, 8)}...`);
    res.json(txs);
  } catch (error) {
    console.error("getRecent error:", error);
    res.json([]);
  }
};

exports.submitBuy = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { txHash, amountSol, payoutWallet, referralCode } = req.body; 

    // 1. Validate inputs
    if (!txHash) return res.status(400).json({ error: "Transaction hash is required" });
    if (!amountSol || amountSol <= 0) return res.status(400).json({ error: "Invalid amount" });

    // 2. Check for duplicate transaction (IMPORTANT: Prevent double-spending)
    const existingTx = await db.collection('transactions')
      .where('hash', '==', txHash)
      .limit(1)
      .get();
    
    if (!existingTx.empty) {
      return res.status(400).json({ error: "This transaction has already been processed" });
    }

    // 3. Fetch Active Presale Config
    const configDoc = await db.collection('presale_config').doc('main').get();
    const defaultConfig = { 
      rate: 2000, 
      minBuy: 0.01, 
      projectWallet: process.env.PROJECT_WALLET || "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW" 
    };
    const config = configDoc.exists ? { ...defaultConfig, ...configDoc.data() } : defaultConfig;

    // 4. Validate Constraints
    if (amountSol < (config.minBuy || 0.01)) {
      return res.status(400).json({ error: `Minimum buy is ${config.minBuy} SOL` });
    }

    // 5. Skip verification for demo transactions, verify real ones
    const isDemo = txHash.startsWith('demo_tx_');
    let verificationResult = { valid: true, confirmedAmount: amountSol };

    if (!isDemo) {
      // Validate Solana tx hash format
      const isSolanaFormat = /^[1-9A-HJ-NP-Za-km-z]{32,90}$/.test(txHash);
      if (!isSolanaFormat) {
        return res.status(400).json({ error: "Invalid Solana transaction hash format" });
      }

      // Verify transaction on-chain
      if (!config.projectWallet) {
        return res.status(500).json({ error: "Project wallet not configured. Contact admin." });
      }

      // Skip verification if sender = recipient (testing with same wallet)
      if (userId === config.projectWallet) {
        console.log(`⚠️ Self-transfer detected (testing mode) - skipping verification`);
        verificationResult = { valid: true, confirmedAmount: amountSol, selfTransfer: true };
      } else {
        console.log(`🔍 Verifying tx: ${txHash.substring(0, 20)}...`);
        verificationResult = await verifySolanaTransaction(
          txHash,
          userId,  // Expected sender (user's wallet)
          config.projectWallet,  // Expected recipient (project wallet)
          amountSol
        );

        if (!verificationResult.valid) {
          console.log(`❌ Verification failed: ${verificationResult.error}`);
          return res.status(400).json({ error: verificationResult.error });
        }
      }

      console.log(`✅ Verified! Amount: ${verificationResult.confirmedAmount} SOL`);
    }

    // 6. Calculate WRC Amount based on Dynamic Rate
    const confirmedSol = verificationResult.confirmedAmount || amountSol;
    const amountWrc = confirmedSol * (config.rate || 2000);
    const bonus = amountWrc * 0.05; // 5% bonus
    const totalWrc = amountWrc + bonus;

    // 7. Database Writes (Atomic Transaction)
    const userRef = db.collection('users').doc(userId);
    const txRef = db.collection('transactions').doc();

    await db.runTransaction(async (t) => {
      const userDoc = await t.get(userRef);
      if (!userDoc.exists) {
        throw new Error("User does not exist");
      }

      const userData = userDoc.data();
      const currentWrc = Number(userData.wrcBalance || 0);
      const currentTotalSol = Number(userData.totalSolContributed || 0);
      
      // Update referredBy if referral code provided and not already set
      const updateData = {
        wrcBalance: currentWrc + totalWrc,
        totalSolContributed: currentTotalSol + confirmedSol,
        lastPurchaseAt: new Date().toISOString()
      };
      
      if (referralCode && !userData.referredBy) {
        updateData.referredBy = referralCode.toUpperCase();
      }
      
      t.update(userRef, updateData);

      // Create Transaction Record with verification details
      t.set(txRef, {
        userId: userId, // Payment Wallet
        payoutWallet: payoutWallet || userId, // Target wallet for distribution
        referralCode: referralCode || null,
        type: 'Buy',
        asset: 'WRC',
        amount: totalWrc,
        baseAmount: amountWrc,
        bonusAmount: bonus,
        solAmount: confirmedSol,
        value: `${confirmedSol} SOL`,
        status: isDemo ? 'Demo' : 'Verified',
        hash: txHash,
        createdAt: new Date().toISOString(),
        rateUsed: config.rate,
        projectWalletUsed: config.projectWallet,
        verificationSlot: verificationResult.slot || null,
        verifiedAt: isDemo ? null : new Date().toISOString()
      });

      // Credit referral commission if referral code provided
      if (referralCode) {
        const referrerQuery = await db.collection('users')
          .where('referralCode', '==', referralCode.toUpperCase())
          .limit(1)
          .get();
        
        if (!referrerQuery.empty) {
          const referrerDoc = referrerQuery.docs[0];
          const referrerRef = db.collection('users').doc(referrerDoc.id);
          const referrerData = referrerDoc.data();
          
          // 5% referral commission on WRC amount
          const commission = Math.floor(totalWrc * 0.05);
          const currentReferralEarnings = Number(referrerData.referralEarnings || 0);
          const currentReferralCount = Number(referrerData.referralCount || 0);
          
          t.update(referrerRef, {
            wrcBalance: Number(referrerData.wrcBalance || 0) + commission,
            referralEarnings: currentReferralEarnings + commission,
            referralCount: currentReferralCount + 1
          });

          // Create referral commission transaction record
          const commissionTxRef = db.collection('transactions').doc();
          t.set(commissionTxRef, {
            userId: referrerDoc.id,
            type: 'ReferralCommission',
            asset: 'WRC',
            amount: commission,
            fromUser: userId,
            originalPurchase: totalWrc,
            status: 'Verified',
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    res.json({ 
      success: true, 
      message: "Purchase recorded successfully", 
      wrcAllocated: totalWrc,
      solConfirmed: confirmedSol,
      verified: !isDemo
    });
  } catch (error) {
    console.error("Buy Error:", error);
    res.status(500).json({ error: error.message || "Failed to process transaction" });
  }
};

exports.getPositions = async (req, res) => {
  try {
    const userId = req.user.uid;
    const snapshot = await db.collection('staking_positions')
      .where('userId', '==', userId)
      .where('status', '==', 'ACTIVE')
      .get();

    const positions = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    res.json(positions);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch positions" });
  }
};

exports.stake = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { amount, lockPeriodDays, txHash } = req.body;

    if (amount <= 0) return res.status(400).json({ error: "Invalid amount" });

    const userRef = db.collection('users').doc(userId);
    const posRef = db.collection('staking_positions').doc();
    const txRef = db.collection('transactions').doc();

    await db.runTransaction(async (t) => {
        const userDoc = await t.get(userRef);
        const userData = userDoc.data();
        const currentWrc = Number(userData.wrcBalance || 0);

        if (currentWrc < amount) {
            throw new Error("Insufficient WRC balance to stake");
        }

        // Deduct Balance
        t.update(userRef, {
            wrcBalance: currentWrc - Number(amount)
        });

        // Create Position
        const unlockDate = new Date();
        unlockDate.setDate(unlockDate.getDate() + lockPeriodDays);

        t.set(posRef, {
            userId,
            amountStaked: amount,
            lockPeriodDays,
            unlockDate: unlockDate.toISOString(),
            status: 'ACTIVE',
            createdAt: new Date().toISOString(),
            apySnapshot: lockPeriodDays === 180 ? 25 : 12 // simplified
        });

        // Log Tx
        t.set(txRef, {
            userId,
            type: 'Stake',
            asset: 'WRC',
            amount: amount,
            value: 'Locked',
            status: 'Completed',
            hash: txHash,
            createdAt: new Date().toISOString()
        });
    });

    res.json({ success: true });
  } catch (error) {
    console.error("Stake Error:", error);
    res.status(400).json({ error: error.message });
  }
};

exports.unstake = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { amount } = req.body;

    // Simple Unstake Logic for Phase 1
    const userRef = db.collection('users').doc(userId);
    
    // 1. Find eligible positions
    const snapshot = await db.collection('staking_positions')
      .where('userId', '==', userId)
      .where('status', '==', 'ACTIVE')
      .orderBy('createdAt', 'asc')
      .get();

    if (snapshot.empty) return res.status(400).json({ error: "No staked positions" });

    let remaining = Number(amount);
    let totalUnstaked = 0;
    const batch = db.batch();

    for (const doc of snapshot.docs) {
        if (remaining <= 0) break;
        const data = doc.data();
        const available = Number(data.amountStaked);

        if (available <= remaining) {
            batch.update(doc.ref, { status: 'UNSTAKED' });
            remaining -= available;
            totalUnstaked += available;
        } else {
            batch.update(doc.ref, { amountStaked: available - remaining });
            totalUnstaked += remaining;
            remaining = 0;
        }
    }

    if (totalUnstaked === 0) return res.status(400).json({ error: "Could not unstake amount" });
    
    await batch.commit();
    await userRef.update({
        wrcBalance: admin.firestore.FieldValue.increment(totalUnstaked)
    });

    // Log Tx
    await db.collection('transactions').add({
        userId,
        type: 'Unstake',
        asset: 'WRC',
        amount: totalUnstaked,
        value: 'Unlocked',
        status: 'Completed',
        hash: `Internal-${Date.now()}`,
        createdAt: new Date().toISOString()
    });

    res.json({ success: true, unstaked: totalUnstaked });
  } catch (error) {
    console.error("Unstake Error:", error);
    res.status(500).json({ error: "Failed to unstake" });
  }
};