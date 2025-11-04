import { ProductGridSkeleton } from '@/components/products/SkeletonLoader';

export default function ProductsLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="h-12 bg-gray-200 dark:bg-slate-700 rounded w-96 mb-6 animate-pulse"></div>
          <div className="flex gap-4 mb-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-24 animate-pulse"></div>
            ))}
          </div>
        </div>
        <ProductGridSkeleton count={12} />
      </div>
    </div>
  );
}


