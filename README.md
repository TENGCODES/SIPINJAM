# SIPINJAM

Sistem peminjaman inventaris kampus untuk mahasiswa, dosen, petugas, dan admin UIN Ar-Raniry. Satu aplikasi Expo berjalan di Android, iOS, dan web dengan Supabase sebagai layanan akun, database, dan penyimpanan foto.

- Aplikasi web: **https://sipinjam-rho.vercel.app**
- Repositori: **https://github.com/TENGCODES/SIPINJAM** (privat)

Deployment web sudah tersedia. Untuk mengaktifkan alur pengajuan pada proyek Supabase yang sudah ada, terapkan migration tambahan pada bagian pembaruan di bawah dan buat akun Auth. Fungsi `get_item_availability` belum ditemukan pada hosted Supabase saat pemeriksaan terakhir, 11 Desember 2026.

## Mulai dalam sekitar 10 menit

Prasyarat: Node.js 24, npm, dan proyek Supabase. Pengujian database lokal memerlukan Python 3 dan Docker.

1. Unduh repositori, masuk ke folder proyek, lalu jalankan `npm ci`.
2. Buat `.env.local` dari `.env.example`. Isi URL proyek dan publishable key dari **Supabase → Project Settings → API**:

   ```dotenv
   EXPO_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLISHABLE_KEY
   ```

   Variabel tersebut masuk ke aplikasi klien. Gunakan publishable/anon key; service-role key tidak diperlukan.

3. Untuk **proyek Supabase baru**, buka **SQL Editor → New query**. Salin dan jalankan **isi** setiap file berikut, berurutan. Jangan menempelkan nama file sebagai perintah SQL:

   - `supabase/migrations/20261210000000_initial_schema.sql`
   - `supabase/migrations/20261211000000_protect_profile_roles.sql`
   - `supabase/migrations/20261211010000_harden_inventory_workflow.sql`
   - `supabase/seed.sql`

   Seed menambahkan 4 kategori dan 16 barang. Jalankan sekali saat menyiapkan database, sebelum ada transaksi peminjaman, karena seed mengatur ulang stok barang contoh.

4. Buat akun uji melalui langkah di bagian **Akun dan peran**.
5. Jalankan `npm run web` untuk browser atau `npm start` lalu pindai QR dengan Expo Go yang mendukung SDK 58. Ponsel dan komputer perlu tersambung ke jaringan yang sama.

Jika npm menampilkan `EALLOWSCRIPTS` akibat konfigurasi global `allow-scripts`, gunakan `npm ci --ignore-scripts` untuk pemasangan proyek ini. Tambahkan dependensi Expo memakai `npx expo install nama-paket`.

## Memperbarui proyek yang sudah dipakai

Jika migration awal dan perlindungan peran sudah pernah berhasil dijalankan, cukup jalankan **isi** `supabase/migrations/20261211010000_harden_inventory_workflow.sql` di query baru. Migration ini menambahkan pemeriksaan kapasitas jadwal, pengamanan stok, pembatasan perubahan kategori ke admin, dan pemeriksaan akun tanpa profil pada RPC.

Form pengajuan versi ini memerlukan fungsi `get_item_availability` dari migration tersebut. Migration lokal yang lulus pengujian belum otomatis terpasang pada Supabase hosted.

## Akun dan peran

1. Buka **Supabase Dashboard → Authentication → Users → Add user → Create new user**.
2. Isi email dan kata sandi yang Anda tentukan sendiri. Aktifkan **Auto Confirm User** untuk akun demo.
3. Profil dibuat otomatis di tabel `public.profiles`, dengan peran awal `mahasiswa`.
4. Buat empat akun contoh berikut. Jalankan query ini di SQL Editor setelah akun tersedia; ganti email sesuai akun yang Anda buat:

   ```sql
   update public.profiles p
   set full_name = v.full_name,
       role = v.role::public.user_role,
       nim_nip = v.nim_nip
   from auth.users u,
     (values
       ('mahasiswa@sipinjam.test', 'Mahasiswa Demo', 'mahasiswa', '230701001'),
       ('dosen@sipinjam.test', 'Dosen Demo', 'dosen', '198001001'),
       ('petugas@sipinjam.test', 'Petugas Demo', 'petugas', 'PTG001'),
       ('admin@sipinjam.test', 'Admin Demo', 'admin', 'ADM001')
     ) as v(email, full_name, role, nim_nip)
   where p.id = u.id and u.email = v.email;
   ```

