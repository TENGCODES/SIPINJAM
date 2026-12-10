import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Text, View } from 'react-native';
import { z } from 'zod';
import { Button, Card, EmptyState, Input } from '../../../components';
import { ChoiceChips } from '../../../components/ChoiceChips';
import { Page } from '../../../components/Page';
import { ResourceState } from '../../../components/ResourceState';
import { colors } from '../../../constants/theme';
import { ui } from '../../../constants/styles';
import { useResource } from '../../../hooks/useResource';
import { client, getCategories } from '../../../lib/api';
import { readableError } from '../../../lib/format';
import type { Category } from '../../../types/data';

const icons = [{ label: 'Barang', value: 'cube-outline' }, { label: 'Elektronik', value: 'laptop-outline' }, { label: 'Kegiatan', value: 'megaphone-outline' }, { label: 'Kuliah', value: 'school-outline' }, { label: 'Laboratorium', value: 'flask-outline' }];
const schema = z.object({ name: z.string().trim().min(2, 'Nama minimal 2 karakter.').max(80), icon: z.string().min(1), color: z.string().regex(/^#[\da-f]{6}$/i) });
type Values = z.infer<typeof schema>;

function CategoryEditor({ category, onSaved, onClose }: { category?: Category; onSaved: () => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { control, handleSubmit, formState: { errors } } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: category?.name || '', icon: category?.icon || 'cube-outline', color: category?.color || colors.pastel.sage } });
  const save = handleSubmit(async (values) => {
    setBusy(true); setError(null);
    try {
      const query = category ? client().from('categories').update(values).eq('id', category.id) : client().from('categories').insert(values);
      const { error: requestError } = await query.select('id').single();
      if (requestError) throw requestError;
      await onSaved(); onClose();
    } catch (cause) { setError(readableError(cause)); }
    finally { setBusy(false); }
  });
  async function remove() {
    if (!category) return;
    setBusy(true); setError(null);
    try {
      const { error: requestError } = await client().from('categories').delete().eq('id', category.id).select('id').single();
      if (requestError) throw requestError;
      await onSaved(); onClose();
    } catch (cause) { setError(readableError(cause)); }
    finally { setBusy(false); }
  }
  return <Card padding="small"><View style={ui.stack}>
    <Text style={ui.title}>{category ? 'Ubah kategori' : 'Tambah kategori'}</Text>
    <Controller control={control} name="name" render={({ field }) => <Input label="Nama kategori" error={errors.name?.message} value={field.value} onChangeText={field.onChange} />} />
    <Text style={ui.label}>Ikon</Text><Controller control={control} name="icon" render={({ field }) => <ChoiceChips options={icons} value={field.value} onChange={field.onChange} />} />
    <Text style={ui.label}>Warna</Text><Controller control={control} name="color" render={({ field }) => <ChoiceChips options={[{ label: 'Hijau sage', value: colors.pastel.sage }, { label: 'Peach', value: colors.pastel.peach }, { label: 'Kuning', value: colors.pastel.lightYellow }]} value={field.value} onChange={field.onChange} />} />
    {error && <Text accessibilityRole="alert" style={ui.error}>{error}</Text>}
    <Button label="Simpan kategori" loading={busy} onPress={save} /><Button disabled={busy} label="Batal" onPress={onClose} variant="ghost" />
    {category && (confirmDelete ? <View style={ui.errorBox}><Text style={ui.body}>Hapus kategori ini? Kategori yang masih digunakan oleh barang tidak dapat dihapus.</Text><Button label="Ya, hapus kategori" loading={busy} onPress={() => void remove()} variant="danger" /><Button disabled={busy} label="Batal hapus" onPress={() => setConfirmDelete(false)} variant="ghost" /></View> : <Button disabled={busy} label="Hapus kategori" onPress={() => setConfirmDelete(true)} variant="danger" />)}
  </View></Card>;
}

export default function ManageCategoriesScreen() {
  const resource = useResource(getCategories);
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  return <Page back wide title="Kelola kategori" subtitle="Kelompokkan perlengkapan agar mudah ditemukan.">
    <Button label="Tambah kategori" icon="add" onPress={() => setEditing('new')} />
    {editing && <CategoryEditor key={editing === 'new' ? 'new' : editing.id} category={editing === 'new' ? undefined : editing} onSaved={resource.reload} onClose={() => setEditing(null)} />}
    <ResourceState {...resource} onRetry={resource.reload} />
    {!resource.loading && !resource.error && <View style={ui.stack}>{resource.data?.map((category) => <Card padding="small" key={category.id}><View style={ui.between}><View style={[ui.row, ui.grow]}><Ionicons color={colors.primary} size={25} name={category.icon in Ionicons.glyphMap ? category.icon as keyof typeof Ionicons.glyphMap : 'cube-outline'} /><Text style={ui.title}>{category.name}</Text></View><Button label="Ubah" onPress={() => setEditing(category)} variant="secondary" size="small" /></View></Card>)}{!resource.data?.length && <EmptyState title="Belum ada kategori" />}</View>}
  </Page>;
}
