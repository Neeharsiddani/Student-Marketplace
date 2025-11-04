import { ProtectedProfile } from '@/components/dashboard/ProtectedProfile';
import { RecentlyViewedPage } from '@/components/dashboard/RecentlyViewedPage';

export default function RecentlyViewedPageRoute() {
  return (
    <ProtectedProfile>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Recently Viewed</h1>
        <RecentlyViewedPage />
      </div>
    </ProtectedProfile>
  );
}


