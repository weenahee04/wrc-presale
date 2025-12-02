# WRC Presale - Database Schema & API Documentation

## 📊 Database Schema (Firebase Firestore)

### Overview
```
Firestore Database
├── users/                  # User profiles & balances
├── transactions/           # All transaction records  
├── stakes/                 # Staking positions
├── config/                 # System configuration
│   └── presale            # Presale settings
├── stats/                  # Aggregated statistics
│   └── presale            # Presale progress
└── referralCommissions/    # Referral commission history
```

---

## 📁 Collections Detail

### 1. `users` Collection
**Document ID:** Wallet Address (e.g., `BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW`)

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| `walletAddress` | string | Solana wallet address (primary key) | required |
| `wrcBalance` | number | Current WRC token balance | 0 |
| `stakedBalance` | number | Currently staked WRC amount | 0 |
| `totalPurchased` | number | Total WRC ever purchased | 0 |
| `totalSolSpent` | number | Total SOL spent on purchases | 0 |
| `referralCode` | string | User's unique referral code (6 chars) | auto-generated |
| `referredBy` | string | Referral code used when first purchasing | null |
| `referralCount` | number | Number of users referred | 0 |
| `referralEarnings` | number | Total WRC earned from referrals | 0 |
| `payoutWallet` | string | Preferred payout wallet (if different) | null |
| `createdAt` | timestamp | Account creation date | server timestamp |
| `updatedAt` | timestamp | Last update time | server timestamp |
| `lastLoginAt` | timestamp | Last login timestamp | null |
| `isAdmin` | boolean | Admin privileges | false |
| `isBanned` | boolean | Account banned status | false |

**Indexes Required:**
- `referralCode` (unique)
- `referredBy`
- `createdAt` (descending)

**Example Document:**
```json
{
  "walletAddress": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "wrcBalance": 5250,
  "stakedBalance": 2000,
  "totalPurchased": 7250,
  "totalSolSpent": 3.5,
  "referralCode": "ABC123",
  "referredBy": "XYZ789",
  "referralCount": 5,
  "referralEarnings": 525,
  "payoutWallet": null,
  "createdAt": "2025-01-15T10:30:00Z",
  "updatedAt": "2025-01-20T15:45:00Z",
  "lastLoginAt": "2025-01-20T15:45:00Z",
  "isAdmin": false,
  "isBanned": false
}
```

---

### 2. `transactions` Collection
**Document ID:** Auto-generated

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| `id` | string | Auto-generated transaction ID | auto |
| `walletAddress` | string | User's wallet address | required |
| `type` | string | Transaction type (see below) | required |
| `amount` | number | WRC amount involved | required |
| `solAmount` | number | SOL amount (for purchases) | null |
| `status` | string | Transaction status | "Pending" |
| `txHash` | string | Solana transaction signature | null |
| `referralCode` | string | Referral code used (purchases) | null |
| `payoutWallet` | string | Target wallet for tokens | walletAddress |
| `lockPeriod` | number | Lock days (for staking) | null |
| `apy` | number | APY percentage (for staking) | null |
| `unlockDate` | timestamp | When stake unlocks | null |
| `createdAt` | timestamp | Transaction creation time | server timestamp |
| `verifiedAt` | timestamp | When verified on-chain | null |
| `metadata` | object | Additional data | {} |

**Transaction Types:**
| Type | Description |
|------|-------------|
| `Purchase` | Buying WRC with SOL |
| `Stake` | Staking WRC tokens |
| `Unstake` | Unstaking WRC tokens |
| `Claim` | Claiming staking rewards |
| `ReferralCommission` | Receiving referral commission |
| `Airdrop` | Admin airdrop distribution |
| `Withdrawal` | Token withdrawal (post-presale) |

**Status Values:**
| Status | Description |
|--------|-------------|
| `Pending` | Awaiting confirmation |
| `Verified` | Confirmed on Solana blockchain |
| `Failed` | Transaction failed |
| `Cancelled` | Cancelled by user/admin |
| `Demo` | Demo/test transaction |

**Indexes Required:**
- `walletAddress` + `createdAt` (descending)
- `type` + `createdAt` (descending)
- `txHash` (unique where not null)
- `status`

**Example Document:**
```json
{
  "id": "tx_abc123",
  "walletAddress": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "type": "Purchase",
  "amount": 2100,
  "solAmount": 1.0,
  "status": "Verified",
  "txHash": "5KtP...abc123",
  "referralCode": "XYZ789",
  "payoutWallet": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "createdAt": "2025-01-20T10:30:00Z",
  "verifiedAt": "2025-01-20T10:30:45Z",
  "metadata": {
    "rate": 2000,
    "bonus": 100,
    "network": "devnet"
  }
}
```

