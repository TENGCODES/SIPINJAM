import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '../../components';
import { colors, spacing, typography } from '../../constants/theme';

export default function NotFoundScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.code}>404</Text>
      <Text style={styles.title}>Halaman tidak ditemukan</Text>
      <Text style={styles.description}>Maaf, halaman yang kamu cari tidak tersedia.</Text>
      <Link asChild href="/(auth)/login">
        <Button label="Kembali ke masuk" variant="primary" />
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  code: {
    ...typography.display,
    color: colors.accent,
  },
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
    textAlign: 'center',
  },
  title: {
    ...typography.headline,
    color: colors.text,
    textAlign: 'center',
  },
});
