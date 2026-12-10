import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

type InputProps = TextInputProps & {
  label?: string;
  error?: string;
  icon?: ComponentProps<typeof Ionicons>['name'];
};

export function Input({ label, error, icon, style, ...props }: InputProps) {
  return (
    <View style={styles.field}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputWrapper, error && styles.errorWrapper]}>
        {icon && <Ionicons color={colors.muted} name={icon} size={19} />}
        <TextInput
          {...props}
          placeholderTextColor={colors.muted}
          style={[styles.input, style]}
        />
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  error: {
    ...typography.bodySmall,
    color: colors.status.rejected,
    marginTop: 5,
  },
  errorWrapper: {
    borderColor: colors.status.rejected,
  },
  field: {
    gap: spacing.sm,
  },
  input: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    minHeight: 48,
    paddingVertical: spacing.sm,
  },
  inputWrapper: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.outline,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: 14,
  },
  label: {
    ...typography.labelSmall,
    color: colors.text,
  },
});
