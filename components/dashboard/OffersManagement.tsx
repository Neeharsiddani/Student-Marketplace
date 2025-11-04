'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/shared/ToastProvider';
import { IndianRupee, Check, X, MessageSquare, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface Offer {
  id: string;
  product_id: string;
  amount: number;
  status: string;
  message: string | null;
  counter_amount: number | null;
  created_at: string;
  updated_at: string;
  product: {
    id: string;
    title: string;
    price: number;
    images: string[];
    seller: { full_name: string | null };
  };
  buyer: { full_name: string | null; email: string | null };
  seller: { full_name: string | null; email: string | null };
}

export function OffersManagement({
  initialIncomingOffers,
  initialOutgoingOffers,
}: {
  initialIncomingOffers: Offer[];
  initialOutgoingOffers: Offer[];
}) {
  const [incomingOffers, setIncomingOffers] = useState(initialIncomingOffers);
  const [outgoingOffers, setOutgoingOffers] = useState(initialOutgoingOffers);
  const [activeTab, setActiveTab] = useState<'incoming' | 'outgoing'>('incoming');
  const [processingId, setProcessingId] = useState<string | null>(null);
  const supabase = createClient();
  const { showToast } = useToast();
  const router = useRouter();

  const handleOfferAction = async (offerId: string, action: 'accept' | 'reject' | 'counter', counterAmount?: number) => {
    setProcessingId(offerId);
    try {
      if (action === 'accept') {
        const offer = incomingOffers.find((o) => o.id === offerId);
        if (!offer) return;

        // Accept the offer and mark product as sold
        const { error: updateError } = await supabase
          .from('offers')
          .update({
            status: 'accepted',
            updated_at: new Date().toISOString(),
          })
          .eq('id', offerId);

        if (updateError) throw updateError;

        // Mark product as sold
        await supabase
          .from('products')
          .update({ status: 'sold', updated_at: new Date().toISOString() })
          .eq('id', offer.product_id);

        // Get buyer ID from offer
        const { data: offerData } = await supabase
          .from('offers')
          .select('buyer_id')
          .eq('id', offerId)
          .single();

        if (offerData?.buyer_id) {
          // Create notification for buyer
          await supabase.from('notifications').insert({
            user_id: offerData.buyer_id,
            type: 'offer_response',
            title: 'Offer Accepted!',
            message: `Your offer of ₹${offer.amount.toFixed(2)} for "${offer.product.title}" has been accepted!`,
            link: `/products/${offer.product_id}`,
          });
        }

        showToast('Offer accepted! Product marked as sold.', 'success');
      } else if (action === 'reject') {
        const { error } = await supabase
          .from('offers')
          .update({
            status: 'rejected',
            updated_at: new Date().toISOString(),
          })
          .eq('id', offerId);

        if (error) throw error;
        showToast('Offer rejected', 'success');
      } else if (action === 'counter' && counterAmount) {
        const { error } = await supabase
          .from('offers')
          .update({
            status: 'counter_offer',
            counter_amount: counterAmount,
            updated_at: new Date().toISOString(),
          })
          .eq('id', offerId);

        if (error) throw error;
        showToast('Counter offer sent!', 'success');
      }

      // Refresh offers
      router.refresh();
    } catch (error: any) {
      console.error('Error processing offer:', error);
      showToast(error.message || 'Failed to process offer', 'error');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'counter_offer':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div>
      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md p-2 mb-6">
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === 'incoming'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Incoming Offers ({incomingOffers.length})
          </button>
          <button
            onClick={() => setActiveTab('outgoing')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === 'outgoing'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            My Offers ({outgoingOffers.length})
          </button>
        </div>
      </div>

      {/* Offers List */}
      <div className="space-y-4">
        {activeTab === 'incoming' ? (
          incomingOffers.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No incoming offers</p>
            </div>
          ) : (
            incomingOffers.map((offer) => (
              <div key={offer.id} className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <Link
                      href={`/products/${offer.product_id}`}
                      className="text-xl font-semibold text-gray-900 hover:text-primary-600 mb-2"
                    >
                      {offer.product.title}
                    </Link>
                    <p className="text-gray-600 text-sm">From: {offer.buyer?.full_name || 'Anonymous'}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(offer.status)}`}>
                    {offer.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">List Price</p>
                    <p className="text-lg font-semibold text-gray-900">₹{offer.product.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Offer Amount</p>
                    <p className="text-lg font-semibold text-primary-600">₹{offer.amount.toFixed(2)}</p>
                  </div>
                </div>

                {offer.message && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">{offer.message}</p>
                  </div>
                )}

                {offer.status === 'pending' && (
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleOfferAction(offer.id, 'accept')}
                      disabled={processingId === offer.id}
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                    >
                      <Check className="h-4 w-4" />
                      <span>Accept</span>
                    </button>
                    <button
                      onClick={() => handleOfferAction(offer.id, 'reject')}
                      disabled={processingId === offer.id}
                      className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                    >
                      <X className="h-4 w-4" />
                      <span>Reject</span>
                    </button>
                    <Link
                      href={`/messages?userId=${offer.buyer?.email}&productId=${offer.product_id}`}
                      className="px-4 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors flex items-center space-x-2"
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Message</span>
                    </Link>
                  </div>
                )}

                {offer.status === 'counter_offer' && offer.counter_amount && (
                  <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                    <p className="text-sm font-semibold text-yellow-800">
                      Counter offer: ₹{offer.counter_amount.toFixed(2)}
                    </p>
                  </div>
                )}

                <p className="text-xs text-gray-500 mt-4">
                  <Clock className="h-3 w-3 inline mr-1" />
                  {new Date(offer.created_at).toLocaleString()}
                </p>
              </div>
            ))
          )
        ) : (
          outgoingOffers.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
              <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">You haven't made any offers yet</p>
            </div>
          ) : (
            outgoingOffers.map((offer) => (
              <div key={offer.id} className="bg-white rounded-xl shadow-md p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <Link
                      href={`/products/${offer.product_id}`}
                      className="text-xl font-semibold text-gray-900 hover:text-primary-600 mb-2"
                    >
                      {offer.product.title}
                    </Link>
                    <p className="text-gray-600 text-sm">To: {offer.seller?.full_name || 'Seller'}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(offer.status)}`}>
                    {offer.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">List Price</p>
                    <p className="text-lg font-semibold text-gray-900">₹{offer.product.price.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Your Offer</p>
                    <p className="text-lg font-semibold text-primary-600">₹{offer.amount.toFixed(2)}</p>
                  </div>
                </div>

                {offer.status === 'counter_offer' && offer.counter_amount && (
                  <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                    <p className="text-sm font-semibold text-yellow-800">
                      Seller countered: ₹{offer.counter_amount.toFixed(2)}
                    </p>
                  </div>
                )}

                <p className="text-xs text-gray-500 mt-4">
                  <Clock className="h-3 w-3 inline mr-1" />
                  {new Date(offer.created_at).toLocaleString()}
                </p>
              </div>
            ))
          )
        )}
      </div>
    </div>
  );
}