5. Masuk ke aplikasi memakai email dan kata sandi tersebut. Peran dibaca dari profil; pengguna tidak dapat memilih peran saat login.

Admin yang sudah tersedia dapat mengubah peran pengguna lain melalui **Profil → Kelola pengguna**. Pembuatan akun Auth dilakukan melalui dashboard Supabase. Admin tidak dapat menurunkan perannya sendiri.

| Peran | Akses |
| --- | --- |
| Mahasiswa / dosen | Beranda, katalog dan detail barang, pengajuan dua langkah, riwayat sendiri, informasi status, profil |
| Petugas | Dashboard, persetujuan/penolakan, serah terima, pengembalian, CRUD barang dan unggah foto, profil |
| Admin | Semua akses petugas, pengaturan pengguna/peran dan CRUD kategori |

## Alur peminjaman dan stok

`menunggu → disetujui → dipinjam → dikembalikan`, atau `menunggu → ditolak`.

- Pengajuan memeriksa barang aktif, kondisi, jumlah, tanggal, tujuan, durasi maksimal, dan kapasitas pada setiap hari jadwal.
- Hari mulai dan hari kembali termasuk dalam durasi. Jadwal 12–14 Desember dihitung 3 hari.
- Pengajuan aktif memesan kapasitas jadwal. Stok fisik tersedia baru berkurang saat petugas mencatat serah terima dan bertambah saat pengembalian.
- Trigger dan penguncian baris menyerialkan pengajuan untuk barang yang sama. Pembaruan stok berlangsung dalam transaksi yang sama dengan perubahan status. Tindakan yang diulang tidak mengubah stok dua kali.
- Stok tidak dapat ditambah secara manual melalui kolom stok tersedia. Mengubah stok total mempertahankan jumlah barang yang sedang dipinjam dan memeriksa kapasitas jadwal.
- Serah terima dilakukan selama rentang jadwal peminjaman. Petugas memasukkan alasan jika menolak pengajuan.
- Label terlambat dihitung saat `status = dipinjam` dan tanggal kembali telah berlalu, menggunakan tanggal kampus WIB. Cron tidak diperlukan.
- Halaman Notifikasi menampilkan informasi status terkini dari pinjaman. Aplikasi belum mengirim push notification atau email otomatis.

RLS membatasi pengguna ke pinjamannya sendiri. Empat RPC transaksi hanya menerima petugas/admin. Perubahan status langsung melalui REST diblokir. Bucket publik `item-images` menerima unggahan JPG/PNG/WebP hingga 5 MB dari petugas/admin.

## Perintah pengembangan

```bash
npm start                 # Metro dan Expo Go
npm run web               # Web selama pengembangan
npm run typecheck         # TypeScript
npm run lint              # ESLint
npm run web:export        # Hasil produksi ke dist/
npm run web:preview       # Pratinjau produksi di localhost:8085, termasuk rute detail
npx expo-doctor           # Kesesuaian dependensi dan konfigurasi
npm run test:database     # Pengujian PostgreSQL lokal sementara melalui Docker
```

Pengujian database membuat container `postgres:16` tanpa port terbuka ke host dan menghapusnya setelah selesai. Pengujian mencakup RLS, perlindungan peran, siklus stok, validasi tanggal, kapasitas per hari, dan transaksi bersamaan. Layanan Auth/Storage disimulasikan dengan skema minimal; pengujian ini tidak menggantikan verifikasi layanan Supabase hosted.

