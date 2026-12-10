import { z } from 'zod';
import { dateKey, durationDays } from '../format';

export function loanSchema(available: number, maxDays: number) {
  return z.object({
    start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pilih tanggal mulai.'),
    end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pilih tanggal kembali.'),
    pickup_time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Gunakan format jam HH:MM, misalnya 09:00.'),
    quantity: z.string().regex(/^[1-9]\d*$/, 'Masukkan jumlah unit yang valid.').refine((value) => Number(value) <= available, `Jumlah maksimal ${available} unit tersedia.`),
    purpose: z.string().trim().min(5, 'Jelaskan tujuan minimal 5 karakter.').max(500, 'Tujuan maksimal 500 karakter.'),
    notes: z.string().trim().max(1000, 'Catatan maksimal 1.000 karakter.'),
  }).superRefine((value, context) => {
    if (value.start_date < dateKey()) context.addIssue({ code: 'custom', path: ['start_date'], message: 'Tanggal mulai tidak boleh sebelum hari ini.' });
    if (value.end_date < value.start_date) context.addIssue({ code: 'custom', path: ['end_date'], message: 'Tanggal kembali harus sama atau setelah tanggal mulai.' });
    if (durationDays(value.start_date, value.end_date) > maxDays) context.addIssue({ code: 'custom', path: ['end_date'], message: `Durasi maksimal ${maxDays} hari, termasuk hari pengambilan.` });
  });
}

export type LoanValues = z.infer<ReturnType<typeof loanSchema>>;
