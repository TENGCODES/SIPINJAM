import { ItemEditor } from '../../../../components/ItemEditor';
import { Page } from '../../../../components/Page';
import { ResourceState } from '../../../../components/ResourceState';
import { useResource } from '../../../../hooks/useResource';
import { getCategories } from '../../../../lib/api';
export default function NewItemScreen() {
  const resource = useResource(getCategories);
  return <Page back wide title="Tambah barang"><ResourceState {...resource} onRetry={resource.reload} />{!resource.loading && !resource.error && resource.data && <ItemEditor categories={resource.data} />}</Page>;
}
