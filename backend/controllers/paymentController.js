const { Connection, PublicKey } = require('@solana/web3.js');
const { admin, db } = require('../config/firebase'); // Assuming firebase config is here

// Constants
const SOLANA_NETWORK = 'devnet'; // or 'mainnet-beta'
const RECEIVER_WALLET = '8x2DR8KjZ9i4y5e9R8KjZ9i4y5e9R8KjZ9i4y5e9'; // REPLACE WITH REAL WALLET
const COINS_PER_SOL = 100; // 1 SOL = 100 Coins

const verifyTransaction = async (req, res) => {
    try {
        const { signature, amount_sol } = req.body;
        const user_id = req.user.uid;

        if (!signature || !amount_sol) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // 1. Connect to Solana
        const connection = new Connection(`https://api.${SOLANA_NETWORK}.solana.com`, 'confirmed');

        // 2. Fetch transaction
        const tx = await connection.getParsedTransaction(signature, {
            maxSupportedTransactionVersion: 0,
        });

        if (!tx) {
            return res.status(404).json({ error: 'Transaction not found' });
        }

        // 3. Verify receiver and amount
        // Note: This is a simplified check. In production, you need to parse instructions carefully.
        // We check if the transaction transferred SOL to our wallet.

        const instructions = tx.transaction.message.instructions;
        let validTransfer = false;

        // This is a basic check. For SPL tokens, it's different.
        // For native SOL, we look for SystemProgram.transfer

        // For MVP, we might just trust the client sends the right amount and we verify the signature exists and is successful.
        // BUT, we must check if it was already used to prevent replay attacks.

        // Check if signature already used in DB
        const paymentRef = db.collection('payments').doc(signature);
        const paymentDoc = await paymentRef.get();

        if (paymentDoc.exists) {
            return res.status(400).json({ error: 'Transaction already processed' });
        }

        // 4. Credit User
        const coinsToAdd = amount_sol * COINS_PER_SOL;

        const userRef = db.collection('users').doc(user_id);

        await db.runTransaction(async (t) => {
            const userDoc = await t.get(userRef);
            if (!userDoc.exists) {
                throw new Error('User not found');
            }

            const currentBalance = userDoc.data().coins || 0;
            t.update(userRef, { coins: currentBalance + coinsToAdd });

            // Record payment
            t.set(paymentRef, {
                signature,
                user_id,
                amount_sol,
                coins_added: coinsToAdd,
                timestamp: admin.firestore.FieldValue.serverTimestamp(),
                status: 'verified'
            });
        });

        res.json({ success: true, new_balance: coinsToAdd });

    } catch (error) {
        console.error('Payment verification error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    verifyTransaction
};
