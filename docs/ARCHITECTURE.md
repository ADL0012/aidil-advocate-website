# Arsitektur Tahap 1 — Website Profesional Advokat AIDIL, S.H., M.H.

## Ringkasan
- **Target biaya operasional:** Rp0/bulan.
- **Database utama:** Google Sheets (34 sheet, diinisialisasi pada Tahap 2).
- **Backend/API:** Google Apps Script (`backend/`).
- **Frontend:** HTML5 + CSS3 + ES6 JS modular tanpa langkah build (`frontend/`).
- **Penyimpanan file:** Ditunda (belum diputuskan).

## Struktur Direktori
```text
advocate-website-skill/
├── .agents/                 # Skill advocate-website-builder
├── backend/                 # Google Apps Script (V8, Asia/Makassar)
│   ├── appsscript.json
│   ├── Config.gs            # Konstanta, nama 34 sheet, enum status
│   ├── Utils.gs             # ID unik stabil, timestamp, sanitasi, format JSON
│   ├── SheetsRepo.gs        # Batch read, LockService, cek koneksi spreadsheet
│   └── Code.gs              # Router doGet / doPost (health, public.bootstrap)
├── frontend/
│   ├── index.html           # Shell Beranda, 8 menu utama, Bento Grid, AIDIL AI
│   ├── css/style.css        # Dark Futuristic Glassmorphism (mobile-first)
│   └── js/
│       ├── config.js        # API_URL Web App GAS (tanpa rahasia)
│       ├── api.js           # Klien API tunggal terkontrol
│       └── app.js           # Jam WITA, status advokat, ticker adagium, health check
├── docs/ARCHITECTURE.md
└── .gitignore
```

## Cara Menghubungkan Google Sheets & Apps Script (Manual Owner)
1. Buat satu Google Spreadsheet baru (jangan dibagikan ke publik). Salin `SPREADSHEET_ID` dari URL.
2. Buat proyek baru di Google Apps Script dan salin seluruh file di `backend/` beserta `appsscript.json`.
3. Buka **Project Settings → Script Properties**, tambahkan:
   - `SPREADSHEET_ID` = ID spreadsheet Anda.
4. Klik **Deploy → New deployment → Web app**:
   - *Execute as:* Me (`USER_DEPLOYING`)
   - *Who has access:* Anyone (`ANYONE_ANONYMOUS`)
5. Salin URL Web App (`.../exec`) ke `frontend/js/config.js` pada properti `API_URL`.
6. Buka `frontend/index.html` dan klik **Uji Koneksi** untuk memverifikasi komunikasi frontend–backend–Sheets.
