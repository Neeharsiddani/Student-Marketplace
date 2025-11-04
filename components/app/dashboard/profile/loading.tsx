export default function ProfileLoading() {
  return (
    <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-64 mb-8 animate-pulse"></div>
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Profile Overview Skeleton */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 space-y-6">
            <div className="flex flex-col items-center space-y-4">
              <div className="h-24 w-24 bg-gray-200 dark:bg-slate-700 rounded-full animate-pulse"></div>
              <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-32 animate-pulse"></div>
              <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-48 animate-pulse"></div>
            </div>
            <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-slate-700">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex justify-between">
                  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-24 animate-pulse"></div>
                  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-12 animate-pulse"></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Form Skeleton */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 space-y-6">
            <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-48 mb-6 animate-pulse"></div>
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-24 animate-pulse"></div>
                <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-full animate-pulse"></div>
              </div>
            ))}
            <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-32 animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  );
}


