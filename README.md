# SIPINJAM

Sistem peminjaman inventaris kampus untuk mahasiswa, dosen, petugas, dan admin UIN Ar-Raniry. Satu aplikasi Expo berjalan di Android, iOS, dan web dengan Supabase sebagai layanan akun, database, dan penyimpanan foto.

- Aplikasi web: **https://sipinjam-rho.vercel.app**
- Repositori: **https://github.com/TENGCODES/SIPINJAM** (privat)

Deployment web sudah tersedia. Pendaftaran mandiri memerlukan izin pendaftaran Email, URL callback `https://sipinjam-rho.vercel.app/konfirmasi`, dan layanan SMTP yang dapat mengirim konfirmasi ke alamat pengguna di Supabase Authentication. Pengajuan peminjaman juga memerlukan migration keamanan stok yang dijelaskan di bawah. Pengaturan hosted tersebut masih perlu diterapkan oleh pengelola Supabase.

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

Pendaftaran mandiri di halaman Daftar membuat pengguna `mahasiswa`. Isi nama, NIM, email aktif, dan kata sandi minimal 8 karakter; konfirmasi alamat email lewat tautan yang dikirim Supabase. Trigger membuat profil dari metadata nama/NIM; peran selalu dimulai dari `mahasiswa`, dan mahasiswa tidak dapat memilih atau menaikkan peran. Setelah alamat dikonfirmasi, sesi masuk dan halaman beranda terbuka otomatis. Pesan hasil pendaftaran tidak mengungkap apakah email tertentu sudah terdaftar.

Untuk mengaktifkan pendaftaran dan tautan verifikasi email:

