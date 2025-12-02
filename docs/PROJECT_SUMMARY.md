# 🚀 WRC Presale Platform - Quick Summary

## ⚡ Quick Start

```bash
# Frontend (localhost:5173)
npm install && npm run dev

# Backend (localhost:3001)
cd backend && npm install && node server.js

# Deploy
npm run build && netlify deploy --prod
```

---

## 🔗 Important Links

| Resource | URL |
|----------|-----|
| **Live Site** | https://wrc-presale-app.netlify.app |
| **How to Buy Guide** | https://wrc-presale-app.netlify.app/how-to-buy.html |
| **Netlify Dashboard** | https://app.netlify.com/projects/wrc-presale |
| **Firebase Console** | https://console.firebase.google.com/project/wrc-presale |
| **Solana Devnet Faucet** | https://faucet.solana.com |
| **Solscan (Devnet)** | https://solscan.io/?cluster=devnet |

---

## 🔐 Admin Access

**Admin Wallet:** `BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW`

To add new admin:
1. Go to Netlify → Site Settings → Environment Variables
2. Add wallet address to `ADMIN_WALLETS` (comma-separated)
3. Redeploy

---

## 💰 Presale Configuration (Default)

| Setting | Value |
|---------|-------|
| Exchange Rate | 1 SOL = 2000 WRC |
| Min Buy | 0.1 SOL |
| Max Buy | 100 SOL |
| Bonus | 5% |
| Referral Commission | 5% |
| Network | Devnet |

---

## 📊 Staking Tiers

| Lock Period | APY | Status |
|-------------|-----|--------|
| Flexible | 4% | ✅ Active |
| 30 Days | 8% | ✅ Active |
| 90 Days | 12% | ✅ Active |
| 180 Days | 25% | ✅ Active |

---

## 🏆 Referral Tiers

| Tier | Requirement | Badge |
|------|-------------|-------|
| BRONZE | Default | 🥉 |
| SILVER | 5+ referrals | 🥈 |
| GOLD | 20+ referrals | 🥇 |
| DIAMOND | 50+ referrals | 💎 |
| WHALE | 100+ referrals | 🐳 |

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `App.tsx` | Main React Component |
| `services/api.ts` | API Client |
| `netlify/functions/api.js` | Backend API |
| `netlify.toml` | Deployment Config |

---

## 🛠 Tech Stack

**Frontend:** React 18 + TypeScript + Vite + Tailwind  
**Backend:** Netlify Functions + Firebase Firestore  
**Blockchain:** Solana + Phantom Wallet  
**Hosting:** Netlify

---

## 📞 Quick Commands

```bash
# Check build errors
npm run build

# Deploy to staging
netlify deploy

# Deploy to production
netlify deploy --prod

# View logs
netlify logs:function api

# Check site status
netlify status
```

---

## ⚠️ Important Notes

1. **Never commit** `serviceAccountKey.json` to Git
2. **Always test** on Devnet before Mainnet
3. **Backup** Firebase data regularly
4. **Monitor** Netlify function logs for errors
5. **Update** `JWT_SECRET` in production

---

## 📄 Full Documentation

See `docs/PROJECT_HANDOVER.md` for complete documentation.
