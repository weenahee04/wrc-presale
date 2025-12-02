# 📋 WRC Presale Platform - Project Handover Document

**Version:** 1.0.0  
**Date:** November 27, 2025  
**Live URL:** https://wrc-presale-app.netlify.app  

---

## 📑 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Setup & Installation](#4-setup--installation)
5. [Environment Variables](#5-environment-variables)
6. [Features List](#6-features-list)
7. [API Endpoints](#7-api-endpoints)
8. [Database Schema](#8-database-schema)
9. [Authentication Flow](#9-authentication-flow)
10. [Deployment Guide](#10-deployment-guide)
11. [Admin Guide](#11-admin-guide)
12. [Important Files](#12-important-files)
13. [Troubleshooting](#13-troubleshooting)

---

## 1. Project Overview

### What is WRC?
WRC (World Revenue Coin) is a **Solana-based presale/staking platform** that allows users to:
- Purchase WRC tokens using SOL
- Stake tokens for rewards (4-25% APY)
- Earn referral commissions (5%)
- Track investments via dashboard

### Key Business Features
- **Token Presale**: Users pay SOL → receive WRC tokens
- **Staking System**: Lock tokens for 0/30/90/180 days at different APY rates
- **Referral Program**: Earn 5% commission on referred purchases
- **Admin Dashboard**: Manage rates, view stats, export data

---

## 2. Technology Stack

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.x | UI Framework |
| TypeScript | 5.x | Type Safety |
| Vite | 5.4.21 | Build Tool |
| Tailwind CSS | 3.x | Styling |
| Recharts | 2.x | Charts & Graphs |
| @solana/web3.js | 1.x | Blockchain Integration |
| lucide-react | - | Icons |
| qrcode.react | - | QR Code Generation |

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | 18+ | Runtime |
| Express.js | 4.x | API Framework |
| Firebase Admin | 11.x | Database & Auth |
| JWT | - | Authentication |
| Netlify Functions | - | Serverless Deployment |

### Database
| Service | Purpose |
|---------|---------|
| Firebase Firestore | Main Database |
| Project ID | `wrc-presale` |

### Blockchain
| Network | Purpose |
|---------|---------|
| Solana Devnet | Testing |
| Solana Mainnet | Production |

### Hosting
| Service | Purpose |
|---------|---------|
| Netlify | Frontend + Serverless Functions |
| Firebase | Database |

---

## 3. Project Structure

```
wrcs/
├── App.tsx                    # Main React Component (3000+ lines)
├── index.tsx                  # React Entry Point
├── index.html                 # HTML Template
├── firebase.ts                # Firebase Client Config
├── types.ts                   # TypeScript Interfaces
├── vite.config.ts             # Vite Configuration
├── tailwind.config.js         # Tailwind Configuration
├── netlify.toml               # Netlify Deployment Config
├── package.json               # Dependencies
│
├── services/
│   └── api.ts                 # API Client (All Frontend API Calls)
│
├── components/
│   ├── Card.tsx               # Card Component
│   └── Section.tsx            # Section Component
│
├── backend/
│   ├── server.js              # Express Server (Local Dev)
│   ├── package.json           # Backend Dependencies
│   ├── config/
│   │   └── firebase.js        # Firebase Admin Config
│   ├── controllers/
│   │   ├── authController.js      # Authentication Logic
│   │   ├── userController.js      # User Profile Logic
│   │   ├── transactionController.js # Purchase Logic
│   │   ├── dashboardController.js  # Stats Logic
│   │   ├── adminController.js      # Admin Logic
│   │   └── paymentController.js    # Payment Logic
│   ├── middleware/
│   │   └── auth.js            # JWT Middleware
│   └── routes/
│       └── api.js             # Route Definitions
│
├── netlify/
│   └── functions/
│       └── api.js             # Serverless API (Production)
│
├── public/
│   └── how-to-buy.html        # Customer Guide Page
│
└── docs/
    ├── PROJECT_HANDOVER.md    # This Document
    ├── DATABASE_API_SCHEMA.md # Full API & DB Documentation
    ├── ADMIN_GUIDE.md         # Admin Instructions (EN)
    ├── ADMIN_GUIDE_TH.md      # Admin Instructions (TH)
    ├── DEVELOPER_GUIDE.md     # Developer Guide (EN)
    ├── DEVELOPER_GUIDE_TH.md  # Developer Guide (TH)
    ├── USER_GUIDE.md          # User Guide (EN)
    └── USER_GUIDE_TH.md       # User Guide (TH)
```

---

## 4. Setup & Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Git
- Netlify CLI (`npm install -g netlify-cli`)
- Firebase Account

### Local Development Setup

```bash
# 1. Clone repository
git clone <repository-url>
cd wrcs

# 2. Install frontend dependencies
npm install

# 3. Install backend dependencies
cd backend
npm install
cd ..

# 4. Setup environment variables (see section 5)

# 5. Start backend server (Terminal 1)
cd backend
node server.js
# Runs on http://localhost:3001

# 6. Start frontend (Terminal 2)
npm run dev
# Runs on http://localhost:5173

# 7. Open browser
# http://localhost:5173
```

### Build for Production

```bash
# Build frontend
npm run build

# Deploy to Netlify
netlify deploy --prod
```

---

## 5. Environment Variables

### Frontend (.env.local)
```env
# Optional - Gemini API for AI features
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### Backend (backend/.env)
```env
# JWT Secret for authentication
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Firebase Service Account (JSON path or inline JSON)
FIREBASE_SERVICE_ACCOUNT=./config/serviceAccountKey.json

# Server Port
PORT=3001

# Solana Configuration
SOLANA_RPC_URL=https://api.devnet.solana.com
PROJECT_WALLET=BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW

# Admin Wallets (comma-separated)
ADMIN_WALLETS=BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW
```

### Netlify Environment Variables
Set these in Netlify Dashboard → Site Settings → Environment Variables:

| Variable | Value |
|----------|-------|
| `JWT_SECRET` | Your secret key |
| `FIREBASE_SERVICE_ACCOUNT` | JSON string of service account |

---

## 6. Features List

### 🌐 Landing Page
- Hero section with animated background
- Feature highlights
- Tokenomics pie chart
- Presale rounds display
- Roadmap timeline
- User growth chart
- Footer with social links

### 🔐 Authentication
- Phantom Wallet connection
- Signature-based login (no password)
- JWT token session
- Auto-logout on token expiry
- Demo mode for testing

### 📊 User Dashboard
- **Overview**: Total WRC, Staked amount, Referral earnings
- **Buy WRC**: Purchase tokens with SOL
- **Staking**: Stake/unstake with different lock periods
- **Referrals**: Referral link, stats, history
- **Settings**: Profile management

### 🎯 Web3 Features
- **Live Network Status**: Block height, TPS
- **SOL Price Ticker**: Real-time from CoinGecko
- **Gas Tracker**: Low/Medium/High fees
- **NFT Badge System**: Tier-based badges
- **Wallet Display**: SNS domain support
- **Verified Badge**: On-chain verification
- **Live Activity Feed**: Recent transactions
- **Chain Selector**: Multi-chain ready UI

### 👨‍💼 Admin Panel
- View presale statistics
- Update exchange rate
- Set min/max buy limits
- View all users
- Export transactions
- Send notifications

---

## 7. API Endpoints

### Public Endpoints (No Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/auth/nonce/:address` | Get nonce for signing |
| POST | `/api/auth/login` | Login with signature |
| GET | `/api/presale/config` | Get presale config |
| GET | `/api/presale/stats` | Get presale statistics |
| GET | `/api/leaderboard/referrals` | Top referrers |
| GET | `/api/leaderboard/purchases` | Top buyers |

### Protected Endpoints (Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/me` | Get user profile |
| PUT | `/api/user/me` | Update profile |
| GET | `/api/user/notifications` | Get notifications |
| POST | `/api/user/notifications/:id/read` | Mark read |
| GET | `/api/user/referral-stats` | Referral statistics |
| GET | `/api/transactions` | Transaction history |
| POST | `/api/transactions/purchase` | Record purchase |
| GET | `/api/staking/positions` | Staking positions |
| POST | `/api/staking/stake` | Create stake |
| POST | `/api/staking/unstake` | Unstake |
| GET | `/api/dashboard/stats` | Dashboard stats |

### Admin Endpoints (Admin Auth Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/config` | Get full config |
| POST | `/api/admin/update-config` | Update config |
| GET | `/api/admin/presale-stats` | Detailed stats |
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:address` | Update user |
| GET | `/api/admin/transactions` | All transactions |
| POST | `/api/admin/send-notification` | Send notification |

---

## 8. Database Schema

### Firestore Collections

#### `users` Collection
```javascript
{
  walletAddress: "BgseaSYd...",      // Primary Key
  displayName: "CryptoUser",
  email: "user@email.com",
  avatarUrl: "https://...",
  wrcBalance: 5000,
  solContributed: 2.5,
  stakingBalance: 2000,
  referralCode: "ABC123",
  referredBy: "XYZ789",              // Who referred this user
  referralCount: 5,
  referralEarnings: 125,
  tierLevel: "SILVER",               // BRONZE, SILVER, GOLD, DIAMOND, WHALE
  isAdmin: false,
  createdAt: Timestamp,
  lastLogin: Timestamp,
  notificationPreferences: {
    email: true,
    push: true,
    purchases: true,
    staking: true,
    referrals: true
  }
}
```

#### `transactions` Collection
```javascript
{
  id: "tx_abc123",
  type: "Purchase",                  // Purchase, Stake, Unstake, ReferralCommission
  userId: "BgseaSYd...",
  txHash: "5abc...",                 // Solana transaction hash
  solAmount: 1.0,
  wrcAmount: 2000,
  payoutWallet: "Xyz...",            // Optional: different payout wallet
  referralCode: "ABC123",            // Optional: referral used
  status: "Verified",                // Verified, Pending, Failed, Demo
  createdAt: Timestamp
}
```

#### `staking` Collection
```javascript
{
  id: "stake_123",
  oderId: "BgseaSYd...",
  amount: 1000,
  lockPeriodDays: 90,
  apy: 12,
  startDate: Timestamp,
  endDate: Timestamp,
  rewards: 30,
  status: "Active",                  // Active, Completed, Withdrawn
  createdAt: Timestamp
}
```

#### `config/presale` Document
```javascript
{
  currentRate: 2000,                 // 1 SOL = 2000 WRC
  minBuy: 0.1,
  maxBuy: 100,
  bonusPercentage: 5,
  referralCommission: 5,
  presaleActive: true,
  projectWallet: "BgseaSYd...",
  network: "devnet",                 // devnet or mainnet-beta
  totalSupply: 1000000000,
  presaleAllocation: 10000000,
  updatedAt: Timestamp
}
```

#### `stats/presale` Document
```javascript
{
  totalSolRaised: 150.5,
  totalWrcSold: 301000,
  totalParticipants: 245,
  totalTransactions: 512,
  lastUpdated: Timestamp
}
```

---

## 9. Authentication Flow

### Phantom Wallet Authentication

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Browser   │     │   Backend   │     │  Firebase   │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       │ 1. Click Connect  │                   │
       │───────────────────>                   │
       │                   │                   │
       │ 2. GET /auth/nonce/{address}          │
       │───────────────────>                   │
       │                   │                   │
       │ 3. Return nonce   │                   │
       │<───────────────────                   │
       │                   │                   │
       │ 4. Sign nonce     │                   │
       │ with Phantom      │                   │
       │                   │                   │
       │ 5. POST /auth/login                   │
       │ {address, signature}                  │
       │───────────────────>                   │
       │                   │                   │
       │                   │ 6. Verify signature
       │                   │ 7. Create/Get user │
       │                   │───────────────────>
       │                   │                   │
       │                   │ 8. User data      │
       │                   │<───────────────────
       │                   │                   │
       │ 9. Return JWT     │                   │
       │<───────────────────                   │
       │                   │                   │
       │ 10. Store JWT     │                   │
       │ in localStorage   │                   │
       │                   │                   │
```

### JWT Token Structure
```javascript
{
  userId: "BgseaSYd...",       // Wallet address
  walletAddress: "BgseaSYd...",
  isAdmin: false,
  iat: 1701100800,             // Issued at
  exp: 1701187200              // Expires (24h)
}
```

---

## 10. Deployment Guide

### Netlify Deployment

1. **Connect Repository**
   - Go to netlify.com
   - New site → Import from Git
   - Select repository

2. **Build Settings**
   ```
   Base directory: (leave empty)
   Build command: npm run build
   Publish directory: dist
   Functions directory: netlify/functions
   ```

3. **Environment Variables**
   - Add all variables from section 5

4. **Deploy**
   ```bash
   netlify deploy --prod
   ```

### Firebase Setup

1. **Create Project**
   - Go to console.firebase.google.com
   - Create new project: `wrc-presale`

2. **Enable Firestore**
   - Build → Firestore Database
   - Create database (production mode)

3. **Get Service Account**
   - Project Settings → Service Accounts
   - Generate new private key
   - Save as `serviceAccountKey.json`

4. **Initialize Collections**
   - Create `config` collection
   - Add `presale` document with initial config

### Solana Configuration

**Devnet (Testing)**
```javascript
network: "devnet"
// Get free SOL: https://faucet.solana.com
```

**Mainnet (Production)**
```javascript
network: "mainnet-beta"
// Use real SOL
```

---

## 11. Admin Guide

### Accessing Admin Panel
1. Connect wallet that is in `ADMIN_WALLETS` list
2. Admin panel appears in sidebar
3. Default admin: `BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW`

### Admin Functions

| Function | How To |
|----------|--------|
| Change Rate | Admin Panel → Update Rate → Enter new rate |
| Set Min/Max Buy | Admin Panel → Limits → Update values |
| View Stats | Admin Panel → Statistics tab |
| Export Data | Admin Panel → Export → Download CSV |
| Add Admin | Update `ADMIN_WALLETS` in Netlify env vars |

### Staking APY Rates
| Lock Period | APY |
|-------------|-----|
| Flexible (0 days) | 4% |
| 30 days | 8% |
| 90 days | 12% |
| 180 days | 25% |

---

## 12. Important Files

### Must-Know Files

| File | Purpose | Lines |
|------|---------|-------|
| `App.tsx` | Main app, all UI components | ~3000 |
| `services/api.ts` | All API calls | ~400 |
| `netlify/functions/api.js` | Serverless backend | ~800 |
| `backend/server.js` | Local dev server | ~100 |

### Configuration Files

| File | Purpose |
|------|---------|
| `netlify.toml` | Netlify deployment config |
| `vite.config.ts` | Vite build config |
| `package.json` | Dependencies & scripts |
| `tsconfig.json` | TypeScript config |

### Documentation

| File | Audience |
|------|----------|
| `docs/USER_GUIDE.md` | End users (EN) |
| `docs/USER_GUIDE_TH.md` | End users (TH) |
| `docs/ADMIN_GUIDE.md` | Administrators (EN) |
| `docs/ADMIN_GUIDE_TH.md` | Administrators (TH) |
| `docs/DEVELOPER_GUIDE.md` | Developers (EN) |
| `docs/DEVELOPER_GUIDE_TH.md` | Developers (TH) |
| `docs/DATABASE_API_SCHEMA.md` | Full technical spec |

---

## 13. Troubleshooting

### Common Issues

#### "Phantom not detected"
```
Solution: Install Phantom wallet browser extension
URL: https://phantom.app
```

#### "Transaction failed"
```
Causes:
1. Insufficient SOL balance
2. Network congestion
3. Wrong network (devnet vs mainnet)

Solution:
1. Check wallet balance
2. Retry after few seconds
3. Verify network setting
```

#### "API timeout"
```
Solution:
1. Check internet connection
2. Backend may be cold-starting (wait 10s)
3. Check Netlify function logs
```

#### "Invalid signature"
```
Solution:
1. Disconnect wallet
2. Clear localStorage
3. Reconnect and sign again
```

### Debug Mode
Open browser console (F12) to see:
- API responses
- Error messages
- Demo mode fallbacks

### Logs
- **Frontend**: Browser Console (F12)
- **Backend**: Netlify Dashboard → Functions → Logs

---

## 📞 Support Contacts

| Role | Contact |
|------|---------|
| Developer | [Your Contact] |
| Project Owner | [Owner Contact] |
| Technical Support | [Support Contact] |

---

## 📜 License

This project is proprietary software. All rights reserved.

---

**Document Version**: 1.0.0  
**Last Updated**: November 27, 2025  
**Author**: Development Team
