import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '../constants/theme';

type ToastProps = {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'info';
};

const palette = {
  success: { backgroundColor: colors.primary, icon: 'checkmark-circle' as const },
  error: { backgroundColor: colors.status.rejected, icon: 'alert-circle' as const },
  info: { backgroundColor: colors.text, icon: 'information-circle' as const },
};

export function Toast({ visible, message, type = 'success' }: ToastProps) {
  if (!visible) return null;
  const current = palette[type];

  return (
    <View style={[styles.container, { backgroundColor: current.backgroundColor }]}>
      <Ionicons color={colors.white} name={current.icon} size={19} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: radius.pill,
    bottom: spacing.lg,
    flexDirection: 'row',
    gap: spacing.sm,
    maxWidth: 420,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    position: 'absolute',
    ...shadows.card,
  },
  message: {
    ...typography.bodySmall,
    color: colors.white,
    flexShrink: 1,
  },
});
