'use client';

import { useState, useEffect } from 'react';
import { X, Scale, IndianRupee, Package, Star, User } from 'lucide-react';
import { SafeImage } from '@/components/shared/SafeImage';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/shared/ToastProvider';
import Link from 'next/link';

type ComparisonProduct = {
  id: string;
  title: string;
  price: number;
  condition: string;
  description: string;
  images: string[];
  seller: { full_name: string | null };
  category: { name: string | null };
};

export function ProductComparison() {
  const [comparisonProducts, setComparisonProducts] = useState<string[]>([]);
  const [products, setProducts] = useState<ComparisonProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();
  const { showToast } = useToast();

  // Load products from localStorage and listen for updates
  useEffect(() => {
    const loadFromStorage = () => {
      const saved = localStorage.getItem('comparison_products');
      if (saved) {
        const productIds = JSON.parse(saved);
        setComparisonProducts(productIds);
        loadProducts(productIds);
      } else {
        setComparisonProducts([]);
        setProducts([]);
      }
    };

    // Load on mount
    loadFromStorage();

    // Listen for comparison updates
    const handleUpdate = () => {
      loadFromStorage();
    };
    
    window.addEventListener('comparisonUpdated', handleUpdate);
    
    // Also listen for storage changes (in case localStorage is updated from another tab)
    window.addEventListener('storage', handleUpdate);

    return () => {
      window.removeEventListener('comparisonUpdated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  const loadProducts = async (productIds: string[]) => {
    if (productIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, seller:profiles!products_seller_id_fkey(full_name), category:categories(name)')
        .in('id', productIds)
        .eq('status', 'active');

      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      console.error('Error loading comparison products:', error);
      showToast('Failed to load products for comparison', 'error');
    } finally {
      setLoading(false);
    }
  };

  const removeFromComparison = (productId: string) => {
    const updated = comparisonProducts.filter(id => id !== productId);
    setComparisonProducts(updated);
    localStorage.setItem('comparison_products', JSON.stringify(updated));
    loadProducts(updated);
  };

  const clearComparison = () => {
    setComparisonProducts([]);
    setProducts([]);
    localStorage.removeItem('comparison_products');
  };

  if (comparisonProducts.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-gray-200 dark:border-slate-700 p-4 z-[60] max-w-md" id="comparison-widget">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
          <Scale className="h-5 w-5" />
          <span>Compare ({comparisonProducts.length})</span>
        </h3>
        <div className="flex items-center space-x-2">
          <Link
            href="/dashboard/compare"
            className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
          >
            View Full
          </Link>
          <button
            onClick={clearComparison}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      {loading ? (
        <p className="text-sm text-gray-600 dark:text-gray-400">Loading...</p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {products.map((product) => (
            <div key={product.id} className="flex items-center space-x-2 p-2 bg-gray-50 dark:bg-slate-700 rounded-lg">
              {product.images?.[0] && (
                <SafeImage
                  src={product.images[0]}
                  alt={product.title}
                  width={40}
                  height={40}
                  className="rounded object-cover"
                />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {product.title}
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  ₹{product.price.toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => removeFromComparison(product.id)}
                className="text-gray-400 hover:text-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

