# AI Coding Agent Instructions for WRC Protocol

## Project Overview
**WRC** is a Solana-based presale/staking platform that combines a React/TypeScript frontend (Vite) with an Express.js backend. It manages token presales, user staking, referral programs, and admin controls for a cross-industry revenue-sharing protocol.

## Architecture

### Frontend (React + TypeScript + Vite)
- **Entry**: `App.tsx` - Main component with landing page and authenticated dashboard
- **Deployment**: Netlify (see `netlify.toml`)
- **Authentication**: Phantom wallet (Solana) with JWT tokens stored in localStorage
- **Communication**: `/api` proxy routes to backend (dev: `http://localhost:3001`)

### Backend (Express.js + Node.js)
- **Entry**: `backend/server.js`
- **Database**: Prisma ORM (schema in `backend/prisma/schema.prisma`)
- **Authentication**: JWT middleware (`backend/middleware/auth.js`)
- **Controllers**: Separate files per domain (auth, user, dashboard, transaction, admin)
- **Routes**: Single router file `backend/routes/api.js`

### Key Integration Points
1. **Phantom Wallet Connection**: Two-step auth flow - get nonce → sign message → verify signature on backend
2. **Presale Widget**: Displays exchange rate from admin config; users pay SOL to receive WRC tokens
3. **Staking System**: Users can lock WRC for flexible/30/90/180-day periods at different APYs
4. **Referral Tracking**: Each purchase tracks referral code and payout wallet (optional different address)
5. **Demo Mode Fallback**: When backend is unreachable, app falls back to mock data to maintain UX

## Critical Developer Workflows

### Starting Local Development
```bash
# Terminal 1: Frontend
npm install && npm run dev
# Runs on http://localhost:5173, proxies /api to backend

# Terminal 2: Backend (from backend/ directory)
npm install && npm run dev
# Runs on http://localhost:3001
```

### Environment Setup
- **Frontend**: Uses `.env.local` (referenced in `README.md` for GEMINI_API_KEY, though not actively used)
- **Backend**: Requires `.env` with:
  - `JWT_SECRET` (session signing key)
  - `FIREBASE_SERVICE_ACCOUNT` (JSON path if using Firebase)
  - `PORT` (default 3001)

### Build & Deploy
- **Frontend**: `npm run build` → Vite outputs to `dist/`
- **Backend**: Can be deployed serverless (exports as `module.exports = app` for netlify functions)
- **Functions**: `netlify/functions/api.js` wraps backend for serverless deployment

## Code Patterns & Conventions

### API Layer Pattern
- **File**: `services/api.ts`
- **Structure**: Organized by domain (AuthAPI, UserAPI, TransactionAPI, StakingAPI, AdminAPI, DashboardAPI)
- **Error Handling**: Timeouts after 15s; auto-logout on 401/403; graceful fallback to mock data
- **Auth Headers**: `Authorization: Bearer {token}` pattern

Example:
```typescript
export const UserAPI = {
  getProfile: async () => {
    const res = await fetchWithTimeout(`${API_URL}/user/me`, {
      headers: getAuthHeaders()
    });
    if (!res.ok && (res.status === 401 || res.status === 403)) {
      localStorage.removeItem('wrc_token'); // Auto logout
      return null;
    }
    return res.json();
  }
};
```

### Backend Controller Pattern
- Controllers receive Express `(req, res)` and use `req.user` (from JWT middleware)
- Response format: `{ success: true, data: {...} }` or `{ error: 'message' }`
- Example: `authController.getNonce()` returns `{ nonce: 'random_string' }`

### React Component Structure
- **Modular Views**: Dashboard splits into `overview`, `buy`, `staking`, `referrals`, `settings`, `admin` views
- **Toast System**: Global toast notifications via `ToastContainer` + `onToast` callback
- **Modals/Drawers**: Reusable `<Modal>` and `<Drawer>` components
- **State Fallbacks**: Components check for `walletAddress === 'DEMO_WALLET'` to trigger demo mode

### Staking Lock Periods
- **0 days** (Flexible): 4% APY
- **30 days**: 8% APY
- **90 days**: 12% APY
- **180 days**: 25% APY

### Presale Configuration
- Rate configurable via admin panel (default: 1 SOL = 2000 WRC)
- Min/Max buy limits enforced on frontend and backend
- 5% bonus applied to all purchases
- Optional payout wallet (different from connected wallet)
- Optional referral code input for tracking referrals

### Referral System
- Each user gets a unique referral code (6 chars, auto-generated on first visit to Referrals page)
- Buyer can enter a referral code at checkout (optional)
- Referrer receives **5% commission** on the WRC amount (credited immediately)
- Buyer's `referredBy` field is set on first purchase with a referral code
- Commission is tracked in `ReferralCommission` transaction type
- Tier system: BRONZE → SILVER → GOLD → DIAMOND based on referral count or earnings

## On-Chain Purchase Flow (Production)

