import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, typography } from '../constants/theme';

export type StatusTone = 'available' | 'pending' | 'borrowed' | 'rejected' | 'overdue' | 'returned' | 'approved';

type StatusBadgeProps = {
  label: string;
  tone: StatusTone;
  icon?: ComponentProps<typeof Ionicons>['name'];
};

const toneStyles: Record<StatusTone, { backgroundColor: string; color: string }> = {
  available: { backgroundColor: colors.status.availableBackground, color: colors.status.available },
  pending: { backgroundColor: colors.status.pendingBackground, color: colors.accentDark },
  borrowed: { backgroundColor: colors.status.borrowedBackground, color: colors.accentDark },
  rejected: { backgroundColor: colors.status.rejectedBackground, color: colors.status.rejected },
  overdue: { backgroundColor: colors.status.rejectedBackground, color: colors.status.rejected },
  returned: { backgroundColor: colors.pastel.sage, color: colors.primary },
  approved: { backgroundColor: colors.status.availableBackground, color: colors.status.available },
};

export function StatusBadge({ label, tone, icon }: StatusBadgeProps) {
  const palette = toneStyles[tone];

  return (
    <View style={[styles.container, { backgroundColor: palette.backgroundColor }]}>
      <View style={[styles.dot, { backgroundColor: palette.color }]} />
      {icon && <Ionicons color={palette.color} name={icon} size={13} />}
      <Text style={[styles.label, { color: palette.color }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: '100%',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  dot: {
    borderRadius: 99,
    height: 7,
    width: 7,
  },
  label: {
    ...typography.labelSmall,
    flexShrink: 1,
  },
});
