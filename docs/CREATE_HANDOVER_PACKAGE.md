# 📦 How to Create Handover Package

## Method 1: Using PowerShell (Recommended)

Open PowerShell and run:

```powershell
# Navigate to project
cd C:\Users\ADMIN\Downloads\wrcs

# Create handover folder
$handoverDir = "C:\Users\ADMIN\Downloads\WRC_Handover_$(Get-Date -Format 'yyyyMMdd')"
New-Item -ItemType Directory -Path $handoverDir -Force

# Copy all source files (excluding node_modules, dist, .git)
$exclude = @('node_modules', 'dist', '.git', '.netlify')
Get-ChildItem -Path . -Recurse | 
    Where-Object { 
        $item = $_
        $exclude | ForEach-Object { $item.FullName -notlike "*\$_*" } | 
        Where-Object { $_ -eq $true } | Select-Object -First 1
    } | 
    ForEach-Object {
        $dest = $_.FullName.Replace((Get-Location).Path, $handoverDir)
        if ($_.PSIsContainer) {
            New-Item -ItemType Directory -Path $dest -Force | Out-Null
        } else {
            $destDir = Split-Path $dest -Parent
            if (!(Test-Path $destDir)) {
                New-Item -ItemType Directory -Path $destDir -Force | Out-Null
            }
            Copy-Item $_.FullName -Destination $dest -Force
        }
    }

# Remove sensitive files from handover
Remove-Item "$handoverDir\backend\.env" -ErrorAction SilentlyContinue
Remove-Item "$handoverDir\backend\config\serviceAccountKey.json" -ErrorAction SilentlyContinue
Remove-Item "$handoverDir\.env.local" -ErrorAction SilentlyContinue

# Create ZIP
Compress-Archive -Path $handoverDir -DestinationPath "$handoverDir.zip" -Force

Write-Host "✅ Handover package created: $handoverDir.zip"
```

## Method 2: Manual Copy

1. **Create new folder**: `WRC_Handover`

2. **Copy these folders/files**:
   - ✅ `App.tsx`
   - ✅ `index.tsx`
   - ✅ `index.html`
   - ✅ `firebase.ts`
   - ✅ `types.ts`
   - ✅ `vite.config.ts`
   - ✅ `tsconfig.json`
   - ✅ `package.json`
   - ✅ `netlify.toml`
   - ✅ `README.md`
   - ✅ `/services/` folder
   - ✅ `/components/` folder
   - ✅ `/backend/` folder (but remove .env and serviceAccountKey.json)
   - ✅ `/netlify/` folder
   - ✅ `/public/` folder
   - ✅ `/docs/` folder

3. **Do NOT copy**:
   - ❌ `node_modules/`
   - ❌ `dist/`
   - ❌ `.git/`
   - ❌ `.netlify/`
   - ❌ `.env.local`
   - ❌ `backend/.env` (copy .env.example instead)
   - ❌ `backend/config/serviceAccountKey.json`

4. **Zip the folder**

## Method 3: Using Git Archive

If this is a Git repository:

```bash
git archive --format=zip --output=WRC_Handover.zip HEAD
```

---

## What's in the Handover Package

```
WRC_Handover/
├── App.tsx                    # Main application
├── index.tsx                  # Entry point
├── index.html                 # HTML template
├── firebase.ts                # Firebase config
├── types.ts                   # TypeScript types
├── vite.config.ts             # Vite config
├── tsconfig.json              # TypeScript config
├── package.json               # Dependencies
├── netlify.toml               # Netlify config
├── README.md                  # Readme
│
├── services/
│   └── api.ts                 # API client
│
├── components/
│   ├── Card.tsx
│   └── Section.tsx
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example           # Template only!
│   ├── config/
│   │   └── firebase.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── transactionController.js
│   │   ├── dashboardController.js
│   │   ├── adminController.js
│   │   └── paymentController.js
│   ├── middleware/
│   │   └── auth.js
│   └── routes/
│       └── api.js
│
├── netlify/
│   └── functions/
│       └── api.js
│
├── public/
│   └── how-to-buy.html
│
└── docs/
    ├── PROJECT_HANDOVER.md    # Main handover doc
    ├── PROJECT_SUMMARY.md     # Quick reference
    ├── TECHNICAL_SPECS.md     # Technical specs
    ├── DATABASE_API_SCHEMA.md # API & DB docs
    ├── FILE_INVENTORY.md      # This file
    ├── ADMIN_GUIDE.md
    ├── ADMIN_GUIDE_TH.md
    ├── DEVELOPER_GUIDE.md
    ├── DEVELOPER_GUIDE_TH.md
    ├── USER_GUIDE.md
    └── USER_GUIDE_TH.md
```

---

## After Receiving the Package

### Recipient Steps:

1. **Extract ZIP file**

2. **Install dependencies**
   ```bash
   npm install
   cd backend && npm install
   ```

3. **Setup environment**
   ```bash
   # Create backend/.env from .env.example
   cp backend/.env.example backend/.env
   # Edit with your values
   ```

4. **Get Firebase credentials**
   - Go to Firebase Console
   - Create or select project
   - Download service account key
   - Save to `backend/config/serviceAccountKey.json`

5. **Setup Netlify**
   ```bash
   npm install -g netlify-cli
   netlify login
   netlify init
   ```

6. **Deploy**
   ```bash
   npm run build
   netlify deploy --prod
   ```

---

## Checklist Before Sending

- [ ] All source files included
- [ ] All docs included
- [ ] `.env` files REMOVED (only .env.example included)
- [ ] `serviceAccountKey.json` REMOVED
- [ ] `node_modules/` NOT included
- [ ] `dist/` NOT included
- [ ] ZIP file tested by extracting
