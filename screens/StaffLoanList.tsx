import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, EmptyState, SearchBar } from '../components';
import { ChoiceChips } from '../components/ChoiceChips';
import { LoanCard } from '../components/LoanCard';
import { Page } from '../components/Page';
import { ResourceState } from '../components/ResourceState';
import { ui } from '../constants/styles';
import { useResource } from '../hooks/useResource';
import { getLoans } from '../lib/api';
import { dateKey } from '../lib/format';

export default function StaffLoanList({ returns = false }: { returns?: boolean }) {
  const resource = useResource(getLoans);
  const [filter, setFilter] = useState(returns ? 'dipinjam' : 'menunggu');
  const [search, setSearch] = useState('');
  const options = returns ? [{ label: 'Dipinjam', value: 'dipinjam' }, { label: 'Terlambat', value: 'terlambat' }, { label: 'Dikembalikan', value: 'dikembalikan' }] : [{ label: 'Menunggu', value: 'menunggu' }, { label: 'Disetujui / ambil', value: 'disetujui' }, { label: 'Ditolak', value: 'ditolak' }];
  const loans = (resource.data ?? []).filter((loan) => (filter === 'terlambat' ? loan.status === 'dipinjam' && loan.end_date < dateKey() : loan.status === filter) && [loan.items?.name, loan.items?.code, loan.borrower?.full_name, loan.borrower?.nim_nip].some((value) => value?.toLowerCase().includes(search.toLowerCase().trim())));
  return <Page wide title={returns ? 'Pengembalian barang' : 'Persetujuan peminjaman'} subtitle={returns ? 'Periksa barang dan catat pengembalian.' : 'Tinjau pengajuan dan catat pengambilan barang.'} onRefresh={resource.reload} refreshing={resource.loading}>
    <SearchBar placeholder="Cari barang, nama, atau NIM/NIP..." value={search} onChangeText={setSearch} />
    <ChoiceChips options={options} onChange={setFilter} value={filter} />
    <Button label="Perbarui daftar" onPress={resource.reload} variant="secondary" />
    <ResourceState {...resource} onRetry={resource.reload} />
    {!resource.loading && !resource.error && <View style={ui.stack}>{loans.map((loan) => <LoanCard staff key={loan.id} loan={loan} onPress={() => router.push({ pathname: '/petugas/pinjaman/[id]', params: { id: loan.id } })} />)}{!loans.length && <EmptyState title="Tidak ada peminjaman" description="Belum ada data yang sesuai dengan filter ini." />}</View>}
  </Page>;
}
