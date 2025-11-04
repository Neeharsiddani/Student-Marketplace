export default function AnalyticsLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-64 mb-2 animate-pulse"></div>
        <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-96 animate-pulse"></div>
      </div>

      {/* Key Metrics Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2 flex-1">
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-24 animate-pulse"></div>
                <div className="h-8 bg-gray-200 dark:bg-slate-700 rounded w-16 animate-pulse"></div>
              </div>
              <div className="h-12 w-12 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Metrics Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
            <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-32 mb-4 animate-pulse"></div>
            <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-24 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-48 animate-pulse"></div>
          </div>
        ))}
      </div>

      {/* Charts Skeleton */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
        <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-48 mb-6 animate-pulse"></div>
        <div className="space-y-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="h-16 bg-gray-200 dark:bg-slate-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    </div>
  );
}


