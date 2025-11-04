'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { SafeImage } from '@/components/shared/SafeImage';
import { IndianRupee, X, Star, Package, User, Trash2 } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import { ProductRating } from '@/components/products/ProductRating';
import Link from 'next/link';

type ComparisonProduct = {
  id: string;
  title: string;
  price: number;
  condition: string;
  description: string;
  images: string[];
  seller: { full_name: string | null; verified_student: boolean | null };
  category: { name: string | null };
  created_at: string;
};

export default function ComparePage() {
  const [products, setProducts] = useState<ComparisonProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const { showToast } = useToast();

  useEffect(() => {
    loadComparisonProducts();
    
    // Listen for comparison updates
    const handleUpdate = () => {
      loadComparisonProducts();
    };
    window.addEventListener('comparisonUpdated', handleUpdate);
    return () => window.removeEventListener('comparisonUpdated', handleUpdate);
  }, []);

  const loadComparisonProducts = async () => {
    const saved = localStorage.getItem('comparison_products');
    if (!saved) {
      setProducts([]);
      setLoading(false);
      return;
    }

    const productIds = JSON.parse(saved);
    if (productIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('products')
        .select('*, seller:profiles!products_seller_id_fkey(full_name, verified_student), category:categories(name)')
        .in('id', productIds)
        .eq('status', 'active');

      if (error) throw error;
      setProducts(data || []);
    } catch (error: any) {
      console.error('Error loading products:', error);
      showToast('Failed to load products', 'error');
    } finally {
      setLoading(false);
    }
  };

  const removeFromComparison = (productId: string) => {
    const saved = localStorage.getItem('comparison_products');
    const productIds = saved ? JSON.parse(saved) : [];
    const updated = productIds.filter((id: string) => id !== productId);
    localStorage.setItem('comparison_products', JSON.stringify(updated));
    loadComparisonProducts();
    window.dispatchEvent(new CustomEvent('comparisonUpdated'));
    showToast('Removed from comparison', 'info');
  };

  const clearComparison = () => {
    localStorage.removeItem('comparison_products');
    setProducts([]);
    window.dispatchEvent(new CustomEvent('comparisonUpdated'));
    showToast('Comparison cleared', 'info');
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <p className="text-gray-600">Loading comparison...</p>
        </div>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No Products to Compare</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Add products to comparison from the browse page
          </p>
          <Link
            href="/products"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors inline-block"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Compare Products</h1>
        <button
          onClick={clearComparison}
          className="flex items-center space-x-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
        >
          <Trash2 className="h-5 w-5" />
          <span>Clear All</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <table className="min-w-full bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-slate-700">
            <thead className="bg-gray-50 dark:bg-slate-900">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Product
                </th>
                {products.map((product) => (
                  <th key={product.id} className="px-6 py-4 text-center relative">
                    <button
                      onClick={() => removeFromComparison(product.id)}
                      className="absolute top-2 right-2 text-gray-400 hover:text-red-600"
                    >
                      <X className="h-5 w-5" />
                    </button>
                    <div className="pt-6">
                      {product.images?.[0] && (
                        <SafeImage
                          src={product.images[0]}
                          alt={product.title}
                          width={150}
                          height={150}
                          className="mx-auto rounded-lg object-cover mb-3"
                        />
                      )}
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                        {product.title}
                      </h3>
                      <Link
                        href={`/products/${product.id}`}
                        className="text-primary-600 dark:text-primary-400 hover:underline text-sm"
                      >
                        View Details
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  <div className="flex items-center space-x-2">
                    <IndianRupee className="h-5 w-5" />
                    <span>Price</span>
                  </div>
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center space-x-1 text-primary-600 dark:text-primary-400 font-bold text-xl">
                      <IndianRupee className="h-6 w-6" />
                      <span>{product.price.toFixed(2)}</span>
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5" />
                    <span>Rating</span>
                  </div>
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-6 py-4 text-center">
                    <ProductRating productId={product.id} />
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  <div className="flex items-center space-x-2">
                    <Package className="h-5 w-5" />
                    <span>Condition</span>
                  </div>
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-6 py-4 text-center">
                    <span className="inline-flex items-center px-3 py-1 rounded-md text-sm font-medium bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 capitalize">
                      {product.condition.replace('_', ' ')}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  <div className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Seller</span>
                  </div>
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-6 py-4 text-center text-sm text-gray-700 dark:text-gray-300">
                    {product.seller?.full_name || 'Anonymous'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  Description
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                    {product.description}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  Category
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-6 py-4 text-center text-sm text-gray-700 dark:text-gray-300">
                    {product.category?.name || 'Uncategorized'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                  Listed Date
                </td>
                {products.map((product) => (
                  <td key={product.id} className="px-6 py-4 text-center text-sm text-gray-600 dark:text-gray-400">
                    {new Date(product.created_at).toLocaleDateString()}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}


