import { z } from 'zod';

export const registerSchema = z.object({
  full_name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100, 'Nama maksimal 100 karakter.'),
  nim_nip: z.string().trim().min(3, 'NIM minimal 3 karakter.').max(40, 'NIM maksimal 40 karakter.'),
  email: z.string().trim().email('Masukkan alamat email yang valid.').max(254, 'Alamat email terlalu panjang.'),
  password: z.string().min(8, 'Kata sandi minimal 8 karakter.').max(72, 'Kata sandi maksimal 72 karakter.'),
  confirmPassword: z.string().min(1, 'Ulangi kata sandi untuk konfirmasi.'),
}).superRefine(({ password, confirmPassword }, context) => {
  if (password !== confirmPassword) {
    context.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Kata sandi belum sama.' });
  }
});

export type RegisterValues = z.infer<typeof registerSchema>;
