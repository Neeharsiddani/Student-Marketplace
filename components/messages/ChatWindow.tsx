'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { Send, IndianRupee, Tag, Handshake, Package, ExternalLink } from 'lucide-react';
import { SafeImage } from '@/components/shared/SafeImage';
import { useToast } from '@/components/shared/ToastProvider';

export function ChatWindow({ receiverId, productId }: { receiverId: string; productId?: string }) {
  const supabase = createClient();
  const { user } = useAuth();
  const router = useRouter();
  const { showToast } = useToast();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [receiverInfo, setReceiverInfo] = useState<{ name: string } | null>(null);
  const [productInfo, setProductInfo] = useState<any>(null);
  const [showOfferForm, setShowOfferForm] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !receiverId) return;

    loadMessages();

    // Subscribe to new messages from both directions
    const channel = supabase
      .channel(`chat:${user.id}:${receiverId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `or(sender_id.eq.${user.id},receiver_id.eq.${user.id})`,
        },
        () => {
          loadMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, receiverId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async () => {
    if (!user) return;

    // Get receiver info
    const { data: receiverData } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', receiverId)
      .single();

    if (receiverData) {
      setReceiverInfo({ name: receiverData.full_name || 'User' });
    }

    // Load product info if productId is provided
    if (productId) {
      const { data: productData } = await supabase
        .from('products')
        .select('*, seller:profiles!products_seller_id_fkey(id, full_name), category:categories(name, icon)')
        .eq('id', productId)
        .single();
      
      if (productData) {
        setProductInfo(productData);
      }
    }

    // Get messages
    const { data } = await supabase
      .from('messages')
      .select('*, sender:profiles!messages_sender_id_fkey(full_name)')
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${receiverId}),and(sender_id.eq.${receiverId},receiver_id.eq.${user.id})`)
      .order('created_at', { ascending: true });

    if (data) {
      setMessages(data);
      
      // Mark received messages as read
      const unreadIds = data
        .filter((msg) => msg.receiver_id === user.id && !msg.read_at)
        .map((msg) => msg.id);
      
      if (unreadIds.length > 0) {
        await supabase
          .from('messages')
          .update({ read_at: new Date().toISOString() })
          .in('id', unreadIds);
      }
    }
    setLoading(false);
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    setSending(true);

    const { error } = await supabase.from('messages').insert({
      sender_id: user.id,
      receiver_id: receiverId,
      product_id: productId || null,
      content: newMessage.trim(),
    });

    if (!error) {
      setNewMessage('');
      loadMessages();
    } else {
      showToast('Failed to send message', 'error');
    }

    setSending(false);
  };

  const handleQuickMessage = (message: string) => {
    setNewMessage(message);
  };

  const handleMakeOffer = async () => {
    if (!productInfo || !user || !offerAmount) return;

    const amount = parseFloat(offerAmount);
    if (isNaN(amount) || amount <= 0) {
      showToast('Please enter a valid offer amount', 'error');
      return;
    }

    if (amount >= productInfo.price) {
      showToast('Offer amount must be less than the listed price', 'error');
      return;
    }

    try {
      const { error } = await supabase
        .from('offers')
        .insert({
          product_id: productInfo.id,
          buyer_id: user.id,
          seller_id: productInfo.seller_id,
          amount: amount,
          status: 'pending',
        });

      if (error) throw error;

      // Send a message about the offer
      await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: receiverId,
        product_id: productId || null,
        content: `I'd like to make an offer of ₹${amount.toFixed(2)} for "${productInfo.title}".`,
      });

      // Create notification for seller
      await supabase.from('notifications').insert({
        user_id: productInfo.seller_id,
        type: 'offer',
        title: 'New Offer Received',
        message: `${user.email || 'A buyer'} made an offer of ₹${amount.toFixed(2)} for "${productInfo.title}"`,
        link: `/dashboard/offers`,
      });

      showToast('Offer sent! The seller will be notified.', 'success');
      setShowOfferForm(false);
      setOfferAmount('');
      loadMessages();
    } catch (error: any) {
      console.error('Error creating offer:', error);
      showToast(error.message || 'Failed to send offer', 'error');
    }
  };

  const quickMessages = [
    "Hi, is this still available?",
    "Can you tell me more about the condition?",
    "Would you accept ₹",
    "Can we negotiate the price?",
    "Where can I pick it up?",
  ];

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <p className="text-gray-600">Loading messages...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md flex flex-col h-[600px]">
      <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-purple-50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">
              Chat with {receiverInfo?.name || 'User'}
            </h3>
            {productId && productInfo && (
              <div className="flex items-center space-x-2 mt-1">
                <Package className="h-4 w-4 text-gray-600" />
                <p className="text-sm text-gray-600">About: {productInfo.title}</p>
              </div>
            )}
          </div>
          {productId && (
            <a
              href={`/products/${productId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 hover:text-primary-700 flex items-center space-x-1 text-sm"
            >
              <ExternalLink className="h-4 w-4" />
              <span>View Product</span>
            </a>
          )}
        </div>
      </div>

      {/* Product Info Card (for buyers) */}
      {productInfo && user?.id !== productInfo.seller_id && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-4">
            {productInfo.images && productInfo.images.length > 0 && (
              <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                <SafeImage
                  src={productInfo.images[0]}
                  alt={productInfo.title}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-gray-900 truncate">{productInfo.title}</h4>
              <div className="flex items-center space-x-2 mt-1">
                <IndianRupee className="h-4 w-4 text-primary-600" />
                <span className="text-lg font-bold text-primary-600">{productInfo.price.toFixed(2)}</span>
              </div>
            </div>
            {!showOfferForm && (
              <button
                onClick={() => setShowOfferForm(true)}
                className="bg-yellow-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-yellow-700 transition-colors flex items-center space-x-2 flex-shrink-0"
              >
                <Handshake className="h-4 w-4" />
                <span>Make Offer</span>
              </button>
            )}
          </div>

          {/* Offer Form */}
          {showOfferForm && (
            <div className="mt-4 p-4 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center space-x-2 mb-3">
                <IndianRupee className="h-5 w-5 text-gray-600" />
                <input
                  type="number"
                  value={offerAmount}
                  onChange={(e) => setOfferAmount(e.target.value)}
                  placeholder={`Max: ${productInfo.price.toFixed(2)}`}
                  max={productInfo.price}
                  step="0.01"
                  min="0.01"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-800 bg-white"
                />
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleMakeOffer}
                  className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
                >
                  Send Offer
                </button>
                <button
                  onClick={() => {
                    setShowOfferForm(false);
                    setOfferAmount('');
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender_id === user?.id ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-3 ${
                message.sender_id === user?.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <p className="text-xs mt-1 opacity-70">
                {new Date(message.created_at).toLocaleTimeString()}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Message Templates */}
      {productInfo && user?.id !== productInfo.seller_id && quickMessages.length > 0 && (
        <div className="px-4 py-2 border-t border-gray-200 bg-gray-50">
          <p className="text-xs text-gray-600 mb-2">Quick messages:</p>
          <div className="flex flex-wrap gap-2">
            {quickMessages.map((msg, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickMessage(msg)}
                className="text-xs bg-white border border-gray-300 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {msg}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={sendMessage} className="p-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message or make an offer..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-800 bg-white"
          />
          <button
            type="submit"
            disabled={sending || !newMessage.trim()}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50 flex items-center space-x-2"
          >
            <Send className="h-5 w-5" />
            <span>Send</span>
          </button>
        </div>
      </form>
    </div>
  );
}
