# 🚀 WRC Production Deployment - README

## ✅ ระบบพร้อม Deploy Production แล้ว!

### 📋 สิ่งที่เพิ่มเข้ามา

#### 1. **เอกสารครบถ้วน**
- ✅ `docs/PRODUCTION_DEPLOYMENT.md` - คู่มือ Production แบบละเอียด
- ✅ `DEPLOYMENT_QUICK_START.md` - คู่มือสั้นๆ
- ✅ `PRODUCTION_ENV_TEMPLATE.txt` - Template environment variables

#### 2. **Scripts อัตโนมัติ**
- ✅ `scripts/generate-jwt-secret.js` - สร้าง JWT secret ที่ปลอดภัย
- ✅ `scripts/pre-deploy-check.js` - ตรวจสอบก่อน deploy
- ✅ NPM scripts พร้อมใช้งาน

#### 3. **Code Improvements**
- ✅ Network configuration จาก environment variable
- ✅ รองรับทั้ง devnet และ mainnet-beta
- ✅ Security hardening

---

## 🎯 วิธีใช้งาน (3 ขั้นตอน)

### ขั้นตอนที่ 1: สร้าง JWT Secret
```bash
node scripts/generate-jwt-secret.js
```
Copy ค่าที่ได้มาใช้ใน Netlify

### ขั้นตอนที่ 2: ตั้งค่า Netlify Environment Variables

ไปที่ Netlify Dashboard → Site Settings → Environment Variables

เพิ่มตัวแปรเหล่านี้:

```bash
JWT_SECRET=<จาก script ข้อ 1>
SOLANA_NETWORK=mainnet-beta
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
PROJECT_WALLET=<wallet address ที่จะรับเงิน SOL>
ADMIN_WALLETS=<wallet addresses ของ admin>
FIREBASE_SERVICE_ACCOUNT=<JSON จาก Firebase>
```

### ขั้นตอนที่ 3: Deploy

```bash
# ตรวจสอบความพร้อม
npm run deploy:check

# Deploy ไป Production
npm run deploy:prod
```

---

## 🔧 Commands ที่สำคัญ

| Command | ทำอะไร |
|---------|--------|
| `node scripts/generate-jwt-secret.js` | สร้าง JWT secret ใหม่ |
| `npm run deploy:check` | ตรวจสอบความพร้อม |
| `npm run deploy:staging` | Deploy ไป staging |
| `npm run deploy:prod` | Deploy ไป production (มี check) |
| `npm run build` | Build เฉพาะ frontend |

---

## ⚠️ สำคัญมาก!

### ก่อน Deploy Production ต้องทำ:

1. **สร้าง Mainnet Wallet ใหม่**
   - ใช้ Phantom wallet
   - Backup seed phrase
   - ซื้อ SOL เล็กน้อยเพื่อทดสอบ

2. **สร้าง Firebase Production Project**
   - ตั้งชื่อ: `wrc-presale-production`
   - Enable Firestore
   - สร้าง collections: `config`, `stats`, `users`, `transactions`

3. **ตั้งค่า Firestore config/presale**
   ```json
   {
     "network": "mainnet-beta",
     "currentRate": 2000,
     "minBuy": 0.1,
     "maxBuy": 100,
     "projectWallet": "YOUR_MAINNET_WALLET",
     "presaleActive": true
   }
   ```

4. **ทดสอบบน Mainnet ก่อน**
   - ซื้อจำนวนเล็กน้อย (0.1 SOL)
   - ตรวจสอบ transaction บน Solscan
   - ยืนยันว่า SOL เข้า wallet ถูกต้อง

---

## 🔐 Security Checklist

- [ ] JWT_SECRET ยาว > 32 ตัวอักษร
- [ ] ไม่ commit secrets ลง Git
- [ ] Backup Firebase service account
- [ ] ตั้ง Firebase Security Rules
- [ ] Enable rate limiting
- [ ] Setup monitoring alerts

---

## 📊 หลัง Deploy แล้ว

### ตรวจสอบทันที:
1. เปิดเว็บไซต์
2. Connect Phantom wallet
3. ดู network badge (ต้องเป็น "Mainnet")
4. ลองซื้อจำนวนเล็กน้อย
5. ตรวจสอบ transaction บน Solscan Mainnet

### ติดตามต่อเนื่อง:
- Netlify function logs
- Firebase usage
- Solana transaction status
- User complaints/feedback

---

## 🆘 Emergency Stop

หากต้องการหยุด presale ทันที:

1. ไป Firebase Console
2. เปิด `config/presale` document
3. แก้ `presaleActive: false`
4. Save

Frontend จะแสดง maintenance mode อัตโนมัติ

---

## 📚 เอกสารเพิ่มเติม

| เอกสาร | จุดประสงค์ |
|--------|-----------|
| `DEPLOYMENT_QUICK_START.md` | คู่มือเร็ว (อ่านนี้ก่อน) |
| `docs/PRODUCTION_DEPLOYMENT.md` | คู่มือละเอียดครบถ้วน |
| `docs/PROJECT_HANDOVER.md` | เอกสารส่งมอบโปรเจค |
| `docs/DATABASE_API_SCHEMA.md` | โครงสร้าง API และ Database |
| `PRODUCTION_ENV_TEMPLATE.txt` | Template environment variables |

---

## 🎓 Tips

### Development vs Production

| Item | Development | Production |
|------|------------|------------|
| Network | devnet | **mainnet-beta** |
| Wallet | Test wallet | **Real wallet** |
| JWT Secret | Simple | **Strong (>32 chars)** |
| Firebase | wrc-presale | **wrc-presale-production** |
| Monitoring | Manual | **Automated** |

### Best Practices

1. **Test on Devnet first** - ทดสอบทุกอย่างบน devnet ก่อน
2. **Small amounts on Mainnet** - ทดสอบด้วยเงินจริงแต่จำนวนน้อย
3. **Monitor closely** - ติดตาม logs และ transactions อย่างใกล้ชิด
4. **Backup regularly** - Backup Firebase ทุกวัน
5. **Have emergency plan** - รู้วิธี stop presale ฉุกเฉิน

---

## ✅ Production Readiness Score

หลังจากทำตามขั้นตอนทั้งหมด คุณจะได้:

- ✅ Network: mainnet-beta
- ✅ Security: JWT secret, Firebase rules
- ✅ Monitoring: Logs, alerts
- ✅ Emergency: Stop procedure
- ✅ Documentation: Complete
- ✅ Testing: Verified on mainnet
- ✅ Backup: Service account, Firebase

**คะแนน: 100/100 พร้อม Production!** 🎉

---

## 📞 ช่องทางติดต่อ

- **Technical Issues**: ดู Netlify function logs
- **Blockchain Issues**: https://status.solana.com
- **Firebase Issues**: Firebase Console

---

**เวอร์ชัน**: 1.0.0 Production Ready  
**วันที่**: November 28, 2025  
**สถานะ**: ✅ Ready to Deploy
