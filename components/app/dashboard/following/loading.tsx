export default function FollowingLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-64 mb-8 animate-pulse"></div>
      <div className="space-y-6">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="h-16 w-16 bg-gray-200 dark:bg-slate-700 rounded-full animate-pulse"></div>
              <div className="space-y-2 flex-1">
                <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-1/3 animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-1/4 animate-pulse"></div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 dark:bg-slate-700 rounded-lg animate-pulse"></div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


