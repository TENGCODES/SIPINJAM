import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, CategoryCard, Header, ItemCard, SearchBar, StatusBadge, type StatusTone } from '../../../components';
import { colors, layout, radius, shadows, spacing, typography } from '../../../constants/theme';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../lib/supabase';
import type { Profile } from '../../../types/auth';
import { dateKey } from '../../../lib/format';

type Category = { id: string; name: string; icon: string; color: string };
type InventoryItem = {
  id: string;
  code: string;
  name: string;
  location: string;
  available_stock: number;
  total_stock: number;
  image_url: string | null;
  condition: 'baik' | 'cukup' | 'rusak';
};
type LoanSummary = {
  id: string;
  quantity: number;
  status: 'menunggu' | 'disetujui' | 'ditolak' | 'dipinjam' | 'dikembalikan';
  end_date: string;
  items: { name: string; code: string } | { name: string; code: string }[] | null;
};

const categoryColors = ['sage', 'peach', 'yellow', 'sage'] as const;
const categoryIconNames = ['laptop-outline', 'school-outline', 'megaphone-outline', 'flask-outline'];

function getLoanStatus(status: LoanSummary['status'], endDate: string) {
  if (status === 'dipinjam' && endDate < dateKey()) {
    return { label: 'Terlambat', tone: 'overdue' as StatusTone };
  }

  const statusMap: Record<LoanSummary['status'], { label: string; tone: StatusTone }> = {
    menunggu: { label: 'Menunggu', tone: 'pending' },
    disetujui: { label: 'Disetujui', tone: 'approved' },
    ditolak: { label: 'Ditolak', tone: 'rejected' },
    dipinjam: { label: 'Dipinjam', tone: 'borrowed' },
    dikembalikan: { label: 'Dikembalikan', tone: 'returned' },
  };

  return statusMap[status];
}

function firstName(profile: Profile | null) {
  return profile?.full_name.trim().split(/\s+/)[0] || 'Pengguna';
}

