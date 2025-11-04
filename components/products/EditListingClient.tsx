'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { ProductFormEdit } from './ProductFormEdit';
import Link from 'next/link';

export function EditListingClient({
  productId,
  categories,
}: {
  productId: string;
  categories: Array<{ id: string; name: string }>;
}) {
  const { user, loading: authLoading } = useAuth();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchProduct = async () => {
      if (!user) {
        if (!authLoading) {
          setError('You must be logged in to edit listings');
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      setError(null);

      try {
        // Try to fetch the product - RLS should allow if user is seller
        const { data, error: fetchError } = await supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('id', productId)
          .single();

        if (fetchError) {
          console.error('Fetch error:', fetchError);
          
          // Try with seller_id filter as fallback
          const { data: retryData, error: retryError } = await supabase
            .from('products')
            .select('*, category:categories(*)')
            .eq('id', productId)
            .eq('seller_id', user.id)
            .single();

          if (retryData) {
            setProduct(retryData);
          } else {
            setError(retryError?.message || 'Listing not found or you don\'t have permission to edit it.');
          }
        } else if (data) {
          // Verify ownership
          if (data.seller_id === user.id) {
            setProduct(data);
          } else {
            setError('You do not have permission to edit this listing.');
          }
        } else {
          setError('Listing not found.');
        }
      } catch (err: any) {
        console.error('Error:', err);
        setError(err.message || 'An error occurred while loading the listing.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [user, authLoading, productId]);

  if (authLoading || loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading listing...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Cannot Edit Listing</h1>
        <p className="text-gray-600 mb-4">{error}</p>
        <Link
          href="/dashboard/listings"
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          ← Back to My Items
        </Link>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Listing Not Found</h1>
        <p className="text-gray-600 mb-4">This listing doesn't exist.</p>
        <Link
          href="/dashboard/listings"
          className="text-primary-600 hover:text-primary-700 font-medium"
        >
          ← Back to My Items
        </Link>
      </div>
    );
  }

  return <ProductFormEdit product={product} categories={categories} />;
}


