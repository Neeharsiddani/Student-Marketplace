'use client';

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useToast } from '@/components/shared/ToastProvider';

export function FavoriteButton({ productId }: { productId: string }) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const supabase = createClient();
  const { showToast } = useToast();

  useEffect(() => {
    if (!user) return;

    const checkFavorite = async () => {
      const { data, error } = await supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('product_id', productId)
        .maybeSingle();

      // If error is 406 or PGRST116, it means no rows found (which is fine)
      if (error && error.code !== 'PGRST116') {
        console.error('Error checking favorite:', error);
      }
      
      setIsFavorite(!!data);
    };

    checkFavorite();
  }, [user, productId, supabase]);

  const toggleFavorite = async () => {
    if (!user) {
      showToast('Please log in to add favorites', 'info');
      return;
    }

    setLoading(true);

    try {
      if (isFavorite) {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('product_id', productId);

        if (error) throw error;
        setIsFavorite(false);
        showToast('Removed from favorites', 'success');
      } else {
        const { error } = await supabase
          .from('favorites')
          .insert({
            user_id: user.id,
            product_id: productId,
          });

        if (error) throw error;
        setIsFavorite(true);
        showToast('Added to favorites', 'success');
      }
    } catch (error: any) {
      showToast(error.message || 'Failed to update favorite', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return null; // Don't show if not logged in
  }

  return (
    <button
      onClick={toggleFavorite}
      disabled={loading}
      className={`p-2 rounded-full transition-colors ${
        isFavorite
          ? 'bg-red-100 text-red-600 hover:bg-red-200'
          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
      } disabled:opacity-50`}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Heart className={`h-5 w-5 ${isFavorite ? 'fill-current' : ''}`} />
    </button>
  );
}

