 # Sistem Absensi Siswa Berbasis Barcode - React Version

Sistem absensi siswa modern berbasis React dengan fitur scan barcode, PWA, dan UI/UX yang menarik.

## 🚀 Fitur Utama
- ✅ Scan barcode real-time dengan kamera
- ✅ Input manual absensi
- ✅ Dashboard admin & guru
- ✅ Cetak barcode siswa
- ✅ Laporan dan statistik
- ✅ PWA (Installable di mobile)
- ✅ Multi-theme (5 tema warna)
- ✅ Responsive design
- ✅ Offline support
- ✅ Notifikasi push

## 🛠️ Teknologi
- **React 18** + Vite
- **Tailwind CSS** + Framer Motion
- **Supabase** (Backend + Auth)
- **QuaggaJS** (Barcode scanner)
- **JsBarcode** (Generate barcode)
- **React Router DOM**
- **React Hot Toast**
- **Lucide React** (Icons)

## 📦 Instalasi

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/absensi-siswa-react.git
cd absensi-siswa-react
```
### 2. Install Dependencies

```bash
npm install
# atau
yarn install
```

### 3. Setup Environment

Buat file .env di root project:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_APP_TITLE=AbsensiKu
VITE_APP_DESCRIPTION=Sistem Absensi Siswa Berbasis Barcode
```

### 4. Setup Supabase Database

Jalankan script SQL di Supabase SQL Editor:

```sql
-- Script lengkap ada di file: supabase/setup.sql
```

### 5. Jalankan Development Server

```bash
npm run dev
# atau
yarn dev
```

Aplikasi akan berjalan di http://localhost:5173

### 6. Build untuk Production

```bash
npm run build
npm run preview
```

### 📁 Struktur Project

```
src/
├── components/     # Reusable components
├── pages/         # Page components
├── hooks/         # Custom React hooks
├── utils/         Utility functions
├── styles/        CSS & Tailwind styles
└── assets/        Static assets
```

### 🔧 Konfigurasi Supabase

### 1. Buat Project di Supabase

· Kunjungi supabase.com
· Buat project baru
· Dapatkan URL dan Anon Key dari Settings > API

### 2. Jalankan SQL Script

· Buka SQL Editor di dashboard Supabase
· Copy-paste SQL dari supabase/setup.sql
· Run query untuk membuat tables

### 3. Default Login

· Admin: admin / admin123
· Guru: guru / guru123

📱 PWA Features

Aplikasi ini support PWA dengan:

· Installable di mobile
· Offline mode
· Push notifications
· Background sync
· Splash screen

Untuk testing PWA:

```bash
npm run build
npx serve dist
```

### 🎨 Themes

Tersedia 5 tema warna:

1. Default (Ungu)
2. Ocean (Biru)
3. Forest (Hijau)
4. Sunset (Oranye)
5. Midnight (Gelap)

### 📄 API Documentation

Endpoints Supabase

```
GET    /rest/v1/siswa
POST   /rest/v1/siswa
PUT    /rest/v1/siswa?id=eq.{id}
DELETE /rest/v1/siswa?id=eq.{id}

GET    /rest/v1/absensi
POST   /rest/v1/absensi
```

### Custom Functions

```javascript
// Scan barcode
const result = await scanBarcode();

// Record attendance
await recordAttendance(studentId, 'scan');

// Generate report
await generateReport(startDate, endDate);
```

### 🧪 Testing

```bash
# Run tests
npm test

# Test with coverage
npm run test:coverage
```

### 📈 Deployment

Vercel

```bash
npm install -g vercel
vercel --prod
```

Netlify

```bash
npm run build
netlify deploy --prod
```

Firebase Hosting

```bash
npm run build
firebase deploy
```

### 🤝 Kontribusi

1. Fork repository
2. Buat feature branch (git checkout -b feature/AmazingFeature)
3. Commit changes (git commit -m 'Add AmazingFeature')
4. Push ke branch (git push origin feature/AmazingFeature)
5. Buat Pull Request

### 📄 Lisensi

MIT License - lihat file LICENSE untuk detail

### 👥 Kontak

· Email: support@absensiku.com
· Website: https://absensiku.com
· Issues: GitHub Issues

🙏 Terima Kasih

Terima kasih telah menggunakan Sistem Absensi Siswa Berbasis Barcode!

---

Made with ❤️ by CREWW