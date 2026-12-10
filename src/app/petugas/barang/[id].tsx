import { useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { ItemEditor } from '../../../../components/ItemEditor';
import { Page } from '../../../../components/Page';
import { ResourceState } from '../../../../components/ResourceState';
import { useResource } from '../../../../hooks/useResource';
import { getCategories, getItem } from '../../../../lib/api';
export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useResource(useCallback(async () => { const [item, categories] = await Promise.all([getItem(id), getCategories()]); return { item, categories }; }, [id]));
  return <Page back wide title="Ubah barang"><ResourceState {...resource} onRetry={resource.reload} />{!resource.loading && !resource.error && resource.data && <ItemEditor key={id} {...resource.data} />}</Page>;
}
