'use client';

import { ChatList } from './ChatList';
import { ChatWindow } from './ChatWindow';
import { useAuth } from '@/components/providers/AuthProvider';

export function MessagesClient({
  userId,
  productId,
}: {
  userId?: string;
  productId?: string;
}) {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      <div className="md:col-span-1">
        <ChatList userId={user.id} />
      </div>
      <div className="md:col-span-2">
        {userId ? (
          <ChatWindow receiverId={userId} productId={productId} />
        ) : (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <p className="text-gray-600">Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}