Verifikasi pengembangan 11 Desember 2026: 39 pemeriksaan database lokal, 26 pemeriksaan Chromium dengan respons API simulasi untuk empat peran, TypeScript, lint, ekspor web/Android/iOS, dan 20 pemeriksaan Expo Doctor berhasil. Lebar browser yang dicoba: 360, 390, 430, dan 1440 piksel. Pemeriksaan browser mencakup kalender, pengajuan, refresh rute detail, pembatasan akses, logout, siklus petugas, serta unggah foto melalui API simulasi. Login ke Supabase hosted, unggah foto ke bucket hosted, dan uji pada perangkat Expo Go masih memerlukan verifikasi tersendiri.

## Deployment Vercel

1. Dorong repositori ke GitHub dan impor melalui **Vercel → Add New → Project**.
2. Pilih preset **Other**. `vercel.json` mengatur build `npx expo export -p web`, output `dist`, dan rewrite rute ke `/index.html` agar refresh halaman detail bekerja.
3. Pasang kedua variabel `.env.local` melalui **Settings → Environment Variables** untuk **Production, Preview, dan Development**.
4. Deploy atau redeploy setelah variabel disimpan. Nilai Expo dibaca saat build.
5. Di **Supabase → Authentication → URL Configuration**, isi **Site URL** dengan domain produksi. Tambahkan URL produksi dan URL lokal (`http://localhost:8081/**`) ke **Redirect URLs**, serta domain preview yang benar-benar digunakan.
6. Verifikasi login, refresh `/inventaris/ID` dan `/peminjaman/ID`, serta alur lengkap mahasiswa → petugas → mahasiswa.

CLI yang sudah login juga dapat digunakan:

```bash
npx vercel link
npx vercel env add EXPO_PUBLIC_SUPABASE_URL --environment production,preview,development
npx vercel env add EXPO_PUBLIC_SUPABASE_ANON_KEY --environment production,preview,development
npx vercel --prod
```

Untuk deployment yang tersedia, gunakan `https://sipinjam-rho.vercel.app` sebagai Site URL dan `https://sipinjam-rho.vercel.app/**` sebagai redirect produksi. Pengaturan URL tersebut masih perlu diterapkan oleh pengelola proyek Supabase. Domain produksi telah diperiksa: halaman login dimuat, tautan langsung menerima HTTP 200, dan pengunjung tanpa sesi diarahkan ke login.

## Pemeriksaan penerimaan

- Masuk sebagai empat peran dan periksa menu sesuai aksesnya.
- Buat dua akun peminjam; pastikan akun kedua tidak dapat membuka ID pinjaman akun pertama.
- Ajukan barang, setujui sebagai petugas, catat serah terima, dan catat pengembalian. Periksa stok sesudah setiap langkah.
- Uji pengajuan yang melebihi stok, jadwal bentrok, durasi berlebih, penolakan tanpa alasan, dan klik tindakan berulang.
- Uji lebar 360–430 piksel serta desktop. Kalender, formulir, pencarian, dan unggah gambar perlu dicoba di browser dan Expo Go.
- Refresh rute detail langsung di domain Vercel; pastikan halaman terbuka setelah pemulihan sesi.

## Struktur proyek

```text
src/app/                 Rute Expo Router dan pembatasan akses
components/              Komponen tampilan dan editor barang
constants/               Theme dan gaya bersama
hooks/                   Sesi akun serta pemuatan data saat halaman aktif
lib/                     Supabase, query, format tanggal, dan validasi
screens/                 Layar bersama profil dan detail pinjaman
supabase/migrations/     Skema, RLS, trigger, dan RPC
supabase/seed.sql        Data awal inventaris
scripts/                 Pengujian database
```

Kode menggunakan TypeScript dan React Native StyleSheet. Heading memakai Plus Jakarta Sans, teks memakai Inter, dan ikon memakai Ionicons. Referensi desain berada di folder `design/stitch` pada workspace desain.
