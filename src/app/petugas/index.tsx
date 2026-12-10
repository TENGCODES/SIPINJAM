import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, EmptyState, StatCard } from '../../../components';
import { LoanCard } from '../../../components/LoanCard';
import { Page } from '../../../components/Page';
import { ResourceState } from '../../../components/ResourceState';
import { ui } from '../../../constants/styles';
import { useAuth } from '../../../hooks/useAuth';
import { useResource } from '../../../hooks/useResource';
import { getItems, getLoans } from '../../../lib/api';
import { dateKey } from '../../../lib/format';

async function loadDashboard() {
  const [items, loans] = await Promise.all([getItems(true), getLoans()]);
  return { items, loans };
}

export default function StaffDashboard() {
  const { profile } = useAuth();
  const resource = useResource(loadDashboard);
  const data = resource.data;
  return <Page wide title="Dashboard petugas" subtitle={`Selamat datang, ${profile?.full_name || 'Petugas'}.`} onRefresh={resource.reload} refreshing={resource.loading}>
    <Button label="Perbarui data" variant="secondary" onPress={resource.reload} />
    <ResourceState {...resource} onRetry={resource.reload} />
    {!resource.loading && !resource.error && data && <>
      <View style={ui.row}>
        <StatCard label="Jenis barang aktif" value={data.items.filter((item) => item.is_active).length} icon="cube-outline" />
        <StatCard label="Menunggu persetujuan" value={data.loans.filter((loan) => loan.status === 'menunggu').length} icon="time-outline" tone="yellow" />
        <StatCard label="Sedang dipinjam" value={data.loans.filter((loan) => loan.status === 'dipinjam').length} icon="bag-handle-outline" tone="orange" />
        <StatCard label="Terlambat" value={data.loans.filter((loan) => loan.status === 'dipinjam' && loan.end_date < dateKey()).length} icon="alert-circle-outline" tone="red" />
      </View>
      <View style={ui.row}><Button label="Tinjau pengajuan" onPress={() => router.push('/petugas/persetujuan')} /><Button label="Kelola barang" onPress={() => router.push('/petugas/barang')} variant="secondary" />{profile?.role === 'admin' && <><Button label="Pengguna" onPress={() => router.push('/(admin)/pengguna')} variant="secondary" /><Button label="Kategori" onPress={() => router.push('/(admin)/kategori')} variant="secondary" /></>}</View>
      <Text style={ui.title}>Aktivitas terbaru</Text>
      {data.loans.slice(0, 8).map((loan) => <LoanCard staff key={loan.id} loan={loan} onPress={() => router.push({ pathname: '/petugas/pinjaman/[id]', params: { id: loan.id } })} />)}
      {!data.loans.length && <EmptyState title="Belum ada pengajuan" description="Pengajuan pengguna akan muncul di dashboard ini." />}
    </>}
  </Page>;
}
