'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ShoppingCart, CheckCircle, XCircle } from 'lucide-react';

export function BuyButton({
  productId,
  productTitle,
  productPrice,
  sellerId,
}: {
  productId: string;
  productTitle: string;
  productPrice: number;
  sellerId: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleBuy = async () => {
    setLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError('Please log in to purchase this item');
        router.push('/auth/login');
        setLoading(false);
        return;
      }

      if (user.id === sellerId) {
        setError('You cannot buy your own item');
        setLoading(false);
        return;
      }

      // Check if product is still available
      const { data: product, error: productError } = await supabase
        .from('products')
        .select('status, title')
        .eq('id', productId)
        .single();

      if (productError || !product) {
        setError('Product not found');
        setLoading(false);
        return;
      }

      if (product.status !== 'active') {
        setError('This item is no longer available for purchase');
        setLoading(false);
        return;
      }

      // Mark product as sold
      const { error: updateError } = await supabase
        .from('products')
        .update({
          status: 'sold',
          updated_at: new Date().toISOString(),
        })
        .eq('id', productId)
        .eq('status', 'active'); // Only update if still active

      if (updateError) {
        setError(`Failed to complete purchase: ${updateError.message}`);
        setLoading(false);
        return;
      }

      // Success!
      setSuccess(true);
      setLoading(false);
      
      // Redirect to messages to contact seller
      setTimeout(() => {
        router.push(`/messages?userId=${sellerId}&productId=${productId}`);
        router.refresh();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred');
      setLoading(false);
    }
  };

  const handleConfirmClick = () => {
    setShowConfirm(true);
  };

  const handleCancel = () => {
    setShowConfirm(false);
    setError(null);
  };

  if (success) {
    return (
      <div className="w-full bg-green-50 border-2 border-green-500 text-green-700 py-4 px-4 rounded-xl font-semibold flex items-center justify-center space-x-2">
        <CheckCircle className="h-5 w-5" />
        <span>Purchase Successful! Redirecting to messages...</span>
      </div>
    );
  }

  if (showConfirm && !error) {
    return (
      <div className="w-full space-y-3">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <h3 className="font-semibold text-gray-800 mb-2">Confirm Purchase</h3>
          <p className="text-sm text-gray-700 mb-3">
            You are about to purchase <strong>{productTitle}</strong> for <strong>₹{productPrice.toFixed(2)}</strong>.
          </p>
          <p className="text-xs text-gray-600 mb-4">
            This will mark the item as sold. You'll be redirected to message the seller to complete the transaction.
          </p>
          <div className="flex space-x-2">
            <button
              onClick={handleBuy}
              disabled={loading}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4" />
                  <span>Confirm Purchase</span>
                </>
              )}
            </button>
            <button
              onClick={handleCancel}
              disabled={loading}
              className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-semibold hover:bg-gray-300 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <XCircle className="h-4 w-4" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      <button
        onClick={handleConfirmClick}
        disabled={loading || success}
        className="w-full bg-green-600 text-white py-4 rounded-xl font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
      >
        <ShoppingCart className="h-5 w-5" />
        <span>Buy Now - ₹{productPrice.toFixed(2)}</span>
      </button>
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      <p className="text-xs text-gray-500 text-center">
        Clicking "Buy Now" will mark this item as sold and redirect you to message the seller.
      </p>
    </div>
  );
}


