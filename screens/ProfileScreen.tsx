import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { Button, Card, Input } from '../components';
import { Page } from '../components/Page';
import { colors } from '../constants/theme';
import { ui } from '../constants/styles';
import { useAuth } from '../hooks/useAuth';
import { client } from '../lib/api';
import { readableError } from '../lib/format';

const schema = z.object({ full_name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(100), nim_nip: z.string().trim().max(40), phone: z.string().trim().max(25).refine((value) => !value || /^[+\d\s()-]{6,25}$/.test(value), 'Nomor telepon tidak valid.') });
type Values = z.infer<typeof schema>;

export default function ProfileScreen({ staff = false }: { staff?: boolean }) {
  const { profile, session, refreshProfile, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const { control, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { full_name: profile?.full_name || '', nim_nip: profile?.nim_nip || '', phone: profile?.phone || '' } });
  const save = handleSubmit(async (values) => {
    setBusy(true); setError(null); setMessage(null);
    try {
      const { error: requestError } = await client().from('profiles').update({ ...values, nim_nip: values.nim_nip || null, phone: values.phone || null }).eq('id', profile!.id);
      if (requestError) throw requestError;
      await refreshProfile();
      setMessage('Profil berhasil diperbarui.');
    } catch (cause) { setError(readableError(cause)); }
    finally { setBusy(false); }
  });

  async function logout() {
    setBusy(true); setError(null);
    try { await signOut(); router.replace('/(auth)/login'); }
    catch (cause) { setError(readableError(cause)); }
    finally { setBusy(false); }
  }

  return <Page title="Profil saya" wide={staff} subtitle="Kelola informasi akun kampusmu.">
    <Card padding="small"><View style={ui.row}><Ionicons color={colors.primary} name="person-circle" size={60} /><View style={ui.grow}><Text style={ui.title}>{profile?.full_name || 'Pengguna kampus'}</Text><Text style={ui.small}>{session?.user.email}</Text><Text style={ui.label}>{profile?.role.toUpperCase()}</Text></View></View></Card>
    <Card padding="small"><View style={ui.stack}>
      <Text style={ui.title}>Informasi pribadi</Text>
      {(['full_name', 'nim_nip', 'phone'] as const).map((name) => <Controller key={name} control={control} name={name} render={({ field }) => <Input error={errors[name]?.message} label={{ full_name: 'Nama lengkap', nim_nip: 'NIM / NIP', phone: 'Nomor telepon' }[name]} keyboardType={name === 'phone' ? 'phone-pad' : 'default'} onChangeText={field.onChange} onBlur={field.onBlur} value={field.value} />} />)}
      <Button label="Simpan profil" loading={busy} onPress={save} />
      {message && <Text accessibilityRole="alert" style={ui.success}>{message}</Text>}
    </View></Card>
    {staff && profile?.role === 'admin' && <Card padding="small"><View style={ui.stack}><Text style={ui.title}>Administrasi</Text><Button label="Kelola pengguna" onPress={() => router.push('/(admin)/pengguna')} variant="secondary" /><Button label="Kelola kategori" onPress={() => router.push('/(admin)/kategori')} variant="secondary" /></View></Card>}
    {error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
    {confirmLogout ? <View style={ui.errorBox}><Text style={ui.body}>Keluar dari akun ini?</Text><Button label="Ya, keluar" loading={busy} onPress={() => void logout()} variant="danger" /><Button disabled={busy} label="Batal" onPress={() => setConfirmLogout(false)} variant="ghost" /></View> : <Button label="Keluar dari akun" onPress={() => setConfirmLogout(true)} variant="secondary" icon="log-out-outline" />}
  </Page>;
}
