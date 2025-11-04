import { createClient } from '@/lib/supabase/server';
import { ProtectedProfile } from '@/components/dashboard/ProtectedProfile';
import { FavoriteListings } from '@/components/dashboard/FavoriteListings';

export default async function FavoritesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let favoriteProducts: any[] = [];

  if (user) {
    const { data } = await supabase
      .from('favorites')
      .select('product_id')
      .eq('user_id', user.id);

    if (data && data.length > 0) {
      const productIds = data.map((f) => f.product_id);
      const { data: products } = await supabase
        .from('products')
        .select('*, seller:profiles!products_seller_id_fkey(full_name, avatar_url), category:categories(*)')
        .in('id', productIds)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      favoriteProducts = products || [];
    }
  }

  return (
    <ProtectedProfile>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">My Favorites</h1>
        <FavoriteListings initialProducts={favoriteProducts} />
      </div>
    </ProtectedProfile>
  );
}