---

### 3. `stakes` Collection
**Document ID:** Auto-generated

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| `id` | string | Stake position ID | auto |
| `walletAddress` | string | User's wallet address | required |
| `amount` | number | Staked WRC amount | required |
| `lockPeriod` | number | Lock period in days | required |
| `apy` | number | APY percentage | required |
| `status` | string | Stake status | "Active" |
| `startDate` | timestamp | Stake start time | server timestamp |
| `endDate` | timestamp | Calculated unlock date | calculated |
| `earnedRewards` | number | Accumulated rewards | 0 |
| `claimedRewards` | number | Already claimed rewards | 0 |
| `lastRewardCalc` | timestamp | Last reward calculation | server timestamp |
| `unstakeRequestedAt` | timestamp | When unstake was requested | null |
| `completedAt` | timestamp | When stake was completed | null |

**Lock Periods & APY:**
| Period | Days | APY |
|--------|------|-----|
| Flexible | 0 | 4% |
| Short | 30 | 8% |
| Medium | 90 | 12% |
| Long | 180 | 25% |

**Status Values:**
| Status | Description |
|--------|-------------|
| `Active` | Currently staked |
| `PendingUnstake` | Unstake requested, waiting for lock |
| `Completed` | Fully unstaked |
| `Cancelled` | Early withdrawal (penalty applied) |

**Indexes Required:**
- `walletAddress` + `status`
- `endDate` (for unlock queries)
- `status` + `startDate`

**Example Document:**
```json
{
  "id": "stake_xyz789",
  "walletAddress": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "amount": 2000,
  "lockPeriod": 90,
  "apy": 12,
  "status": "Active",
  "startDate": "2025-01-15T10:00:00Z",
  "endDate": "2025-04-15T10:00:00Z",
  "earnedRewards": 59.18,
  "claimedRewards": 0,
  "lastRewardCalc": "2025-01-20T00:00:00Z"
}
```

---

### 4. `config/presale` Document
**Document Path:** `config/presale`

| Field | Type | Description | Default |
|-------|------|-------------|---------|
| `currentRate` | number | WRC per 1 SOL | 2000 |
| `minBuy` | number | Minimum SOL purchase | 0.1 |
| `maxBuy` | number | Maximum SOL purchase | 100 |
| `maxPerWallet` | number | Max total SOL per wallet | 500 |
| `presaleGoal` | number | Target WRC to sell | 50000000 |
| `bonusPercent` | number | Purchase bonus % | 5 |
| `referralPercent` | number | Referral commission % | 5 |
| `projectWallet` | string | SOL receiving wallet | required |
| `network` | string | Solana network | "devnet" |
| `isPaused` | boolean | Pause all purchases | false |
| `isEnded` | boolean | Presale has ended | false |
| `startDate` | timestamp | Presale start time | null |
| `endDate` | timestamp | Presale end time | null |
| `currentStage` | number | Current presale stage | 1 |
| `updatedAt` | timestamp | Last config update | server timestamp |
| `updatedBy` | string | Admin who last updated | null |

**Example Document:**
```json
{
  "currentRate": 2000,
  "minBuy": 0.1,
  "maxBuy": 100,
  "maxPerWallet": 500,
  "presaleGoal": 50000000,
  "bonusPercent": 5,
  "referralPercent": 5,
  "projectWallet": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "network": "devnet",
  "isPaused": false,
  "isEnded": false,
  "startDate": "2025-01-01T00:00:00Z",
  "endDate": "2025-03-31T23:59:59Z",
  "currentStage": 1,
  "updatedAt": "2025-01-20T10:00:00Z",
  "updatedBy": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW"
}
```

---

### 5. `stats/presale` Document
**Document Path:** `stats/presale`

| Field | Type | Description |
|-------|------|-------------|
| `totalSolRaised` | number | Total SOL received |
| `totalWrcSold` | number | Total WRC sold |
| `totalWrcBonuses` | number | Total bonus WRC given |
| `totalReferralPaid` | number | Total referral commissions |
| `uniqueBuyers` | number | Unique wallet count |
| `totalTransactions` | number | Total purchase transactions |
| `averagePurchase` | number | Average SOL per purchase |
| `largestPurchase` | number | Largest single purchase (SOL) |
| `totalStaked` | number | Total WRC currently staked |
| `totalStakers` | number | Unique stakers count |
| `lastUpdated` | timestamp | Last stats recalculation |

