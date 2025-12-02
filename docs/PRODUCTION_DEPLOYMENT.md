# 🚀 Production Deployment Checklist

## ⚠️ สิ่งที่ต้องทำก่อน Deploy Production

### 1. 🔐 เตรียม Solana Mainnet Wallet

```bash
# ⚠️ CRITICAL: ใช้ wallet จริงที่มี SOL เพียงพอ
# ตั้งค่า PROJECT_WALLET ใน Netlify Environment Variables
```

**ขั้นตอน:**
1. สร้าง wallet ใหม่บน Phantom (สำหรับรับเงิน SOL)
2. Backup seed phrase ให้ปลอดภัย
3. ซื้อ SOL จำนวนหนึ่งเพื่อทดสอบ (0.1-1 SOL)
4. Copy wallet address

---

### 2. 🔥 Setup Firebase Production

**2.1 สร้าง Production Project**
```
1. ไป https://console.firebase.google.com
2. Create new project: "wrc-presale-production"
3. Enable Firestore Database (Production mode)
4. Generate service account key
```

**2.2 Initialize Firestore Collections**

สร้าง collection `config` และเพิ่ม document `presale`:

```javascript
{
  currentRate: 2000,           // 1 SOL = 2000 WRC (ปรับตามต้องการ)
  minBuy: 0.1,                 // ซื้อขั้นต่ำ 0.1 SOL
  maxBuy: 100,                 // ซื้อสูงสุด 100 SOL
  presaleGoal: 50000000,       // เป้าหมาย 50M WRC
  bonusPercent: 5,             // โบนัส 5%
  referralPercent: 5,          // Referral commission 5%
  network: "mainnet-beta",     // ⚠️ เปลี่ยนเป็น mainnet-beta
  projectWallet: "YOUR_WALLET_ADDRESS_HERE",  // ⚠️ ใส่ wallet จริง
  presaleActive: true,
  createdAt: FieldValue.serverTimestamp()
}
```

สร้าง collection `stats` และเพิ่ม document `presale`:

```javascript
{
  totalSolRaised: 0,
  totalWrcSold: 0,
  totalParticipants: 0,
  totalTransactions: 0,
  lastUpdated: FieldValue.serverTimestamp()
}
```

**2.3 Security Rules**

ไปที่ Firestore → Rules และตั้งค่า:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users - read own data only
    match /users/{userId} {
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if false; // Backend only
    }
    
    // Transactions - read own only
    match /transactions/{txId} {
      allow read: if request.auth != null && 
                     resource.data.userId == request.auth.uid;
      allow write: if false; // Backend only
    }
    
    // Config - public read
    match /config/{docId} {
      allow read: if true;
      allow write: if false;
    }
    
    // Stats - public read
    match /stats/{docId} {
      allow read: if true;
      allow write: if false;
    }
    
    // Staking - read own only
    match /staking/{stakeId} {
      allow read: if request.auth != null && 
                     resource.data.userId == request.auth.uid;
      allow write: if false;
    }
  }
}
```

---

### 3. 🔒 Netlify Environment Variables

ไปที่ **Netlify Dashboard** → Site Settings → Environment Variables

เพิ่ม/แก้ไข variables เหล่านี้:

| Variable | Value (Production) | Example |
|----------|-------------------|---------|
| `JWT_SECRET` | **สร้างใหม่! อย่าใช้ของเก่า** | `wrc-prod-jwt-XyZ789-2025` |
| `FIREBASE_SERVICE_ACCOUNT` | JSON จาก Production Firebase | `{"type":"service_account",...}` |
| `SOLANA_RPC_URL` | `https://api.mainnet-beta.solana.com` | - |
| `PROJECT_WALLET` | **Wallet ที่จะรับเงินจริง** | `Your43CharWalletAddress...` |
| `ADMIN_WALLETS` | Wallet addresses ของ admin (comma-separated) | `Wallet1,Wallet2` |

**⚠️ สำคัญ:**
- ใช้ JWT_SECRET ที่ยาวและซับซ้อน (> 32 ตัวอักษร)
- ห้าม commit JWT_SECRET ลงใน Git
- Backup service account JSON ให้ปลอดภัย

---

### 4. 🌐 เปลี่ยน Frontend Network Settings

Frontend จะอ่าน network จาก Backend config แต่ต้องแน่ใจว่า:

**ตรวจสอบ `App.tsx`:**
```typescript
// ตรงนี้ควรอ่านจาก API (ปกติแล้วทำอยู่แล้ว)
const config = await AdminAPI.getConfig();
// config.network จะเป็น "mainnet-beta"
```

---

### 5. 📝 อัพเดท Code สำหรับ Production

**5.1 แก้ไข `netlify/functions/api.js`**

เปลี่ยน default network:

```javascript
// บรรทัด 412
const defaultConfig = {
  currentRate: 2000,
  minBuy: 0.1,
  maxBuy: 100,
  presaleGoal: 50000000,
  bonusPercent: 5,
  referralPercent: 5,
  network: 'mainnet-beta',  // ⚠️ เปลี่ยนจาก devnet
  projectWallet: process.env.PROJECT_WALLET || 'YOUR_MAINNET_WALLET'
};
```

**5.2 ปิด Demo Mode**

ตรวจสอบว่าไม่มี demo wallet ใน production:

```typescript
// ใน App.tsx - ตรวจสอบว่าไม่มีการ hard-code demo wallet
if (userProfile.walletAddress === 'DEMO_WALLET') {
  // ⚠️ ในระบบจริงไม่ควรมี demo mode
}
```