export default function UserHomeScreen() {
  const { session, profile } = useAuth();
  const userId = session?.user.id;
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loans, setLoans] = useState<LoanSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    let mounted = true;

    async function loadHomeData() {
      if (!supabase || !userId) {
        setLoading(false);
        setLoadError('Data belum dapat dimuat. Periksa koneksi akun Anda.');
        return;
      }

      setLoading(true);
      setLoadError(null);

      const [categoryResult, itemResult, loanResult] = await Promise.all([
        supabase.from('categories').select('id, name, icon, color').order('name'),
        supabase
          .from('items')
          .select('id, code, name, location, available_stock, total_stock, image_url, condition')
          .eq('is_active', true)
          .order('created_at', { ascending: false })
          .limit(4),
        supabase
          .from('loans')
          .select('id, quantity, status, end_date, items(name, code)')
          .eq('user_id', userId)
          .in('status', ['menunggu', 'disetujui', 'dipinjam'])
          .order('created_at', { ascending: false })
          .limit(3),
      ]);

      if (!mounted) return;

      const error = categoryResult.error ?? itemResult.error ?? loanResult.error;
      if (error) {
        setLoadError('Inventaris belum dapat dimuat. Coba lagi beberapa saat.');
      } else {
        setCategories((categoryResult.data ?? []) as Category[]);
        setItems((itemResult.data ?? []) as InventoryItem[]);
        setLoans((loanResult.data ?? []) as unknown as LoanSummary[]);
      }
      setLoading(false);
    }

    void loadHomeData();
    return () => {
      mounted = false;
    };
  }, [userId]));

  const goToCatalog = (category?: string, query = '') => {
    router.push({ pathname: '/(user)/inventaris', params: { category: category ?? '', q: query } });
  };

  const today = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.page}>
          <Header
            avatarLabel={firstName(profile)}
            onNotificationPress={() => router.push('/(user)/notifikasi')}
            showNotification
            subtitle={today}
            title={`Halo, ${firstName(profile)}!`}
          />

          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>Semua kebutuhan kampus, <Text style={styles.heroAccent}>lebih mudah dipinjam.</Text></Text>
              <Text style={styles.heroDescription}>Perlengkapan kegiatan siap menemani setiap ide besarmu.</Text>
              <Button label="Jelajahi inventaris" onPress={() => goToCatalog()} size="medium" variant="accent" />
            </View>
            <View style={styles.heroIllustration}>
              <View style={styles.heroCircleBack} />
              <View style={styles.heroCircleFront}>
                <Ionicons color={colors.primary} name="videocam-outline" size={56} />
              </View>
              <View style={styles.heroSparkle}>
                <Ionicons color={colors.accentDark} name="sparkles" size={20} />
              </View>
            </View>
          </View>

          <SearchBar
            onChangeText={setSearch}
            onFilterPress={() => goToCatalog(undefined, search)}
            placeholder="Cari laptop, proyektor, kamera..."
            value={search}
          />
          <Pressable accessibilityRole="button" onPress={() => goToCatalog(undefined, search)} style={styles.searchAction}>
            <Text style={styles.searchActionText}>Cari inventaris</Text>
            <Ionicons color={colors.primary} name="arrow-forward" size={16} />
          </Pressable>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Kategori <Text style={styles.sectionAccent}>inventaris</Text></Text>
              <Pressable onPress={() => goToCatalog()} style={styles.seeAll}>
                <Text style={styles.seeAllText}>Lihat semua</Text>
                <Ionicons color={colors.primary} name="chevron-forward" size={16} />
              </Pressable>
            </View>
            <View style={styles.categoryGrid}>
              {categories.slice(0, 4).map((category, index) => (
                <View key={category.id} style={styles.categoryCell}>
                  <CategoryCard
                    backgroundColor={category.color}
                    availableLabel="Lihat barang"
                    color={categoryColors[index % categoryColors.length]}
                    icon={(category.icon || categoryIconNames[index % categoryIconNames.length]) as never}
                    name={category.name}
                    onPress={() => goToCatalog(category.name)}
                  />
                </View>
              ))}
              {!loading && categories.length === 0 && (
                <View style={styles.emptyMessage}>
                  <Text style={styles.mutedText}>Kategori belum tersedia.</Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Pilihan <Text style={styles.sectionAccent}>inventaris</Text></Text>
              <Pressable onPress={() => goToCatalog()} style={styles.seeAll}>
                <Text style={styles.seeAllText}>Buka katalog</Text>
                <Ionicons color={colors.primary} name="chevron-forward" size={16} />
              </Pressable>
            </View>
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={colors.primary} />
                <Text style={styles.mutedText}>Memuat inventaris...</Text>
              </View>
            ) : loadError ? (
              <Card padding="medium">
                <Text style={styles.mutedText}>{loadError}</Text>
              </Card>
            ) : (
              <View style={styles.itemGrid}>
                {items.map((item) => (
                  <View key={item.id} style={styles.itemCell}>
                    <ItemCard
                      condition={item.condition}
                      availableStock={item.available_stock}
                      code={item.code}
                      imageUri={item.image_url ?? undefined}
                      location={item.location}
                      name={item.name}
                      onBorrowPress={() => router.push({ pathname: '/(user)/peminjaman/baru', params: { itemId: item.id } })}
                      onPress={() => router.push({ pathname: '/(user)/inventaris/[id]', params: { id: item.id } })}
                      totalStock={item.total_stock}
                    />
                  </View>
                ))}
                {items.length === 0 && <Text style={styles.mutedText}>Belum ada barang aktif di katalog.</Text>}
              </View>
            )}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Aktivitas <Text style={styles.sectionAccent}>peminjaman</Text></Text>
              <Pressable onPress={() => router.push('/(user)/peminjaman')} style={styles.seeAll}>
                <Text style={styles.seeAllText}>Riwayat</Text>
                <Ionicons color={colors.primary} name="chevron-forward" size={16} />
              </Pressable>
            </View>
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator color={colors.primary} />
                <Text style={styles.mutedText}>Memuat aktivitas...</Text>
              </View>
            ) : loans.length ? (
              <Card padding="medium">
                <View style={styles.loanList}>
                  {loans.map((loan, index) => {
                    const status = getLoanStatus(loan.status, loan.end_date);
                    const loanItem = Array.isArray(loan.items) ? loan.items[0] : loan.items;
                    return (
                      <View key={loan.id} style={[styles.loanRow, index > 0 && styles.loanDivider]}>
                        <View style={styles.loanIcon}>
                          <Ionicons color={colors.primary} name="cube-outline" size={20} />
                        </View>
                        <View style={styles.loanCopy}>
                          <Text numberOfLines={1} style={styles.loanName}>{loanItem?.name ?? 'Barang inventaris'}</Text>
                          <Text style={styles.loanMeta}>{loan.quantity} unit • Kembali {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(new Date(`${loan.end_date}T00:00:00`))}</Text>
                        </View>
                        <StatusBadge label={status.label} tone={status.tone} />
                      </View>
                    );
                  })}
                </View>
              </Card>
            ) : (
              <Card padding="medium">
                <View style={styles.noActivity}>
                  <View style={styles.activityIcon}>
                    <Ionicons color={colors.primary} name="file-tray-outline" size={25} />
                  </View>
                  <View style={styles.activityCopy}>
                    <Text style={styles.activityTitle}>Belum ada peminjaman aktif</Text>
                    <Text style={styles.mutedText}>Temukan perlengkapan yang kamu butuhkan.</Text>
                  </View>
                  <Pressable accessibilityLabel="Jelajahi inventaris" onPress={() => goToCatalog()}>
                    <Ionicons color={colors.primary} name="arrow-forward-circle" size={28} />
                  </Pressable>
                </View>
              </Card>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  activityCopy: {
    flex: 1,
    gap: 3,
  },
  activityIcon: {
    alignItems: 'center',
    backgroundColor: colors.pastel.sage,
    borderRadius: radius.pill,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  activityTitle: {
    ...typography.label,
    color: colors.text,
  },
  categoryCell: {
    flexBasis: '48%',
    flexGrow: 1,
    maxWidth: '49%',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  emptyMessage: {
    paddingVertical: spacing.md,
  },
  hero: {
    backgroundColor: colors.primary,
    borderRadius: radius.card,
    flexDirection: 'column',
    gap: spacing.sm,
    minHeight: 232,
    overflow: 'hidden',
    padding: spacing.lg,
    ...shadows.soft,
  },
  heroAccent: {
    color: colors.accent,
  },
  heroCircleBack: {
    backgroundColor: colors.primarySoft,
    borderRadius: 99,
    height: 124,
    left: 12,
    position: 'absolute',
    top: 7,
    width: 124,
  },
  heroCircleFront: {
    alignItems: 'center',
    backgroundColor: colors.pastel.sage,
    borderRadius: radius.card,
    height: 112,
    justifyContent: 'center',
    transform: [{ rotate: '-5deg' }],
    width: 112,
  },
  heroCopy: {
    alignItems: 'flex-start',
    flex: 1,
    gap: spacing.sm,
    justifyContent: 'center',
    minWidth: 0,
  },
  heroDescription: {
    ...typography.bodySmall,
    color: colors.pastel.sage,
    marginBottom: spacing.xs,
  },
  heroIllustration: {
    alignItems: 'center',
    alignSelf: 'center',
    height: 140,
    justifyContent: 'center',
    width: 120,
  },
  heroSparkle: {
    alignItems: 'center',
    backgroundColor: colors.pastel.lightYellow,
    borderRadius: radius.pill,
    height: 38,
    justifyContent: 'center',
    position: 'absolute',
    right: 0,
    top: 3,
    width: 38,
  },
  heroTitle: {
    ...typography.headlineSmall,
    color: colors.white,
  },
  itemCell: {
    flexBasis: '48%',
    flexGrow: 1,
    maxWidth: '49%',
  },
  itemGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  loanCopy: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  loanDivider: {
    borderTopColor: colors.outline,
    borderTopWidth: 1,
    paddingTop: spacing.md,
  },
  loanIcon: {
    alignItems: 'center',
    backgroundColor: colors.pastel.sage,
    borderRadius: radius.md,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  loanList: {
    gap: spacing.md,
  },
  loanMeta: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  loanName: {
    ...typography.label,
    color: colors.text,
  },
  loanRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  loadingRow: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.card,
    flexDirection: 'row',
    gap: spacing.sm,
    minHeight: 74,
    padding: spacing.md,
  },
  mutedText: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  noActivity: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  page: {
    gap: spacing.lg,
    maxWidth: layout.userMaxWidth,
    width: '100%',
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
  searchAction: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    flexDirection: 'row',
    gap: 4,
    marginTop: -spacing.md,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
  },
  searchActionText: {
    ...typography.labelSmall,
    color: colors.primary,
  },
  section: {
    gap: spacing.md,
  },
  sectionAccent: {
    textDecorationColor: colors.accent,
    textDecorationLine: 'underline',
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.headlineSmall,
    color: colors.text,
  },
  seeAll: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 1,
  },
  seeAllText: {
    ...typography.labelSmall,
    color: colors.primary,
  },
});
