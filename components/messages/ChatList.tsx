'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { MessageSquare } from 'lucide-react';

export function ChatList({ userId }: { userId: string }) {
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const searchParams = useSearchParams();
  const currentUserId = searchParams.get('userId');

  useEffect(() => {
    const loadConversations = async () => {
      if (!userId) return;

      setLoading(true);
      try {
        // Get all conversations with last message
        const { data: sentMessages } = await supabase
          .from('messages')
          .select('receiver_id, created_at, content, profiles!messages_receiver_id_fkey(full_name, avatar_url)')
          .eq('sender_id', userId)
          .order('created_at', { ascending: false });

        const { data: receivedMessages } = await supabase
          .from('messages')
          .select('sender_id, created_at, content, read_at, profiles!messages_sender_id_fkey(full_name, avatar_url)')
          .eq('receiver_id', userId)
          .order('created_at', { ascending: false });

        // Combine and get latest message for each conversation
        const conversationsMap = new Map();
        
        receivedMessages?.forEach((msg: any) => {
          const otherUserId = msg.sender_id;
          if (!conversationsMap.has(otherUserId)) {
            conversationsMap.set(otherUserId, {
              userId: otherUserId,
              name: msg.profiles?.full_name || 'Unknown',
              avatar: msg.profiles?.avatar_url,
              lastMessage: msg.content,
              lastMessageTime: msg.created_at,
              unread: !msg.read_at,
            });
          }
        });

        sentMessages?.forEach((msg: any) => {
          const otherUserId = msg.receiver_id;
          if (!conversationsMap.has(otherUserId)) {
            conversationsMap.set(otherUserId, {
              userId: otherUserId,
              name: msg.profiles?.full_name || 'Unknown',
              avatar: msg.profiles?.avatar_url,
              lastMessage: msg.content,
              lastMessageTime: msg.created_at,
              unread: false,
            });
          } else {
            // Update if this message is more recent
            const existing = conversationsMap.get(otherUserId);
            if (new Date(msg.created_at) > new Date(existing.lastMessageTime)) {
              existing.lastMessage = msg.content;
              existing.lastMessageTime = msg.created_at;
              existing.unread = false;
            }
          }
        });

        const conversationList = Array.from(conversationsMap.values()).sort(
          (a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()
        );

        setConversations(conversationList);
      } catch (error) {
        console.error('Error loading conversations:', error);
      } finally {
        setLoading(false);
      }
    };

    loadConversations();

    // Refresh conversations periodically
    // Poll every 30 seconds instead of 10 for better performance
    const interval = setInterval(loadConversations, 30000);
    return () => clearInterval(interval);
  }, [userId, supabase]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading conversations...</p>
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="text-center py-8">
          <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No conversations yet</p>
          <p className="text-sm text-gray-500 mt-2">Start a chat from any product page</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md">
      <div className="p-4 border-b border-gray-200">
        <h2 className="font-semibold text-lg">Conversations</h2>
      </div>
      <div className="divide-y divide-gray-200 max-h-[600px] overflow-y-auto">
        {conversations.map((conv) => (
          <Link
            key={conv.userId}
            href={`/messages?userId=${conv.userId}`}
            className={`block p-4 hover:bg-gray-50 transition-colors relative ${
              currentUserId === conv.userId ? 'bg-blue-50' : ''
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className="h-12 w-12 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold flex-shrink-0">
                {conv.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-gray-800 truncate">{conv.name}</p>
                  {conv.unread && (
                    <span className="h-2 w-2 bg-primary-600 rounded-full flex-shrink-0 ml-2"></span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">{conv.lastMessage}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(conv.lastMessageTime).toLocaleDateString()}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
