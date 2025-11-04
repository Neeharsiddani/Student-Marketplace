import { ProtectedMessages } from '@/components/messages/ProtectedMessages';
import { MessagesClient } from '@/components/messages/MessagesClient';

export default function MessagesPage({
  searchParams,
}: {
  searchParams: { userId?: string; productId?: string };
}) {
  return (
    <ProtectedMessages>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Messages</h1>
        <MessagesClient userId={searchParams.userId} productId={searchParams.productId} />
      </div>
    </ProtectedMessages>
  );
}
