import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Switch, Text, View } from 'react-native';
import { Button } from './Button';
import { Card } from './Card';
import { Input } from './Input';
import { ChoiceChips } from './ChoiceChips';
import { ItemImage } from './ItemImage';
import { ui } from '../constants/styles';
import { colors } from '../constants/theme';
import { client } from '../lib/api';
import { readableError } from '../lib/format';
import { itemSchema, type ItemValues } from '../lib/validators/item';
import type { Category, Item } from '../types/data';

function ownedImagePath(url: string | null) {
  const prefix = `${process.env.EXPO_PUBLIC_SUPABASE_URL}/storage/v1/object/public/item-images/`;
  return url?.startsWith(prefix) ? decodeURIComponent(url.slice(prefix.length)) : null;
}

export function ItemEditor({ item, categories }: { item?: Item; categories: Category[] }) {
  const [active, setActive] = useState(item?.is_active ?? true);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const saving = useRef(false);
  const borrowed = item ? item.total_stock - item.available_stock : 0;
  const { control, handleSubmit, formState: { errors } } = useForm<ItemValues>({ resolver: zodResolver(itemSchema), defaultValues: { code: item?.code || '', name: item?.name || '', category_id: item?.category_id || categories[0]?.id || '', description: item?.description || '', location: item?.location || '', total_stock: String(item?.total_stock ?? 1), max_duration_days: String(item?.max_duration_days ?? 3), condition: item?.condition ?? 'baik' } });
  const total = useWatch({ control, name: 'total_stock' });

  async function choosePhoto() {
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.75, base64: true });
      if (!result.canceled) {
        const asset = result.assets[0];
        if ((asset.fileSize ?? 0) > 5 * 1024 * 1024) throw new Error('VALIDATION:Ukuran foto maksimal 5 MB.');
        setPhoto(asset); setRemovePhoto(false);
      }
    } catch (cause) { setError(readableError(cause)); }
  }

  async function save(values: ItemValues) {
    if (saving.current) return;
    saving.current = true; setBusy(true); setError(null);
    let uploaded: string | null = null;
    try {
      const totalStock = Number(values.total_stock);
      if (totalStock < borrowed) throw new Error(`VALIDATION:Stok total tidak boleh kurang dari ${borrowed} unit yang sedang dipinjam.`);
      let imageUrl = removePhoto ? null : item?.image_url ?? null;
      if (photo) {
        const bytes = photo.file ? await photo.file.arrayBuffer() : photo.base64 ? Uint8Array.from(atob(photo.base64), (character) => character.charCodeAt(0)).buffer : null;
        if (!bytes) throw new Error('VALIDATION:Foto tidak dapat dibaca. Pilih ulang foto.');
        if (bytes.byteLength > 5 * 1024 * 1024) throw new Error('VALIDATION:Ukuran foto maksimal 5 MB.');
        const contentType = photo.file?.type || 'image/jpeg';
        const extension = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' } as Record<string, string>)[contentType];
        if (!extension) throw new Error('VALIDATION:Gunakan foto JPG, PNG, atau WebP.');
        uploaded = `${item?.id || 'new'}/${Date.now()}-${Math.random().toString(36).slice(2)}.${extension}`;
        const { error: uploadError } = await client().storage.from('item-images').upload(uploaded, bytes, { contentType, upsert: false });
        if (uploadError) throw uploadError;
        imageUrl = client().storage.from('item-images').getPublicUrl(uploaded).data.publicUrl;
      }
      const payload = { ...values, total_stock: totalStock, available_stock: totalStock - borrowed, max_duration_days: Number(values.max_duration_days), image_url: imageUrl, is_active: active };
      const query = item ? client().from('items').update(payload).eq('id', item.id) : client().from('items').insert(payload);
      const { error: requestError } = await query.select('id').single();
      if (requestError) throw requestError;
      const oldPath = ownedImagePath(item?.image_url ?? null);
      if (oldPath && item?.image_url !== imageUrl) await client().storage.from('item-images').remove([oldPath]);
      router.replace('/petugas/barang');
    } catch (cause) {
      if (uploaded) await client().storage.from('item-images').remove([uploaded]);
      setError(readableError(cause));
    } finally { saving.current = false; setBusy(false); }
  }

  async function deleteItem() {
    if (!item || saving.current) return;
    saving.current = true; setBusy(true); setError(null);
    try {
      const { data, error: requestError } = await client().from('items').delete().eq('id', item.id).select('id').single();
      if (requestError || !data) throw requestError || new Error('Gagal menghapus');
      const path = ownedImagePath(item.image_url);
      if (path) await client().storage.from('item-images').remove([path]);
      router.replace('/petugas/barang');
    } catch (cause) { setError(readableError(cause)); }
    finally { saving.current = false; setBusy(false); }
  }

  const preview = photo?.uri || (!removePhoto && item?.image_url);
  return <Card padding="small"><View style={ui.stack}>
    <ItemImage code={item?.code ?? ''} imageUri={preview || null} name={item?.name ?? 'barang baru'} style={{ width: '100%', height: 220, borderRadius: 16 }} />
    <View style={ui.row}><Button disabled={busy} label="Pilih foto barang" icon="image-outline" onPress={() => void choosePhoto()} variant="secondary" />{preview && <Button disabled={busy} label="Hapus foto" variant="ghost" onPress={() => { setPhoto(null); setRemovePhoto(true); }} />}</View>
    <Text style={ui.small}>Foto JPG, PNG, atau WebP maksimal 5 MB.</Text>
    {(['code', 'name', 'location', 'description', 'total_stock', 'max_duration_days'] as const).map((name) => <Controller key={name} control={control} name={name} render={({ field }) => <Input label={{ code: 'Kode barang', name: 'Nama barang', location: 'Lokasi penyimpanan', description: 'Deskripsi', total_stock: 'Stok total', max_duration_days: 'Durasi maksimal (hari)' }[name]} error={errors[name]?.message} keyboardType={name === 'total_stock' || name === 'max_duration_days' ? 'number-pad' : 'default'} multiline={name === 'description'} onChangeText={field.onChange} onBlur={field.onBlur} value={field.value} />} />)}
    <Text style={ui.small}>{borrowed} unit sedang dipinjam. Stok tersedia setelah disimpan: {Math.max(0, Number(total) - borrowed) || 0} unit.</Text>
    <Text style={ui.label}>Kategori</Text><Controller control={control} name="category_id" render={({ field }) => <ChoiceChips options={categories.map((category) => ({ label: category.name, value: category.id }))} value={field.value} onChange={field.onChange} />} />{errors.category_id && <Text style={ui.error}>{errors.category_id.message}</Text>}
    {!categories.length && <Text style={ui.error}>Belum ada kategori. Minta admin menambahkan kategori terlebih dahulu.</Text>}
    <Text style={ui.label}>Kondisi</Text><Controller control={control} name="condition" render={({ field }) => <ChoiceChips options={[{ label: 'Baik', value: 'baik' }, { label: 'Cukup', value: 'cukup' }, { label: 'Rusak', value: 'rusak' }]} value={field.value} onChange={field.onChange} />} />
    <View style={ui.between}><Text style={ui.body}>Tampilkan di katalog</Text><Switch disabled={busy} trackColor={{ true: colors.primary }} value={active} onValueChange={setActive} /></View>
    {error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
    <Button label={item ? 'Simpan perubahan' : 'Tambah barang'} disabled={!categories.length} loading={busy} onPress={() => void handleSubmit(save)()} />
    {item && (confirmDelete ? <View style={ui.errorBox}><Text style={ui.body}>Hapus barang ini? Barang yang memiliki riwayat peminjaman hanya dapat dinonaktifkan.</Text><Button label="Ya, hapus barang" loading={busy} onPress={() => void deleteItem()} variant="danger" /><Button disabled={busy} label="Batal" onPress={() => setConfirmDelete(false)} variant="ghost" /></View> : <Button disabled={busy} label="Hapus barang" onPress={() => setConfirmDelete(true)} variant="danger" />)}
  </View></Card>;
}
