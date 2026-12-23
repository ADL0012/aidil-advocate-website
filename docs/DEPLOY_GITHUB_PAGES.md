# Panduan Deployment GitHub Pages (Rp0/bulan)

Website statis di folder `frontend/` sudah siap dipublikasikan ke **GitHub Pages** menggunakan workflow otomatis [.github/workflows/deploy-pages.yml](../.github/workflows/deploy-pages.yml).

## Langkah Deployment
1. Buat repositori baru di GitHub (misalnya: `aidil-advocate-website`).
2. Hubungkan dan push proyek ini ke branch `main`:
   ```powershell
   git init
   git add .
   git commit -m "Deploy website advokat Aidil, S.H., M.H."
   git branch -M main
   git remote add origin https://github.com/USERNAME/REPO.git
   git push -u origin main
   ```
3. Buka repositori di GitHub → **Settings → Pages**.
4. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
5. Tunggu beberapa saat sampai tab **Actions** selesai hijau.
6. Website publik dapat diakses di:
   - `https://USERNAME.github.io/REPO/` (Website Publik)
   - `https://USERNAME.github.io/REPO/dashboard.html` (Dashboard Owner)

## Catatan Keamanan
- Pastikan `SPREADSHEET_ID`, `SESSION_SECRET`, dan `AI_API_KEY` **tidak pernah** dimasukkan ke repository GitHub — semuanya tetap berada di **Script Properties** Google Apps Script.
- [frontend/js/config.js](../frontend/js/config.js) hanya berisi `API_URL` Web App publik.
