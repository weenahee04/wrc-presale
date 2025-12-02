# 🛠️ Developer Guide - WRC Presale Platform

## 📁 Project Structure

```
wrcs/
├── App.tsx                      # Main React component (2500+ lines)
├── index.html                   # HTML entry point
├── index.tsx                    # React entry point
├── types.ts                     # TypeScript interfaces
├── vite.config.ts               # Vite configuration
├── package.json                 # Frontend dependencies
├── netlify.toml                 # Netlify deployment config
│
├── services/
│   └── api.ts                   # API client (AuthAPI, UserAPI, etc.)
│
├── components/
│   ├── Card.tsx                 # Reusable Card component
│   └── Section.tsx              # Reusable Section component
│
├── netlify/
│   └── functions/
│       └── api.js               # Serverless backend (Express)
│
├── backend/                     # Local development backend
│   ├── server.js                # Express server
│   ├── package.json
│   ├── routes/
│   │   └── api.js               # Route definitions
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── transactionController.js
│   │   ├── adminController.js
│   │   └── dashboardController.js
│   ├── middleware/
│   │   └── auth.js              # JWT authentication
│   └── config/
│       └── firebase.js          # Firebase initialization
│
└── docs/
    ├── USER_GUIDE.md
    ├── ADMIN_GUIDE.md
    └── DEVELOPER_GUIDE.md       # This file
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Phantom Wallet (browser extension)

### Local Development

```bash
# 1. Clone และติดตั้ง dependencies
cd wrcs
npm install

# 2. Start Frontend (Terminal 1)
npm run dev
# → http://localhost:5173

# 3. Start Backend (Terminal 2)
cd backend
npm install
npm run dev
# → http://localhost:3001
```

### Environment Variables

#### Frontend (.env.local)
```env
# ไม่จำเป็น - ใช้ Vite proxy แทน
```

#### Backend (.env)
```env
JWT_SECRET=your-secret-key
FIREBASE_SERVICE_ACCOUNT=./config/firebase-service-account.json
PORT=3001
```

---

## 🌐 API Reference

### Authentication

#### Get Nonce
```http
GET /api/auth/nonce/:address
```
Response:
```json
{
  "nonce": "Sign this message to authenticate with WRC Protocol: 1701234567890-abc123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "address": "WalletAddress...",
  "signature": "Base58EncodedSignature..."
}
```
Response:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

### User Endpoints

#### Get Profile
```http
GET /api/user/me
Authorization: Bearer <token>
```
Response:
```json
{
  "walletAddress": "Abc...",
  "wrcBalance": 5000,
  "totalPurchased": 5000,
  "referralCode": "XYZ123"
}
```

#### Get Dashboard Stats
```http
GET /api/dashboard/stats
Authorization: Bearer <token>
```
Response:
```json
{
  "total_wrc": 5000,
  "staked_wrc": 2000,
  "referral_usd": 100,
  "balance_usdt": 0,
  "total_sol_contributed": 2.5
}
```

### Transaction Endpoints

#### Get Transactions
```http
GET /api/transactions
Authorization: Bearer <token>
```

#### Submit Purchase
```http
POST /api/transactions/purchase
Authorization: Bearer <token>
Content-Type: application/json

{
  "txHash": "SolanaTxHash...",
  "solAmount": 1.0,
  "wrcAmount": 2100,
  "referralCode": "ABC123",
  "payoutWallet": "OptionalDifferentWallet..."
}
```

### Public Endpoints

#### Health Check
```http
GET /api/health
```
Response:
```json
{
  "status": "ok",
  "timestamp": "2025-11-27T08:00:00.000Z",
  "firebase": "connected"
}
```

#### Presale Stats
```http
GET /api/presale/stats
```
Response:
```json
{
  "totalSold": 100000,
  "totalRaised": 50,
  "participants": 25,
  "presaleGoal": 50000000,
  "currentRate": 2000,
  "minBuy": 0.1,
  "maxBuy": 100
}
```

#### Get Config
```http
GET /api/admin/config
```
Response:
```json
{
  "currentRate": 2000,
  "minBuy": 0.1,
  "maxBuy": 100,
  "presaleGoal": 50000000,
  "projectWallet": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW"
}
```

---

## 🔐 Authentication Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Frontend  │     │   Backend   │     │   Phantom   │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       │ 1. Connect        │                   │
       │───────────────────────────────────────>
       │                   │                   │
       │ 2. Get Address    │                   │
       │<───────────────────────────────────────
       │                   │                   │
       │ 3. GET /auth/nonce/:address           │
       │──────────────────>│                   │
       │                   │                   │
       │ 4. Return nonce   │                   │
       │<──────────────────│                   │
       │                   │                   │
       │ 5. Sign nonce     │                   │
       │───────────────────────────────────────>
       │                   │                   │
       │ 6. Return signature                   │
       │<───────────────────────────────────────
       │                   │                   │
       │ 7. POST /auth/login (address, signature)
       │──────────────────>│                   │
       │                   │                   │
       │ 8. Verify & Return JWT                │
       │<──────────────────│                   │
       │                   │                   │
```

---

