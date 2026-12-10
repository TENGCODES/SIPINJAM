import type { StatusTone } from '../components/StatusBadge';
import type { LoanStatus } from '../types/data';

export function dateKey(date?: Date) {
  if (!date) return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function parseDate(value: string) {
  return new Date(`${value}T00:00:00`);
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(parseDate(value));
}

export function durationDays(start: string, end: string) {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000) + 1;
}

export function loanStatus(status: LoanStatus, endDate: string): { label: string; tone: StatusTone } {
  if (status === 'dipinjam' && endDate < dateKey()) return { label: 'Terlambat', tone: 'overdue' };
  return {
    menunggu: { label: 'Menunggu', tone: 'pending' as const },
    disetujui: { label: 'Disetujui', tone: 'approved' as const },
    ditolak: { label: 'Ditolak', tone: 'rejected' as const },
    dipinjam: { label: 'Dipinjam', tone: 'borrowed' as const },
    dikembalikan: { label: 'Dikembalikan', tone: 'returned' as const },
  }[status];
}

export function readableError(error: unknown) {
  const value = error as { code?: string; message?: string } | null;
  if (value?.code === '23505') return 'Kode atau nama tersebut sudah digunakan.';
  if (value?.code === '23503') return 'Data masih digunakan. Nonaktifkan barang atau pindahkan kategorinya terlebih dahulu.';
  if (value?.code === '42501') return 'Akun Anda tidak memiliki izin untuk tindakan ini.';
  if (value?.code === 'P0001') return value.message ?? 'Tindakan belum dapat diproses.';
  if (value?.code === '22P02') return 'Tautan atau nilai yang dimasukkan tidak valid.';
  if (value?.message?.startsWith('VALIDATION:')) return value.message.slice(11);
  return 'Data belum dapat diproses. Periksa koneksi dan coba lagi.';
}
