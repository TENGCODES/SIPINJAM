import { Text, View } from 'react-native';
import { ui } from '../constants/styles';
import { formatDate, loanStatus } from '../lib/format';
import type { Loan } from '../types/data';
import { Card } from './Card';
import { StatusBadge } from './StatusBadge';

export function LoanCard({ loan, onPress, staff = false }: { loan: Loan; onPress: () => void; staff?: boolean }) {
  const status = loanStatus(loan.status, loan.end_date);
  return (
    <Card onPress={onPress} padding="small">
      <View style={ui.stack}>
        <View style={ui.between}><Text style={ui.label}>#{loan.id.slice(0, 8).toUpperCase()}</Text><StatusBadge {...status} /></View>
        <View><Text style={ui.title}>{loan.items?.name ?? 'Barang inventaris'}</Text><Text style={ui.small}>{loan.items?.code} · {loan.quantity} unit</Text></View>
        {staff && <Text style={ui.body}>{loan.borrower?.full_name || 'Pengguna kampus'} · {loan.borrower?.nim_nip || 'Tanpa NIM/NIP'}</Text>}
        <View style={ui.divider}><Text style={ui.small}>{formatDate(loan.start_date)} — {formatDate(loan.end_date)}</Text><Text style={ui.small}>Pengambilan pukul {loan.pickup_time.slice(0, 5)}</Text></View>
        {loan.status === 'ditolak' && <Text style={ui.error}>Alasan: {loan.reject_reason}</Text>}
        <Text style={ui.success}>Lihat detail →</Text>
      </View>
    </Card>
  );
}
