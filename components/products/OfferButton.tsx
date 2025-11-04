'use client';

import { useState } from 'react';
import { IndianRupee, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/shared/ToastProvider';

export function OfferButton({
  productId,
  productPrice,
  sellerId,
}: {
  productId: string;
  productPrice: number;
  sellerId: string;
}) {
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const supabase = createClient();
  const { showToast } = useToast();

  if (!user || user.id === sellerId) {
    return null; // Don't show for own products or guests
  }

  const handleSubmitOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const amount = parseFloat(offerAmount);
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid offer amount', 'error');
      return;
    }

    if (amount >= productPrice) {
      showToast('Offer amount must be less than the listed price', 'error');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('offers')
        .insert({
          product_id: productId,
          buyer_id: user.id,
          seller_id: sellerId,
          amount: amount,
          message: offerMessage || null,
          status: 'pending',
        });

      if (error) throw error;

      showToast('Offer submitted successfully! The seller will be notified.', 'success');
      setShowOfferForm(false);
      setOfferAmount('');
      setOfferMessage('');
    } catch (error: any) {
      console.error('Error submitting offer:', error);
      showToast(error.message || 'Failed to submit offer', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!showOfferForm) {
    return (
      <button
        onClick={() => setShowOfferForm(true)}
        className="w-full bg-yellow-600 text-white py-3 rounded-xl font-semibold hover:bg-yellow-700 transition-colors flex items-center justify-center space-x-2"
      >
        <IndianRupee className="h-5 w-5" />
        <span>Make an Offer</span>
      </button>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Make an Offer</h3>
      <form onSubmit={handleSubmitOffer} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Offer Amount (₹)
          </label>
          <div className="relative">
            <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="number"
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
              placeholder={`Max: ${productPrice.toFixed(2)}`}
              max={productPrice}
              step="0.01"
              min="0.01"
              required
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-800 bg-white"
            />
          </div>
          <p className="text-xs text-gray-500 mt-1">
            List price: ₹{productPrice.toFixed(2)}
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message (Optional)
          </label>
          <textarea
            value={offerMessage}
            onChange={(e) => setOfferMessage(e.target.value)}
            placeholder="Add a message to the seller..."
            rows={3}
            maxLength={500}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-800 bg-white"
          />
        </div>
        <div className="flex space-x-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            <Send className="h-4 w-4" />
            <span>{loading ? 'Submitting...' : 'Submit Offer'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowOfferForm(false);
              setOfferAmount('');
              setOfferMessage('');
            }}
            className="px-4 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}


