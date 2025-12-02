# 👨‍💼 คู่มือ Admin - WRC Presale Platform

## 🔑 การเข้าถึง Admin Panel

### Admin Wallet
```
BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW
```

### วิธีเข้าถึง
1. Login ด้วย Phantom Wallet ที่เป็น Admin Wallet
2. เมนู **"Admin"** จะปรากฏใน Sidebar
3. คลิกเพื่อเข้าสู่ Admin Panel

---

## 📊 ฟังก์ชัน Admin

### 1. ดู Presale Statistics

| Metric | Description |
|--------|-------------|
| Total SOL Raised | ยอด SOL ที่ระดมทุนได้ทั้งหมด |
| Total WRC Sold | จำนวน WRC ที่ขายไปแล้ว |
| Unique Buyers | จำนวนผู้ซื้อ (ไม่ซ้ำ) |
| Progress | % ของเป้าหมาย |

### 2. ปรับ Presale Config

| Setting | Default | Description |
|---------|---------|-------------|
| Rate | 2000 | จำนวน WRC ต่อ 1 SOL |
| Min Buy | 0.1 | SOL ขั้นต่ำในการซื้อ |
| Max Buy | 100 | SOL สูงสุดในการซื้อ |
| Presale Goal | 50,000,000 | เป้าหมาย WRC ที่จะขาย |

### 3. Export Data

- **Export Purchases** - ดาวน์โหลด CSV รายการซื้อทั้งหมด
- **Export Users** - ดาวน์โหลด CSV รายชื่อผู้ใช้

---

## ⚙️ การปรับ Config

### ผ่าน Admin Panel (UI)
1. ไปที่ Admin Panel
2. แก้ไขค่าที่ต้องการ
3. กด Save

### ผ่าน Firebase Console
1. ไปที่ https://console.firebase.google.com
2. เลือก Project: **wrc-presale**
3. ไปที่ Firestore Database
4. เข้า Collection: `config` → Document: `presale`
5. แก้ไข fields ที่ต้องการ

---

## 🔧 การเพิ่ม Admin Wallet

### วิธีที่ 1: แก้ไขใน App.tsx
```tsx
// ค้นหา ADMIN_WALLETS array
const ADMIN_WALLETS = [
  'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW',
  'NEW_ADMIN_WALLET_ADDRESS_HERE'  // เพิ่มบรรทัดนี้
];
```

### วิธีที่ 2: ผ่าน Environment Variable
1. ตั้งค่าใน Netlify:
```bash
netlify env:set ADMIN_WALLET_2 "NEW_WALLET_ADDRESS"
```
2. แก้ไข function ให้อ่านจาก env

---

## 📈 Monitoring

### Netlify Dashboard
- https://app.netlify.com/projects/wrc-presale-app

### Firebase Console
- https://console.firebase.google.com/project/wrc-presale

### ดู Function Logs
```bash
netlify logs:function api
```

---

## 🚨 Emergency Actions

### ปิดการขาย (Pause Presale)
1. ไป Firebase Console
2. แก้ `config/presale`:
   - ตั้ง `isPaused: true`

### Refund (ถ้าจำเป็น)
- ต้องทำ manual ผ่าน Solana CLI หรือ Phantom

### Block User
- เพิ่ม wallet address ใน blocklist ใน Firebase

---

## 📊 Reports

### Daily Report Checklist
- [ ] ตรวจสอบยอดขายวันนี้
- [ ] ตรวจสอบ new users
- [ ] ตรวจสอบ referral activities
- [ ] ตรวจสอบ error logs

### Weekly Report
- [ ] Export sales data
- [ ] Calculate conversion rate
- [ ] Review top referrers
- [ ] Check staking activities
