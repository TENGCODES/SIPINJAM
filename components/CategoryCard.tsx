import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing, typography } from '../constants/theme';

type CategoryCardProps = {
  name: string;
  availableLabel: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  color?: 'sage' | 'peach' | 'yellow';
  onPress?: () => void;
};

const iconBackgrounds = {
  sage: colors.pastel.sage,
  peach: colors.pastel.peach,
  yellow: colors.pastel.lightYellow,
} as const;

export function CategoryCard({ name, availableLabel, icon, color = 'sage', onPress }: CategoryCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.container, pressed && styles.pressed]}>
      <View style={[styles.iconCircle, { backgroundColor: iconBackgrounds[color] }]}>
        <Ionicons color={colors.primary} name={icon} size={25} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.available}>{availableLabel}</Text>
      </View>
      <Ionicons color={colors.muted} name="chevron-forward" size={17} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 82,
    padding: spacing.md,
    ...shadows.soft,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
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
