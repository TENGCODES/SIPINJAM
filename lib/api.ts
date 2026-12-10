import { supabase } from './supabase';
import type { Category, Item, Loan } from '../types/data';

export function client() {
  if (!supabase) throw new Error('Layanan belum dikonfigurasi');
  return supabase;
}

export async function getCategories() {
  const { data, error } = await client().from('categories').select('*').order('name').returns<Category[]>();
  if (error) throw error;
  return data ?? [];
}

export async function getItems(includeInactive = false) {
  let query = client().from('items').select('*, categories(*)').order('name');
  if (!includeInactive) query = query.eq('is_active', true);
  const { data, error } = await query.returns<Item[]>();
  if (error) throw error;
  return data ?? [];
}

export async function getItem(id: string) {
  const { data, error } = await client().from('items').select('*, categories(*)').eq('id', id).maybeSingle<Item>();
  if (error) throw error;
  if (!data) throw new Error('VALIDATION:Barang tidak ditemukan.');
  return data;
}

const loanSelection = '*, items(*, categories(*)), borrower:profiles!loans_user_id_fkey(*)';

export async function getLoans(userId?: string) {
  let query = client().from('loans').select(loanSelection).order('created_at', { ascending: false });
  if (userId) query = query.eq('user_id', userId);
  const { data, error } = await query.returns<Loan[]>();
  if (error) throw error;
  return data ?? [];
}

export async function getLoan(id: string) {
  const { data, error } = await client().from('loans').select(loanSelection).eq('id', id).maybeSingle<Loan>();
  if (error) throw error;
  if (!data) throw new Error('VALIDATION:Peminjaman tidak ditemukan atau tidak dapat diakses.');
  return data;
}
