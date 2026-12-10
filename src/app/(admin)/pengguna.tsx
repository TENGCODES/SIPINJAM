import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { Button, Card, EmptyState, Input, SearchBar } from '../../../components';
import { ChoiceChips } from '../../../components/ChoiceChips';
import { Page } from '../../../components/Page';
import { ResourceState } from '../../../components/ResourceState';
import { ui } from '../../../constants/styles';
import { useAuth } from '../../../hooks/useAuth';
import { useResource } from '../../../hooks/useResource';
import { client } from '../../../lib/api';
import { readableError } from '../../../lib/format';
import type { Profile } from '../../../types/auth';

async function loadUsers() {
  const { data, error } = await client().from('profiles').select('*').order('full_name').returns<Profile[]>();
  if (error) throw error;
  return data ?? [];
}
const schema = z.object({ full_name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100), nim_nip: z.string().trim().max(40), role: z.enum(['mahasiswa', 'dosen', 'petugas', 'admin']) });
type Values = z.infer<typeof schema>;

function UserEditor({ user, onSaved, onClose }: { user: Profile; onSaved: () => Promise<void>; onClose: () => void }) {
  const { profile, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { full_name: user.full_name, nim_nip: user.nim_nip || '', role: user.role } });
  const save = handleSubmit(async (values) => {
    setBusy(true); setError(null);
    try {
      const { error: requestError } = await client().from('profiles').update({ ...values, nim_nip: values.nim_nip || null }).eq('id', user.id).select('id').single();
      if (requestError) throw requestError;
      if (profile?.id === user.id) await refreshProfile();
      await onSaved(); onClose();
    } catch (cause) { setError(readableError(cause)); }
    finally { setBusy(false); }
  });
  return <Card padding="small"><View style={ui.stack}><Text style={ui.title}>Ubah pengguna</Text>
    <Controller control={control} name="full_name" render={({ field }) => <Input label="Nama lengkap" error={errors.full_name?.message} value={field.value} onChangeText={field.onChange} />} />
    <Controller control={control} name="nim_nip" render={({ field }) => <Input label="NIM / NIP" error={errors.nim_nip?.message} value={field.value} onChangeText={field.onChange} />} />
    <Text style={ui.label}>Peran akun</Text><Controller control={control} name="role" render={({ field }) => <ChoiceChips options={['mahasiswa', 'dosen', 'petugas', 'admin'].map((role) => ({ label: role[0].toUpperCase() + role.slice(1), value: role }))} value={field.value} onChange={field.onChange} />} />
    {error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}<Button label="Simpan pengguna" loading={busy} onPress={save} /><Button disabled={busy} label="Batal" onPress={onClose} variant="ghost" />
  </View></Card>;
}

export default function ManageUsersScreen() {
  const resource = useResource(loadUsers);
  const [selected, setSelected] = useState<Profile | null>(null);
  const [search, setSearch] = useState('');
  const users = (resource.data ?? []).filter((user) => [user.full_name, user.nim_nip, user.role].some((value) => value?.toLowerCase().includes(search.toLowerCase().trim())));
  return <Page back wide title="Kelola pengguna" subtitle="Atur informasi dan hak akses akun kampus.">
    <SearchBar value={search} onChangeText={setSearch} placeholder="Cari nama, NIM/NIP, atau peran..." />
    <ResourceState {...resource} onRetry={resource.reload} />
    {selected && <UserEditor key={selected.id} user={selected} onSaved={resource.reload} onClose={() => setSelected(null)} />}
    {!resource.loading && !resource.error && <View style={ui.stack}>{users.map((user) => <Card key={user.id} padding="small"><View style={ui.between}><View style={ui.grow}><Text style={ui.title}>{user.full_name || 'Nama belum diisi'}</Text><Text style={ui.small}>{user.nim_nip || 'Tanpa NIM/NIP'} · {user.role}</Text></View><Button label="Ubah" size="small" onPress={() => setSelected(user)} variant="secondary" /></View></Card>)}{!users.length && <EmptyState title="Pengguna tidak ditemukan" />}</View>}
  </Page>;
}
