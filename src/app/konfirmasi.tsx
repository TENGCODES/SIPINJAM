import { Ionicons } from '@expo/vector-icons';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../../constants/theme';
import { useAuth } from '../../hooks/useAuth';
import { getConfirmationErrorMessage } from '../../lib/auth-errors';

export default function EmailConfirmationScreen() {
  const { code, token_hash: tokenHash } = useLocalSearchParams<{ code?: string; token_hash?: string }>();
  const [fragment] = useState(() => new URLSearchParams(Platform.OS === 'web' ? window.location.hash.slice(1) : ''));
  const accessToken = fragment.get('access_token') ?? undefined;
  const refreshToken = fragment.get('refresh_token') ?? undefined;
  const redirectError = fragment.get('error_code') ?? fragment.get('error_description') ?? fragment.get('error');
  const hasCredentials = Boolean(code || tokenHash || (accessToken && refreshToken));
  const { confirmEmail } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(hasCredentials && !redirectError);
  const handled = useRef<string | null>(null);
  const confirmationError = error
    ?? (redirectError ? getConfirmationErrorMessage(new Error(redirectError)) : null)
    ?? (!hasCredentials ? 'Tautan konfirmasi tidak lengkap. Buka tautan terbaru dari email Anda.' : null);

  useEffect(() => {
    const authorizationCode = typeof code === 'string' ? code : undefined;
    const confirmationToken = typeof tokenHash === 'string' ? tokenHash : undefined;
    const tokenKey = authorizationCode ?? confirmationToken ?? (accessToken && refreshToken ? accessToken : undefined);
    if (redirectError || !tokenKey || handled.current === tokenKey) return;

    handled.current = tokenKey;
    void confirmEmail({ code: authorizationCode, tokenHash: confirmationToken, accessToken, refreshToken })
      .then(() => router.replace('/'))
      .catch((cause: unknown) => { setError(getConfirmationErrorMessage(cause)); })
      .finally(() => { setBusy(false); });
  }, [code, tokenHash, accessToken, refreshToken, redirectError, confirmEmail]);

  return (
    <View style={styles.container}>
      <View style={[styles.icon, confirmationError && styles.errorIcon]}>
        {busy ? <ActivityIndicator color={colors.primary} /> : <Ionicons color={confirmationError ? colors.status.rejected : colors.primary} name={confirmationError ? 'close-circle-outline' : 'checkmark-circle-outline'} size={38} />}
      </View>
      <Text style={styles.title}>{busy ? 'Mengonfirmasi email…' : confirmationError ? 'Konfirmasi belum berhasil' : 'Email terkonfirmasi'}</Text>
      <Text accessibilityRole={confirmationError ? 'alert' : undefined} style={[styles.description, confirmationError && styles.errorText]}>
        {busy ? 'Kami sedang mengaktifkan akun mahasiswa Anda.' : confirmationError ?? 'Akun berhasil diaktifkan. Anda akan masuk ke SIPINJAM.'}
      </Text>
      {!busy && confirmationError && <Link asChild href="/(auth)/daftar"><Pressable style={styles.button}><Text style={styles.buttonText}>Daftar kembali</Text></Pressable></Link>}
      {!busy && confirmationError && <Link asChild href="/(auth)/login"><Pressable style={styles.loginLink}><Text style={styles.loginText}>Kembali ke masuk</Text></Pressable></Link>}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', backgroundColor: colors.primary, borderRadius: radius.pill, minHeight: 48, justifyContent: 'center', marginTop: spacing.md, paddingHorizontal: spacing.lg },
  buttonText: { ...typography.label, color: colors.white },
  container: { alignItems: 'center', backgroundColor: colors.background, flex: 1, gap: spacing.md, justifyContent: 'center', padding: spacing.lg },
  description: { ...typography.body, color: colors.muted, maxWidth: 440, textAlign: 'center' },
  errorIcon: { backgroundColor: colors.status.rejectedBackground },
  errorText: { color: colors.status.rejected },
  icon: { alignItems: 'center', backgroundColor: colors.pastel.sage, borderRadius: radius.pill, height: 76, justifyContent: 'center', width: 76 },
  loginLink: { padding: spacing.sm },
  loginText: { ...typography.labelSmall, color: colors.primary },
  title: { ...typography.headline, color: colors.text, textAlign: 'center' },
});
