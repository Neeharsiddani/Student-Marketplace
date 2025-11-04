'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, Trash2, Edit, TrendingUp, EyeOff } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';

export function ClientListings({ serverProducts }: { serverProducts: any[] }) {
  const { user } = useAuth();
  const [products, setProducts] = useState(serverProducts || []);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [selling, setSelling] = useState<string | null>(null);
  const [unpublishing, setUnpublishing] = useState<string | null>(null);
  const router = useRouter();
  const supabase = createClient();
  const { showToast } = useToast();

  // Only refresh if serverProducts is empty (likely just created a listing)
  // Otherwise, use server data immediately to avoid loading delay
  useEffect(() => {
    if (serverProducts && serverProducts.length > 0) {
      setProducts(serverProducts);
      return; // Use server data, no need to refetch
    }

    // Only fetch if we don't have server data
    const checkForNewProducts = async () => {
      if (!user) return;

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*, category:categories(*)')
          .eq('seller_id', user.id)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching products:', error);
        } else {
          setProducts(data || []);
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    checkForNewProducts();
  }, [user, serverProducts]);

  const handleSell = async (productId: string) => {
    setSelling(productId);
    try {
      const { error } = await supabase
        .from('products')
        .update({ 
          status: 'active',
          updated_at: new Date().toISOString()
        })
        .eq('id', productId)
        .eq('seller_id', user?.id);

      if (error) {
        console.error('Sell error:', error);
        showToast(`Failed to publish item: ${error.message}`, 'error');
        setSelling(null);
        return;
      }

      // Update local state
      setProducts(
        products.map((p) => (p.id === productId ? { ...p, status: 'active' } : p))
      );
      
      showToast('Item is now live on the browse page!', 'success');
      setSelling(null);
      
      // Refresh the page to show updated status
      setTimeout(() => {
        router.refresh();
      }, 1000);
    } catch (err: any) {
      console.error('Sell error:', err);
      showToast(`Failed to publish item: ${err.message}`, 'error');
      setSelling(null);
    }
  };

  const handleUnpublish = async (productId: string) => {
    if (!confirm('Remove this item from the browse page? It will no longer be visible to other users, but you can still edit or sell it again later.')) {
      return;
    }

    setUnpublishing(productId);
    try {
      const { error } = await supabase
        .from('products')
        .update({ status: 'pending_moderation' })
        .eq('id', productId)
        .eq('seller_id', user?.id);

      if (error) {
        console.error('Unpublish error:', error);
        showToast(`Failed to remove item from browse: ${error.message}`, 'error');
        setUnpublishing(null);
        return;
      }

      // Update local state
      setProducts(
        products.map((p) => (p.id === productId ? { ...p, status: 'pending_moderation' } : p))
      );
      
      showToast('Item removed from browse page', 'success');
      setUnpublishing(null);
    } catch (err: any) {
      console.error('Unpublish error:', err);
      showToast(`Failed to remove item: ${err.message}`, 'error');
      setUnpublishing(null);
    }
  };

  const handleDelete = async (productId: string, productTitle: string) => {
    if (!confirm(`Are you sure you want to delete "${productTitle}"? This action cannot be undone.`)) {
      return;
    }

    setDeleting(productId);
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)
        .eq('seller_id', user?.id);

      if (error) {
        console.error('Delete error:', error);
        showToast(`Failed to delete item: ${error.message}`, 'error');
        setDeleting(null);
        return;
      }

      // Remove from local state immediately
      setProducts(products.filter((p) => p.id !== productId));
      
      // Refresh to get updated list
      const { data } = await supabase
        .from('products')
        .select('*, category:categories(*)')
        .eq('seller_id', user?.id)
        .order('created_at', { ascending: false });

      if (data) {
        setProducts(data);
      }
      
      showToast('Item deleted successfully', 'success');
      setDeleting(null);
    } catch (err: any) {
      console.error('Delete error:', err);
      showToast(`Failed to delete item: ${err.message}`, 'error');
      setDeleting(null);
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white">My Items</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">Manage your listings and add items</p>
          </div>
          <Link
            href="/dashboard/listings/new"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <Plus className="h-5 w-5" />
            <span>Add Item</span>
          </Link>
      </div>

      {loading && (
        <div className="bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 text-blue-700 dark:text-blue-200 px-4 py-3 rounded-lg mb-4">
          Refreshing your listings...
        </div>
      )}

      {!products || products.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-12 text-center border border-gray-200 dark:border-slate-700">
          <p className="text-gray-600 dark:text-gray-300 mb-4">You haven't listed any items yet.</p>
          <Link
            href="/dashboard/listings/new"
            className="text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium"
          >
            Sell your first item →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white dark:bg-slate-800 rounded-xl shadow-md overflow-hidden border border-gray-200 dark:border-slate-700">
              {product.images && product.images.length > 0 && (
                <div className="relative h-48 bg-gray-200 dark:bg-slate-700">
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg text-gray-800 dark:text-white">{product.title}</h3>
                  <span
                    className={`px-2 py-1 rounded text-xs font-semibold ${
                      product.status === 'active'
                        ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                        : product.status === 'pending_moderation'
                        ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                        : 'bg-gray-100 dark:bg-slate-700 text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    {product.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">{product.description}</p>
                
                {/* Price */}
                <div className="mb-4">
                  <span className="text-primary-600 dark:text-primary-400 font-bold text-2xl">₹{typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(product.price || '0').toFixed(2)}</span>
                </div>

                {/* Action Buttons - Organized by priority */}
                <div className="space-y-2 pt-3 border-t border-gray-200 dark:border-slate-700">
                  {/* Sell button - Show when item is not active */}
                  {product.status !== 'active' && (
                    <button
                      onClick={() => handleSell(product.id)}
                      disabled={selling === product.id}
                      className="w-full text-green-700 dark:text-green-300 hover:text-white text-sm font-medium flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed bg-green-50 dark:bg-green-900/20 hover:bg-green-600 dark:hover:bg-green-700 px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md"
                      title="Publish this item to the browse page"
                    >
                      {selling === product.id ? (
                        <>
                          <div className="h-4 w-4 border-2 border-green-700 dark:border-green-300 border-t-transparent rounded-full animate-spin"></div>
                          <span>Publishing...</span>
                        </>
                      ) : (
                        <>
                          <TrendingUp className="h-4 w-4" />
                          <span>Sell on Browse</span>
                        </>
                      )}
                    </button>
                  )}
                  
                  {/* Status indicator and action for active items */}
                  {product.status === 'active' && (
                    <>
                      <div className="w-full bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg px-3 py-2 text-center">
                        <span className="text-green-700 dark:text-green-300 text-sm font-medium flex items-center justify-center space-x-2">
                          <TrendingUp className="h-4 w-4" />
                          <span>Live on Browse</span>
                        </span>
                      </div>
                      <button
                        onClick={() => handleUnpublish(product.id)}
                        disabled={unpublishing === product.id}
                        className="w-full text-orange-700 dark:text-orange-300 hover:text-white text-sm font-medium flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-600 dark:hover:bg-orange-700 px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md"
                        title="Remove from browse page (hide from marketplace)"
                      >
                        {unpublishing === product.id ? (
                          <>
                            <div className="h-4 w-4 border-2 border-orange-700 dark:border-orange-300 border-t-transparent rounded-full animate-spin"></div>
                            <span>Removing...</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-4 w-4" />
                            <span>Remove from Browse</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                  
                  {/* Standard actions */}
                  <div className="flex gap-2">
                    <Link
                      href={`/dashboard/listings/${product.id}/edit`}
                      className="flex-1 text-primary-600 dark:text-primary-400 hover:text-white text-sm font-medium flex items-center justify-center space-x-2 bg-primary-50 dark:bg-primary-900/20 hover:bg-primary-600 dark:hover:bg-primary-700 px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </Link>
                    <button
                      onClick={() => handleDelete(product.id, product.title)}
                      disabled={deleting === product.id}
                      className="flex-1 text-red-600 dark:text-red-400 hover:text-white text-sm font-medium flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed bg-red-50 dark:bg-red-900/20 hover:bg-red-600 dark:hover:bg-red-700 px-4 py-2 rounded-lg transition-all shadow-sm hover:shadow-md"
                      title="Delete this item permanently"
                    >
                      {deleting === product.id ? (
                        <>
                          <div className="h-4 w-4 border-2 border-red-600 dark:border-red-400 border-t-transparent rounded-full animate-spin"></div>
                          <span>Deleting...</span>
                        </>
                      ) : (
                        <>
                          <Trash2 className="h-4 w-4" />
                          <span>Delete</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

