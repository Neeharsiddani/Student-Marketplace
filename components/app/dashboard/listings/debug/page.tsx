import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

// Debug page to check what's in the database
export default async function DebugListingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/auth/login');
  }

  // Get all products for this user
  const { data: allProducts, error } = await supabase
    .from('products')
    .select('id, title, seller_id, status, created_at')
    .eq('seller_id', user.id)
    .order('created_at', { ascending: false });

  // Get user info
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, full_name')
    .eq('id', user.id)
    .single();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Debug: My Listings</h1>
      
      <div className="bg-gray-100 p-4 rounded mb-4">
        <h2 className="font-semibold mb-2">User Info:</h2>
        <pre className="text-sm overflow-auto">
          {JSON.stringify({ userId: user.id, email: user.email, profile: profile }, null, 2)}
        </pre>
      </div>

      <div className="bg-gray-100 p-4 rounded mb-4">
        <h2 className="font-semibold mb-2">Database Query:</h2>
        <pre className="text-sm">
          {`SELECT * FROM products WHERE seller_id = '${user.id}' ORDER BY created_at DESC`}
        </pre>
      </div>

      <div className="bg-gray-100 p-4 rounded mb-4">
        <h2 className="font-semibold mb-2">Query Error:</h2>
        <pre className="text-sm text-red-600">
          {error ? JSON.stringify(error, null, 2) : 'None'}
        </pre>
      </div>

      <div className="bg-gray-100 p-4 rounded">
        <h2 className="font-semibold mb-2">Products Found ({allProducts?.length || 0}):</h2>
        <pre className="text-sm overflow-auto max-h-96">
          {JSON.stringify(allProducts, null, 2)}
        </pre>
      </div>

      <a href="/dashboard/listings" className="mt-4 inline-block text-primary-600 hover:underline">
        ← Back to My Listings
      </a>
    </div>
  );
}


