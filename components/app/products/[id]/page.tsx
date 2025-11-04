import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { ProductActions } from '@/components/products/ProductActions';
import { ProductDetailActions } from '@/components/products/ProductDetailActions';
import { OfferButton } from '@/components/products/OfferButton';
import { ReviewSection } from '@/components/products/ReviewSection';
import { ImageGallery } from '@/components/products/ImageGallery';
import { ReportButton } from '@/components/products/ReportButton';
import { VerificationBadge } from '@/components/shared/VerificationBadge';
import { FollowSellerButton } from '@/components/products/FollowSellerButton';
import { PriceHistory } from '@/components/products/PriceHistory';
import { PriceDropAlert } from '@/components/products/PriceDropAlert';
import { IndianRupee, User, Calendar, MapPin, Package, Info, Tag } from 'lucide-react';

export default async function ProductDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();
  
  // Optimize query - only select needed fields, run product and reviews in parallel
  const [productResult, reviewsResult] = await Promise.all([
    supabase
      .from('products')
      .select('id, title, description, price, images, condition, created_at, reason_for_selling, seller_id, category_id, status, seller:profiles!products_seller_id_fkey(id, full_name, student_id, campus_name, avatar_url, verified_student), category:categories(name, icon)')
      .eq('id', params.id)
      .eq('status', 'active')
      .single(),
    // Load reviews in parallel
    supabase
      .from('reviews')
      .select('id, rating, comment, created_at, reviewer:profiles!reviews_reviewer_id_fkey(full_name)')
      .eq('product_id', params.id)
      .order('created_at', { ascending: false })
      .limit(10)
  ]);

  const { data: product, error } = productResult;

  if (error || !product) {
    notFound();
  }

  // Note: User authentication is checked client-side in ProductActions component
  // to ensure proper session detection

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Images Gallery with Zoom */}
          <div>
            <ImageGallery images={product.images || []} title={product.title} />
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            {/* Category Badge */}
            <div className="flex items-center space-x-2 mb-4">
              {product.category?.icon && (
                <span className="text-2xl">{product.category.icon}</span>
              )}
              <span className="bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm font-semibold">
                {product.category?.name || 'Uncategorized'}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">
              {product.title}
            </h1>

            {/* Price and Actions */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-baseline space-x-2">
                <IndianRupee className="h-6 w-6 text-primary-600" />
                <span className="text-3xl font-bold text-primary-600">
                  {product.price.toFixed(2)}
                </span>
              </div>
              <ProductDetailActions
                productId={product.id}
                productTitle={product.title}
                productPrice={product.price}
                productImage={product.images?.[0] || ''}
              />
            </div>

                {/* Description */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
              <div className="flex items-center space-x-2 mb-3">
                <Info className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Description</h2>
              </div>
              <p className="text-gray-800 dark:text-gray-200 text-base leading-relaxed whitespace-pre-wrap">
                {product.description}
              </p>
            </div>

                {/* Product Details Card */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Package className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Product Details</h2>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                  <span className="text-gray-600 dark:text-gray-400 font-medium flex items-center space-x-2">
                    <Tag className="h-4 w-4" />
                    <span>Condition</span>
                  </span>
                  <span className="text-gray-900 dark:text-white font-semibold capitalize">
                    {product.condition.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-slate-700">
                  <span className="text-gray-600 dark:text-gray-400 font-medium flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Listed Date</span>
                  </span>
                  <span className="text-gray-900 dark:text-white font-semibold">
                    {new Date(product.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                {(product as any).reason_for_selling && (
                  <div className="pt-3 border-t border-gray-200 dark:border-slate-700">
                    <div className="flex items-center space-x-2 mb-2">
                      <Info className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Reason for Selling</span>
                    </div>
                    <p className="text-gray-800 dark:text-gray-200 text-sm leading-relaxed bg-gray-50 dark:bg-slate-700 rounded-lg p-3">
                      {(product as any).reason_for_selling}
                    </p>
                  </div>
                )}
              </div>
            </div>

                {/* Seller Information */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
                      <User className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                      <span>Seller Information</span>
                    </h3>
                    <ReportButton 
                      type="user" 
                      reportedId={product.seller_id} 
                      reportedTitle={product.seller?.full_name || 'Seller'}
                    />
                  </div>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Name</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-gray-900 dark:text-white font-semibold text-lg">
                      {product.seller?.full_name || 'Anonymous'}
                    </p>
                    {product.seller?.verified_student && (
                      <VerificationBadge size="sm" />
                    )}
                  </div>
                </div>
                <div className="mt-4">
                  <FollowSellerButton sellerId={product.seller_id} />
                </div>
                {product.seller?.student_id && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Student ID</p>
                    <p className="text-gray-900 dark:text-white font-medium">{product.seller.student_id}</p>
                  </div>
                )}
                {product.seller?.campus_name && (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Campus</p>
                    <p className="text-gray-900 dark:text-white font-medium flex items-center space-x-1">
                      <MapPin className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                      <span>{product.seller.campus_name}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Buy and Message Buttons */}
            <ProductActions
              productId={product.id}
              productTitle={product.title}
              productPrice={product.price}
              sellerId={product.seller_id}
              sellerName={product.seller?.full_name || 'Seller'}
            />

            {/* Offer Button */}
            <OfferButton
              productId={product.id}
              productPrice={product.price}
              sellerId={product.seller_id}
            />

            {/* Price Drop Alert */}
            <PriceDropAlert productId={product.id} currentPrice={product.price} />
          </div>
        </div>

            {/* Report Product Button */}
            <div className="flex justify-end mt-4">
              <ReportButton 
                type="product" 
                reportedId={product.id} 
                reportedTitle={product.title}
              />
            </div>

            {/* Price History */}
            <PriceHistory productId={product.id} />

            {/* Reviews Section */}
            <Suspense fallback={<div className="animate-pulse bg-gray-200 h-32 rounded mt-6"></div>}>
              <ReviewSection 
                productId={product.id} 
                sellerId={product.seller_id} 
                initialReviews={reviewsResult.data?.map((r: any) => ({
                  id: r.id,
                  rating: r.rating,
                  comment: r.comment,
                  created_at: r.created_at,
                  buyer: { full_name: r.reviewer?.full_name, avatar_url: null }
                })) || []}
              />
            </Suspense>
      </div>
    </div>
  );
}