**Example Document:**
```json
{
  "totalSolRaised": 1250.5,
  "totalWrcSold": 2625000,
  "totalWrcBonuses": 131250,
  "totalReferralPaid": 52500,
  "uniqueBuyers": 342,
  "totalTransactions": 856,
  "averagePurchase": 1.46,
  "largestPurchase": 100,
  "totalStaked": 1500000,
  "totalStakers": 128,
  "lastUpdated": "2025-01-20T15:00:00Z"
}
```

---

### 6. `referralCommissions` Collection
**Document ID:** Auto-generated

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Commission record ID |
| `referrerWallet` | string | Referrer's wallet address |
| `buyerWallet` | string | Buyer's wallet address |
| `purchaseAmount` | number | Original WRC purchase amount |
| `commissionAmount` | number | WRC commission earned |
| `purchaseTxId` | string | Related purchase transaction ID |
| `status` | string | Commission status |
| `createdAt` | timestamp | When commission was earned |
| `paidAt` | timestamp | When credited to referrer |

**Example Document:**
```json
{
  "id": "ref_abc123",
  "referrerWallet": "Abc...789",
  "buyerWallet": "Xyz...123",
  "purchaseAmount": 2000,
  "commissionAmount": 100,
  "purchaseTxId": "tx_xyz789",
  "status": "Paid",
  "createdAt": "2025-01-20T10:30:00Z",
  "paidAt": "2025-01-20T10:30:01Z"
}
```

---

### 7. `notifications` Collection
**Document ID:** Auto-generated

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Notification ID |
| `walletAddress` | string | Target user (null = broadcast) |
| `title` | string | Notification title |
| `message` | string | Notification body |
| `type` | string | info / success / warning / error |
| `isRead` | boolean | Read status |
| `link` | string | Optional action link |
| `createdAt` | timestamp | Creation time |
| `expiresAt` | timestamp | Auto-delete time |

---

### 8. `adminLogs` Collection
**Document ID:** Auto-generated

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Log entry ID |
| `adminWallet` | string | Admin who performed action |
| `action` | string | Action type |
| `target` | string | Target resource |
| `details` | object | Action details |
| `ipAddress` | string | Request IP |
| `userAgent` | string | Browser info |
| `createdAt` | timestamp | Action timestamp |

---

## 🔌 API Endpoints

### Base URL
- **Production:** `https://wrc-presale-app.netlify.app/api`
- **Development:** `http://localhost:8888/api`

### Authentication
All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

---

## 📡 Public Endpoints (No Auth Required)

### `GET /api/health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-01-20T10:00:00Z",
  "firebase": "connected"
}
```

---

### `GET /api/auth/nonce/:address`
Get authentication nonce for wallet signing.

**Parameters:**
| Name | Type | Description |
|------|------|-------------|
| `address` | path | Wallet address |

**Response:**
```json
{
  "nonce": "Sign this message to authenticate with WRC Protocol: 1705750000000-abc123"
}
```

---

### `POST /api/auth/login`
Authenticate with signed message.

**Request Body:**
```json
{
  "address": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "signature": "base58_encoded_signature"
}
```

**Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "walletAddress": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
    "wrcBalance": 5000,
    "referralCode": "ABC123"
  }
}
```

---

### `GET /api/presale/stats`
Get public presale statistics.

**Response:**
```json
{
  "totalSolRaised": 1250.5,
  "totalWrcSold": 2625000,
  "presaleGoal": 50000000,
  "progress": 5.25,
  "uniqueBuyers": 342,
  "currentRate": 2000,
  "bonusPercent": 5,
  "isPaused": false
}
```

---

### `GET /api/admin/config`
Get presale configuration (public read).

**Response:**
```json
{
  "currentRate": 2000,
  "minBuy": 0.1,
  "maxBuy": 100,
  "presaleGoal": 50000000,
  "projectWallet": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "network": "devnet",
  "bonusPercent": 5,
  "referralPercent": 5
}
```

---

## 🔐 Protected Endpoints (Auth Required)

### User Endpoints

#### `GET /api/user/me`
Get current user profile.

**Response:**
```json
{
  "walletAddress": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "wrcBalance": 5000,
  "stakedBalance": 2000,
  "referralCode": "ABC123",
  "referredBy": "XYZ789",
  "referralCount": 5,
  "referralEarnings": 525,
  "createdAt": "2025-01-15T10:00:00Z"
}
```

---

#### `GET /api/user/referral-stats`
Get referral statistics.

