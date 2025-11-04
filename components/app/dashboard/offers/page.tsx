import { createClient } from '@/lib/supabase/server';
import { ProtectedProfile } from '@/components/dashboard/ProtectedProfile';
import { OffersManagement } from '@/components/dashboard/OffersManagement';

export default async function OffersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let incomingOffers: any[] = [];
  let outgoingOffers: any[] = [];

  if (user) {
    // Run both queries in parallel for faster loading
    const [incomingResult, outgoingResult] = await Promise.all([
      supabase
        .from('offers')
        .select('*, product:products(*, seller:profiles!products_seller_id_fkey(full_name)), buyer:profiles!offers_buyer_id_fkey(full_name, email), seller:profiles!offers_seller_id_fkey(full_name)')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('offers')
        .select('*, product:products(*, seller:profiles!products_seller_id_fkey(full_name)), buyer:profiles!offers_buyer_id_fkey(full_name), seller:profiles!offers_seller_id_fkey(full_name, email)')
        .eq('buyer_id', user.id)
        .order('created_at', { ascending: false })
    ]);

    incomingOffers = incomingResult.data || [];
    outgoingOffers = outgoingResult.data || [];
  }

  return (
    <ProtectedProfile>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Offers</h1>
        <OffersManagement
          initialIncomingOffers={incomingOffers}
          initialOutgoingOffers={outgoingOffers}
        />
      </div>
    </ProtectedProfile>
  );
}