### How Purchases Work
1. **Frontend** builds Solana transfer transaction (SOL → project wallet)
2. **User** signs with Phantom wallet
3. **Frontend** waits for on-chain confirmation (`confirmTransaction`)
4. **Frontend** sends txHash + amount to backend
5. **Backend** verifies the transaction on Solana RPC:
   - Checks tx exists and is confirmed
   - Validates sender = user's wallet
   - Validates recipient = project wallet from config
   - Validates amount matches (±1% tolerance for fees)
6. **Backend** checks for duplicate txHash to prevent double-spend
7. **Backend** credits WRC to user's Firestore record

### Key Security Features
- **On-chain verification**: Backend calls Solana RPC to verify every transaction
- **Duplicate prevention**: Each txHash can only be used once
- **Amount validation**: Confirmed SOL must match claimed amount
- **Recipient validation**: SOL must go to configured project wallet

### Transaction Statuses
- `Verified`: Confirmed on Solana blockchain
- `Demo`: Test transaction (demo mode only)

### Environment Variables (Backend)
```bash
SOLANA_RPC_URL=https://api.devnet.solana.com  # or mainnet-beta
PROJECT_WALLET=YourSolanaWalletAddress
ADMIN_WALLET_1=AdminWalletForAccess
```

## Authentication & Security

### Phantom Wallet Auth Flow
1. User clicks "Connect Wallet"
2. **Get Nonce**: `GET /api/auth/nonce/{address}` → returns random nonce
3. **Sign**: User signs nonce with Phantom wallet
4. **Login**: `POST /api/auth/login` with `{ address, signature }`
5. **Verify**: Backend validates signature matches nonce; returns JWT
6. **Store**: Frontend saves JWT in `localStorage['wrc_token']`

### Protected Endpoints
All routes prefixed `/api` with paths requiring auth use:
- Middleware: `authenticateToken` (checks Bearer token)
- Failure: Returns 401/403; frontend auto-logs out

### JWT Secret
- Defined in `backend/middleware/auth.js`
- **IMPORTANT**: Change `JWT_SECRET` environment variable in production

## Common Patterns to Replicate

### Adding a New User Feature
1. Add endpoint to `backend/routes/api.js`
2. Create/update controller in `backend/controllers/`
3. Add API wrapper in `services/api.ts`
4. Import and use API in component; wrap with `try/catch` and fallback to mock data
5. Test with both real backend and demo mode (simulate by disconnecting backend)

### Handling Backend Failures
- All API calls use `fetchWithTimeout` (15s timeout)
- On error: Log to console, show toast, optionally fallback to mock data
- Pattern: `try { real API } catch { use MOCK_* if in demo mode, else show error }`

### Component State Pattern
```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');
const [data, setData] = useState(null);

useEffect(() => {
  const fetch = async () => {
    try {
      if (userProfile?.walletAddress === 'DEMO_WALLET') {
        setData(MOCK_DATA);
        return;
      }
      const res = await API.fetch();
      setData(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  fetch();
}, [userProfile]);
```

## Key Files Reference

| File | Purpose |
|------|---------|
| `App.tsx` | Main entry; 2000+ lines combining landing & dashboard |
| `services/api.ts` | All backend communication |
| `backend/server.js` | Express app setup; serverless export |
| `backend/routes/api.js` | Route definitions |
| `backend/middleware/auth.js` | JWT verification |
| `backend/controllers/*.js` | Business logic per domain |
| `types.ts` | TypeScript interfaces (PresaleRound, RoadmapItem, TokenAlloc) |
| `vite.config.ts` | Proxy config: `/api` → `localhost:3001` |

## Styling & UI

- **Framework**: Tailwind CSS (utility classes)
- **Icons**: lucide-react (30+ icons used throughout)
- **Charts**: recharts (Pie, Area, Bar, Line charts)
- **Dark Theme**: Primary colors: `#020617`, `#0a1512`; Accent: emerald (green) and teal
- **Animations**: Custom CSS keyframes for `animate-blob`, `animate-fade-in-up`, etc.

## Testing & Debugging Tips

1. **Backend Unavailable**: App automatically switches to MOCK_* data; check browser console for fallback messages
2. **JWT Issues**: Check `localStorage['wrc_token']` in DevTools; clear and re-login if expired
3. **Wallet Connection**: Ensure Phantom is installed and active on Devnet/Mainnet as configured
4. **API Timeouts**: Frontend waits 15s before failing; backend logs to console
5. **Presale Rate Changes**: Admin updates config; frontend reads on dashboard load

## Don't Do / Avoid

- ❌ Hardcode wallet addresses or keys in code
- ❌ Store sensitive data outside `backend/.env`
- ❌ Assume backend is always available (always have mock fallback)
- ❌ Bypass JWT middleware for "convenience"
- ❌ Add new routes without updating `backend/routes/api.js`
- ❌ Modify Prisma schema without running migrations
