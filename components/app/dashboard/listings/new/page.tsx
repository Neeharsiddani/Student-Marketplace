import { createClient } from '@/lib/supabase/server';
import { ProductForm } from '@/components/products/ProductForm';
import { Package, Tag } from 'lucide-react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProtectedNewListing } from '@/components/dashboard/ProtectedNewListing';

export default async function NewListingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: categories } = await supabase.from('categories').select('*').order('name');

  return (
    <ProtectedNewListing>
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
                <h1 className="text-4xl font-bold text-gray-800">Sell New Item</h1>
                <p className="text-gray-600 mt-1">List your item and reach thousands of students</p>
              </div>
            </div>
          </div>

          {/* Tips Card */}
          <div className="bg-gradient-to-r from-primary-50 to-purple-50 border border-primary-200 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
              <Tag className="h-5 w-5 mr-2 text-primary-600" />
              Tips for a Great Listing
            </h3>
            <ul className="grid md:grid-cols-2 gap-2 text-sm text-gray-700">
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                <span>Use clear, high-quality photos from multiple angles</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                <span>Write a detailed description including any defects</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                <span>Set a fair, competitive price</span>
              </li>
              <li className="flex items-start">
                <span className="text-primary-600 mr-2">•</span>
                <span>Choose the correct category for better visibility</span>
              </li>
            </ul>
          </div>

          {/* Form */}
          <ProductForm categories={categories || []} />
        </div>
      </div>
    </ProtectedNewListing>
  );
}
