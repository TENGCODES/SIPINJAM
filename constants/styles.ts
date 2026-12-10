import { StyleSheet } from 'react-native';
import { colors, radius, spacing, typography } from './theme';

export const ui = StyleSheet.create({
  stack: { gap: spacing.md },
  row: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  between: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'space-between' },
  grow: { flex: 1, minWidth: 0 },
  title: { ...typography.title, color: colors.text },
  headline: { ...typography.headline, color: colors.text },
  body: { ...typography.body, color: colors.text },
  muted: { ...typography.body, color: colors.muted },
  small: { ...typography.bodySmall, color: colors.muted },
  label: { ...typography.labelSmall, color: colors.text },
  error: { ...typography.body, color: colors.status.rejected },
  success: { ...typography.body, color: colors.primary },
  notice: { backgroundColor: colors.pastel.sage, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  errorBox: { backgroundColor: colors.status.rejectedBackground, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  chip: { backgroundColor: colors.card, borderColor: colors.outline, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10 },
  activeChip: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.labelSmall, color: colors.text },
  activeChipText: { color: colors.white },
  divider: { borderTopColor: colors.outline, borderTopWidth: 1, paddingTop: spacing.md },
  loading: { alignItems: 'center', gap: spacing.md, padding: spacing.xl },
});
