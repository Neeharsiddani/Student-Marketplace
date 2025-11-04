'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import { BuyButton } from './BuyButton';
import { MessageButton } from './MessageButton';

export function ProductActions({
  productId,
  productTitle,
  productPrice,
  sellerId,
  sellerName,
}: {
  productId: string;
  productTitle: string;
  productPrice: number;
  sellerId: string;
  sellerName: string;
}) {
  const { user, loading } = useAuth();

  // Check if user is the seller
  const isSeller = user && user.id === sellerId;

  if (loading) {
    return (
      <div className="pt-2 space-y-3">
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-600 mx-auto mb-2"></div>
          <p className="text-sm text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="pt-2 space-y-3">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
          <p className="text-sm text-gray-700 mb-3">
            Please <a href="/auth/login" className="text-primary-600 font-semibold hover:underline">log in</a> to purchase or message the seller.
          </p>
        </div>
      </div>
    );
  }

  // Don't show buy button if user is the seller
  if (isSeller) {
    return (
      <div className="pt-2 space-y-3">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <p className="text-sm text-gray-700">
            This is your own listing. You can edit or delete it from <a href="/dashboard/listings" className="text-primary-600 font-semibold hover:underline">My Listings</a>.
          </p>
        </div>
      </div>
    );
  }

  // Show Buy and Message buttons for logged-in users viewing other people's products
  return (
    <div className="pt-2 space-y-3">
      <BuyButton
        productId={productId}
        productTitle={productTitle}
        productPrice={productPrice}
        sellerId={sellerId}
      />
      <MessageButton
        productId={productId}
        sellerId={sellerId}
        sellerName={sellerName}
      />
    </div>
  );
}

