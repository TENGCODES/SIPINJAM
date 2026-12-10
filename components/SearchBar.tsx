import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TextInput, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';

type SearchBarProps = {
  value?: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
};

export function SearchBar({ value, onChangeText, placeholder = 'Cari inventaris...', onFilterPress }: SearchBarProps) {
  return (
    <View style={styles.container}>
      <Ionicons color={colors.muted} name="search" size={20} />
      <TextInput
        accessibilityLabel="Cari inventaris"
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        style={styles.input}
        value={value}
      />
      {onFilterPress && (
        <Ionicons color={colors.primary} name="options-outline" onPress={onFilterPress} size={21} />
      )}
    </View>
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
    gap: spacing.sm,
    minHeight: 54,
    paddingHorizontal: spacing.md,
  },
  input: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    minWidth: 0,
    paddingVertical: spacing.sm,
  },
});
