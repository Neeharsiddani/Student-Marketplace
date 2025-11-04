'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, TrendingDown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/shared/ToastProvider';
import Link from 'next/link';

export function PriceDropAlert({ productId, currentPrice }: { productId: string; currentPrice: number }) {
  const [isWatching, setIsWatching] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const supabase = createClient();
  const { showToast } = useToast();

  useEffect(() => {
    if (user) {
      checkWatchStatus();
    }
  }, [user, productId]);

  const checkWatchStatus = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('favorites')
        .select('id, watching_price')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .maybeSingle();

      // If favorite exists, check if watching_price is set (may not exist in schema yet)
      setIsWatching(data ? (data.watching_price === true) : false);
    } catch (error) {
      // Not watching or not favorited
      setIsWatching(false);
    }
  };

  const toggleWatch = async () => {
    if (!user) {
      showToast('Please log in to get price alerts', 'error');
      return;
    }

    setLoading(true);
    try {
      // Check if already favorited
      const { data: favorite } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .single();

      if (favorite) {
        // Update existing favorite (only if watching_price column exists)
        const updateData: any = {};
        try {
          updateData.watching_price = !isWatching;
          const { error } = await supabase
            .from('favorites')
            .update(updateData)
            .eq('id', favorite.id);

          if (error) throw error;
        } catch (updateError: any) {
          // If column doesn't exist, just show message
          if (updateError.code === '42703') {
            showToast('Price alerts feature coming soon!', 'info');
            return;
          }
          throw updateError;
        }
      } else {
        // Create favorite (with price watch if column exists)
        const insertData: any = {
          user_id: user.id,
          product_id: productId,
        };
        
        try {
          insertData.watching_price = true;
          const { error } = await supabase
            .from('favorites')
            .insert(insertData);

          if (error) {
            // If column doesn't exist, insert without it
            if (error.code === '42703') {
              delete insertData.watching_price;
              const { error: retryError } = await supabase
                .from('favorites')
                .insert(insertData);
              if (retryError) throw retryError;
              showToast('Added to favorites', 'success');
              setIsWatching(false);
              return;
            }
            throw error;
          }
          showToast('Added to favorites with price alerts enabled', 'success');
        } catch (insertError: any) {
          if (insertError.code === '42703') {
            delete insertData.watching_price;
            const { error: retryError } = await supabase
              .from('favorites')
              .insert(insertData);
            if (retryError) throw retryError;
            showToast('Added to favorites', 'success');
            setIsWatching(false);
            return;
          }
          throw insertError;
        }
      }

      setIsWatching(!isWatching);
      showToast(
        isWatching
          ? 'Price alerts disabled'
          : 'You\'ll be notified when the price drops',
        'success'
      );
    } catch (error: any) {
      console.error('Error toggling price watch:', error);
      showToast(error.message || 'Failed to update price alerts', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <button
      onClick={toggleWatch}
      disabled={loading}
      className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        isWatching
          ? 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 hover:bg-yellow-200 dark:hover:bg-yellow-900/30'
          : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
      title={isWatching ? 'Stop watching for price drops' : 'Get notified when price drops'}
    >
      {isWatching ? (
        <>
          <Bell className="h-4 w-4" />
          <span>Watching Price</span>
        </>
      ) : (
        <>
          <BellOff className="h-4 w-4" />
          <span>Watch Price</span>
        </>
      )}
    </button>
  );
}

