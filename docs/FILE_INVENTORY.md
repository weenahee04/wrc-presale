# 📂 WRC Project - File Inventory

## Complete File List

### Root Files
| File | Description | Size |
|------|-------------|------|
| `App.tsx` | Main React component with all views | ~3000 lines |
| `index.tsx` | React entry point | Small |
| `index.html` | HTML template | Small |
| `firebase.ts` | Firebase client configuration | Small |
| `types.ts` | TypeScript interfaces | Small |
| `vite.config.ts` | Vite build configuration | Small |
| `tsconfig.json` | TypeScript configuration | Small |
| `package.json` | Dependencies & scripts | Medium |
| `netlify.toml` | Netlify deployment config | Small |
| `README.md` | Project readme | Small |
| `HowToBuy.tsx` | How to buy component (unused) | Small |
| `metadata.json` | Project metadata | Small |

### /services
| File | Description |
|------|-------------|
| `api.ts` | Frontend API client (~400 lines) |

### /components
| File | Description |
|------|-------------|
| `Card.tsx` | Reusable card component |
| `Section.tsx` | Reusable section component |

### /backend
| File | Description |
|------|-------------|
| `server.js` | Express server for local dev |
| `package.json` | Backend dependencies |
| `.env` | Environment variables |
| `.env.example` | Env example template |

### /backend/config
| File | Description |
|------|-------------|
| `firebase.js` | Firebase Admin SDK setup |

### /backend/controllers
| File | Description |
|------|-------------|
| `authController.js` | Authentication logic |
| `userController.js` | User profile management |
| `transactionController.js` | Purchase/transaction logic |
| `dashboardController.js` | Dashboard statistics |
| `adminController.js` | Admin operations |
| `paymentController.js` | Payment processing |

### /backend/middleware
| File | Description |
|------|-------------|
| `auth.js` | JWT authentication middleware |

### /backend/routes
| File | Description |
|------|-------------|
| `api.js` | Route definitions |

### /backend/prisma
| File | Description |
|------|-------------|
| `schema.prisma` | Database schema (not used, using Firebase) |

### /netlify/functions
| File | Description |
|------|-------------|
| `api.js` | Serverless API for production (~800 lines) |

### /public
| File | Description |
|------|-------------|
| `how-to-buy.html` | Customer guide page |

### /docs
| File | Description |
|------|-------------|
| `PROJECT_HANDOVER.md` | Complete project handover document |
| `PROJECT_SUMMARY.md` | Quick reference summary |
| `TECHNICAL_SPECS.md` | Technical specifications |
| `DATABASE_API_SCHEMA.md` | Full API & database documentation |
| `ADMIN_GUIDE.md` | Admin instructions (English) |
| `ADMIN_GUIDE_TH.md` | Admin instructions (Thai) |
| `DEVELOPER_GUIDE.md` | Developer guide (English) |
| `DEVELOPER_GUIDE_TH.md` | Developer guide (Thai) |
| `USER_GUIDE.md` | User guide (English) |
| `USER_GUIDE_TH.md` | User guide (Thai) |

---

## Files NOT to Include in Handover

⚠️ **Security-sensitive files - DO NOT share publicly:**

| File | Reason |
|------|--------|
| `backend/.env` | Contains JWT secret & Firebase credentials |
| `backend/config/serviceAccountKey.json` | Firebase service account |
| `.env.local` | May contain API keys |
| `node_modules/` | Install via npm |
| `dist/` | Build output, regeneratable |
| `.git/` | Git history |
| `.netlify/` | Netlify cache |

---

## Handover Package Contents

When handing over this project, include:

### ✅ Include
1. All source code files
2. All documentation in `/docs`
3. `package.json` files (both root and backend)
4. Configuration files (netlify.toml, vite.config.ts, tsconfig.json)
5. `.env.example` files (templates only, no real values)
6. `public/` folder contents

### ❌ Do NOT Include
1. `node_modules/` directories
2. `dist/` build folder
3. `.env` files with real values
4. Firebase service account JSON
5. `.git/` folder
6. `.netlify/` folder

---

## Quick Setup After Handover

```bash
# 1. Install dependencies
npm install
cd backend && npm install && cd ..

# 2. Create environment files
cp backend/.env.example backend/.env
# Edit backend/.env with your values

# 3. Add Firebase service account
# Download from Firebase Console
# Save to backend/config/serviceAccountKey.json

# 4. Start development
npm run dev  # Frontend
cd backend && node server.js  # Backend

# 5. Deploy
netlify deploy --prod
```

---

## Total File Count

| Category | Count |
|----------|-------|
| Source Files | ~20 |
| Documentation | 10 |
| Config Files | 8 |
| **Total** | **~38 files** |

---

## Estimated Project Size

| Component | Size |
|-----------|------|
| Source Code | ~500 KB |
| Documentation | ~100 KB |
| Dependencies (installed) | ~300 MB |
| **Total (without deps)** | **~600 KB** |
