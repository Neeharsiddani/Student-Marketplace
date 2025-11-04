import { createClient } from '@/lib/supabase/server';
import { EditListingClient } from '@/components/products/EditListingClient';
import { Package, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { ProtectedEdit } from '@/components/dashboard/ProtectedEdit';

export default async function EditListingPage({
  params,
}: {
  params: { id: string };
}) {
  // Fetch categories (no auth needed)
  const supabase = await createClient();
  const { data: categories } = await supabase.from('categories').select('*').order('name');

  return (
    <ProtectedEdit>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <Link
              href="/dashboard/listings"
              className="inline-flex items-center text-gray-600 hover:text-primary-600 mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to My Items
            </Link>
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-primary-600 p-3 rounded-xl">
                <Package className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-800">Edit Item</h1>
                <p className="text-gray-600 mt-1">Update your listing information</p>
              </div>
            </div>
          </div>

          {/* Client-side form that handles auth and data fetching */}
          <EditListingClient productId={params.id} categories={categories || []} />
        </div>
      </div>
    </ProtectedEdit>
  );
}

