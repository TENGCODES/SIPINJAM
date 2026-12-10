export type UserRole = 'mahasiswa' | 'dosen' | 'petugas' | 'admin';

export type Profile = {
  id: string;
  full_name: string;
  nim_nip: string | null;
  role: UserRole;
  phone: string | null;
  created_at: string;
};

export const userRoles: UserRole[] = ['mahasiswa', 'dosen'];
export const staffRoles: UserRole[] = ['petugas', 'admin'];
