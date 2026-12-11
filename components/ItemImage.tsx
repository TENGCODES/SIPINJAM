import { Image, type ImageProps } from 'expo-image';
import { useState } from 'react';

import { getItemIllustration } from '../lib/item-images';

type ItemImageProps = {
  code: string;
  name: string;
  imageUri?: string | null;
  style?: ImageProps['style'];
};

export function ItemImage({ code, name, imageUri, style }: ItemImageProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const showPhoto = Boolean(imageUri && imageUri !== failedUri);
  const illustration = getItemIllustration(code);

  return (
    <Image
      accessibilityLabel={showPhoto ? `Foto ${name}` : `Ilustrasi ${name}`}
      contentFit="cover"
      onError={showPhoto ? () => setFailedUri(imageUri!) : undefined}
      placeholder={illustration}
      placeholderContentFit="cover"
      recyclingKey={`${code}:${imageUri ?? ''}`}
      source={showPhoto ? { uri: imageUri! } : illustration}
      style={style}
      transition={150}
    />
  );
}
