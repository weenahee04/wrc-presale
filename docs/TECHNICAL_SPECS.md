# 🔧 WRC Technical Specifications

## System Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                         FRONTEND                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     React + Vite                          │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────────┐  │  │
│  │  │ Landing │  │Dashboard│  │  Admin  │  │ Web3 Comps  │  │  │
│  │  │  Page   │  │  Views  │  │  Panel  │  │ (Live Data) │  │  │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              │                                  │
│                    services/api.ts                              │
│                              │                                  │
└──────────────────────────────┼──────────────────────────────────┘
                               │ HTTPS
┌──────────────────────────────┼──────────────────────────────────┐
│                         NETLIFY                                 │
│  ┌───────────────────────────┴───────────────────────────────┐ │
│  │              Netlify Functions (Serverless)                │ │
│  │  ┌─────────────────────────────────────────────────────┐  │ │
│  │  │                  api.js (Express)                    │  │ │
│  │  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────────┐   │  │ │
│  │  │  │  Auth  │ │  User  │ │ Trans  │ │   Admin    │   │  │ │
│  │  │  │ Routes │ │ Routes │ │ Routes │ │   Routes   │   │  │ │
│  │  │  └────────┘ └────────┘ └────────┘ └────────────┘   │  │ │
│  │  └─────────────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────────────┘ │
└──────────────────────────────┼──────────────────────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐
│    Firebase     │  │     Solana      │  │   CoinGecko     │
│   Firestore     │  │   Blockchain    │  │    Price API    │
│   (Database)    │  │   (Payments)    │  │   (SOL Price)   │
└─────────────────┘  └─────────────────┘  └─────────────────┘
```

---

## API Response Formats

### Success Response
```json
{
  "success": true,
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "error": "Error message"
}
```

### List Response (with pagination)
```json
{
  "success": true,
  "data": [...],
  "total": 100,
  "page": 1,
  "totalPages": 10
}
```

---

## Authentication Headers

### Request with Auth
```http
GET /api/user/me HTTP/1.1
Host: wrc-presale-app.netlify.app
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json
```

### JWT Payload
```json
{
  "userId": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "walletAddress": "BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW",
  "isAdmin": false,
  "iat": 1701100800,
  "exp": 1701187200
}
```

---

## Solana Transaction Flow

### Purchase Flow
```
1. User enters SOL amount
2. Frontend calculates WRC amount (SOL × rate × 1.05 bonus)
3. Frontend creates Solana transfer transaction:
   - From: User's wallet
   - To: Project wallet
   - Amount: SOL in lamports
4. User signs with Phantom
5. Frontend waits for on-chain confirmation
6. Frontend sends txHash to backend
7. Backend verifies on Solana RPC:
   - Transaction exists
   - Sender matches user
   - Recipient matches project wallet
   - Amount matches (±1% tolerance)
8. Backend checks for duplicate txHash
9. Backend credits WRC to user's account
10. Frontend shows success
```

### Transaction Verification Code
```javascript
// Backend verification (api.js)
const verifyTransaction = async (txHash, expectedSol, senderWallet) => {
  const connection = new Connection(process.env.SOLANA_RPC_URL);
  const tx = await connection.getTransaction(txHash, {
    commitment: 'confirmed'
  });
  
  if (!tx) throw new Error('Transaction not found');
  
  // Verify sender
  const sender = tx.transaction.message.accountKeys[0].toBase58();
  if (sender !== senderWallet) throw new Error('Sender mismatch');
  
  // Verify recipient
  const recipient = tx.transaction.message.accountKeys[1].toBase58();
  if (recipient !== process.env.PROJECT_WALLET) throw new Error('Invalid recipient');
  
  // Verify amount (with 1% tolerance for fees)
  const lamports = tx.meta.postBalances[1] - tx.meta.preBalances[1];
  const actualSol = lamports / 1e9;
  if (Math.abs(actualSol - expectedSol) > expectedSol * 0.01) {
    throw new Error('Amount mismatch');
  }
  
  return true;
};
```

---

## Firebase Security Rules (Recommended)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Transactions collection
    match /transactions/{txId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if false; // No modifications
    }
    
    // Config collection (admin only via backend)
    match /config/{docId} {
      allow read: if true; // Public read for presale config
      allow write: if false; // Backend only
    }
    
    // Stats collection
    match /stats/{docId} {
      allow read: if true;
      allow write: if false;
    }
  }
}
```

---

## Rate Limiting (Recommended for Production)

```javascript
// Add to api.js
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests, please try again later.' }
});

const purchaseLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // limit purchases
  message: { error: 'Too many purchase attempts.' }
});

app.use('/api/', limiter);
app.use('/api/transactions/purchase', purchaseLimiter);
```

---

## Error Codes

| Code | Meaning | Action |
|------|---------|--------|
| 400 | Bad Request | Check request body |
| 401 | Unauthorized | Login again |
| 403 | Forbidden | Not admin or token invalid |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate transaction |
| 429 | Too Many Requests | Wait and retry |
| 500 | Server Error | Check logs |

---

## Performance Optimization

### Frontend
- Lazy loading for charts
- Memoized components
- Debounced API calls
- LocalStorage caching

### Backend
- Firebase connection pooling
- Response caching for public endpoints
- Async/await for all DB operations

### Caching Strategy
```javascript
// Cache presale config for 60 seconds
let configCache = null;
let configCacheTime = 0;

app.get('/api/presale/config', async (req, res) => {
  const now = Date.now();
  if (configCache && now - configCacheTime < 60000) {
    return res.json(configCache);
  }
  
  const config = await db.collection('config').doc('presale').get();
  configCache = config.data();
  configCacheTime = now;
  res.json(configCache);
});
```

---

## Monitoring & Alerts

### Netlify Function Logs
```bash
# View real-time logs
netlify logs:function api

# View deploy logs
netlify logs
```

### Key Metrics to Monitor
- Function invocations
- Error rate
- Response time
- Firebase read/write operations
- Solana RPC calls

### Recommended Alerts
1. Error rate > 5%
2. Response time > 5 seconds
3. Failed transactions
4. Large purchases (> 10 SOL)
5. New admin additions

---

## Backup & Recovery

### Firebase Backup
```bash
# Export Firestore data
firebase firestore:export gs://your-bucket/backup

# Or use Firebase Console
# Firestore → Settings → Export/Import
```

### Critical Data to Backup
1. `users` collection
2. `transactions` collection
3. `staking` collection
4. `config` collection

### Recovery Procedure
1. Stop accepting new transactions
2. Restore from backup
3. Reconcile with on-chain data
4. Resume operations

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | Nov 27, 2025 | Initial release |
| - | - | Web3 features added |
| - | - | Live price ticker |
| - | - | Gas tracker |
| - | - | NFT badges |
| - | - | Activity feed |
