import { router } from 'expo-router';
import { useCallback } from 'react';
import { Text, View } from 'react-native';
import { Card, EmptyState, StatusBadge } from '../../../components';
import { Page } from '../../../components/Page';
import { ResourceState } from '../../../components/ResourceState';
import { ui } from '../../../constants/styles';
import { useAuth } from '../../../hooks/useAuth';
import { useResource } from '../../../hooks/useResource';
import { getLoans } from '../../../lib/api';
import { dateKey, loanStatus } from '../../../lib/format';
import type { Loan } from '../../../types/data';

function message(loan: Loan) {
  const name = loan.items?.name || 'Barang inventaris';
  if (loan.status === 'dipinjam' && loan.end_date < dateKey()) return `${name} melewati jadwal pengembalian. Segera hubungi petugas dan kembalikan barang.`;
  return {
    menunggu: `Pengajuan ${name} sedang menunggu peninjauan petugas.`,
    disetujui: `Pengajuan ${name} disetujui. Siapkan kartu identitas untuk pengambilan.`,
    ditolak: `Pengajuan ${name} ditolak. ${loan.reject_reason || 'Buka detail untuk melihat alasan.'}`,
    dipinjam: `${name} sedang kamu pinjam. Kembalikan sesuai jadwal.`,
    dikembalikan: `${name} sudah dikembalikan. Terima kasih telah menjaga inventaris kampus.`,
  }[loan.status];
}

export default function NotificationsScreen() {
  const { profile } = useAuth();
  const resource = useResource(useCallback(() => getLoans(profile!.id), [profile]));
  return <Page title="Notifikasi" subtitle="Informasi status peminjaman terkini." onRefresh={resource.reload} refreshing={resource.loading}>
    <ResourceState {...resource} onRetry={resource.reload} />
    {!resource.loading && !resource.error && <View style={ui.stack}>{resource.data?.map((loan) => <Card key={loan.id} padding="small" onPress={() => router.push({ pathname: '/(user)/peminjaman/[id]', params: { id: loan.id } })}><View style={ui.stack}><StatusBadge {...loanStatus(loan.status, loan.end_date)} /><Text style={ui.body}>{message(loan)}</Text><Text style={ui.small}>Pengajuan #{loan.id.slice(0, 8).toUpperCase()} · Lihat detail</Text></View></Card>)}{!resource.data?.length && <EmptyState title="Belum ada notifikasi" description="Informasi pengajuanmu akan muncul di sini." icon="notifications-outline" />}</View>}
  </Page>;
}