1. Di **Supabase → Authentication → Providers → Email**, pastikan pendaftaran Email diizinkan dan **Confirm email** aktif. Setelah pendaftaran berhasil, pengguna harus membuka email dan menekan tautan sebelum dapat masuk.
2. Di **Authentication → URL Configuration**, atur **Site URL** ke `https://sipinjam-rho.vercel.app`.
3. Tambahkan `https://sipinjam-rho.vercel.app/konfirmasi` ke **Redirect URLs**. Untuk pengembangan, tambahkan `http://localhost:8081/konfirmasi` dan `http://localhost:8085/konfirmasi` bila digunakan. Jika menguji deployment preview, tambahkan URL `/konfirmasi` dari domain preview proyek tersebut secara spesifik.
4. Template **Confirm signup** bawaan dengan tautan `{{ .ConfirmationURL }}` dapat dipakai. Aplikasi menerima token sesi pada fragmen URL dari alur bawaan Supabase, serta callback `code` atau `token_hash` untuk konfigurasi yang memakainya. Konfirmasi dari aplikasi native dibuka di website; setelah itu pengguna dapat masuk di aplikasi dengan email dan kata sandi yang sama.
5. Atur layanan pengirim di **Authentication → Emails → SMTP Settings** melalui [halaman SMTP proyek](https://supabase.com/dashboard/project/dcxrrnueedpcenhtpqbb/auth/smtp). Aktifkan **Custom SMTP** dan isi alamat pengirim terverifikasi, nama pengirim `SIPINJAM`, host, port, username, dan password SMTP dari penyedia email seperti Brevo atau Resend. Ikuti proses verifikasi pengirim/domain yang diwajibkan penyedia. Simpan kredensial di pengaturan Supabase ini; kredensial SMTP tidak digunakan dalam `.env.local`, Vercel, atau aplikasi klien.
6. Periksa **Authentication → Rate Limits → Email sending** setelah SMTP tersimpan. Saat diaktifkan melalui dashboard, batas awal custom SMTP adalah 30 email/jam; sesuaikan dengan kapasitas penyedia dan kebutuhan pengguna. Uji satu pendaftaran memakai email aktif milik penguji, buka email konfirmasi, lalu pastikan beranda terbuka. Lihat [dokumentasi SMTP](https://supabase.com/docs/guides/auth/auth-smtp) dan [batas Auth](https://supabase.com/docs/guides/auth/rate-limits).
7. Terapkan migration keamanan stok di atas bila belum diterapkan. Form pengajuan juga memerlukan fungsi `get_item_availability` dari migration tersebut. Pendaftaran sendiri tidak memerlukan migration baru jika migration awal dan perlindungan peran sudah diterapkan.

### Jika pendaftaran gagal karena email

- `over_email_send_rate_limit`: batas pengiriman email layanan tercapai. Pengirim bawaan Supabase dibatasi **2 email per jam untuk seluruh proyek**, pada setiap paket. Waktu pulih bergantung pada pemakaian dan batas yang dikonfigurasi; jangan berulang kali menekan Daftar. Custom SMTP diperlukan untuk pengiriman ke pengguna umum.
- `email_address_not_authorized`: pengirim bawaan hanya melayani email anggota tim organisasi Supabase. Menunggu kuota pulih tidak mengizinkan pengiriman ke teman/pengguna di luar tim; atur custom SMTP. Pengguna aplikasi tidak perlu dijadikan anggota tim Supabase.
- `over_request_rate_limit`: jumlah permintaan dari koneksi/IP terlalu banyak. Tunggu beberapa menit sebelum mencoba lagi; ini berbeda dari kuota pengiriman email.
- Kegagalan pengiriman setelah custom SMTP dipasang: periksa host, port, kredensial SMTP, status verifikasi pengirim/domain, kuota penyedia, serta log Auth Supabase. Konfirmasi email tetap aktif selama penyiapan layanan.

Status Auth publik terakhir yang diperiksa: pendaftaran Email aktif dan konfirmasi email wajib. Endpoint publik tidak menampilkan konfigurasi SMTP atau sisa kuotanya. Pengiriman email sungguhan masih memerlukan verifikasi oleh pengelola setelah SMTP tersimpan; pengujian browser memakai respons Auth simulasi.

### Menyiapkan Brevo untuk konfirmasi email

1. Buat akun di [Brevo](https://onboarding.brevo.com/account/register), konfirmasi email akun, dan selesaikan aktivasi layanan transactional jika diminta.
2. Di [Senders](https://app.brevo.com/senders), pilih **Add a sender**. Isi nama `SIPINJAM` dan alamat email pengirim yang Anda kelola. Selesaikan verifikasi pengirim menggunakan kode email, atau autentikasi domain sesuai petunjuk Brevo.
3. Buka [SMTP & API → SMTP](https://app.brevo.com/settings/keys/smtp), catat **SMTP login**, lalu pilih **Generate a new SMTP key**. Beri nama `SIPINJAM` dan simpan key yang ditampilkan.
4. Buka [SMTP Supabase](https://supabase.com/dashboard/project/dcxrrnueedpcenhtpqbb/auth/smtp), aktifkan **Custom SMTP**, lalu isi:

   | Kolom Supabase | Nilai |
   | --- | --- |
   | Sender email | Alamat pengirim yang sudah diverifikasi di Brevo |
   | Sender name | `SIPINJAM` |
   | Host | `smtp-relay.brevo.com` |
   | Port | `587` |
   | Username | **SMTP login** dari halaman Brevo |
   | Password | **SMTP key** yang baru dibuat |

5. Simpan pengaturan, periksa [Rate Limits](https://supabase.com/dashboard/project/dcxrrnueedpcenhtpqbb/auth/rate-limits), lalu uji satu pendaftaran di website menggunakan email aktif milik penguji. Pengiriman dapat dilihat di [log transactional Brevo](https://app-smtp.brevo.com/log). Pastikan email diterima dan tautan konfirmasi membuka beranda SIPINJAM.

Password pada kolom SMTP adalah SMTP key dari Brevo, berbeda dari password email, password akun Brevo, dan API key Brevo. Masukkan langsung di Supabase. Template konfirmasi tetap dikelola oleh Supabase; integrasi ini memakai Brevo sebagai pengirim email.

## Akun dan peran

Untuk akun mahasiswa, buka https://sipinjam-rho.vercel.app/daftar. Isi nama lengkap, NIM, email aktif, dan kata sandi, lalu buka tautan konfirmasi yang dikirim Supabase. Profil dibuat otomatis di tabel `public.profiles`, dengan peran awal `mahasiswa`.

Untuk menyediakan akun petugas/admin pertama atau akun demo:

1. Buka **Supabase Dashboard → Authentication → Users → Add user → Create new user**. Aktifkan **Auto Confirm User** untuk akun demo yang tidak memakai email sungguhan.
2. Buat akun yang diperlukan, lalu jalankan query berikut di SQL Editor setelah akun tersedia. Ganti email sesuai akun yang Anda buat. Alamat `.test` di bawah hanya contoh dan tidak memiliki inbox konfirmasi:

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

3. Masuk ke aplikasi memakai email dan kata sandi yang dibuat. Peran dibaca dari profil; pengguna tidak dapat memilih peran saat login.

Admin yang sudah tersedia dapat mengubah peran pengguna lain melalui **Profil → Kelola pengguna**, termasuk menaikkan akun mahasiswa terdaftar menjadi dosen atau petugas. Admin tidak dapat menurunkan perannya sendiri.

| Peran | Akses |
| --- | --- |
| Mahasiswa / dosen | Beranda, katalog dan detail barang, pengajuan dua langkah, riwayat sendiri, informasi status, profil |
| Petugas | Dashboard, persetujuan/penolakan, serah terima, pengembalian, CRUD barang dan unggah foto, profil |
| Admin | Semua akses petugas, pengaturan pengguna/peran dan CRUD kategori |

## Gambar barang

Seluruh 16 jenis barang katalog awal memiliki ilustrasi bawaan sesuai jenisnya. Ilustrasi ditampilkan pada beranda, katalog, detail barang, daftar kelola inventaris, dan editor barang. Gambar disertakan dalam aplikasi sehingga langsung tampil setelah pembaruan website, tanpa query SQL atau unggahan satu per satu.

Admin/petugas dapat mengunggah foto asli lewat **Kelola barang → pilih barang → Pilih foto barang → Simpan perubahan**. Foto unggahan mendapat prioritas; ketika belum ada foto atau foto gagal dimuat, aplikasi menampilkan ilustrasi. Ilustrasi umum dipakai untuk barang baru yang belum memiliki foto. Ilustrasi menggambarkan jenis barang, bukan foto unit kampus atau model produk tertentu. Lihat `assets/inventory/README.md` untuk pemetaan aset.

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

Verifikasi pengembangan 11 Desember 2026: 40 pemeriksaan database lokal, 32 pemeriksaan Chromium dengan respons API simulasi untuk pendaftaran dan empat peran, TypeScript, lint, ekspor web/Android/iOS, dan 20 pemeriksaan Expo Doctor berhasil. Lebar browser yang dicoba: 360, 390, 430, dan 1440 piksel. Pemeriksaan browser mencakup formulir daftar, konfirmasi email dan kedaluwarsa tautan simulasi, kalender, pengajuan, refresh rute detail, pembatasan akses, logout, siklus petugas, serta unggah foto melalui API simulasi. Email konfirmasi sungguhan hanya dapat diuji setelah URL callback diizinkan di Supabase.

## Deployment Vercel

1. Dorong repositori ke GitHub dan impor melalui **Vercel → Add New → Project**.
2. Pilih preset **Other**. `vercel.json` mengatur build `npx expo export -p web`, output `dist`, dan rewrite rute ke `/index.html` agar refresh halaman detail bekerja.
3. Pasang kedua variabel `.env.local` melalui **Settings → Environment Variables** untuk **Production, Preview, dan Development**.
4. Deploy atau redeploy setelah variabel disimpan. Nilai Expo dibaca saat build.
5. Di **Supabase → Authentication → URL Configuration**, isi **Site URL** dengan domain produksi. Tambahkan URL `/konfirmasi` pada domain produksi dan alamat lokal/preview yang benar-benar digunakan ke **Redirect URLs**.
6. Verifikasi login, refresh `/inventaris/ID` dan `/peminjaman/ID`, serta alur lengkap mahasiswa → petugas → mahasiswa.

CLI yang sudah login juga dapat digunakan:

```bash
npx vercel link
npx vercel env add EXPO_PUBLIC_SUPABASE_URL --environment production,preview,development
npx vercel env add EXPO_PUBLIC_SUPABASE_ANON_KEY --environment production,preview,development
npx vercel --prod
```

Untuk deployment yang tersedia, gunakan `https://sipinjam-rho.vercel.app` sebagai Site URL dan `https://sipinjam-rho.vercel.app/konfirmasi` sebagai redirect produksi. Pengaturan URL tersebut masih perlu diterapkan oleh pengelola proyek Supabase. Domain produksi telah diperiksa: halaman login dimuat, tautan langsung menerima HTTP 200, dan pengunjung tanpa sesi diarahkan ke login.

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
