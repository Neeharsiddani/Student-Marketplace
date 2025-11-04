'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ModerationQueue } from './ModerationQueue';
import { CategoryManagement } from './CategoryManagement';
import { StudentVerification } from './StudentVerification';

export function AdminDashboard({ initialProducts }: { initialProducts: any[] }) {
  const [pendingProducts, setPendingProducts] = useState(initialProducts);
  const [activeTab, setActiveTab] = useState<'products' | 'students' | 'categories'>('products');
  const supabase = createClient();

  const refreshProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('*, seller:profiles!products_seller_id_fkey(full_name), category:categories(*)')
      .eq('status', 'pending_moderation')
      .order('created_at', { ascending: false });

    if (data) {
      setPendingProducts(data);
    }
  };

  useEffect(() => {
    // Use server data immediately, only refresh if needed (on manual refresh or updates)
    // Removed auto-refresh interval to reduce unnecessary load
    // Products will refresh when moderation actions are taken
  }, []);

  return (
    <div className="space-y-8">
      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-md p-2">
        <div className="flex space-x-2">
          <button
            onClick={() => setActiveTab('products')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === 'products'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Product Moderation
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === 'students'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Student Verification
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-colors ${
              activeTab === 'categories'
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Categories
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'products' && (
        <>
          <div className="grid md:grid-cols-1 gap-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-semibold mb-4">Pending Moderation</h2>
              <p className="text-3xl font-bold text-primary-600">
                {pendingProducts.length}
              </p>
            </div>
          </div>
          <ModerationQueue products={pendingProducts} onUpdate={refreshProducts} />
        </>
      )}

      {activeTab === 'students' && <StudentVerification />}

      {activeTab === 'categories' && <CategoryManagement />}
    </div>
  );
}
