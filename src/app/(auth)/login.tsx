import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Input } from '../../../components';
import { colors, layout, radius, spacing, shadows, typography } from '../../../constants/theme';

const roles = ['Mahasiswa', 'Dosen', 'Petugas', 'Admin'];

export default function LoginScreen() {
  const { width } = useWindowDimensions();
  const [selectedRole, setSelectedRole] = useState('Mahasiswa');
  const [showPassword, setShowPassword] = useState(false);
  const isWide = width >= 800;

  const handleSubmit = () => {
    Alert.alert('Supabase belum terhubung', 'Form masuk siap digunakan setelah konfigurasi Supabase pada langkah berikutnya.');
  };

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
                <View style={styles.roleField}>
                  <Text style={styles.fieldLabel}>Masuk sebagai</Text>
                  <View style={styles.roleGrid}>
                    {roles.map((role) => {
                      const active = role === selectedRole;
                      return (
                        <Pressable key={role} onPress={() => setSelectedRole(role)} style={[styles.roleButton, active && styles.activeRoleButton]}>
                          <Text style={[styles.roleLabel, active && styles.activeRoleLabel]}>{role}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <Input autoCapitalize="none" icon="person-outline" keyboardType="email-address" label="Email atau NIM" placeholder="240705116@student.ar-raniry.ac.id" />
                <View>
                  <Input autoCapitalize="none" icon="lock-closed-outline" label="Kata sandi" placeholder="Masukkan kata sandi" secureTextEntry={!showPassword} />
                  <Pressable accessibilityLabel={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} onPress={() => setShowPassword((current) => !current)} style={styles.passwordToggle}>
                    <Ionicons color={colors.muted} name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={19} />
                  </Pressable>
                </View>

                <View style={styles.formOptions}>
                  <View style={styles.rememberRow}>
                    <View style={styles.checkbox} />
                    <Text style={styles.mutedText}>Ingat saya</Text>
                  </View>
                  <Pressable onPress={() => Alert.alert('Lupa kata sandi', 'Fitur pemulihan akun akan tersedia setelah Supabase terhubung.')}>
                    <Text style={styles.linkText}>Lupa kata sandi?</Text>
                  </Pressable>
                </View>

                <Button fullWidth label="Masuk" onPress={handleSubmit} size="large" variant="accent" />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  activeRoleButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  activeRoleLabel: {
    color: colors.white,
  },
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
  checkbox: {
    borderColor: colors.outline,
    borderRadius: radius.sm,
    borderWidth: 1,
    height: 18,
    width: 18,
  },
  fieldLabel: {
    ...typography.labelSmall,
    color: colors.text,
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
    gap: spacing.sm,
  },
  roleButton: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.outline,
    borderRadius: radius.pill,
    borderWidth: 1,
    flex: 1,
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
  },
  roleField: {
    gap: spacing.sm,
  },
  roleGrid: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  roleLabel: {
    ...typography.labelSmall,
    color: colors.text,
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    padding: spacing.md,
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
