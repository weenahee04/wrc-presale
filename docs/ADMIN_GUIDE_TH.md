# 👨‍💼 คู่มือผู้ดูแลระบบ (Admin Guide)

## 🔑 การเข้าถึง Admin Panel

### Wallet ผู้ดูแลระบบ
```
BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW
```

### วิธีเข้าสู่ระบบ Admin
1. เปิดเว็บไซต์ https://wrc-presale-app.netlify.app
2. เชื่อมต่อด้วย Phantom Wallet ที่เป็น Admin Wallet
3. Login ตามปกติ (Sign Message)
4. เมนู **"Admin"** จะปรากฏใน Sidebar ทางซ้าย
5. กดเข้าสู่ Admin Panel

---

## 📊 หน้าที่ของผู้ดูแลระบบ

### 1. ดูสถิติ Presale

| ข้อมูล | คำอธิบาย |
|--------|----------|
| Total SOL Raised | ยอด SOL ที่ระดมทุนได้ทั้งหมด |
| Total WRC Sold | จำนวน WRC ที่ขายไปแล้ว |
| Unique Buyers | จำนวนผู้ซื้อ (นับไม่ซ้ำ) |
| Progress | เปอร์เซ็นต์ความสำเร็จของเป้าหมาย |

### 2. ปรับตั้งค่า Presale

| การตั้งค่า | ค่าเริ่มต้น | คำอธิบาย |
|-----------|------------|----------|
| Rate | 2000 | จำนวน WRC ที่ได้รับต่อ 1 SOL |
| Min Buy | 0.1 | จำนวน SOL ขั้นต่ำในการซื้อ |
| Max Buy | 100 | จำนวน SOL สูงสุดในการซื้อ |
| Presale Goal | 50,000,000 | เป้าหมาย WRC ที่จะขายทั้งหมด |

### 3. Export ข้อมูล

- **Export Purchases** - ดาวน์โหลดไฟล์ CSV รายการซื้อทั้งหมด
- **Export Users** - ดาวน์โหลดไฟล์ CSV รายชื่อผู้ใช้งาน

---

## ⚙️ การปรับตั้งค่า

### วิธีที่ 1: ผ่าน Admin Panel (แนะนำ)

1. เข้าสู่ Admin Panel
2. แก้ไขค่าที่ต้องการในฟอร์ม
3. กดปุ่ม **"Save"**
4. ระบบจะบันทึกและใช้ค่าใหม่ทันที

### วิธีที่ 2: ผ่าน Firebase Console

1. ไปที่ https://console.firebase.google.com
2. เลือก Project: **wrc-presale**
3. ไปที่ **Firestore Database**
4. เข้า Collection: `config`
5. เลือก Document: `presale`
6. แก้ไข fields ที่ต้องการ:
   - `currentRate`: อัตราแลกเปลี่ยน
   - `minBuy`: ขั้นต่ำ
   - `maxBuy`: สูงสุด
   - `presaleGoal`: เป้าหมาย

---

## 🔧 การเพิ่ม Admin Wallet ใหม่

### ขั้นตอน

1. เปิดไฟล์ `App.tsx`
2. ค้นหา `ADMIN_WALLETS`
3. เพิ่ม Wallet Address ใหม่:

```tsx
const ADMIN_WALLETS = [
  'BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW',
  'WALLET_ADDRESS_ใหม่ตรงนี้'
];
```

4. บันทึกไฟล์
5. Deploy ใหม่:
```bash
netlify deploy --prod
```

---

## 📈 การติดตามระบบ (Monitoring)

### ดู Logs บน Netlify

1. ไปที่ https://app.netlify.com/projects/wrc-presale-app
2. กดที่ **"Logs"** > **"Functions"**
3. เลือก function `api`
4. จะเห็น logs ทั้งหมดของ API

### ดูข้อมูลใน Firebase

1. ไปที่ https://console.firebase.google.com/project/wrc-presale
2. เลือก **"Firestore Database"**
3. ดู Collections ต่างๆ:
   - `users` - ข้อมูลผู้ใช้
   - `transactions` - ประวัติ Transaction
   - `config` - การตั้งค่า
   - `stats` - สถิติรวม

---

## 🚨 การจัดการเหตุฉุกเฉิน

### หยุดการขายชั่วคราว (Pause Presale)

1. ไปที่ Firebase Console
2. เข้า `config` > `presale`
3. เพิ่ม field: `isPaused: true`
4. ระบบจะหยุดรับการซื้อทันที

### เปิดการขายใหม่

1. ไปที่ Firebase Console
2. เข้า `config` > `presale`
3. ลบ field `isPaused` หรือเปลี่ยนเป็น `false`

### Block ผู้ใช้

1. ไปที่ Firebase Console
2. เข้า `config` > สร้าง document `blocklist`
3. เพิ่ม array `wallets` พร้อม Wallet Address ที่ต้องการ Block

---

## 📊 การทำ Report

### Daily Report Checklist

- [ ] ตรวจสอบยอดขายวันนี้
- [ ] ตรวจสอบผู้ใช้ใหม่
- [ ] ตรวจสอบ Referral Activities
- [ ] ตรวจสอบ Error Logs
- [ ] ตรวจสอบ SOL Balance ใน Project Wallet

### Weekly Report

- [ ] Export ข้อมูลการขาย
- [ ] คำนวณ Conversion Rate
- [ ] ตรวจสอบ Top Referrers
- [ ] ตรวจสอบ Staking Activities
- [ ] สรุปปัญหาที่พบและวิธีแก้ไข

---

## 🔐 ความปลอดภัย

### สิ่งที่ต้องรักษาความลับ

| รายการ | ตำแหน่ง |
|--------|---------|
| JWT Secret | Netlify Environment Variables |
| Firebase Service Account | Netlify Environment Variables |
| Admin Wallet Private Key | ใน Phantom Wallet |
| Recovery Phrase | เก็บ Offline |

### ข้อควรระวัง

- ❌ อย่าแชร์ Environment Variables
- ❌ อย่า commit ไฟล์ที่มี secrets ลง Git
- ❌ อย่าให้ Private Key แก่ใคร
- ✅ ใช้ 2FA กับ Netlify และ Firebase
- ✅ เปลี่ยน JWT Secret เป็นระยะ
- ✅ ตรวจสอบ Admin access logs

---

## 🛠️ การแก้ไขปัญหา

### ปัญหา: ผู้ใช้ไม่สามารถซื้อได้

1. ตรวจสอบ API Health:
```bash
curl https://wrc-presale-app.netlify.app/api/health
```

2. ตรวจสอบ Logs ใน Netlify
3. ตรวจสอบ Firebase Connection

### ปัญหา: ยอด Stats ไม่อัพเดท

1. ไปที่ Firebase Console
2. ตรวจสอบ `stats/presale` document
3. อาจต้อง trigger update manual

### ปัญหา: Admin Panel ไม่แสดง

1. ตรวจสอบว่า Login ด้วย Admin Wallet
2. ตรวจสอบว่า Wallet อยู่ใน ADMIN_WALLETS array
3. ลอง Logout แล้ว Login ใหม่

---

## 📞 ติดต่อ Developer

หากพบปัญหาที่ไม่สามารถแก้ไขได้:

1. รวบรวม Error Messages และ Logs
2. ระบุขั้นตอนการเกิดปัญหา
3. ส่งให้ Developer Team พร้อมข้อมูลด้านบน
