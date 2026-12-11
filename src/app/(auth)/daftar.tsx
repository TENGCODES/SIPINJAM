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
import { getSignUpErrorMessage } from '../../../lib/auth-errors';
import { registerSchema, type RegisterValues } from '../../../lib/validators/register';

export default function RegisterScreen() {
  const { width } = useWindowDimensions();
  const { signUp, configured } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const isWide = width >= 800;
  const { control, handleSubmit, formState: { errors } } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: '', nim_nip: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async ({ full_name, nim_nip, email, password }) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const emailRedirectTo = Platform.OS === 'web'
        ? `${window.location.origin}/konfirmasi`
        : 'https://sipinjam-rho.vercel.app/konfirmasi';
      const result = await signUp({ fullName: full_name, nimNip: nim_nip, email, password, emailRedirectTo });
      if (result.confirmationRequired) setShowConfirmation(true);
    } catch (error) {
      setSubmitError(getSignUpErrorMessage(error));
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
              <Pressable accessibilityRole="link" onPress={() => router.replace('/(auth)/login')} style={styles.brandRow}>
                <View style={styles.logoMark}><Ionicons color={colors.text} name="cube" size={22} /></View>
                <Text style={styles.brandName}>SIPINJAM</Text>
              </Pressable>
              <View style={styles.brandCopy}>
                <View style={styles.illustration}>
                  <View style={styles.illustrationCircle}><Ionicons color={colors.primary} name="person-add-outline" size={54} /></View>
                  <View style={styles.illustrationBadge}><Ionicons color={colors.accentDark} name="checkmark" size={18} /></View>
                </View>
                <Text style={styles.brandHeadline}>Mulai dengan akun <Text style={styles.orangeText}>kampusmu.</Text></Text>
                <Text style={styles.brandDescription}>Daftar untuk mengajukan peminjaman inventaris UIN Ar-Raniry.</Text>
              </View>
              <Text style={styles.university}>Universitas Islam Negeri Ar-Raniry</Text>
            </View>

            <View style={[styles.formPanel, isWide && styles.wideFormPanel]}>
              {showConfirmation ? (
                <View style={styles.confirmation}>
                  <View style={styles.confirmationIcon}><Ionicons color={colors.primary} name="mail-unread-outline" size={36} /></View>
                  <Text style={styles.formTitle}>Periksa email Anda</Text>
                  <Text style={styles.formDescription}>Jika alamat email dapat didaftarkan, kami akan mengirim tautan konfirmasi. Klik tautan itu untuk mengaktifkan akun mahasiswa.</Text>
                  <Text style={styles.confirmationHint}>Tidak melihat email? Periksa folder spam atau promosi.</Text>
                  <Button fullWidth label="Kembali ke masuk" onPress={() => router.replace('/(auth)/login')} variant="accent" />
                </View>
              ) : (
                <>
                  <View style={styles.formHeading}>
                    <Text style={styles.formTitle}>Daftar <Text style={styles.underlined}>akun mahasiswa</Text></Text>
                    <Text style={styles.formDescription}>Isi informasi kampus Anda untuk memulai.</Text>
                  </View>

                  <View style={styles.form}>
                    <View style={styles.roleNotice}>
                      <Ionicons color={colors.primary} name="information-circle-outline" size={19} />
                      <Text style={styles.roleNoticeText}>Pendaftaran mandiri membuat akun mahasiswa. Peran dosen atau petugas diberikan oleh admin kampus.</Text>
                    </View>

                    <Controller control={control} name="full_name" render={({ field }) => <Input autoComplete="name" error={errors.full_name?.message} icon="person-outline" label="Nama lengkap" onBlur={field.onBlur} onChangeText={field.onChange} placeholder="Nama sesuai identitas kampus" value={field.value} />} />
                    <Controller control={control} name="nim_nip" render={({ field }) => <Input autoCapitalize="characters" error={errors.nim_nip?.message} icon="card-outline" label="NIM" onBlur={field.onBlur} onChangeText={field.onChange} placeholder="Nomor induk mahasiswa" value={field.value} />} />
                    <Controller control={control} name="email" render={({ field }) => <Input autoCapitalize="none" autoComplete="email" error={errors.email?.message} icon="mail-outline" keyboardType="email-address" label="Email aktif" onBlur={field.onBlur} onChangeText={field.onChange} placeholder="nama@contoh.com" textContentType="emailAddress" value={field.value} />} />

                    <View>
                      <Controller control={control} name="password" render={({ field }) => <Input autoCapitalize="none" autoComplete="new-password" error={errors.password?.message} icon="lock-closed-outline" label="Kata sandi" onBlur={field.onBlur} onChangeText={field.onChange} placeholder="Minimal 8 karakter" secureTextEntry={!showPassword} textContentType="newPassword" value={field.value} />} />
                      <Pressable accessibilityLabel={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} onPress={() => setShowPassword((value) => !value)} style={styles.passwordToggle}>
                        <Ionicons color={colors.muted} name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} />
                      </Pressable>
                    </View>

                    <Controller control={control} name="confirmPassword" render={({ field }) => <Input autoCapitalize="none" autoComplete="new-password" error={errors.confirmPassword?.message} icon="lock-closed-outline" label="Ulangi kata sandi" onBlur={field.onBlur} onChangeText={field.onChange} placeholder="Masukkan kembali kata sandi" secureTextEntry={!showPassword} textContentType="newPassword" value={field.value} />} />

                    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: accepted }} onPress={() => setAccepted((value) => !value)} style={styles.consentRow}>
                      <Ionicons color={colors.primary} name={accepted ? 'checkbox' : 'square-outline'} size={23} />
                      <Text style={styles.consentText}>Saya memastikan data nama dan NIM yang dimasukkan benar dan bersedia menerima email konfirmasi akun.</Text>
                    </Pressable>

                    {!configured && <View style={styles.errorNotice}><Ionicons color={colors.status.rejected} name="information-circle-outline" size={19} /><Text style={styles.errorNoticeText}>Aplikasi belum terhubung ke layanan akun.</Text></View>}
                    {submitError && <View accessibilityRole="alert" style={styles.errorNotice}><Ionicons color={colors.status.rejected} name="alert-circle-outline" size={19} /><Text style={styles.errorNoticeText}>{submitError}</Text></View>}

                    <Button disabled={!configured || !accepted} fullWidth label="Buat akun" loading={submitting} onPress={onSubmit} size="large" variant="accent" />
                    <View style={styles.loginRow}>
                      <Text style={styles.mutedText}>Sudah punya akun?</Text>
                      <Pressable accessibilityRole="link" onPress={() => router.replace('/(auth)/login')}><Text style={styles.linkText}>Masuk</Text></Pressable>
                    </View>
                  </View>
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  brandCopy: { alignItems: 'center', flex: 1, justifyContent: 'center', maxWidth: 440 },
  brandDescription: { ...typography.body, color: colors.pastel.sage, maxWidth: 390, textAlign: 'center' },
  brandHeadline: { ...typography.display, color: colors.white, marginBottom: spacing.sm, textAlign: 'center' },
  brandName: { ...typography.headlineSmall, color: colors.white, letterSpacing: 0.3 },
  brandPanel: { backgroundColor: colors.primary, borderRadius: radius.card, gap: spacing.xl, justifyContent: 'space-between', minHeight: 510, padding: spacing.lg, width: '100%' },
  brandRow: { alignItems: 'center', alignSelf: 'flex-start', flexDirection: 'row', gap: spacing.sm },
  confirmation: { alignItems: 'center', gap: spacing.lg },
  confirmationHint: { ...typography.bodySmall, color: colors.muted, textAlign: 'center' },
  confirmationIcon: { alignItems: 'center', backgroundColor: colors.pastel.sage, borderRadius: radius.pill, height: 72, justifyContent: 'center', width: 72 },
  consentRow: { alignItems: 'flex-start', flexDirection: 'row', gap: spacing.sm },
  consentText: { ...typography.bodySmall, color: colors.text, flex: 1 },
  errorNotice: { alignItems: 'center', backgroundColor: colors.status.rejectedBackground, borderRadius: radius.md, flexDirection: 'row', gap: spacing.sm, padding: spacing.md },
  errorNoticeText: { ...typography.bodySmall, color: colors.status.rejected, flex: 1 },
  flex: { flex: 1 },
  form: { gap: spacing.lg },
  formDescription: { ...typography.body, color: colors.muted, textAlign: 'center' },
  formHeading: { alignItems: 'center', gap: spacing.xs },
  formPanel: { backgroundColor: colors.card, borderColor: colors.outline, borderRadius: radius.card, borderWidth: 1, gap: spacing.xl, padding: spacing.lg, width: '100%', ...shadows.soft },
  formTitle: { ...typography.headline, color: colors.text, textAlign: 'center' },
  illustration: { alignItems: 'center', height: 118, justifyContent: 'center', marginBottom: spacing.md, position: 'relative', width: 150 },
  illustrationBadge: { alignItems: 'center', backgroundColor: colors.pastel.peach, borderColor: colors.primary, borderRadius: 99, borderWidth: 4, bottom: 5, height: 38, justifyContent: 'center', position: 'absolute', right: 14, width: 38 },
  illustrationCircle: { alignItems: 'center', backgroundColor: colors.pastel.sage, borderRadius: 99, height: 108, justifyContent: 'center', width: 108 },
  linkText: { ...typography.labelSmall, color: colors.primary },
  loginRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, justifyContent: 'center' },
  logoMark: { alignItems: 'center', backgroundColor: colors.accent, borderRadius: radius.md, height: 42, justifyContent: 'center', width: 42 },
  mutedText: { ...typography.bodySmall, color: colors.muted },
  orangeText: { color: colors.accent },
  page: { gap: spacing.lg, maxWidth: layout.userMaxWidth, width: '100%' },
  passwordToggle: { bottom: 14, padding: spacing.sm, position: 'absolute', right: 5 },
  roleNotice: { alignItems: 'center', backgroundColor: colors.pastel.sage, borderRadius: radius.md, flexDirection: 'row', gap: spacing.sm, padding: spacing.md },
  roleNoticeText: { ...typography.bodySmall, color: colors.primary, flex: 1 },
  safeArea: { backgroundColor: colors.background, flex: 1 },
  scrollContent: { alignItems: 'center', padding: spacing.md },
  underlined: { textDecorationColor: colors.accent, textDecorationLine: 'underline', textDecorationStyle: 'solid' },
  university: { ...typography.bodySmall, color: colors.pastel.sage, textAlign: 'center' },
  wideBrandPanel: { flex: 1, minHeight: 680, padding: spacing.xl },
  wideFormPanel: { justifyContent: 'center', maxWidth: 480, padding: spacing.xl },
  widePage: { alignItems: 'stretch', flexDirection: 'row', maxWidth: 1000 },
  wideScrollContent: { minHeight: '100%', padding: spacing.lg },
});
