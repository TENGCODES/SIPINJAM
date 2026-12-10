import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

type StatCardProps = {
  label: string;
  value: string | number;
  icon: ComponentProps<typeof Ionicons>['name'];
  tone?: 'green' | 'orange' | 'yellow' | 'red';
};

const toneMap = {
  green: { backgroundColor: colors.pastel.sage, color: colors.primary },
  orange: { backgroundColor: colors.pastel.peach, color: colors.accentDark },
  yellow: { backgroundColor: colors.pastel.lightYellow, color: colors.accentDark },
  red: { backgroundColor: colors.status.rejectedBackground, color: colors.status.rejected },
} as const;

export function StatCard({ label, value, icon, tone = 'green' }: StatCardProps) {
  const palette = toneMap[tone];

  return (
    <View style={styles.container}>
      <View style={[styles.iconCircle, { backgroundColor: palette.backgroundColor }]}>
        <Ionicons color={palette.color} name={icon} size={21} />
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
    flex: 1,
    gap: 3,
    minWidth: 130,
    padding: spacing.md,
  },
  iconCircle: {
    alignItems: 'center',
    borderRadius: 99,
    height: 40,
    justifyContent: 'center',
    marginBottom: spacing.xs,
    width: 40,
  },
  label: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  value: {
    ...typography.headline,
    color: colors.text,
  },
});
