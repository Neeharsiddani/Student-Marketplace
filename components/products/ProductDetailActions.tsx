'use client';

import { useEffect } from 'react';
import { FavoriteButton } from './FavoriteButton';
import { ShareButton } from './ShareButton';
import { QRCodeButton } from './QRCodeButton';
import { CompareCheckbox } from './CompareCheckbox';
import { addToRecentlyViewed } from '@/lib/utils/recentlyViewed';

export function ProductDetailActions({
  productId,
  productTitle,
  productPrice,
  productImage,
}: {
  productId: string;
  productTitle: string;
  productPrice: number;
  productImage: string;
}) {
  useEffect(() => {
    // Track product view
    addToRecentlyViewed({
      id: productId,
      title: productTitle,
      price: productPrice,
      image: productImage,
    });
  }, [productId, productTitle, productPrice, productImage]);

  return (
    <div className="flex items-center space-x-3">
      <FavoriteButton productId={productId} />
      <CompareCheckbox productId={productId} />
      <ShareButton
        productId={productId}
        productTitle={productTitle}
        productPrice={productPrice}
      />
      <QRCodeButton productId={productId} productTitle={productTitle} />
    </div>
  );
}

