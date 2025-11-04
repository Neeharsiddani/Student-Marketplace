'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { UserCheck, Package, Eye, ArrowRight } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import { SafeImage } from '@/components/shared/SafeImage';
import Link from 'next/link';
import { FollowSellerButton } from '@/components/products/FollowSellerButton';

type FollowingSeller = {
  id: string;
  full_name: string | null;
  student_id: string | null;
  avatar_url: string | null;
  verified_student: boolean | null;
  newListingsCount: number;
  newListings: Array<{
    id: string;
    title: string;
    price: number;
    images: string[];
    created_at: string;
  }>;
};

export default function FollowingPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const router = useRouter();
  const { showToast } = useToast();
  const [following, setFollowing] = useState<FollowingSeller[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadFollowing();
    } else {
      router.push('/auth/login');
    }
  }, [user]);

  const loadFollowing = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Get all sellers user is following
      const { data: follows, error: followsError } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user.id);

      if (followsError) throw followsError;

      if (!follows || follows.length === 0) {
        setFollowing([]);
        setLoading(false);
        return;
      }

      const sellerIds = follows.map(f => f.following_id);

      // Calculate date once
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      // Run seller profiles and listings queries in parallel for faster loading
      const [sellersResult, listingsResult] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, full_name, student_id, avatar_url, verified_student')
          .in('id', sellerIds),
        supabase
          .from('products')
          .select('id, title, price, images, created_at, seller_id')
          .in('seller_id', sellerIds)
          .eq('status', 'active')
          .gte('created_at', sevenDaysAgo.toISOString())
          .order('created_at', { ascending: false })
      ]);

      if (sellersResult.error) throw sellersResult.error;
      if (listingsResult.error) throw listingsResult.error;

      const sellers = sellersResult.data;
      const newListings = listingsResult.data;

      // Combine data
      const sellersWithListings = (sellers || []).map(seller => {
        const sellerListings = newListings?.filter(l => l.seller_id === seller.id) || [];
        return {
          ...seller,
          newListingsCount: sellerListings.length,
          newListings: sellerListings.slice(0, 3), // Show top 3 recent listings
        };
      });

      setFollowing(sellersWithListings);
    } catch (error: any) {
      console.error('Error loading following:', error);
      showToast(error.message || 'Failed to load followed sellers', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <UserCheck className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Following</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Sellers you're following and their new listings
        </p>
      </div>

      {following.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl shadow-md border border-gray-200 dark:border-slate-700">
          <UserCheck className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Not Following Anyone Yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Follow sellers to get notified when they list new items
          </p>
          <Link
            href="/products"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors inline-block"
          >
            Browse Sellers
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {following.map((seller) => (
            <div
              key={seller.id}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-md border border-gray-200 dark:border-slate-700 p-6"
            >
              {/* Seller Header */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200 dark:border-slate-700">
                <div className="flex items-center space-x-4">
                  {seller.avatar_url ? (
                    <SafeImage
                      src={seller.avatar_url}
                      alt={seller.full_name || 'Seller'}
                      width={60}
                      height={60}
                      className="rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-15 h-15 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                      <UserCheck className="h-8 w-8 text-primary-600 dark:text-primary-400" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {seller.full_name || 'Anonymous'}
                      </h3>
                      {seller.verified_student && (
                        <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs font-semibold rounded-full">
                          Verified
                        </span>
                      )}
                    </div>
                    {seller.student_id && (
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        ID: {seller.student_id}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {seller.newListingsCount > 0 && (
                    <span className="px-3 py-1 bg-primary-100 dark:bg-primary-900 text-primary-800 dark:text-primary-200 text-sm font-semibold rounded-full">
                      {seller.newListingsCount} new {seller.newListingsCount === 1 ? 'listing' : 'listings'}
                    </span>
                  )}
                  <FollowSellerButton sellerId={seller.id} />
                </div>
              </div>

              {/* New Listings */}
              {seller.newListings.length > 0 ? (
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center space-x-2">
                    <Package className="h-4 w-4" />
                    <span>Recent Listings</span>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {seller.newListings.map((listing) => (
                      <Link
                        key={listing.id}
                        href={`/products/${listing.id}`}
                        className="bg-gray-50 dark:bg-slate-700 rounded-lg p-4 hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
                      >
                        {listing.images?.[0] && (
                          <SafeImage
                            src={listing.images[0]}
                            alt={listing.title}
                            width={200}
                            height={150}
                            className="rounded-lg object-cover mb-3 w-full h-32"
                          />
                        )}
                        <h5 className="font-semibold text-gray-900 dark:text-white mb-1 line-clamp-2">
                          {listing.title}
                        </h5>
                        <p className="text-primary-600 dark:text-primary-400 font-bold">
                          ₹{listing.price.toFixed(2)}
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {new Date(listing.created_at).toLocaleDateString()}
                        </p>
                      </Link>
                    ))}
                  </div>
                  {seller.newListingsCount > 3 && (
                    <Link
                      href={`/products?seller=${seller.id}`}
                      className="mt-4 inline-flex items-center space-x-2 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 font-medium text-sm"
                    >
                      <span>View all {seller.newListingsCount} new listings</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No new listings in the last 7 days</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

