# 📘 คู่มือการใช้งาน WRC Presale Platform

## 🌐 ข้อมูลเว็บไซต์

| รายการ | ค่า |
|--------|-----|
| **เว็บไซต์** | https://wrc-presale-app.netlify.app |
| **เครือข่าย** | Solana Devnet (โหมดทดสอบ) |
| **Wallet โปรเจค** | `BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW` |

---

## 👤 คู่มือผู้ใช้งาน

### 1. การเชื่อมต่อ Wallet

#### ขั้นตอนที่ 1: ติดตั้ง Phantom Wallet
1. ไปที่ https://phantom.app
2. กด "Download" และติดตั้ง Extension บน Browser
3. สร้าง Wallet ใหม่ หรือนำเข้า Wallet ที่มีอยู่
4. จด Recovery Phrase เก็บไว้ในที่ปลอดภัย

#### ขั้นตอนที่ 2: เปลี่ยนเป็น Devnet
1. เปิด Phantom Wallet
2. กดที่ไอคอน ⚙️ (Settings) มุมล่างซ้าย
3. เลื่อนลงไปหา "Developer Settings"
4. กดเปิด "Testnet Mode"
5. เลือก "Devnet"

#### ขั้นตอนที่ 3: เชื่อมต่อกับเว็บไซต์
1. ไปที่ https://wrc-presale-app.netlify.app
2. กดปุ่ม **"Buy WRC Now"**
3. เลือก **"Phantom Wallet"**
4. Phantom จะขึ้นมาให้ยืนยันการเชื่อมต่อ กด "Connect"
5. จะมี popup ขอให้ Sign message กด "Sign" เพื่อ Login

---

### 2. การขอ SOL ฟรี (สำหรับทดสอบ)

เนื่องจากระบบทำงานบน Devnet คุณสามารถขอ SOL ฟรีได้:

1. ไปที่ https://faucet.solana.com
2. คัดลอก Wallet Address ของคุณจาก Phantom
3. วางใน Faucet แล้วกด "Airdrop"
4. รอสักครู่ SOL จะเข้า Wallet

**หมายเหตุ:** SOL บน Devnet ไม่มีมูลค่าจริง ใช้สำหรับทดสอบเท่านั้น

---

### 3. การซื้อ WRC Token

#### อัตราแลกเปลี่ยน
| 1 SOL | = | 2,000 WRC |
|-------|---|-----------|
| + โบนัส | | +5% |

#### ขั้นตอนการซื้อ
1. หลังจาก Login จะเข้าสู่หน้า Dashboard
2. กดเมนู **"Buy WRC"** ทางซ้าย
3. ใส่จำนวน SOL ที่ต้องการซื้อ
   - ขั้นต่ำ: 0.1 SOL
   - สูงสุด: 100 SOL
4. ระบบจะแสดงจำนวน WRC ที่จะได้รับ (รวมโบนัส 5%)
5. (ถ้ามี) ใส่ **Referral Code** เพื่อสนับสนุนผู้แนะนำ
6. (ถ้าต้องการ) ติ๊ก "Use different payout wallet" แล้วใส่ Wallet อื่น
7. กดปุ่ม **"Confirm Purchase"**
8. Phantom จะขึ้นมาให้ยืนยัน Transaction
9. ตรวจสอบรายละเอียดแล้วกด "Approve"
10. รอ Transaction ยืนยันบน Blockchain (ประมาณ 5-30 วินาที)
11. เสร็จสิ้น! WRC จะเข้าบัญชีของคุณ

---

### 4. ระบบแนะนำเพื่อน (Referral)

#### รับ Referral Code ของคุณ
1. กดเมนู **"Referrals"** ทางซ้าย
2. คุณจะเห็น Referral Code ของคุณ (เช่น `ABC123`)
3. คัดลอก **Referral Link**:
   ```
   https://wrc-presale-app.netlify.app?ref=YOUR_CODE
   ```

#### วิธีใช้งาน
1. ส่ง Referral Link ให้เพื่อน
2. เมื่อเพื่อนเปิดลิงก์และซื้อ WRC
3. คุณจะได้รับ **5% Commission** จากยอดซื้อของเพื่อน
4. Commission จะเข้าบัญชี WRC ของคุณทันที

