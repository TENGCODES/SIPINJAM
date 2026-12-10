import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, Text, View } from 'react-native';

import { Button, Card, DatePicker, Input, Stepper } from '../../../../components';
import { Page } from '../../../../components/Page';
import { ResourceState } from '../../../../components/ResourceState';
import { colors } from '../../../../constants/theme';
import { ui } from '../../../../constants/styles';
import { useResource } from '../../../../hooks/useResource';
import { useAuth } from '../../../../hooks/useAuth';
import { client, getItem } from '../../../../lib/api';
import { dateKey, durationDays, formatDate, parseDate, readableError } from '../../../../lib/format';
import { loanSchema, type LoanValues } from '../../../../lib/validators/loan';
import type { Item } from '../../../../types/data';

export default function NewLoanScreen() {
  const { itemId } = useLocalSearchParams<{ itemId: string }>();
  const resource = useResource(useCallback(() => getItem(itemId || ''), [itemId]));
  return <Page back title="Pengajuan peminjaman" subtitle="Siapkan perlengkapan untuk kegiatanmu."><ResourceState {...resource} onRetry={resource.reload} />{!resource.loading && !resource.error && resource.data && <LoanForm item={resource.data} key={resource.data.id} />}</Page>;
}

function LoanForm({ item }: { item: Item }) {
  const { profile } = useAuth();
  const [step, setStep] = useState(0);
  const [review, setReview] = useState<LoanValues | null>(null);
  const [capacity, setCapacity] = useState(item.available_stock);
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);
  const { control, handleSubmit, formState: { errors } } = useForm<LoanValues>({
    resolver: zodResolver(loanSchema(item.available_stock, item.max_duration_days)),
    defaultValues: { start_date: dateKey(), end_date: dateKey(), pickup_time: '09:00', quantity: '1', purpose: '', notes: '' },
  });
  const start = useWatch({ control, name: 'start_date' });

  async function checkAvailability(values: LoanValues) {
    const { data, error: requestError } = await client().rpc('get_item_availability', { p_item_id: item.id, p_start_date: values.start_date, p_end_date: values.end_date });
    if (requestError) throw requestError;
    const available = Number(data);
    if (Number(values.quantity) > available) throw new Error(`VALIDATION:Jadwal ini hanya memiliki ${available} unit tersedia. Pilih jumlah atau tanggal lain.`);
    return available;
  }

  const next = handleSubmit(async (values) => {
    setBusy(true);
    setError(null);
    try {
      if (!item.is_active || item.condition === 'rusak') throw new Error('VALIDATION:Barang sedang tidak dapat dipinjam.');
      setCapacity(await checkAvailability(values));
      setReview(values);
      setStep(1);
    } catch (cause) { setError(readableError(cause)); }
    finally { setBusy(false); }
  });

  async function submit() {
    if (!review || !profile || !accepted || submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    try {
      await checkAvailability(review);
      const { data, error: requestError } = await client().from('loans').insert({ ...review, quantity: Number(review.quantity), notes: review.notes || null, user_id: profile.id, item_id: item.id }).select('id').single();
      if (requestError) throw requestError;
      router.replace({ pathname: '/(user)/peminjaman/[id]', params: { id: data.id, created: '1' } });
    } catch (cause) { setError(readableError(cause)); }
    finally { submitting.current = false; setBusy(false); }
  }

  return <View style={ui.stack}>
    <Stepper activeStep={step} steps={['Detail', 'Konfirmasi']} />
    <Card padding="small"><Text style={ui.title}>{item.name}</Text><Text style={ui.small}>{item.code} · {item.available_stock} unit tersedia · Maks. {item.max_duration_days} hari</Text></Card>
    {step === 0 ? <Card padding="small"><View style={ui.stack}>
      <Text style={ui.title}>Detail peminjaman</Text>
      <Controller control={control} name="start_date" render={({ field }) => <View><DatePicker label="Tanggal mulai" minimumDate={new Date()} onChange={(date) => field.onChange(dateKey(date))} value={parseDate(field.value)} />{errors.start_date && <Text style={ui.error}>{errors.start_date.message}</Text>}</View>} />
      <Controller control={control} name="end_date" render={({ field }) => <View><DatePicker label="Tanggal kembali" minimumDate={parseDate(start)} onChange={(date) => field.onChange(dateKey(date))} value={parseDate(field.value)} />{errors.end_date && <Text style={ui.error}>{errors.end_date.message}</Text>}</View>} />
      <Controller control={control} name="pickup_time" render={({ field }) => <Input error={errors.pickup_time?.message} label="Jam pengambilan (WIB)" placeholder="09:00" onChangeText={field.onChange} onBlur={field.onBlur} value={field.value} maxLength={5} />} />
      <Controller control={control} name="quantity" render={({ field }) => <Input error={errors.quantity?.message} keyboardType="number-pad" label="Jumlah unit" onChangeText={field.onChange} onBlur={field.onBlur} value={field.value} />} />
      <Controller control={control} name="purpose" render={({ field }) => <Input error={errors.purpose?.message} label="Tujuan peminjaman" multiline onChangeText={field.onChange} onBlur={field.onBlur} placeholder="Contoh: presentasi kegiatan mahasiswa" value={field.value} />} />
      <Controller control={control} name="notes" render={({ field }) => <Input error={errors.notes?.message} label="Catatan (opsional)" multiline onChangeText={field.onChange} onBlur={field.onBlur} placeholder="Informasi tambahan untuk petugas" value={field.value} />} />
      <Text style={ui.small}>Hari pengambilan dan pengembalian termasuk dalam durasi. Ketersediaan jadwal diperiksa sebelum konfirmasi.</Text>
    </View></Card> : review && <Card padding="small"><View style={ui.stack}>
      <Text style={ui.title}>Periksa pengajuanmu</Text>
      <Text style={ui.body}>{profile?.full_name} · {profile?.nim_nip || 'NIM/NIP belum diisi'}</Text>
      <Text style={ui.body}>{formatDate(review.start_date)} — {formatDate(review.end_date)}</Text>
      <Text style={ui.body}>{durationDays(review.start_date, review.end_date)} hari · {review.quantity} unit · Pukul {review.pickup_time} WIB</Text>
      <Text style={ui.small}>{capacity} unit tersedia pada jadwal yang dipilih.</Text>
      <View style={ui.divider}><Text style={ui.label}>Tujuan</Text><Text style={ui.body}>{review.purpose}</Text></View>
      {!!review.notes && <Text style={ui.muted}>Catatan: {review.notes}</Text>}
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: accepted }} onPress={() => setAccepted((value) => !value)} style={ui.row}>
        <Ionicons color={colors.primary} name={accepted ? 'checkbox' : 'square-outline'} size={26} />
        <Text style={[ui.body, ui.grow]}>Saya akan menjaga barang dan mengembalikannya tepat waktu.</Text>
      </Pressable>
    </View></Card>}
    {error && <View accessibilityRole="alert" style={ui.errorBox}><Text style={ui.error}>{error}</Text></View>}
    {step === 0 ? <Button disabled={!item.is_active || item.available_stock < 1 || item.condition === 'rusak'} label="Lanjut ke konfirmasi" loading={busy} onPress={next} icon="arrow-forward" variant="accent" /> : <View style={ui.stack}><Button disabled={!accepted} label="Kirim pengajuan" loading={busy} onPress={() => void submit()} variant="accent" /><Button disabled={busy} label="Ubah detail" onPress={() => setStep(0)} variant="secondary" /></View>}
  </View>;
}
