import type {ProductVariantFragment} from 'storefrontapi.generated';
import {Image} from '@shopify/hydrogen';

export function ProductImage({
  image,
}: {
  image: ProductVariantFragment['image'];
}) {
  if (!image) {
    return (
      <div
        className="product-image"
        style={{background: 'var(--color-cream)', aspectRatio: '1/1'}}
        role="img"
        aria-label="Product image unavailable"
      />
    );
  }
  return (
    <div className="product-image">
      <Image
        alt={image.altText || 'Product Image'}
        aspectRatio="1/1"
        data={image}
        key={image.id}
        loading="eager"
        sizes="(min-width: 48em) 55vw, 100vw"
        className="!rounded-none"
        style={{width: '100%', height: 'auto'}}
      />
    </div>
  );
}
