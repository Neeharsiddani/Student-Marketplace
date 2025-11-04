'use client';

import { useState } from 'react';
import { Copy } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useToast } from '@/components/shared/ToastProvider';
import { useAuth } from '@/components/providers/AuthProvider';

export function DuplicateListingButton({ productId }: { productId: string }) {
  const [duplicating, setDuplicating] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const { showToast } = useToast();
  const { user } = useAuth();

  const handleDuplicate = async () => {
    if (!user) {
      showToast('Please log in to duplicate listings', 'error');
      return;
    }

    setDuplicating(true);
    try {
      // Fetch the original product
      const { data: originalProduct, error: fetchError } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (fetchError || !originalProduct) {
        throw new Error('Failed to fetch original listing');
      }

      // Create a new product based on the original (excluding id, timestamps, status)
      const { title, description, price, images, condition, category_id, reason_for_selling } = originalProduct;
      
      const { data: newProduct, error: createError } = await supabase
        .from('products')
        .insert({
          title: `${title} (Copy)`,
          description,
          price,
          images, // Images are URLs, safe to copy
          condition,
          category_id,
          reason_for_selling,
          seller_id: user.id,
          status: 'pending_moderation', // Start as pending like new listings
        })
        .select('id')
        .single();

      if (createError) {
        throw createError;
      }

      // Navigate to edit page for the new listing
      router.push(`/dashboard/listings/${newProduct.id}/edit`);
      showToast('Listing duplicated! You can now edit and publish it.', 'success');
    } catch (error: any) {
      console.error('Error duplicating listing:', error);
      showToast(error.message || 'Failed to duplicate listing', 'error');
    } finally {
      setDuplicating(false);
    }
  };

  return (
    <button
      onClick={handleDuplicate}
      disabled={duplicating}
      className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      title="Duplicate this listing"
    >
      <Copy className="h-4 w-4" />
      <span>{duplicating ? 'Duplicating...' : 'Duplicate'}</span>
    </button>
  );
}


