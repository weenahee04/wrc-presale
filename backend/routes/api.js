
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

const authController = require('../controllers/authController');
const dashboardController = require('../controllers/dashboardController');
const transactionController = require('../controllers/transactionController');
const userController = require('../controllers/userController');
const adminController = require('../controllers/adminController');
const paymentController = require('../controllers/paymentController');

// --- Public Routes ---
router.get('/auth/nonce/:address', authController.getNonce);
router.post('/auth/login', authController.login);
router.get('/health', (req, res) => res.send('OK'));
router.get('/presale/stats', adminController.getPublicStats); // Public presale progress

// --- Protected Routes (Require JWT) ---

// User Profile & Data
router.get('/user/me', authenticateToken, authController.getProfile);
router.put('/user/me', authenticateToken, authController.updateProfile);
router.get('/user/notifications', authenticateToken, userController.getNotifications);
router.get('/user/referrals', authenticateToken, userController.getReferrals);

// Dashboard Data
router.get('/dashboard/stats', authenticateToken, dashboardController.getStats);

// Transactions
router.get('/transactions', authenticateToken, transactionController.getRecent);
router.post('/transactions/buy', authenticateToken, transactionController.submitBuy);

// Payment
router.post('/payment/verify', authenticateToken, paymentController.verifyTransaction);

// Staking
router.get('/staking/positions', authenticateToken, transactionController.getPositions);
router.post('/staking/stake', authenticateToken, transactionController.stake);
router.post('/staking/unstake', authenticateToken, transactionController.unstake);

// --- Admin Routes (Protected + Role Check logic implied in controller or UI restricted) ---
router.get('/admin/config', authenticateToken, adminController.getConfig);
router.post('/admin/config', authenticateToken, adminController.updateConfig);
router.get('/admin/stats', authenticateToken, adminController.getPresaleStats);
router.get('/admin/export', authenticateToken, adminController.exportPurchases);
router.get('/admin/export-all', authenticateToken, adminController.exportAllPurchases);

module.exports = router;
