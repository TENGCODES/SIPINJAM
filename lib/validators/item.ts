import { z } from 'zod';
const positiveInteger = z.string().regex(/^[1-9]\d*$/, 'Masukkan angka bulat lebih dari nol.').refine((value) => Number(value) <= 1000000, 'Nilai terlalu besar.');
export const itemSchema = z.object({
  code: z.string().trim().min(2, 'Kode minimal 2 karakter.').max(50),
  name: z.string().trim().min(3, 'Nama minimal 3 karakter.').max(150),
  category_id: z.string().uuid('Pilih kategori barang.'),
  location: z.string().trim().min(2, 'Lokasi wajib diisi.').max(150),
  description: z.string().trim().max(2000),
  total_stock: positiveInteger,
  max_duration_days: positiveInteger.refine((value) => Number(value) <= 365, 'Durasi maksimal 365 hari.'),
  condition: z.enum(['baik', 'cukup', 'rusak']),
});
export type ItemValues = z.infer<typeof itemSchema>;
