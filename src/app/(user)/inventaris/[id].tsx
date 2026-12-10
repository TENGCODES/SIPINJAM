import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Header, StatusBadge, type StatusTone } from '../../../../components';
import { colors, layout, radius, shadows, spacing, typography } from '../../../../constants/theme';
import { supabase } from '../../../../lib/supabase';

type InventoryDetail = {
  id: string;
  code: string;
  name: string;
  description: string;
  condition: 'baik' | 'cukup' | 'rusak';
  location: string;
  total_stock: number;
  available_stock: number;
  max_duration_days: number;
  image_url: string | null;
  categories: { name: string } | { name: string }[] | null;
};

export default function InventoryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [item, setItem] = useState<InventoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useFocusEffect(useCallback(() => {
    let mounted = true;

    async function loadItem() {
      if (!supabase || !id) {
        setLoading(false);
        setError(true);
        return;
      }

      const { data, error: requestError } = await supabase
        .from('items')
        .select('id, code, name, description, condition, location, total_stock, available_stock, max_duration_days, image_url, categories(name)')
        .eq('id', id)
        .eq('is_active', true)
        .maybeSingle();

      if (!mounted) return;
      if (requestError || !data) setError(true);
      else setItem(data as unknown as InventoryDetail);
      setLoading(false);
    }

    void loadItem();
    return () => {
      mounted = false;
    };
  }, [id]));

  const category = Array.isArray(item?.categories) ? item.categories[0]?.name : item?.categories?.name;
  const availabilityTone: StatusTone = item?.available_stock ? 'available' : 'borrowed';

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.page}>
          <Header showBack title="Detail barang" />
          {loading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={styles.mutedText}>Memuat detail barang...</Text>
            </View>
          ) : error || !item ? (
            <Card padding="large">
              <View style={styles.errorContent}>
                <Ionicons color={colors.status.rejected} name="alert-circle-outline" size={34} />
                <Text style={styles.errorTitle}>Barang tidak ditemukan</Text>
                <Text style={styles.mutedText}>Barang mungkin sudah tidak aktif atau tidak tersedia.</Text>
                <Button label="Kembali ke katalog" onPress={() => router.replace('/(user)/inventaris')} variant="secondary" />
              </View>
            </Card>
          ) : (
            <>
              <View style={styles.imageFrame}>
                {item.image_url ? (
                  <Image contentFit="cover" source={{ uri: item.image_url }} style={styles.image} transition={160} />
                ) : (
                  <View style={styles.imagePlaceholder}>
                    <Ionicons color={colors.primary} name="cube-outline" size={76} />
                    <Text style={styles.imagePlaceholderText}>{category ?? 'Inventaris kampus'}</Text>
                  </View>
                )}
              </View>

              <View style={styles.details}>
                <View style={styles.heading}>
                  <StatusBadge label={item.available_stock ? `Tersedia • ${item.available_stock}/${item.total_stock} unit` : 'Tidak tersedia'} tone={availabilityTone} />
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.meta}>{item.code} • {category ?? 'Inventaris'}</Text>
                </View>

                <Card padding="medium">
                  <Text style={styles.sectionTitle}>Ketersediaan stok</Text>
                  <View style={styles.stockRow}>
                    <Text style={styles.stockValue}>{item.available_stock} <Text style={styles.stockTotal}>/ {item.total_stock} unit tersedia</Text></Text>
                    <Text style={styles.stockPercent}>{Math.round((item.available_stock / item.total_stock) * 100)}%</Text>
                  </View>
                  <View style={styles.progressTrack}>
                    <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(100, (item.available_stock / item.total_stock) * 100))}%` }]} />
                  </View>
                  <View style={styles.locationRow}>
                    <Ionicons color={colors.primary} name="location-outline" size={18} />
                    <Text style={styles.locationText}>{item.location}</Text>
                  </View>
                </Card>

                <View style={styles.infoGrid}>
                  <View style={styles.infoTile}>
                    <View style={styles.infoIcon}>
                      <Ionicons color={colors.primary} name="sparkles-outline" size={19} />
                    </View>
                    <Text style={styles.infoLabel}>Kondisi</Text>
                    <Text style={styles.infoValue}>{item.condition[0].toUpperCase() + item.condition.slice(1)}</Text>
                  </View>
                  <View style={styles.infoTile}>
                    <View style={[styles.infoIcon, styles.peachIcon]}>
                      <Ionicons color={colors.accentDark} name="time-outline" size={19} />
                    </View>
                    <Text style={styles.infoLabel}>Maksimal durasi</Text>
                    <Text style={styles.infoValue}>{item.max_duration_days} hari</Text>
                  </View>
                </View>

                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Tentang barang</Text>
                  <Text style={styles.description}>{item.description || 'Belum ada deskripsi barang.'}</Text>
                </View>

                <Card padding="medium">
                  <View style={styles.ruleHeading}>
                    <View style={styles.ruleIcon}>
                      <Ionicons color={colors.primary} name="information-circle-outline" size={21} />
                    </View>
                    <Text style={styles.sectionTitle}>Aturan peminjaman</Text>
                  </View>
                  <View style={styles.ruleList}>
                    <Rule text={`Pengajuan maksimal ${item.max_duration_days} hari.`} />
                    <Rule text="Tunjukkan kartu identitas kampus saat pengambilan." />
                    <Rule text="Kembalikan barang sesuai jadwal dan dalam kondisi baik." />
                  </View>
                </Card>

                <Button
                  disabled={item.available_stock < 1 || item.condition === 'rusak'}
                  fullWidth
                  icon="arrow-forward"
                  label={item.condition === 'rusak' ? 'Barang sedang dalam perbaikan' : item.available_stock > 0 ? 'Ajukan peminjaman' : 'Stok sedang habis'}
                  onPress={() => router.push({ pathname: '/(user)/peminjaman/baru', params: { itemId: item.id } })}
                  size="large"
                  variant="accent"
                />
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Rule({ text }: { text: string }) {
  return (
    <View style={styles.ruleRow}>
      <Ionicons color={colors.status.available} name="checkmark-circle" size={17} />
      <Text style={styles.ruleText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  description: {
    ...typography.body,
    color: colors.muted,
  },
  details: {
    gap: spacing.lg,
  },
  errorContent: {
    alignItems: 'center',
    gap: spacing.md,
  },
  errorTitle: {
    ...typography.title,
    color: colors.text,
  },
  heading: {
    gap: spacing.sm,
  },
  image: {
    height: '100%',
    width: '100%',
  },
  imageFrame: {
    backgroundColor: colors.pastel.sage,
    borderRadius: radius.card,
    height: 260,
    overflow: 'hidden',
    ...shadows.soft,
  },
  imagePlaceholder: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    ...typography.label,
    color: colors.primary,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  infoIcon: {
    alignItems: 'center',
    backgroundColor: colors.pastel.sage,
    borderRadius: radius.md,
    height: 40,
    justifyContent: 'center',
    marginBottom: spacing.xs,
    width: 40,
  },
  infoLabel: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  infoTile: {
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.card,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md,
  },
  infoValue: {
    ...typography.label,
    color: colors.text,
    marginTop: 3,
  },
  loading: {
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: 340,
  },
  locationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  locationText: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  meta: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  mutedText: {
    ...typography.body,
    color: colors.muted,
    textAlign: 'center',
  },
  name: {
    ...typography.headline,
    color: colors.text,
  },
  page: {
    gap: spacing.lg,
    maxWidth: layout.userMaxWidth,
    width: '100%',
  },
  peachIcon: {
    backgroundColor: colors.pastel.peach,
  },
  progressFill: {
    backgroundColor: colors.status.available,
    borderRadius: radius.pill,
    height: 8,
  },
  progressTrack: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    height: 8,
    overflow: 'hidden',
  },
  ruleHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ruleIcon: {
    alignItems: 'center',
    backgroundColor: colors.pastel.sage,
    borderRadius: 99,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
  ruleList: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  ruleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  ruleText: {
    ...typography.bodySmall,
    color: colors.muted,
    flex: 1,
    paddingTop: 1,
  },
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    ...typography.title,
    color: colors.text,
  },
  stockPercent: {
    ...typography.labelSmall,
    color: colors.status.available,
  },
  stockRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
    marginTop: spacing.xs,
  },
  stockTotal: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  stockValue: {
    ...typography.title,
    color: colors.text,
  },
});
