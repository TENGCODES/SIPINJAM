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

export function getSignUpErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : '';

  if (message.includes('already registered') || message.includes('user already exists')) {
    return 'Jika email tersebut dapat didaftarkan, instruksi selanjutnya akan dikirim ke email Anda.';
  }
  if (message.includes('password should be') || message.includes('password is')) {
    return 'Kata sandi belum memenuhi aturan keamanan. Gunakan minimal 8 karakter.';
  }
  if (message.includes('email rate limit') || message.includes('too many requests') || message.includes('over_email_send_rate_limit')) {
    return 'Terlalu banyak permintaan email. Tunggu beberapa menit lalu coba lagi.';
  }
  if (message.includes('invalid redirect') || message.includes('redirect url')) {
    return 'Tautan konfirmasi belum diizinkan. Hubungi pengelola SIPINJAM.';
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Tidak dapat terhubung. Periksa koneksi internet Anda.';
  }
  if (message.includes('supabase belum dikonfigurasi')) {
    return 'Konfigurasi layanan belum tersedia. Hubungi pengelola aplikasi.';
  }

  return 'Pendaftaran belum dapat diproses. Periksa data Anda lalu coba lagi.';
}

export function getConfirmationErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('invalid') || message.includes('expired') || message.includes('otp')) {
    return 'Tautan konfirmasi tidak valid atau sudah kedaluwarsa. Daftar kembali atau masuk jika email sudah dikonfirmasi.';
  }
  if (message.includes('profile_not_found')) {
    return 'Profil akun belum tersedia. Hubungi admin kampus untuk bantuan.';
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return 'Tidak dapat terhubung. Periksa koneksi internet Anda, lalu buka tautan konfirmasi lagi.';
  }
  return 'Email belum dapat dikonfirmasi. Coba buka kembali tautan dari email Anda.';
}