## 💳 Purchase Flow

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Frontend  │     │   Phantom   │     │   Solana    │     │   Backend   │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │                   │
       │ 1. Build TX       │                   │                   │
       │──────────────────>│                   │                   │
       │                   │                   │                   │
       │ 2. Sign TX        │                   │                   │
       │<──────────────────│                   │                   │
       │                   │                   │                   │
       │ 3. Send TX        │                   │                   │
       │───────────────────────────────────────>                   │
       │                   │                   │                   │
       │ 4. Confirm TX     │                   │                   │
       │<───────────────────────────────────────                   │
       │                   │                   │                   │
       │ 5. POST /transactions/purchase (txHash, amounts)          │
       │───────────────────────────────────────────────────────────>
       │                   │                   │                   │
       │                   │                   │ 6. Verify TX      │
       │                   │                   │<──────────────────│
       │                   │                   │                   │
       │                   │                   │ 7. TX Details     │
       │                   │                   │──────────────────>│
       │                   │                   │                   │
       │ 8. Return success │                   │                   │
       │<───────────────────────────────────────────────────────────
```

---

## 🗄️ Database Schema (Firebase Firestore)

### Collection: `users`
```typescript
interface User {
  walletAddress: string;      // Document ID
  wrcBalance: number;
  totalPurchased: number;
  stakedBalance: number;
  referralCode: string;       // Auto-generated 6 chars
  referredBy?: string;        // Referrer's code
  referralEarnings: number;
  totalSolContributed: number;
  createdAt: Timestamp;
}
```

### Collection: `transactions`
```typescript
interface Transaction {
  walletAddress: string;
  payoutWallet?: string;
  txHash: string;             // Unique
  type: 'Purchase' | 'ReferralCommission' | 'Stake' | 'Unstake';
  solAmount?: number;
  wrcAmount: number;
  referralCode?: string;
  status: 'Verified' | 'Demo' | 'Pending';
  createdAt: Timestamp;
}
```

### Collection: `config`
```typescript
// Document: 'presale'
interface PresaleConfig {
  currentRate: number;        // WRC per SOL
  minBuy: number;             // Min SOL
  maxBuy: number;             // Max SOL
  presaleGoal: number;        // Total WRC to sell
  isPaused?: boolean;
  projectWallet: string;
}
```

### Collection: `stats`
```typescript
// Document: 'presale'
interface PresaleStats {
  totalWrcSold: number;
  totalSolRaised: number;
  uniqueBuyers: number;
}
```

---

## 🚢 Deployment

### Deploy to Netlify

```bash
# 1. Login
netlify login

# 2. Link to site (first time)
netlify sites:create --name your-site-name

# 3. Set environment variables
netlify env:set JWT_SECRET "your-secret-key"
netlify env:set SOLANA_RPC_URL "https://api.devnet.solana.com"
netlify env:set PROJECT_WALLET "YourWalletAddress"
netlify env:set ADMIN_WALLET_1 "AdminWalletAddress"

# For Firebase (PowerShell):
$json = Get-Content "path/to/firebase-sa.json" -Raw
$bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
$base64 = [Convert]::ToBase64String($bytes)
netlify env:set FIREBASE_SERVICE_ACCOUNT_BASE64 $base64

# 4. Deploy
netlify deploy --prod
```

### Netlify Configuration (netlify.toml)
```toml
[build]
  publish = "dist"
  command = "npm run build"
  functions = "netlify/functions"

# API redirect (MUST be before SPA redirect)
[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200

# SPA redirect
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 🧪 Testing

### Test API Locally
```bash
# Health check
curl http://localhost:3001/api/health

# Presale stats
curl http://localhost:3001/api/presale/stats
```

### Test Production API
```bash
curl https://wrc-presale-app.netlify.app/api/health
curl https://wrc-presale-app.netlify.app/api/presale/stats
```

---

## 🔧 Troubleshooting

### "Cannot read properties of undefined"
- ตรวจสอบว่า API response มี fields ที่ต้องการ
- ใช้ optional chaining: `data?.field || defaultValue`

### "502 Bad Gateway" on Netlify
- ตรวจสอบ Function logs
- ตรวจสอบ dependencies ใน root package.json
- ตรวจสอบ environment variables

### Firebase not connecting
- ตรวจสอบ FIREBASE_SERVICE_ACCOUNT_BASE64
- ต้องเป็น Base64 encoded JSON
- Deploy ใหม่หลังตั้งค่า env

### Wallet connection fails
- ตรวจสอบว่า Phantom ติดตั้งแล้ว
- ตรวจสอบ network (Devnet vs Mainnet)
- ตรวจสอบ browser console for errors

---

## 🔄 Production Checklist

Before going to Mainnet:

- [ ] Change `SOLANA_RPC_URL` to mainnet
- [ ] Change `PROJECT_WALLET` to production wallet
- [ ] Use strong `JWT_SECRET`
- [ ] Enable signature verification
- [ ] Remove demo/mock data
- [ ] Test all flows on mainnet
- [ ] Setup monitoring (Sentry, etc.)
- [ ] Setup alerts
- [ ] Backup Firebase data
- [ ] Document recovery procedures
