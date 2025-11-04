import { createClient } from '@/lib/supabase/server';
import { ProtectedListings } from '@/components/dashboard/ProtectedListings';
import { ClientListings } from '@/components/dashboard/ClientListings';

export default async function ListingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get products if user exists, otherwise empty array
  // Include all statuses so user can see pending items too
  let products: any[] = [];
  let productsError = null;

  if (user) {
    // Fetch products for this user - no status filter so they see all their listings
    const { data, error } = await supabase
      .from('products')
      .select('*, category:categories(*)')
      .eq('seller_id', user.id)
      .order('created_at', { ascending: false });

    products = data || [];
    productsError = error;
  }

  return (
    <ProtectedListings>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {productsError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            <p className="font-semibold">Error loading listings:</p>
            <p className="text-sm">{productsError.message}</p>
          </div>
        )}
        <ClientListings serverProducts={products} />
      </div>
    </ProtectedListings>
  );
}
