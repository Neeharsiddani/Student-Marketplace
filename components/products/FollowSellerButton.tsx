'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/shared/ToastProvider';
import { UserPlus, UserCheck } from 'lucide-react';

export function FollowSellerButton({ sellerId }: { sellerId: string }) {
  const { user } = useAuth();
  const supabase = createClient();
  const { showToast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && sellerId) {
      checkFollowStatus();
    }
  }, [user, sellerId]);

  const checkFollowStatus = async () => {
    if (!user || user.id === sellerId) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('follows')
        .select('id')
        .eq('follower_id', user.id)
        .eq('following_id', sellerId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setIsFollowing(!!data);
    } catch (error: any) {
      console.error('Error checking follow status:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFollow = async () => {
    if (!user) {
      showToast('Please log in to follow sellers', 'info');
      return;
    }

    if (user.id === sellerId) {
      showToast("You can't follow yourself", 'info');
      return;
    }

    setLoading(true);
    try {
      if (isFollowing) {
        // Unfollow
        const { error } = await supabase
          .from('follows')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', sellerId);

        if (error) throw error;
        setIsFollowing(false);
        showToast('Unfollowed seller', 'success');
      } else {
        // Follow
        const { error } = await supabase
          .from('follows')
          .insert({
            follower_id: user.id,
            following_id: sellerId,
          });

        if (error) throw error;
        setIsFollowing(true);
        showToast('Following seller! You\'ll be notified of new listings', 'success');
      }
    } catch (error: any) {
      console.error('Error toggling follow:', error);
      showToast(error.message || 'Failed to update follow status', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.id === sellerId || loading) {
    return null;
  }

  return (
    <button
      onClick={toggleFollow}
      disabled={loading}
      className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
        isFollowing
          ? 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-slate-600'
          : 'bg-primary-600 text-white hover:bg-primary-700'
      }`}
    >
      {isFollowing ? (
        <>
          <UserCheck className="h-4 w-4" />
          <span>Following</span>
        </>
      ) : (
        <>
          <UserPlus className="h-4 w-4" />
          <span>Follow Seller</span>
        </>
      )}
    </button>
  );
}


