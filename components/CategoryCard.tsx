import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '../constants/theme';

type CategoryCardProps = {
  name: string;
  availableLabel: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  color?: 'sage' | 'peach' | 'yellow';
  backgroundColor?: string;
  onPress?: () => void;
};

const iconBackgrounds = {
  sage: colors.pastel.sage,
  peach: colors.pastel.peach,
  yellow: colors.pastel.lightYellow,
} as const;

export function CategoryCard({ name, availableLabel, icon, color = 'sage', backgroundColor, onPress }: CategoryCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
      <View style={[styles.iconCircle, { backgroundColor: backgroundColor ?? iconBackgrounds[color] }]}>
        <Ionicons color={colors.primary} name={icon} size={25} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.available}>{availableLabel}</Text>
      </View>
      <Ionicons color={colors.muted} name="chevron-forward" size={17} style={styles.chevron} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.sm,
    minHeight: 82,
    padding: spacing.md,
    ...shadows.soft,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  chevron: { position: 'absolute', right: spacing.md, top: spacing.md },
  iconCircle: {
    alignItems: 'center',
    borderRadius: 99,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  name: {
    ...typography.title,
    color: colors.text,
  },
  available: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  pressed: {
    opacity: 0.82,
  },
});
