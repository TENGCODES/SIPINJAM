import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Card, EmptyState, ItemImage, SearchBar, StatusBadge } from '../../../../components';
import { Page } from '../../../../components/Page';
import { ResourceState } from '../../../../components/ResourceState';
import { ui } from '../../../../constants/styles';
import { radius, spacing } from '../../../../constants/theme';
import { useResource } from '../../../../hooks/useResource';
import { getItems } from '../../../../lib/api';

export default function ManageItemsScreen() {
  const resource = useResource(useCallback(() => getItems(true), []));
  const [search, setSearch] = useState('');
  const items = (resource.data ?? []).filter((item) => [item.code, item.name, item.location].some((value) => value.toLowerCase().includes(search.toLowerCase().trim())));
  return <Page wide title="Kelola inventaris" subtitle="Atur barang, foto, lokasi, dan jumlah unit." refreshing={resource.loading} onRefresh={resource.reload}>
    <View style={ui.row}><Button label="Tambah barang" icon="add" onPress={() => router.push('/petugas/barang/baru')} /><Button label="Perbarui daftar" onPress={resource.reload} variant="secondary" /></View>
    <SearchBar value={search} onChangeText={setSearch} placeholder="Cari kode, nama, atau lokasi..." />
    <ResourceState {...resource} onRetry={resource.reload} />
    {!resource.loading && !resource.error && <View style={ui.stack}>{items.map((item) => <Card key={item.id} padding="small" onPress={() => router.push({ pathname: '/petugas/barang/[id]', params: { id: item.id } })}><View style={styles.itemRow}><ItemImage code={item.code} imageUri={item.image_url} name={item.name} style={styles.thumbnail} /><View style={[ui.stack, ui.grow]}><View style={ui.between}><Text style={ui.title}>{item.name}</Text><StatusBadge tone={item.is_active ? 'available' : 'rejected'} label={item.is_active ? 'Aktif' : 'Nonaktif'} /></View><Text style={ui.small}>{item.code} · {item.categories?.name} · {item.location}</Text><Text style={ui.body}>{item.available_stock}/{item.total_stock} unit tersedia · Kondisi {item.condition}</Text><Text style={ui.success}>Ubah barang →</Text></View></View></Card>)}{!items.length && <EmptyState title="Barang tidak ditemukan" description="Tambahkan barang baru atau ubah pencarian." />}</View>}
  </Page>;
}

const styles = StyleSheet.create({
  itemRow: { alignItems: 'flex-start', flexDirection: 'row', gap: spacing.md },
  thumbnail: { borderRadius: radius.md, flexShrink: 0, height: 78, width: 88 },
});
