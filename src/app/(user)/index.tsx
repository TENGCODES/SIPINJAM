import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../../components';
import { useAuth } from '../../../hooks/useAuth';
import { colors, spacing, typography } from '../../../constants/theme';

export default function UserHomePlaceholder() {
  const { profile, signOut } = useAuth();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Halo, {profile?.full_name || 'Pengguna'}!</Text>
      <Text style={styles.description}>Beranda SIPINJAM untuk mahasiswa dan dosen akan hadir di sini.</Text>
      <Button label="Keluar" onPress={() => void signOut()} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
    padding: spacing.lg,
  },
  description: {
    ...typography.body,
    color: colors.muted,
    maxWidth: 400,
    textAlign: 'center',
  },
  title: {
    ...typography.headline,
    color: colors.text,
  },
});
