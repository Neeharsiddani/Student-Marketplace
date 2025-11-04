export default function AdminLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-64 mb-8 animate-pulse"></div>
      <div className="space-y-8">
        {/* Tabs Skeleton */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-2">
          <div className="flex space-x-2">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex-1 h-12 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>

        {/* Stats Skeleton */}
        <div className="grid md:grid-cols-1 gap-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
            <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-48 mb-4 animate-pulse"></div>
            <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-24 animate-pulse"></div>
          </div>
        </div>

        {/* Content Skeleton */}
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 space-y-4">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-32 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    </div>
  );
}


