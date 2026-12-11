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
  const code = typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
    ? error.code
    : '';

  if (code === 'user_already_exists' || code === 'email_exists' || message.includes('already registered') || message.includes('user already exists')) {
    return 'Jika email tersebut dapat didaftarkan, instruksi selanjutnya akan dikirim ke email Anda.';
  }
  if (code === 'weak_password' || message.includes('password should be') || message.includes('password is')) {
    return 'Kata sandi belum memenuhi aturan keamanan. Gunakan minimal 8 karakter.';
  }
  if (code === 'over_email_send_rate_limit' || message.includes('email rate limit') || message.includes('over_email_send_rate_limit')) {
    return 'Batas pengiriman email konfirmasi layanan sudah tercapai. Coba lagi nanti atau hubungi pengelola SIPINJAM.';
  }
  if (code === 'over_request_rate_limit' || message.includes('too many requests')) {
    return 'Terlalu banyak percobaan pendaftaran. Tunggu beberapa menit sebelum mencoba lagi.';
  }
  if (code === 'email_address_not_authorized' || message.includes('email address not authorized')) {
    return 'Layanan email belum dapat mengirim konfirmasi ke alamat ini. Hubungi pengelola SIPINJAM.';
  }
  if (code === 'signup_disabled' || code === 'email_provider_disabled') {
    return 'Pendaftaran akun sedang dinonaktifkan. Hubungi pengelola SIPINJAM.';
  }
  if (message.includes('error sending confirmation email')) {
    return 'Email konfirmasi belum dapat dikirim. Coba lagi nanti atau hubungi pengelola SIPINJAM.';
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
