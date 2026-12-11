# Ilustrasi inventaris

Ilustrasi SVG ini dibuat khusus untuk katalog SIPINJAM. Seluruh gambar merupakan ilustrasi umum jenis barang, bukan foto unit kampus atau representasi persis model produk.

Sebanyak 16 gambar dipetakan ke kode barang katalog awal melalui `lib/item-images.ts`. Gambar bawaan dimuat dari bundle aplikasi dan dipakai ketika barang belum memiliki `image_url` atau foto tidak dapat dimuat. Foto yang diunggah admin/petugas melalui editor barang mendapat prioritas. Barang baru dengan kode berbeda memakai ilustrasi inventaris umum sampai fotonya diunggah.

Gambar ditampilkan di beranda, katalog, detail barang, daftar kelola inventaris, dan pratinjau editor barang. Tidak perlu menjalankan ulang seed atau memperbarui stok untuk mengaktifkannya.
