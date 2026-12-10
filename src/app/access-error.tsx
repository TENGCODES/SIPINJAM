import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components';
import { useAuth } from '../../hooks/useAuth';
import { colors, spacing, typography } from '../../constants/theme';
import { readableError } from '../../lib/format';

export default function AccessErrorScreen() {
  const { signOut, refreshProfile } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut();
      router.replace('/(auth)/login');
    } catch (cause) {
      setError(readableError(cause));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profil akun belum tersedia</Text>
      <Text style={styles.description}>Akun berhasil dikenali, tetapi profil atau perannya belum diatur. Hubungi admin kampus untuk mendapatkan akses.</Text>
      <Button label="Muat ulang profil" disabled={busy} onPress={() => void refreshProfile()} variant="secondary" />
      {error && <Text style={styles.description}>{error}</Text>}
      <Button label="Keluar dari akun" loading={busy} onPress={handleSignOut} />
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
    maxWidth: 420,
    textAlign: 'center',
  },
  title: {
    ...typography.headline,
    color: colors.text,
    textAlign: 'center',
  },
});
