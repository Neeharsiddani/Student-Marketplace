'use client';

import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';

export function MessageButton({
  productId,
  sellerId,
  sellerName,
}: {
  productId: string;
  sellerId: string;
  sellerName: string;
}) {
  const router = useRouter();

  const handleMessage = () => {
    router.push(`/messages?userId=${sellerId}&productId=${productId}`);
  };

  return (
    <button
      onClick={handleMessage}
      className="w-full bg-primary-600 text-white py-4 rounded-xl font-semibold hover:bg-primary-700 transition-colors flex items-center justify-center space-x-2"
    >
      <MessageCircle className="h-5 w-5" />
      <span>Message Seller</span>
    </button>
  );
}

