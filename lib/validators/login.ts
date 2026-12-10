import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Masukkan email kampus yang valid.'),
  password: z.string().min(1, 'Kata sandi wajib diisi.'),
});

export type LoginValues = z.infer<typeof loginSchema>;
