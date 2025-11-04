import { Suspense } from 'react';
import { ProductList } from '@/components/products/ProductList';
import { SearchFilters } from '@/components/products/SearchFilters';
import { SearchBarEnhanced } from '@/components/products/SearchBarEnhanced';
import { SearchHistory } from '@/components/products/SearchHistory';
import { SortDropdown } from '@/components/products/SortDropdown';
import { SellItemButton } from '@/components/products/SellItemButton';
import { SavedSearches } from '@/components/dashboard/SavedSearches';
import { ProductGridSkeleton } from '@/components/products/SkeletonLoader';

export default function ProductsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" style={{ overflow: 'visible' }}>
      <div className="mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Browse Marketplace</h1>
            <p className="text-gray-600 dark:text-gray-300">Find great deals on campus items</p>
          </div>
          <SellItemButton />
        </div>
        <div className="flex flex-col md:flex-row gap-4 mb-6 items-center">
          <div className="flex-1">
            <SearchBarEnhanced />
          </div>
          <SearchHistory />
          <SortDropdown />
        </div>
      </div>

          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <aside className="lg:w-64 flex-shrink-0 w-full lg:w-64" style={{ height: 'fit-content' }}>
              <SearchFilters />
              <SavedSearches />
            </aside>

            <main className="flex-1 w-full">
              <Suspense fallback={<ProductGridSkeleton count={20} />}>
                <ProductList searchParams={searchParams} />
              </Suspense>
            </main>
          </div>
    </div>
  );
}
