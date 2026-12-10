import { useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Card, Input, StatusBadge } from '../components';
import { Page } from '../components/Page';
import { ResourceState } from '../components/ResourceState';
import { ui } from '../constants/styles';
import { useResource } from '../hooks/useResource';
import { client, getLoan } from '../lib/api';
import { formatDate, loanStatus, readableError } from '../lib/format';

export default function LoanDetailScreen({ staff = false }: { staff?: boolean }) {
  const { id, created } = useLocalSearchParams<{ id: string; created?: string }>();
  const resource = useResource(useCallback(() => getLoan(id), [id]));
  const [reason, setReason] = useState('');
  const [action, setAction] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const acting = useRef(false);
  const loan = resource.data;

  async function transition(name: string) {
    if (acting.current) return;
    acting.current = true;
    setAction(name);
    setError(null);
    try {
      const { error: requestError } = await client().rpc(name, { p_loan_id: id, ...(name === 'reject_loan' ? { p_reason: reason.trim() } : {}) });
      if (requestError) throw requestError;
      setConfirm(null);
      await resource.reload();
    } catch (cause) { setError(readableError(cause)); }
    finally { setAction(null); acting.current = false; }
  }

  return <Page back wide={staff} title="Detail peminjaman" onRefresh={resource.reload} refreshing={resource.loading}>
    <ResourceState {...resource} onRetry={resource.reload} />
    {!resource.loading && !resource.error && loan && <>
      {created === '1' && loan.status === 'menunggu' && <View style={ui.notice}><Text style={ui.title}>Pengajuan berhasil dikirim</Text><Text style={ui.body}>Petugas akan meninjau pengajuanmu. Pantau status di halaman ini.</Text></View>}
      <Card padding="small"><View style={ui.stack}>
        <View style={ui.between}><Text style={ui.label}>#{loan.id.slice(0, 8).toUpperCase()}</Text><StatusBadge {...loanStatus(loan.status, loan.end_date)} /></View>
        <Text style={ui.headline}>{loan.items?.name ?? 'Barang inventaris'}</Text>
        <Text style={ui.muted}>{loan.items?.code} · {loan.quantity} unit</Text>
        <Text style={ui.body}>{loan.borrower?.full_name || 'Pengguna kampus'} · {loan.borrower?.nim_nip || 'NIM/NIP belum diisi'}</Text>
        <View style={ui.divider}><Text style={ui.label}>Jadwal</Text><Text style={ui.body}>{formatDate(loan.start_date)} — {formatDate(loan.end_date)}</Text><Text style={ui.muted}>Pengambilan pukul {loan.pickup_time.slice(0, 5)} WIB di {loan.items?.location || 'lokasi inventaris'}.</Text></View>
        <View style={ui.divider}><Text style={ui.label}>Tujuan</Text><Text style={ui.body}>{loan.purpose}</Text>{!!loan.notes && <Text style={ui.muted}>Catatan: {loan.notes}</Text>}</View>
        {loan.status === 'ditolak' && <View style={ui.errorBox}><Text style={ui.label}>Alasan penolakan</Text><Text style={ui.error}>{loan.reject_reason}</Text></View>}
        {loan.status === 'disetujui' && <View style={ui.notice}><Text style={ui.body}>Pengajuan disetujui. Bawa kartu identitas kampus saat mengambil barang.</Text></View>}
        {loan.handed_over_at && <Text style={ui.small}>Diserahkan: {new Date(loan.handed_over_at).toLocaleString('id-ID')}</Text>}
        {loan.returned_at && <Text style={ui.small}>Dikembalikan: {new Date(loan.returned_at).toLocaleString('id-ID')}</Text>}
        <Text style={ui.small}>Diajukan: {new Date(loan.created_at).toLocaleString('id-ID')}</Text>
      </View></Card>
      {staff && ['menunggu', 'disetujui', 'dipinjam'].includes(loan.status) && <Card padding="small"><View style={ui.stack}>
        <Text style={ui.title}>Tindakan petugas</Text>
        {loan.status === 'menunggu' && <><Button disabled={!!action} label="Setujui pengajuan" onPress={() => { setConfirm('approve_loan'); setError(null); }} /><Input label="Alasan penolakan" onChangeText={setReason} value={reason} multiline placeholder="Wajib diisi jika pengajuan ditolak" /><Button disabled={!!action || !reason.trim()} label="Tolak pengajuan" onPress={() => { setConfirm('reject_loan'); setError(null); }} variant="danger" /></>}
        {loan.status === 'disetujui' && <Button disabled={!!action} label="Catat serah terima" onPress={() => setConfirm('handover_loan')} />}
        {loan.status === 'dipinjam' && <Button disabled={!!action} label="Catat pengembalian" onPress={() => setConfirm('return_loan')} />}
        {confirm && <View style={ui.notice}><Text style={ui.body}>{confirm === 'handover_loan' ? 'Pastikan identitas peminjam dan jumlah barang sesuai. Stok akan berkurang setelah disimpan.' : confirm === 'return_loan' ? 'Pastikan seluruh barang telah diterima dan diperiksa. Stok akan dikembalikan setelah disimpan.' : confirm === 'reject_loan' ? 'Tolak pengajuan dengan alasan yang telah diisi?' : 'Setujui pengajuan ini?'}</Text><Button label="Konfirmasi tindakan" disabled={confirm === 'reject_loan' && !reason.trim()} loading={!!action} onPress={() => void transition(confirm)} /><Button disabled={!!action} label="Batal" variant="ghost" onPress={() => setConfirm(null)} /></View>}
        {error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
      </View></Card>}
    </>}
  </Page>;
}
