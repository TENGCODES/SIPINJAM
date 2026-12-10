export function getAuthErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : '';

  if (message.includes('invalid login credentials')) return 'Email atau kata sandi tidak sesuai.';
  if (message.includes('email not confirmed')) return 'Konfirmasi email akun terlebih dahulu.';
  if (message.includes('too many requests')) return 'Terlalu banyak percobaan. Coba lagi beberapa saat.';
  if (message.includes('failed to fetch') || message.includes('network')) return 'Tidak dapat terhubung. Periksa koneksi internet Anda.';
  if (message.includes('profile_not_found')) return 'Profil akun belum tersedia. Hubungi admin kampus.';
  if (message.includes('supabase belum dikonfigurasi')) return 'Konfigurasi layanan belum tersedia. Hubungi pengelola aplikasi.';
  if (message.includes('permission denied') || message.includes('row-level security')) return 'Akses akun belum diatur. Hubungi admin kampus.';

  return 'Terjadi kendala saat masuk. Periksa data Anda lalu coba lagi.';
}
