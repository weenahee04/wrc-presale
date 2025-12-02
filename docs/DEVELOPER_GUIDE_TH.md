# 👨‍💻 คู่มือนักพัฒนา (Developer Guide)

## 🏗️ สถาปัตยกรรมระบบ

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend                              │
│                   (React + TypeScript)                       │
│                    Netlify Hosting                           │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      ▼ HTTPS
┌─────────────────────────────────────────────────────────────┐
│                    Netlify Functions                         │
│                   /api/* endpoints                           │
│                    (Serverless)                              │
└─────────────────────┬───────────────────────────────────────┘
                      │
          ┌───────────┴───────────┐
          ▼                       ▼
┌─────────────────┐     ┌─────────────────┐
│    Firebase     │     │  Solana RPC     │
│   Firestore     │     │   (Devnet)      │
│   (Database)    │     │  (Blockchain)   │
└─────────────────┘     └─────────────────┘
```

---

## 🚀 การติดตั้งสำหรับ Development

### 1. Clone Repository
```bash
git clone <repository-url>
cd wrcs
```

### 2. ติดตั้ง Dependencies
```bash
# Frontend
npm install

# Backend (ถ้าใช้ local development)
cd backend
npm install
cd ..
```

### 3. สร้างไฟล์ Environment

**ไฟล์ `.env.local`** (สำหรับ Frontend):
```env
VITE_API_URL=http://localhost:8888/api
```

**ไฟล์ `backend/.env`** (สำหรับ Backend):
```env
JWT_SECRET=your-secret-key
SOLANA_RPC_URL=https://api.devnet.solana.com
PROJECT_WALLET=BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW
ADMIN_WALLET_1=BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW
FIREBASE_SERVICE_ACCOUNT_BASE64=<base64-encoded-json>
```

### 4. รัน Development Server
```bash
# ใช้ Netlify Dev (แนะนำ)
netlify dev

# หรือรัน Frontend อย่างเดียว
npm run dev
```

---

## 📁 โครงสร้างโปรเจค

```
wrcs/
├── App.tsx                 # Main React App (2500+ lines)
├── types.ts               # TypeScript interfaces
├── index.tsx              # Entry point
├── index.html             # HTML template
├── vite.config.ts         # Vite configuration
├── netlify.toml           # Netlify settings
├── tsconfig.json          # TypeScript config
├── package.json           # Dependencies
│
├── components/            # Reusable components
│   ├── Card.tsx          # Card component
│   └── Section.tsx       # Section component
│
├── services/
│   └── api.ts            # API client
│
├── netlify/
│   └── functions/
│       └── api.js        # Serverless API (ใช้ใน production)
│
├── backend/               # Local development backend
│   ├── server.js
│   ├── routes/
│   │   └── api.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── transactionController.js
│   │   ├── dashboardController.js
│   │   └── adminController.js
│   ├── middleware/
│   │   └── auth.js
│   └── config/
│       └── firebase.js
│
└── docs/                  # Documentation
    ├── USER_GUIDE.md
    ├── USER_GUIDE_TH.md
    ├── ADMIN_GUIDE.md
    ├── ADMIN_GUIDE_TH.md
    └── DEVELOPER_GUIDE_TH.md
```

---

## 🔌 API Endpoints

### Base URL
- **Production**: `https://wrc-presale-app.netlify.app/api`
- **Development**: `http://localhost:8888/api`

### Authentication

#### GET /auth/nonce/:address
ขอ Nonce สำหรับ Sign Message

**Request:**
```
GET /api/auth/nonce/BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW
```

**Response:**
```json
{
  "nonce": "abc123def456"
}
```

---

#### POST /auth/login
Login ด้วย Signature

**Request:**
```json
{
  "address": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "signature": "base58-encoded-signature"
}
```

**Response:**
```json
{
  "success": true,
  "token": "jwt-token",
  "user": {
    "walletAddress": "Bgse...",
    "wrcBalance": 1000
  }
}
```

---

### User Data

#### GET /user/me
ดึงข้อมูล Profile ผู้ใช้ (ต้อง Login)

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "walletAddress": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "wrcBalance": 5000,
  "stakedBalance": 1000,
  "referralCode": "ABC123",
  "referredBy": null,
  "referralCount": 3,
  "totalReferralEarnings": 250
}
```

---

### Transactions

#### POST /transactions/purchase
บันทึกการซื้อ WRC

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "txHash": "solana-transaction-signature",
  "solAmount": 1.5,
  "payoutWallet": "optional-different-wallet",
  "referralCode": "ABC123"
}
```

**Response:**
```json
{
  "success": true,
  "wrcReceived": 3150,
  "bonus": 150,
  "newBalance": 8150
}
```

---

#### GET /transactions
ดึงประวัติ Transaction

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Query Params:**
- `limit` - จำนวน records (default: 10)
- `type` - ประเภท (optional)

**Response:**
```json
{
  "transactions": [
    {
      "id": "tx_001",
      "type": "Purchase",
      "amount": 3000,
      "status": "Verified",
      "timestamp": "2024-01-15T10:30:00Z",
      "txHash": "5abc..."
    }
  ]
}
```

---

### Dashboard

#### GET /dashboard/stats
ดึงสถิติ Dashboard

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "wrcBalance": 5000,
  "stakedBalance": 1000,
  "claimableRewards": 25,
  "totalEarnings": 250,
  "referralCount": 3,
  "recentTransactions": [...]
}
```

---

### Presale

#### GET /presale/stats
ดึงสถิติ Presale (Public - ไม่ต้อง Login)

**Response:**
```json
{
  "currentRate": 2000,
  "minBuy": 0.1,
  "maxBuy": 100,
  "totalRaised": 150.5,
  "totalSold": 315000,
  "presaleGoal": 50000000,
  "progress": 0.63,
  "uniqueBuyers": 45
}
```

---

### Admin

#### GET /admin/config
ดึงค่า Config ปัจจุบัน (Admin only)

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Response:**
```json
{
  "currentRate": 2000,
  "minBuy": 0.1,
  "maxBuy": 100,
  "presaleGoal": 50000000
}
```

---

#### PUT /admin/config
อัพเดท Config (Admin only)

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Request:**
```json
{
  "currentRate": 2500,
  "minBuy": 0.2
}
```

**Response:**
```json
{
  "success": true,
  "config": {
    "currentRate": 2500,
    "minBuy": 0.2,
    "maxBuy": 100,
    "presaleGoal": 50000000
  }
}
```

---

## 🔐 Authentication Flow

### Phantom Wallet Authentication

```
1. Frontend ขอ Nonce
   GET /api/auth/nonce/{walletAddress}
   ← { nonce: "random123" }

2. User Sign ด้วย Phantom
   Message: "Sign to authenticate: random123"
   ← signature (base58)

3. Frontend ส่ง Login
   POST /api/auth/login
   { address, signature }
   ← { token, user }

4. Frontend เก็บ Token
   localStorage.setItem('wrc_token', token)

5. ใช้ Token ในทุก Request
   Headers: { Authorization: 'Bearer ' + token }
```

---

## ⛓️ On-Chain Transaction Flow

### การซื้อ WRC (Purchase Flow)

```
1. User เลือกจำนวน SOL ที่จะซื้อ

2. Frontend สร้าง Transaction:
   - ประเภท: System Program Transfer
   - From: User Wallet
   - To: Project Wallet
   - Amount: SOL

3. User Sign ด้วย Phantom

4. Frontend รอ Confirmation:
   connection.confirmTransaction(signature)

5. Frontend ส่งให้ Backend Verify:
   POST /api/transactions/purchase
   { txHash, solAmount }

6. Backend Verify บน Blockchain:
   - ตรวจสอบ Transaction มีอยู่จริง
   - ตรวจสอบ Sender = User Wallet
   - ตรวจสอบ Recipient = Project Wallet
   - ตรวจสอบ Amount ถูกต้อง (±1%)
   - ตรวจสอบไม่ใช่ Duplicate

7. Backend บันทึก:
   - เพิ่ม WRC Balance ใน Firebase
   - บันทึก Transaction Record
   - อัพเดท Stats
   - จ่าย Referral Commission (ถ้ามี)

8. Frontend แสดงผลลัพธ์
```

---

## 🗃️ Firebase Collections

### Collection: users
```javascript
{
  walletAddress: "Bgse...",      // Primary Key
  wrcBalance: 5000,              // WRC Balance
  stakedBalance: 1000,           // Staked Amount
  referralCode: "ABC123",        // Unique Referral Code
  referredBy: "XYZ789",          // Referrer's Code
  referralCount: 3,              // จำนวนคนที่ Refer มา
  totalReferralEarnings: 250,    // ยอด Commission ที่ได้รับ
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

### Collection: transactions
```javascript
{
  id: "tx_001",
  walletAddress: "Bgse...",
  type: "Purchase" | "Stake" | "Unstake" | "Claim" | "ReferralCommission",
  amount: 3000,
  solAmount: 1.5,                // สำหรับ Purchase
  status: "Verified" | "Demo",
  txHash: "5abc...",             // Solana TX Hash
  referralCode: "ABC123",        // ถ้าใช้ Referral
  payoutWallet: "Different...",  // ถ้าระบุ Wallet อื่น
  timestamp: Timestamp
}
```

### Collection: stakes
```javascript
{
  id: "stake_001",
  walletAddress: "Bgse...",
  amount: 1000,
  lockPeriod: 90,                // วัน
  apy: 12,                       // %
  startDate: Timestamp,
  endDate: Timestamp,
  status: "Active" | "Completed" | "Cancelled"
}
```

### Collection: config
```javascript
// Document: presale
{
  currentRate: 2000,
  minBuy: 0.1,
  maxBuy: 100,
  presaleGoal: 50000000,
  isPaused: false
}
```

### Collection: stats
```javascript
// Document: presale
{
  totalRaised: 150.5,
  totalSold: 315000,
  uniqueBuyers: 45,
  lastUpdated: Timestamp
}
```

---

## 🚀 การ Deploy

### Deploy ไปยัง Netlify

1. **ติดตั้ง Netlify CLI**
```bash
npm install -g netlify-cli
```

2. **Login**
```bash
netlify login
```

3. **Link Site**
```bash
netlify link --name wrc-presale-app
```

4. **Deploy**
```bash
# Build และ Deploy
npm run build
netlify deploy --prod

# หรือ Deploy พร้อม Build
netlify deploy --build --prod
```

---

### Environment Variables (Netlify)

ตั้งค่าผ่าน Dashboard หรือ CLI:

```bash
netlify env:set JWT_SECRET "your-secret-key"
netlify env:set SOLANA_RPC_URL "https://api.devnet.solana.com"
netlify env:set PROJECT_WALLET "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW"
netlify env:set ADMIN_WALLET_1 "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW"
netlify env:set FIREBASE_SERVICE_ACCOUNT_BASE64 "base64-encoded-json"
```

---

## 🧪 การทดสอบ

### ทดสอบ API

```bash
# Health Check
curl https://wrc-presale-app.netlify.app/api/health

# Presale Stats
curl https://wrc-presale-app.netlify.app/api/presale/stats
```

### ทดสอบด้วย Devnet SOL

1. ไปที่ https://faucet.solana.com
2. ใส่ Wallet Address
3. ขอ Test SOL
4. ใช้ SOL ซื้อ WRC บนเว็บ

---

## 🔧 การแก้ไขปัญหา

### ปัญหา: 502 Bad Gateway

**สาเหตุ:** Function timeout หรือ error

**วิธีแก้:**
1. ตรวจสอบ Logs: Netlify Dashboard → Functions
2. ตรวจสอบ Environment Variables
3. ตรวจสอบ Firebase Connection

---

### ปัญหา: toFixed is not a function

**สาเหตุ:** ค่าเป็น undefined

**วิธีแก้:**
```tsx
// ก่อน
{value.toFixed(2)}

// หลัง
{(value || 0).toFixed(2)}
```

---

### ปัญหา: API returns HTML

**สาเหตุ:** Redirect ผิดลำดับใน netlify.toml

**วิธีแก้:**
```toml
# ต้องวาง API redirect ก่อน SPA redirect
[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/api/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## 📚 Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite 5 |
| Styling | Tailwind CSS, CSS3 |
| Charts | Recharts |
| Icons | Lucide React |
| Blockchain | Solana Web3.js |
| Wallet | Phantom Wallet Adapter |
| Backend | Netlify Functions (Serverless) |
| Database | Firebase Firestore |
| Auth | JWT + Solana Message Signing |
| Hosting | Netlify |

---

## 📞 ติดต่อ

หากมีคำถามหรือพบปัญหา กรุณาติดต่อทีม Developer
