import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Input } from '../../../components';
import { colors, layout, radius, spacing, shadows, typography } from '../../../constants/theme';
import { useAuth } from '../../../hooks/useAuth';
import { getAuthErrorMessage } from '../../../lib/auth-errors';
import { loginSchema, type LoginValues } from '../../../lib/validators/login';

export default function LoginScreen() {
  const { width } = useWindowDimensions();
  const { signIn, configured } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isWide = width >= 800;
  const { control, handleSubmit, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setSubmitError(null);

    try {
      await signIn(values.email, values.password);
    } catch (error) {
      setSubmitError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView contentContainerStyle={[styles.scrollContent, isWide && styles.wideScrollContent]} keyboardShouldPersistTaps="handled">
          <View style={[styles.page, isWide && styles.widePage]}>
            <View style={[styles.brandPanel, isWide && styles.wideBrandPanel]}>
              <View style={styles.brandRow}>
                <View style={styles.logoMark}>
                  <Ionicons color={colors.text} name="cube" size={22} />
                </View>
                <Text style={styles.brandName}>SIPINJAM</Text>
              </View>
              <View style={styles.brandCopy}>
                <View style={styles.illustration}>
                  <View style={styles.illustrationCircle}>
                    <Ionicons color={colors.primary} name="layers-outline" size={58} />
                  </View>
                  <View style={styles.illustrationBadge}>
                    <Ionicons color={colors.accentDark} name="checkmark" size={18} />
                  </View>
                </View>
                <Text style={styles.brandHeadline}>Satu sistem, <Text style={styles.orangeText}>peminjaman lebih mudah.</Text></Text>
                <Text style={styles.brandDescription}>Kelola dan pinjam perlengkapan kuliah, acara, serta laboratorium secara terpusat dan transparan.</Text>
              </View>
              <Text style={styles.university}>Universitas Islam Negeri Ar-Raniry</Text>
            </View>

            <View style={[styles.formPanel, isWide && styles.wideFormPanel]}>
              <View style={styles.formHeading}>
                <Text style={styles.formTitle}>Selamat <Text style={styles.underlined}>datang</Text></Text>
                <Text style={styles.formDescription}>Masuk menggunakan akun kampus untuk mulai meminjam inventaris.</Text>
              </View>

              <View style={styles.form}>
                <View style={styles.roleNotice}>
                  <Ionicons color={colors.primary} name="shield-checkmark-outline" size={19} />
                  <Text style={styles.roleNoticeText}>Akses mahasiswa, dosen, petugas, atau admin mengikuti peran akun Anda.</Text>
                </View>

                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onBlur, onChange, value } }) => (
                    <Input
                      autoCapitalize="none"
                      autoComplete="email"
                      error={errors.email?.message}
                      icon="person-outline"
                      keyboardType="email-address"
                      label="Email kampus"
                      onBlur={onBlur}
                      onChangeText={onChange}
                      placeholder="nama@ar-raniry.ac.id"
                      textContentType="emailAddress"
                      value={value}
                    />
                  )}
                />

                <View>
                  <Controller
                    control={control}
                    name="password"
                    render={({ field: { onBlur, onChange, value } }) => (
                      <Input
                        autoCapitalize="none"
                        autoComplete="password"
                        error={errors.password?.message}
                        icon="lock-closed-outline"
                        label="Kata sandi"
                        onBlur={onBlur}
                        onChangeText={onChange}
                        placeholder="Masukkan kata sandi"
                        secureTextEntry={!showPassword}
                        textContentType="password"
                        value={value}
                      />
                    )}
                  />
                  <Pressable accessibilityLabel={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} onPress={() => setShowPassword((current) => !current)} style={styles.passwordToggle}>
                    <Ionicons color={colors.muted} name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} />
                  </Pressable>
                </View>

                <View style={styles.formOptions}>
                  <View style={styles.rememberRow}>
                    <Ionicons color={colors.primary} name="checkmark-circle-outline" size={17} />
                    <Text style={styles.mutedText}>Sesi masuk tersimpan otomatis</Text>
                  </View>
                  <Pressable onPress={() => setShowHelp((visible) => !visible)}>
                    <Text style={styles.linkText}>Lupa kata sandi?</Text>
                  </Pressable>
                </View>

                {showHelp && <View style={styles.roleNotice}><Text style={styles.roleNoticeText}>Hubungi pengelola akun kampus untuk bantuan mengatur ulang kata sandi.</Text></View>}

                {!configured && (
                  <View style={styles.errorNotice}>
                    <Ionicons color={colors.status.rejected} name="information-circle-outline" size={19} />
                    <Text style={styles.errorNoticeText}>Aplikasi belum terhubung ke layanan akun.</Text>
                  </View>
                )}
                {submitError && (
                  <View accessibilityRole="alert" style={styles.errorNotice}>
                    <Ionicons color={colors.status.rejected} name="alert-circle-outline" size={19} />
                    <Text style={styles.errorNoticeText}>{submitError}</Text>
                  </View>
                )}

                <Button disabled={!configured} fullWidth label="Masuk" loading={submitting} onPress={onSubmit} size="large" variant="accent" />
                <View style={styles.signupRow}>
                  <Text style={styles.mutedText}>Belum punya akun?</Text>
                  <Pressable accessibilityRole="link" onPress={() => router.push('/(auth)/daftar')}>
                    <Text style={styles.linkText}>Daftar sebagai mahasiswa</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  brandCopy: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    maxWidth: 440,
  },
  brandDescription: {
    ...typography.body,
    color: colors.pastel.sage,
    maxWidth: 390,
    textAlign: 'center',
  },
  brandHeadline: {
    ...typography.display,
    color: colors.white,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  brandName: {
    ...typography.headlineSmall,
    color: colors.white,
    letterSpacing: 0.3,
  },
  brandPanel: {
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    gap: spacing.xl,
    justifyContent: 'space-between',
    minHeight: 510,
    padding: spacing.lg,
    width: '100%',
  },
  brandRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  errorNotice: {
    alignItems: 'center',
    backgroundColor: colors.status.rejectedBackground,
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
  },
  errorNoticeText: {
    ...typography.bodySmall,
    color: colors.status.rejected,
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  form: {
    gap: spacing.lg,
  },
  formDescription: {
    ...typography.body,
    color: colors.muted,
  },
  formHeading: {
    gap: spacing.xs,
  },
  formOptions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  formPanel: {
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.xl,
    padding: spacing.lg,
    width: '100%',
    ...shadows.soft,
  },
  formTitle: {
    ...typography.headline,
    color: colors.text,
  },
  illustration: {
    alignItems: 'center',
    height: 118,
    justifyContent: 'center',
    marginBottom: spacing.md,
    position: 'relative',
    width: 150,
  },
  illustrationBadge: {
    alignItems: 'center',
    backgroundColor: colors.pastel.peach,
    borderColor: colors.primary,
    borderRadius: 99,
    borderWidth: 4,
    bottom: 5,
    height: 38,
    justifyContent: 'center',
    position: 'absolute',
    right: 14,
    width: 38,
  },
  illustrationCircle: {
    alignItems: 'center',
    backgroundColor: colors.pastel.sage,
    borderRadius: 99,
    height: 108,
    justifyContent: 'center',
    width: 108,
  },
  linkText: {
    ...typography.labelSmall,
    color: colors.primary,
  },
  logoMark: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  mutedText: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  orangeText: {
    color: colors.accent,
  },
  page: {
    gap: spacing.lg,
    maxWidth: layout.userMaxWidth,
    width: '100%',
  },
  passwordToggle: {
    bottom: 14,
    padding: spacing.sm,
    position: 'absolute',
    right: 5,
  },
  rememberRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
  },
  roleNotice: {
    alignItems: 'center',
    backgroundColor: colors.pastel.sage,
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
  },
  roleNoticeText: {
    ...typography.bodySmall,
    color: colors.primary,
    flex: 1,
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    padding: spacing.md,
  },
  signupRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    justifyContent: 'center',
  },
  university: {
    ...typography.bodySmall,
    color: colors.pastel.sage,
    textAlign: 'center',
  },
  underlined: {
    textDecorationColor: colors.accent,
    textDecorationLine: 'underline',
    textDecorationStyle: 'solid',
  },
  wideBrandPanel: {
    flex: 1,
    minHeight: 680,
    padding: spacing.xl,
  },
  wideFormPanel: {
    justifyContent: 'center',
    maxWidth: 460,
    padding: spacing.xl,
  },
  widePage: {
    alignItems: 'stretch',
    flexDirection: 'row',
    maxWidth: 1000,
  },
  wideScrollContent: {
    minHeight: '100%',
    padding: spacing.lg,
  },
});
