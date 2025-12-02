# 🚀 Quick Production Deployment Guide

## TL;DR - 3 Steps to Production

### Step 1: Setup (15 minutes)

```bash
# Generate JWT secret
node scripts/generate-jwt-secret.js
# Copy the output

# Set Netlify environment variables (in Dashboard)
JWT_SECRET=<generated-secret>
SOLANA_NETWORK=mainnet-beta
PROJECT_WALLET=<your-mainnet-wallet>
ADMIN_WALLETS=<admin-wallets>
FIREBASE_SERVICE_ACCOUNT=<firebase-json>
```

### Step 2: Configure Firebase (10 minutes)

1. Create production project
2. Add config/presale document:
```json
{
  "network": "mainnet-beta",
  "currentRate": 2000,
  "projectWallet": "<your-mainnet-wallet>"
}
```

### Step 3: Deploy (5 minutes)

```bash
# Check readiness
npm run deploy:check

# Deploy to production
npm run deploy:prod
```

---

## ⚠️ Critical Checklist

Before running `npm run deploy:prod`:

- [ ] Created mainnet wallet
- [ ] Set SOLANA_NETWORK=mainnet-beta
- [ ] Generated new JWT_SECRET
- [ ] Updated all Netlify env vars
- [ ] Created production Firebase project
- [ ] Set network="mainnet-beta" in Firestore
- [ ] Tested small purchase on mainnet

---

## 🛠 Available Commands

```bash
# Generate secure JWT secret
node scripts/generate-jwt-secret.js

# Check production readiness
npm run deploy:check

# Deploy to staging
npm run deploy:staging

# Deploy to production (with checks)
npm run deploy:prod

# Manual deploy
npm run build
netlify deploy --prod
```

---

## 🔐 Security

**Never commit these to Git:**
- JWT_SECRET
- Firebase service account JSON
- Private keys
- .env files with real values

**Use template files only:**
- backend/.env.example ✅
- PRODUCTION_ENV_TEMPLATE.txt ✅

---

## 📚 Full Documentation

- **Complete Guide**: `docs/PRODUCTION_DEPLOYMENT.md`
- **Quick Reference**: This file
- **API Docs**: `docs/DATABASE_API_SCHEMA.md`
- **Troubleshooting**: `docs/PROJECT_HANDOVER.md`

---

## 🆘 Emergency Stop

If you need to stop the presale immediately:

1. Go to Firebase Console
2. Open `config/presale` document
3. Set `presaleActive: false`
4. Frontend will show maintenance mode

---

## 📞 Support

- Netlify Issues: Check function logs
- Firebase Issues: Check Firestore quota
- Solana Issues: Check status.solana.com

---

**Status**: Ready for Production ✅  
**Last Updated**: November 28, 2025
