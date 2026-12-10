import { StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';

type SkeletonProps = {
  width?: number | `${number}%`;
  height?: number;
  radiusValue?: number;
};

export function Skeleton({ width = '100%', height = 18, radiusValue = radius.md }: SkeletonProps) {
  return <View style={[styles.base, { width, height, borderRadius: radiusValue }]} />;
}

export function ItemCardSkeleton() {
  return (
    <View style={styles.card}>
      <Skeleton height={150} radiusValue={radius.md} />
      <View style={styles.copy}>
        <Skeleton height={14} width="42%" />
        <Skeleton height={20} width="78%" />
        <Skeleton height={14} width="58%" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surfaceMuted,
  },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md,
  },
  copy: {
    gap: spacing.sm,
  },
});
