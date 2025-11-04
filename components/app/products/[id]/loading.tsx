export default function ProductDetailLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery Skeleton */}
          <div>
            <div className="space-y-4">
              <div className="relative h-96 bg-gray-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
              <div className="grid grid-cols-4 gap-2">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="h-24 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
                ))}
              </div>
            </div>
          </div>

          {/* Product Details Skeleton */}
          <div className="space-y-6">
            <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-32 animate-pulse"></div>
            <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-3/4 animate-pulse"></div>
            <div className="h-8 bg-gray-200 dark:bg-slate-700 rounded w-40 animate-pulse"></div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full animate-pulse"></div>
              <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-5/6 animate-pulse"></div>
              <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-4/6 animate-pulse"></div>
            </div>
            <div className="h-32 bg-gray-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
            <div className="h-32 bg-gray-200 dark:bg-slate-700 rounded-xl animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