#### ระดับ Tier
| Tier | เงื่อนไข |
|------|---------|
| 🥉 Bronze | เริ่มต้น |
| 🥈 Silver | แนะนำ 5+ คน หรือ รับ 5,000+ WRC |
| 🥇 Gold | แนะนำ 20+ คน หรือ รับ 20,000+ WRC |
| 💎 Diamond | แนะนำ 50+ คน หรือ รับ 50,000+ WRC |

---

### 5. ระบบ Staking

#### อัตราผลตอบแทน (APY)
| ระยะเวลา Lock | APY |
|---------------|-----|
| ไม่ Lock (ถอนได้ทุกเมื่อ) | 4% ต่อปี |
| 30 วัน | 8% ต่อปี |
| 90 วัน | 12% ต่อปี |
| 180 วัน | 25% ต่อปี |

#### วิธี Stake
1. กดเมนู **"Staking"**
2. เลือก Tab **"Stake"**
3. ใส่จำนวน WRC ที่ต้องการ Stake
4. เลือกระยะเวลา Lock
5. กดปุ่ม **"Stake Now"**
6. ยืนยันใน Phantom

#### วิธี Unstake
1. กดเมนู **"Staking"**
2. เลือก Tab **"Unstake"**
3. ใส่จำนวน WRC ที่ต้องการถอน
4. กดปุ่ม **"Unstake"**

**⚠️ คำเตือน:** ถอนก่อนครบกำหนดจะสูญเสีย Rewards ที่สะสมไว้

---

### 6. ดูประวัติ Transaction

1. หน้า **"Overview"** จะแสดง Recent Activity
2. หรือกดที่ Transaction เพื่อดูรายละเอียด
3. กด txHash เพื่อดูบน Solana Explorer

---

## 📱 การใช้งานบนมือถือ

1. ติดตั้ง **Phantom App** จาก App Store / Play Store
2. สร้าง/นำเข้า Wallet
3. เปิด Browser ในมือถือ
4. ไปที่ https://wrc-presale-app.netlify.app
5. กด Connect Wallet
6. Phantom App จะเปิดขึ้นมาให้ยืนยัน

---

## ❓ คำถามที่พบบ่อย (FAQ)

### Q: ทำไมเห็น "Demo Mode"?
**A:** แสดงว่าระบบไม่สามารถเชื่อมต่อ Backend ได้ ลอง:
- รีเฟรชหน้าเว็บ
- รอสักครู่แล้วลองใหม่
- ตรวจสอบ Internet Connection

### Q: ซื้อแล้วไม่เห็น WRC ในบัญชี?
**A:** 
- รอ 30 วินาที แล้วรีเฟรชหน้า
- ตรวจสอบที่ Recent Activity ว่ามี Transaction หรือไม่
- ตรวจสอบใน Phantom ว่า Transaction สำเร็จหรือไม่

### Q: Referral Code ไม่ทำงาน?
**A:**
- ตรวจสอบว่าพิมพ์ถูกต้อง (เป็นตัวพิมพ์ใหญ่)
- ตรวจสอบว่า Code มีอยู่จริง
- ต้องใส่ Code ก่อนกด Confirm Purchase

### Q: SOL หมดแล้วทำอย่างไร?
**A:** สำหรับ Devnet ไปขอ SOL ฟรีได้ที่ https://faucet.solana.com

### Q: ลืม Recovery Phrase ของ Wallet?
**A:** ไม่สามารถกู้คืนได้ ต้องสร้าง Wallet ใหม่ (SOL และ WRC ใน Wallet เดิมจะหายไป)

### Q: ต้องจ่ายค่า Gas ไหม?
**A:** ใช่ ต้องจ่ายค่า Transaction Fee ประมาณ 0.000005 SOL ต่อ Transaction

---

## 🔒 ความปลอดภัย

### สิ่งที่ควรทำ ✅
- เก็บ Recovery Phrase ในที่ปลอดภัย
- ตรวจสอบ URL ก่อนเชื่อมต่อ Wallet
- ตรวจสอบรายละเอียดก่อน Sign Transaction

### สิ่งที่ไม่ควรทำ ❌
- อย่าบอก Recovery Phrase ให้ใคร
- อย่า Sign Transaction ที่ไม่รู้จัก
- อย่าเชื่อลิงก์จากคนแปลกหน้า

---

## 📞 ติดต่อ Support

- 🌐 เว็บไซต์: https://wrc-presale-app.netlify.app
- 📧 อีเมล: support@wrc-protocol.com
