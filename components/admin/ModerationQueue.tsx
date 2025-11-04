'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { CheckCircle, XCircle, Trash2 } from 'lucide-react';
import { SafeImage } from '@/components/shared/SafeImage';

type Product = {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
  seller: { full_name: string | null };
  category: { name: string };
};

export function ModerationQueue({
  products,
  onUpdate,
}: {
  products: Product[];
  onUpdate?: () => void;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [processing, setProcessing] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleModeration = async (
    productId: string,
    action: 'approve' | 'reject' | 'delete'
  ) => {
    setProcessing(productId);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    // Update product status
    const newStatus =
      action === 'approve' ? 'active' : action === 'reject' ? 'pending_moderation' : 'deleted';

    const { error: productError } = await supabase
      .from('products')
      .update({ status: newStatus })
      .eq('id', productId);

    if (productError) {
      console.error('Error updating product:', productError);
      setProcessing(null);
      return;
    }

    // Log moderation action
    await supabase.from('admin_moderation').insert({
      product_id: productId,
      admin_id: user.id,
      action,
    });

    setProcessing(null);
    setSuccess(
      action === 'approve'
        ? 'Product approved and is now visible on the marketplace!'
        : action === 'reject'
        ? 'Product rejected'
        : 'Product deleted'
    );

    // Refresh the list
    if (onUpdate) {
      onUpdate();
    } else {
      router.refresh();
    }

    // Clear success message after 3 seconds
    setTimeout(() => setSuccess(null), 3000);
  };

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-md p-12 text-center">
        <p className="text-gray-600">No products pending moderation</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-2xl font-semibold">Products Pending Moderation</h2>
      </div>

      {success && (
        <div className="mx-6 mt-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {success}
        </div>
      )}
      <div className="divide-y divide-gray-200">
        {products.map((product) => (
          <div key={product.id} className="p-6">
            <div className="flex gap-6">
              {product.images && product.images.length > 0 && (
                <div className="relative h-24 w-24 flex-shrink-0 bg-gray-200 rounded-lg overflow-hidden">
                  <SafeImage
                    src={product.images[0]}
                    alt={product.title}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{product.title}</h3>
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{product.description}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>₹{typeof product.price === 'number' ? product.price.toFixed(2) : parseFloat(product.price || '0').toFixed(2)}</span>
                  <span>•</span>
                  <span>{product.category.name}</span>
                  <span>•</span>
                  <span>By {product.seller?.full_name || 'Unknown'}</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleModeration(product.id, 'approve')}
                  disabled={processing === product.id}
                  className="bg-green-600 text-white p-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  title="Approve"
                >
                  <CheckCircle className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleModeration(product.id, 'reject')}
                  disabled={processing === product.id}
                  className="bg-yellow-600 text-white p-2 rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50"
                  title="Reject"
                >
                  <XCircle className="h-5 w-5" />
                </button>
                <button
                  onClick={() => handleModeration(product.id, 'delete')}
                  disabled={processing === product.id}
                  className="bg-red-600 text-white p-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  title="Delete"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
