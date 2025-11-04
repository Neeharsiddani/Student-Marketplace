'use client';

import { useState, useEffect } from 'react';
import { ProductGrid } from '@/components/products/ProductGrid';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { Heart } from 'lucide-react';

export function FavoriteListings({ initialProducts }: { initialProducts: any[] }) {
  const [products, setProducts] = useState(initialProducts);
  const { user } = useAuth();
  const supabase = createClient();

  // Only refetch if initialProducts is empty (likely just added/removed a favorite)
  // Otherwise use server data immediately to avoid loading delay
  useEffect(() => {
    if (initialProducts && initialProducts.length > 0) {
      setProducts(initialProducts);
      return; // Use server data, no need to refetch
    }

    if (!user) return;

    const fetchFavorites = async () => {
      const { data: favorites } = await supabase
        .from('favorites')
        .select('product_id')
        .eq('user_id', user.id);

      if (favorites && favorites.length > 0) {
        const productIds = favorites.map((f) => f.product_id);
        const { data: productsData } = await supabase
          .from('products')
          .select('*, seller:profiles!products_seller_id_fkey(full_name, avatar_url), category:categories(*)')
          .in('id', productIds)
          .eq('status', 'active')
          .order('created_at', { ascending: false });

        if (productsData) {
          setProducts(productsData);
        }
      } else {
        setProducts([]);
      }
    };

    fetchFavorites();
  }, [user, supabase, initialProducts]);

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">No favorites yet</h2>
        <p className="text-gray-600 mb-6">Start browsing and add items you like to your favorites!</p>
        <a
          href="/products"
          className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Browse Products
        </a>
      </div>
    );
  }

  return (
    <div>
      <p className="text-gray-600 mb-6">You have {products.length} favorite {products.length === 1 ? 'item' : 'items'}</p>
      <ProductGrid products={products} />
    </div>
  );
}

