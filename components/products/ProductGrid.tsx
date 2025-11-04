'use client';

import { useState, memo, useMemo, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { SafeImage } from '@/components/shared/SafeImage';
import { IndianRupee } from 'lucide-react';
import { FavoriteButton } from './FavoriteButton';
import { ShareButton } from './ShareButton';
import { ProductRating } from './ProductRating';
import { CompareCheckbox } from './CompareCheckbox';

// Lazy load heavy modal component
const QuickViewModal = dynamic(() => import('./QuickViewModal').then(mod => ({ default: mod.QuickViewModal })), {
  loading: () => null,
});

type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  condition: string;
  created_at: string;
  seller: { full_name: string | null; avatar_url: string | null };
  category: { name: string; icon: string | null };
};

// Memoized ProductCard component to prevent unnecessary re-renders
const ProductCard = memo(({ product, onQuickView }: { product: Product; onQuickView: (e: React.MouseEvent, product: Product) => void }) => {
  const router = useRouter();
  
  const handlePrefetch = useCallback(() => {
    // Prefetch on hover for faster navigation
    router.prefetch(`/products/${product.id}`);
  }, [router, product.id]);

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-xl transition-all transform hover:scale-105 overflow-hidden group relative border border-gray-200 dark:border-slate-700">
      <div
        onClick={(e) => onQuickView(e, product)}
        onMouseEnter={handlePrefetch}
        className="cursor-pointer"
      >
        <div className="relative h-48 bg-gray-200 dark:bg-slate-700 overflow-hidden">
          {product.images && product.images.length > 0 ? (
            <SafeImage
              src={product.images[0]}
              alt={product.title}
              fill
              className="object-cover group-hover:scale-110 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
              No Image
            </div>
          )}
          <div className="absolute top-2 right-2 bg-primary-600 text-white px-2 py-1 rounded text-xs font-semibold">
            {product.category?.icon} {product.category?.name}
          </div>
        </div>
        <div className="p-5 space-y-3">
          {/* Title */}
          <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-2 leading-snug">
            {product.title}
          </h3>
          
          {/* Description */}
          <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2 leading-relaxed">
            {product.description}
          </p>
          
          {/* Price - Prominent */}
          <div className="flex items-baseline space-x-1">
            <IndianRupee className="h-5 w-5 text-primary-600" />
            <span className="text-2xl font-bold text-primary-600">
              {product.price.toFixed(2)}
            </span>
          </div>
          
          {/* Rating and Condition */}
          <div className="pt-2 border-t border-gray-100 dark:border-slate-700 space-y-2">
            <ProductRating productId={product.id} />
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 capitalize">
              {product.condition.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>
      {/* Action buttons overlay */}
      <div className="absolute top-2 left-2 flex items-center space-x-2 z-10" onClick={(e) => e.stopPropagation()}>
        <FavoriteButton productId={product.id} />
        <CompareCheckbox productId={product.id} />
      </div>
      <div className="absolute bottom-4 right-4 z-10" onClick={(e) => e.stopPropagation()}>
        <ShareButton
          productId={product.id}
          productTitle={product.title}
          productPrice={product.price}
        />
      </div>
    </div>
  );
});

ProductCard.displayName = 'ProductCard';

export const ProductGrid = memo(function ProductGrid({ products }: { products: Product[] }) {
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const handleQuickView = useCallback((e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewProduct(product);
    setIsQuickViewOpen(true);
  }, []);

  const handleCloseQuickView = useCallback(() => {
    setIsQuickViewOpen(false);
    setQuickViewProduct(null);
  }, []);

  const memoizedProducts = useMemo(() => products, [products]);

  if (memoizedProducts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 dark:text-gray-300 text-lg">No products found. Be the first to list an item!</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {memoizedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onQuickView={handleQuickView}
          />
        ))}
      </div>
      
      {/* Quick View Modal */}
      {isQuickViewOpen && (
        <QuickViewModal
          product={quickViewProduct}
          isOpen={isQuickViewOpen}
          onClose={handleCloseQuickView}
        />
      )}
    </div>
  );
});
