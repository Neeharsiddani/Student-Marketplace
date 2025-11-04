export default function OffersLoading() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="h-10 bg-gray-200 dark:bg-slate-700 rounded w-64 mb-8 animate-pulse"></div>
      <div className="space-y-8">
        <div>
          <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-48 mb-4 animate-pulse"></div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
                <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-4 animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-48 mb-4 animate-pulse"></div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
                <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-4 animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full mb-2 animate-pulse"></div>
                <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4 animate-pulse"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}


