import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';
  size?: 'small' | 'medium' | 'large';
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
};

const variantStyles = {
  primary: { backgroundColor: colors.primary, color: colors.white, borderColor: colors.primary },
  accent: { backgroundColor: colors.accent, color: colors.text, borderColor: colors.accent },
  secondary: { backgroundColor: colors.surfaceMuted, color: colors.text, borderColor: colors.outline },
  ghost: { backgroundColor: 'transparent', color: colors.primary, borderColor: 'transparent' },
  danger: { backgroundColor: colors.status.rejected, color: colors.white, borderColor: colors.status.rejected },
} as const;

const sizeStyles = {
  small: { paddingVertical: 9, paddingHorizontal: 14, minHeight: 38, fontSize: 12 },
  medium: { paddingVertical: 12, paddingHorizontal: 18, minHeight: 46, fontSize: 14 },
  large: { paddingVertical: 15, paddingHorizontal: 24, minHeight: 54, fontSize: 14 },
} as const;

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'medium',
  icon,
  iconPosition = 'right',
  loading = false,
  disabled = false,
  fullWidth = false,
}: ButtonProps) {
  const palette = variantStyles[variant];
  const sizing = sizeStyles[size];
  const iconElement = icon ? <Ionicons name={icon} size={18} color={palette.color} /> : null;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.backgroundColor,
          borderColor: palette.borderColor,
          opacity: disabled ? 0.5 : pressed ? 0.86 : 1,
          paddingVertical: sizing.paddingVertical,
          paddingHorizontal: sizing.paddingHorizontal,
          minHeight: sizing.minHeight,
        },
        fullWidth && styles.fullWidth,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.color} />
      ) : (
        <View style={styles.content}>
          {iconPosition === 'left' && iconElement}
          <Text style={[styles.label, { color: palette.color, fontSize: sizing.fontSize }]}>{label}</Text>
          {iconPosition === 'right' && iconElement}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: radius.pill,
    borderWidth: 1,
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  fullWidth: {
    alignSelf: 'stretch',
    width: '100%',
  },
  label: {
    ...typography.label,
    textAlign: 'center',
  },
});