---

### 6. 🧪 Testing บน Mainnet

**6.1 ทดสอบด้วยเงินจริง (จำนวนน้อย)**

1. Connect Phantom wallet ที่มี SOL จริง
2. ลองซื้อจำนวนน้อย (0.1 SOL)
3. ตรวจสอบ transaction บน Solscan Mainnet
4. ยืนยันว่า SOL ไปถึง project wallet
5. ตรวจสอบ WRC balance ใน dashboard

**6.2 Checklist ก่อนเปิดใช้งาน**

- [ ] Transaction ผ่านบน mainnet จริง
- [ ] SOL เข้า project wallet ถูกต้อง
- [ ] WRC balance อัพเดทถูกต้อง
- [ ] Referral system ทำงานได้
- [ ] Admin panel เข้าถึงได้
- [ ] Staking ทำงานได้
- [ ] Export data ได้

---

### 7. 🚀 Deploy to Production

```bash
# Build
npm run build

# Deploy to production
netlify deploy --prod

# ตรวจสอบ
netlify status
```

**หลัง Deploy:**

1. เปิด https://your-site.netlify.app
2. Connect wallet
3. ทดสอบซื้อจำนวนเล็กน้อย
4. ตรวจสอบทุกฟีเจอร์

---

### 8. 📊 Monitoring & Maintenance

**8.1 ติดตามทุกวัน:**

- Netlify Function Logs
- Firebase Usage (reads/writes)
- Solana Transaction Status
- User Complaints

**8.2 Backup ทุกวัน:**

```bash
# Firebase Export
firebase firestore:export gs://your-bucket/backup-$(date +%Y%m%d)
```

**8.3 ตั้ง Alerts:**

- Transaction failures
- Large purchases (> 10 SOL)
- API errors
- Database quota

---

### 9. 🔐 Security Hardening

**9.1 Rate Limiting (แนะนำเพิ่ม)**

เพิ่มใน `netlify/functions/api.js`:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 นาที
  max: 100 // จำกัด 100 requests ต่อ IP
});

const purchaseLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 นาที
  max: 5 // จำกัด 5 purchases ต่อนาที
});

app.use('/api/', limiter);
app.use('/api/transactions/purchase', purchaseLimiter);
```

**9.2 Whitelist Admin IPs (ถ้าต้องการ)**

---

### 10. 📞 Support & Emergency

**Emergency Contacts:**
- Developer: [Your Contact]
- Firebase Support: firebase.google.com/support
- Netlify Support: support.netlify.com
- Solana Status: status.solana.com

**Emergency Actions:**

```bash
# หยุด presale ฉุกเฉิน (ใน Firebase Console)
# เข้า config/presale → แก้ไข presaleActive = false

# ดู logs
netlify logs:function api

# Rollback deployment
netlify rollback
```

---

## ⚡ Quick Commands

```bash
# Check environment variables
netlify env:list

# Update environment variable
netlify env:set SOLANA_NETWORK mainnet-beta

# View function logs
netlify logs:function api --stream

# Check deployment status
netlify status
```

---

## 📋 Pre-Launch Checklist

### Critical (Must Do)
- [ ] เปลี่ยน network เป็น mainnet-beta
- [ ] ใช้ wallet address จริง
- [ ] ตั้ง JWT_SECRET ใหม่
- [ ] ทดสอบบน mainnet ด้วยเงินจริง
- [ ] Setup Firebase production
- [ ] ตั้ง Security Rules
- [ ] Backup service account key

### Important (Should Do)
- [ ] ตั้ง rate limiting
- [ ] ตั้ง monitoring alerts
- [ ] Backup strategy
- [ ] Document admin procedures
- [ ] Prepare customer support

### Nice to Have
- [ ] Custom domain
- [ ] SSL certificate
- [ ] Analytics setup
- [ ] Social media links
- [ ] Terms of Service page

---

## 🎯 Production Configuration Summary

| Setting | Development | Production |
|---------|------------|------------|
| Network | devnet | **mainnet-beta** |
| Solana RPC | api.devnet.solana.com | **api.mainnet-beta.solana.com** |
| Project Wallet | Test wallet | **Real wallet** |
| JWT Secret | Simple | **Complex & Secret** |
| Firebase | wrc-presale (dev) | **wrc-presale-production** |
| Rate Limiting | Off | **On** |
| Demo Mode | Enabled | **Disabled** |
| Monitoring | Manual | **Automated** |

---

## 🛡️ Security Reminders

1. **Never commit secrets to Git**
2. **Use environment variables for all sensitive data**
3. **Backup Firebase data daily**
4. **Monitor for suspicious activities**
5. **Keep service account key secure**
6. **Use strong JWT secret (> 32 chars)**
7. **Enable 2FA on all admin accounts**

---

## 📱 Post-Launch Marketing

1. Announce on social media
2. Update website with "LIVE" status
3. Send email to waitlist
4. Partner announcements
5. Influencer campaigns

---

**🚨 Emergency Stop Procedure:**

```javascript
// ใน Firebase Console → config/presale
{
  presaleActive: false,  // ⚠️ หยุดขายทันที
  maintenanceMode: true,
  maintenanceMessage: "System maintenance. Will be back soon."
}
```

Frontend จะแสดงข้อความ maintenance และปิด buy widget อัตโนมัติ.

---

**Document Version:** 1.0  
**Last Updated:** November 28, 2025  
**Status:** Ready for Production