**Response:**
```json
{
  "referralCode": "ABC123",
  "totalReferrals": 5,
  "totalEarnings": 525,
  "tier": "SILVER",
  "history": [
    {
      "id": "ref_001",
      "user": "Xyz...123",
      "date": "2025-01-20",
      "amount": "2000 WRC",
      "earn": "100 WRC"
    }
  ]
}
```

---

#### `GET /api/user/notifications`
Get user notifications.

**Response:**
```json
[
  {
    "id": "notif_001",
    "title": "Purchase Confirmed",
    "message": "Your purchase of 2100 WRC has been confirmed.",
    "type": "success",
    "isRead": false,
    "createdAt": "2025-01-20T10:30:00Z"
  }
]
```

---

#### `PUT /api/user/notifications/:id/read`
Mark notification as read.

**Response:**
```json
{
  "success": true
}
```

---

### Transaction Endpoints

#### `GET /api/transactions`
Get user's transaction history.

**Query Parameters:**
| Name | Type | Default | Description |
|------|------|---------|-------------|
| `limit` | number | 50 | Max results |
| `offset` | number | 0 | Pagination offset |
| `type` | string | all | Filter by type |

**Response:**
```json
[
  {
    "id": "tx_001",
    "type": "Purchase",
    "amount": 2100,
    "solAmount": 1.0,
    "status": "Verified",
    "txHash": "5KtP...abc",
    "createdAt": "2025-01-20T10:30:00Z"
  }
]
```

---

#### `POST /api/transactions/purchase`
Record a new purchase.

**Request Body:**
```json
{
  "txHash": "5KtP...abc123",
  "solAmount": 1.5,
  "wrcAmount": 3150,
  "payoutWallet": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "referralCode": "XYZ789"
}
```

**Response:**
```json
{
  "success": true,
  "transaction": {
    "id": "tx_abc123",
    "type": "Purchase",
    "amount": 3150,
    "solAmount": 1.5,
    "status": "Verified"
  },
  "newBalance": 8150,
  "referralBonus": 157.5
}
```

---

### Staking Endpoints

#### `GET /api/staking/positions`
Get user's staking positions.

**Response:**
```json
{
  "positions": [
    {
      "id": "stake_001",
      "amount": 2000,
      "lockPeriod": 90,
      "apy": 12,
      "status": "Active",
      "startDate": "2025-01-15T10:00:00Z",
      "endDate": "2025-04-15T10:00:00Z",
      "earnedRewards": 59.18,
      "claimableRewards": 59.18
    }
  ],
  "totalStaked": 2000,
  "totalRewards": 59.18,
  "claimableRewards": 59.18
}
```

---

#### `POST /api/staking/stake`
Create new stake position.

**Request Body:**
```json
{
  "amount": 1000,
  "lockPeriod": 90
}
```

**Response:**
```json
{
  "success": true,
  "stake": {
    "id": "stake_abc123",
    "amount": 1000,
    "lockPeriod": 90,
    "apy": 12,
    "endDate": "2025-04-20T10:00:00Z"
  },
  "newBalance": 4000,
  "newStakedBalance": 3000
}
```

---

#### `POST /api/staking/unstake`
Unstake tokens.

**Request Body:**
```json
{
  "stakeId": "stake_001"
}
```

**Response:**
```json
{
  "success": true,
  "unstaked": 2000,
  "rewards": 59.18,
  "penalty": 0,
  "newBalance": 6059.18,
  "newStakedBalance": 0
}
```

---

#### `POST /api/staking/claim`
Claim staking rewards.

**Request Body:**
```json
{
  "stakeId": "stake_001"
}
```

**Response:**
```json
{
  "success": true,
  "claimed": 59.18,
  "newBalance": 5059.18
}
```

---

### Dashboard Endpoints

#### `GET /api/dashboard/stats`
Get dashboard statistics.

**Response:**
```json
{
  "total_wrc": 5000,
  "staked_wrc": 2000,
  "claimable_rewards": 59.18,
  "referral_usd": 26.25,
  "total_sol_contributed": 2.5,
  "portfolio_value_usd": 125.50
}
```

---

#### `GET /api/dashboard/presale-progress`
Get presale progress data.

**Response:**
```json
{
  "totalSolRaised": 1250.5,
  "totalWrcSold": 2625000,
  "targetSol": 25000,
  "progress": 5.0,
  "participants": 342,
  "wrcPrice": 0.0005,
  "stage": 1,
  "daysRemaining": 70
}
```

---

## 👮 Admin Endpoints (Admin Auth Required)

### `PUT /api/admin/config`
Update presale configuration.

