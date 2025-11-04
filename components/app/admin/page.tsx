import { createClient } from '@/lib/supabase/server';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { ProtectedAdmin } from '@/components/admin/ProtectedAdmin';

export default async function AdminPage() {
  // Fetch pending products for display
  const supabase = await createClient();
  const { data: pendingProducts } = await supabase
    .from('products')
    .select('*, seller:profiles!products_seller_id_fkey(full_name), category:categories(*)')
    .eq('status', 'pending_moderation')
    .order('created_at', { ascending: false });

  return (
    <ProtectedAdmin>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Admin Portal</h1>
        <AdminDashboard initialProducts={pendingProducts || []} />
      </div>
    </ProtectedAdmin>
  );
}
