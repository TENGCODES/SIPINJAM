import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, Header, ItemCard, SearchBar } from '../../../../components';
import { colors, layout, radius, spacing, typography } from '../../../../constants/theme';
import { useAuth } from '../../../../hooks/useAuth';
import { supabase } from '../../../../lib/supabase';

type Category = { id: string; name: string };
type InventoryItem = {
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
  category_id: string;
  categories: { name: string } | { name: string }[] | null;
};

export default function InventoryCatalogScreen() {
  const params = useLocalSearchParams<{ category?: string; q?: string }>();
  const { session } = useAuth();
  const userId = session?.user.id;
  const search = typeof params.q === 'string' ? params.q : '';
  const categoryParam = typeof params.category === 'string' ? params.category : '';
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    let mounted = true;

    async function loadCatalog() {
      if (!supabase || !userId) {
        setLoading(false);
        setError('Katalog tidak dapat dimuat. Silakan masuk kembali.');
        return;
      }

      setLoading(true);
      setError(null);
      const [categoryResult, itemResult] = await Promise.all([
        supabase.from('categories').select('id, name').order('name'),
        supabase
          .from('items')
          .select('id, code, name, description, condition, location, total_stock, available_stock, max_duration_days, image_url, category_id, categories(name)')
          .eq('is_active', true)
          .order('name'),
      ]);

      if (!mounted) return;

      if (categoryResult.error || itemResult.error) {
        setError('Katalog belum dapat dimuat. Coba lagi beberapa saat.');
      } else {
        setCategories((categoryResult.data ?? []) as Category[]);
        setItems((itemResult.data ?? []) as unknown as InventoryItem[]);
      }
      setLoading(false);
    }

    void loadCatalog();
    return () => {
      mounted = false;
    };
  }, [userId]));

  const categoryFromRoute = categories.find((category) => category.id === categoryParam || category.name === categoryParam)?.id ?? '';
  const activeCategory = categoryFromRoute;

  const filteredItems = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('id-ID');
    return items.filter((item) => {
      const category = Array.isArray(item.categories) ? item.categories[0] : item.categories;
      const matchesCategory = !activeCategory || item.category_id === activeCategory;
      const matchesSearch = !normalizedSearch || [item.name, item.code, item.location, category?.name]
        .some((value) => value?.toLocaleLowerCase('id-ID').includes(normalizedSearch));
      return matchesCategory && matchesSearch;
    });
  }, [items, search, activeCategory]);

  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.page}>
          <Header subtitle="Temukan perlengkapan kampus" title="Katalog inventaris" />
          <SearchBar onChangeText={(q) => router.setParams({ q })} placeholder="Cari laptop, proyektor, kamera..." value={search} />

          <ScrollView contentContainerStyle={styles.categoryRow} horizontal showsHorizontalScrollIndicator={false}>
            <Pressable onPress={() => router.setParams({ category: '' })} style={[styles.categoryChip, !activeCategory && styles.activeChip]}>
              <Text style={[styles.categoryLabel, !activeCategory && styles.activeCategoryLabel]}>Semua barang</Text>
            </Pressable>
            {categories.map((category) => {
              const active = activeCategory === category.id;
              return (
                <Pressable key={category.id} onPress={() => router.setParams({ category: active ? '' : category.id })} style={[styles.categoryChip, active && styles.activeChip]}>
                  <Text style={[styles.categoryLabel, active && styles.activeCategoryLabel]}>{category.name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.resultsHeading}>
            <Text style={styles.resultTitle}>{activeCategory ? categories.find((category) => category.id === activeCategory)?.name : 'Semua inventaris'}</Text>
            {!loading && <Text style={styles.resultCount}>{filteredItems.length} barang</Text>}
          </View>

          {loading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator color={colors.primary} size="large" />
              <Text style={styles.mutedText}>Memuat katalog...</Text>
            </View>
          ) : error ? (
            <View style={styles.errorState}>
              <Ionicons color={colors.status.rejected} name="cloud-offline-outline" size={28} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : filteredItems.length ? (
            <View style={styles.itemGrid}>
              {filteredItems.map((item) => (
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
            </View>
          ) : (
            <EmptyState description="Coba kata kunci atau kategori lainnya." icon="search-outline" title="Barang tidak ditemukan" />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  activeCategoryLabel: {
    color: colors.white,
  },
  activeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChip: {
    backgroundColor: colors.card,
    borderColor: colors.outline,
    borderRadius: radius.pill,
    borderWidth: 1,
    minHeight: 40,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  categoryLabel: {
    ...typography.labelSmall,
    color: colors.text,
  },
  categoryRow: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: spacing.md,
  },
  errorState: {
    alignItems: 'center',
    backgroundColor: colors.status.rejectedBackground,
    borderRadius: radius.card,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
  },
  errorText: {
    ...typography.body,
    color: colors.status.rejected,
    flex: 1,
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
  loadingState: {
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'center',
    minHeight: 220,
  },
  mutedText: {
    ...typography.body,
    color: colors.muted,
  },
  page: {
    gap: spacing.lg,
    maxWidth: layout.userMaxWidth,
    width: '100%',
  },
  resultCount: {
    ...typography.bodySmall,
    color: colors.muted,
  },
  resultsHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  resultTitle: {
    ...typography.title,
    color: colors.text,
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
});
