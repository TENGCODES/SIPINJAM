import type { Profile } from './auth';

export type Category = { id: string; name: string; icon: string; color: string };
export type ItemCondition = 'baik' | 'cukup' | 'rusak';
export type Item = {
  id: string;
  code: string;
  name: string;
  category_id: string;
  description: string;
  condition: ItemCondition;
  location: string;
  total_stock: number;
  available_stock: number;
  max_duration_days: number;
  image_url: string | null;
  is_active: boolean;
  categories: Category | null;
};
export type LoanStatus = 'menunggu' | 'disetujui' | 'ditolak' | 'dipinjam' | 'dikembalikan';
export type Loan = {
  id: string;
  user_id: string;
  item_id: string;
  quantity: number;
  start_date: string;
  end_date: string;
  pickup_time: string;
  purpose: string;
  notes: string | null;
  status: LoanStatus;
  reject_reason: string | null;
  approved_by: string | null;
  handed_over_at: string | null;
  returned_at: string | null;
  created_at: string;
  items: Item | null;
  borrower: Profile | null;
};
