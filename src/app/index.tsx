import { Redirect } from 'expo-router';
import { View } from 'react-native';

import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../constants/theme';

export default function Index() {
  const { session, profile, loading } = useAuth();

  if (loading) return <View style={{ backgroundColor: colors.background, flex: 1 }} />;
  if (!session) return <Redirect href="/(auth)/login" />;
  if (!profile) return <Redirect href="/access-error" />;
  if (profile.role === 'mahasiswa' || profile.role === 'dosen') return <Redirect href="/(user)" />;
  if (profile.role === 'petugas' || profile.role === 'admin') return <Redirect href="/petugas" />;

  return <Redirect href="/access-error" />;
}
