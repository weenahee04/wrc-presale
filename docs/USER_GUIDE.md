# 📘 คู่มือการใช้งาน WRC Presale Platform

## 🌐 ข้อมูลเว็บไซต์

| รายการ | ค่า |
|--------|-----|
| **Production URL** | https://wrc-presale-app.netlify.app |
| **Network** | Solana Devnet (ทดสอบ) |
| **Project Wallet** | `BgseaSYd6R79YRhRi5MgF3YfKYtFvWMxXVAy9vpFD8xW` |

---

## 👤 สำหรับผู้ใช้งาน (User Guide)

### 1. การเชื่อมต่อ Wallet

1. ติดตั้ง **Phantom Wallet** จาก https://phantom.app
2. สร้าง/นำเข้า wallet
3. **สำคัญ:** เปลี่ยนเป็น **Devnet** ใน Phantom Settings → Developer Settings → Change Network → Devnet
4. ไปที่เว็บ https://wrc-presale-app.netlify.app
5. กดปุ่ม **"Buy WRC Now"**
6. เลือก **Phantom Wallet**
7. Sign message เพื่อ login

### 2. การซื้อ WRC Token

1. หลัง login จะเข้าสู่ Dashboard
2. ไปที่เมนู **"Buy WRC"**
3. ใส่จำนวน SOL ที่ต้องการซื้อ (min: 0.1 SOL)
4. ระบบจะคำนวณ WRC ที่จะได้รับ:
   - **Rate:** 1 SOL = 2,000 WRC
   - **Bonus:** +5% เพิ่มเติม
5. (Optional) ใส่ **Referral Code** หากมี
6. (Optional) ระบุ **Payout Wallet** อื่นหากต้องการ
7. กด **"Confirm Purchase"**
8. ยืนยันใน Phantom Wallet
9. รอ transaction confirm บน Solana

### 3. การขอ SOL ทดสอบ (Devnet)

เนื่องจากใช้ Devnet สามารถขอ SOL ฟรีได้:
1. ไปที่ https://faucet.solana.com
2. ใส่ wallet address ของคุณ
3. กด "Airdrop" เพื่อรับ SOL ฟรี

### 4. ระบบ Referral

1. ไปที่เมนู **"Referrals"**
2. คัดลอก **Referral Link** ของคุณ: `https://wrc-presale-app.netlify.app?ref=YOUR_CODE`
3. ส่งให้เพื่อน
4. เมื่อเพื่อนซื้อ WRC คุณจะได้รับ **5% commission**

#### Referral Tiers

| Tier | เงื่อนไข | สิทธิประโยชน์ |
|------|---------|--------------|
| 🥉 Bronze | เริ่มต้น | Commission 5% |
| 🥈 Silver | 5+ referrals หรือ 5,000+ WRC earned | Commission 5% |
| 🥇 Gold | 20+ referrals หรือ 20,000+ WRC earned | Commission 5% |
| 💎 Diamond | 50+ referrals หรือ 50,000+ WRC earned | Commission 5% |

### 5. ระบบ Staking

| Lock Period | APY |
|-------------|-----|
| Flexible (0 วัน) | 4% |
| 30 วัน | 8% |
| 90 วัน | 12% |
| 180 วัน | 25% |

**วิธี Stake:**
1. ไปที่เมนู **"Staking"**
2. เลือก Tab "Stake"
3. ใส่จำนวน WRC
4. เลือก Lock Period
5. กด "Stake Now"

**วิธี Unstake:**
1. ไปที่เมนู **"Staking"**
2. เลือก Tab "Unstake"
3. ใส่จำนวน WRC ที่ต้องการถอน
4. กด "Unstake"
5. *หมายเหตุ: ถอนก่อนครบกำหนดจะเสีย rewards*

---

## 📱 การใช้งานบนมือถือ

1. เปิด Browser บนมือถือ (Chrome/Safari)
2. ไปที่ https://wrc-presale-app.netlify.app
3. เปิด Phantom App บนมือถือ
4. กด Connect Wallet
5. Phantom จะเปิดขึ้นมาให้ยืนยัน

---

## ❓ FAQ

### Q: ทำไมเห็น "Demo Mode"?
A: แสดงว่า backend ไม่สามารถเชื่อมต่อได้ ลองรีเฟรชหน้าเว็บ

### Q: ซื้อแล้วไม่เห็น WRC?
A: รอสักครู่แล้วรีเฟรช หรือตรวจสอบที่ Recent Activity

### Q: Referral Code ไม่ทำงาน?
A: ตรวจสอบว่าพิมพ์ถูกต้อง (ตัวพิมพ์ใหญ่) และ code มีอยู่จริง

### Q: SOL หมดแล้วทำไง?
A: ไปขอ SOL ฟรีที่ https://faucet.solana.com (Devnet เท่านั้น)

---

## 📞 ติดต่อ Support

- Website: https://wrc-presale-app.netlify.app
- Email: support@wrc-protocol.com