**Request Body:**
```json
{
  "currentRate": 2500,
  "minBuy": 0.2,
  "maxBuy": 50,
  "isPaused": false
}
```

**Response:**
```json
{
  "success": true,
  "config": {
    "currentRate": 2500,
    "minBuy": 0.2,
    "maxBuy": 50,
    "isPaused": false
  }
}
```

---

### `GET /api/admin/stats`
Get detailed admin statistics.

**Response:**
```json
{
  "presale": {
    "totalSolRaised": 1250.5,
    "totalWrcSold": 2625000,
    "uniqueBuyers": 342,
    "verifiedTransactions": 856
  },
  "staking": {
    "totalStaked": 1500000,
    "totalStakers": 128,
    "pendingRewards": 45000
  },
  "referrals": {
    "totalCommissionsPaid": 52500,
    "activeReferrers": 89
  }
}
```

---

### `GET /api/admin/users`
List all users with filters.

**Query Parameters:**
| Name | Type | Description |
|------|------|-------------|
| `limit` | number | Results per page |
| `offset` | number | Pagination offset |
| `sortBy` | string | Field to sort by |
| `order` | string | asc / desc |
| `search` | string | Search by wallet |

**Response:**
```json
{
  "users": [...],
  "total": 342,
  "page": 1,
  "totalPages": 35
}
```

---

### `GET /api/admin/transactions`
List all transactions.

**Query Parameters:**
| Name | Type | Description |
|------|------|-------------|
| `limit` | number | Results per page |
| `type` | string | Filter by type |
| `status` | string | Filter by status |

**Response:**
```json
{
  "transactions": [...],
  "total": 856
}
```

---

### `POST /api/admin/airdrop`
Send airdrop to users.

**Request Body:**
```json
{
  "recipients": [
    { "wallet": "Abc...123", "amount": 1000 },
    { "wallet": "Xyz...789", "amount": 500 }
  ],
  "reason": "Community reward"
}
```

**Response:**
```json
{
  "success": true,
  "processed": 2,
  "totalAmount": 1500
}
```

---

### `POST /api/admin/ban-user`
Ban or unban a user.

**Request Body:**
```json
{
  "walletAddress": "Bad...Actor",
  "isBanned": true,
  "reason": "Suspicious activity"
}
```

---

### `GET /api/admin/export/:type`
Export data as CSV.

**Parameters:**
| Name | Values |
|------|--------|
| `type` | users, transactions, stakes |

**Response:** CSV file download

---

## 🔄 Webhooks (Future)

### Transaction Confirmed
```json
{
  "event": "transaction.confirmed",
  "data": {
    "txId": "tx_abc123",
    "wallet": "Bgse...",
    "type": "Purchase",
    "amount": 2100
  },
  "timestamp": "2025-01-20T10:30:00Z"
}
```

### Stake Unlocked
```json
{
  "event": "stake.unlocked",
  "data": {
    "stakeId": "stake_001",
    "wallet": "Bgse...",
    "amount": 2000,
    "rewards": 59.18
  },
  "timestamp": "2025-04-15T10:00:00Z"
}
```

---

## 🔒 Security Rules (Firestore)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{walletAddress} {
      allow read: if request.auth != null && request.auth.token.address == walletAddress;
      allow write: if false; // Only via Cloud Functions
    }
    
    // Transactions - read own, create via API only
    match /transactions/{txId} {
      allow read: if request.auth != null && 
                     resource.data.walletAddress == request.auth.token.address;
      allow write: if false;
    }
    
    // Config - public read, admin write
    match /config/{doc} {
      allow read: if true;
      allow write: if false; // Only via admin API
    }
    
    // Stats - public read
    match /stats/{doc} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

---

## 📊 Error Codes

| Code | HTTP | Description |
|------|------|-------------|
| `AUTH_REQUIRED` | 401 | Authentication required |
| `AUTH_INVALID` | 403 | Invalid or expired token |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Invalid input data |
| `DUPLICATE_TX` | 409 | Transaction already processed |
| `INSUFFICIENT_BALANCE` | 400 | Not enough WRC balance |
| `PRESALE_PAUSED` | 403 | Presale is currently paused |
| `MIN_AMOUNT` | 400 | Below minimum purchase amount |
| `MAX_AMOUNT` | 400 | Exceeds maximum purchase amount |
| `RATE_LIMIT` | 429 | Too many requests |
| `SERVER_ERROR` | 500 | Internal server error |

---

## 📝 Change Log

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2025-01-20 | Initial schema design |
| 1.1.0 | 2025-01-25 | Added staking endpoints |
| 1.2.0 | 2025-01-27 | Added admin endpoints |
