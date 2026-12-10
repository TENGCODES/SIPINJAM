import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../constants/theme';

type CardProps = PropsWithChildren<{
  onPress?: () => void;
  padding?: 'none' | 'small' | 'medium' | 'large';
  elevated?: boolean;
  style?: object;
}>;

const paddingMap = {
  none: 0,
  small: spacing.md,
  medium: spacing.lg,
  large: spacing.xl,
} as const;

export function Card({ children, onPress, padding = 'medium', elevated = false, style }: CardProps) {
  const content = <View style={[styles.base, { padding: paddingMap[padding] }, elevated && shadows.card, style]}>{children}</View>;

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
  },
  pressable: {
    borderRadius: radius.card,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
});
