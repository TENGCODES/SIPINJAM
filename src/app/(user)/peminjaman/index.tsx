import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, EmptyState } from '../../../../components';
import { ChoiceChips } from '../../../../components/ChoiceChips';
import { LoanCard } from '../../../../components/LoanCard';
import { Page } from '../../../../components/Page';
import { ResourceState } from '../../../../components/ResourceState';
import { ui } from '../../../../constants/styles';
import { useAuth } from '../../../../hooks/useAuth';
import { useResource } from '../../../../hooks/useResource';
import { getLoans } from '../../../../lib/api';

export default function LoanHistoryScreen() {
  const { profile } = useAuth();
  const resource = useResource(useCallback(() => getLoans(profile!.id), [profile]));
  const [filter, setFilter] = useState('semua');
  const loans = (resource.data ?? []).filter((loan) => filter === 'semua' || (filter === 'aktif' ? ['menunggu', 'disetujui', 'dipinjam'].includes(loan.status) : ['ditolak', 'dikembalikan'].includes(loan.status)));
  return <Page title="Peminjaman saya" subtitle="Pantau pengajuan dan riwayat barangmu." onRefresh={resource.reload} refreshing={resource.loading}>
    <ChoiceChips onChange={setFilter} value={filter} options={[{ label: 'Semua', value: 'semua' }, { label: 'Aktif', value: 'aktif' }, { label: 'Selesai', value: 'selesai' }]} />
    <ResourceState {...resource} onRetry={resource.reload} />
    {!resource.loading && !resource.error && <View style={ui.stack}><Text style={ui.small}>{loans.length} peminjaman</Text>{loans.map((loan) => <LoanCard key={loan.id} loan={loan} onPress={() => router.push({ pathname: '/(user)/peminjaman/[id]', params: { id: loan.id } })} />)}{!loans.length && <><EmptyState title="Belum ada peminjaman" description="Pilih perlengkapan di katalog untuk memulai pengajuan." /><Button label="Jelajahi inventaris" onPress={() => router.push('/(user)/inventaris')} /></>}</View>}
  </Page>;
}
