import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, typography } from '../constants/theme';
import { ItemImage } from './ItemImage';
import { StatusBadge, type StatusTone } from './StatusBadge';

type ItemCardProps = {
  name: string;
  code: string;
  location: string;
  availableStock: number;
  totalStock: number;
  condition?: 'baik' | 'cukup' | 'rusak';
  imageUri?: string;
  status?: { label: string; tone: StatusTone };
  onPress?: () => void;
  onBorrowPress?: () => void;
};

export function ItemCard({ name, code, location, availableStock, totalStock, condition, imageUri, status, onPress, onBorrowPress }: ItemCardProps) {
  const availability = status ?? {
    label: condition === 'rusak' ? 'Dalam perbaikan' : availableStock > 0 ? `${availableStock}/${totalStock} tersedia` : 'Stok habis',
    tone: condition === 'rusak' ? 'rejected' as const : availableStock > 0 ? 'available' as const : 'borrowed' as const,
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={onPress} style={({ pressed }) => [styles.imageFrame, pressed && styles.pressed]}>
        <ItemImage code={code} imageUri={imageUri} name={name} style={styles.image} />
      </Pressable>
      <View style={styles.content}>
        <StatusBadge label={availability.label} tone={availability.tone} />
        <Pressable onPress={onPress}>
          <Text numberOfLines={2} style={styles.name}>{name}</Text>
          <Text numberOfLines={1} style={styles.meta}>{code} • {location}</Text>
          {condition && <Text style={styles.meta}>Kondisi: {condition}</Text>}
        </Pressable>
        <Pressable disabled={availableStock === 0 || condition === 'rusak'} onPress={onBorrowPress} style={({ pressed }) => [styles.borrowButton, (availableStock === 0 || condition === 'rusak') && styles.disabled, pressed && styles.pressedButton]}>
          <Text style={styles.borrowLabel}>{availableStock > 0 && condition !== 'rusak' ? 'Pinjam' : 'Tidak tersedia'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  borrowButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    justifyContent: 'center',
    minHeight: 42,
    paddingHorizontal: spacing.md,
  },
  borrowLabel: {
    ...typography.label,
    color: colors.white,
  },
  container: {
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
    overflow: 'hidden',
  },
  content: {
    gap: spacing.sm,
    padding: spacing.md,
  },
  disabled: {
    backgroundColor: colors.muted,
  },
  image: {
    height: 164,
    width: '100%',
  },
  imageFrame: {
    height: 164,
    overflow: 'hidden',
  },
  meta: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  name: {
    ...typography.title,
    color: colors.text,
  },
  pressed: {
    opacity: 0.85,
  },
  pressedButton: {
    opacity: 0.85,
  },
});
