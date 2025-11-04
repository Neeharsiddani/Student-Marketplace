import { createClient } from '@/lib/supabase/server';
import { productQuerySchema } from '@/lib/validations/product';
import { ProductListClient } from './ProductListClient';
import { Suspense } from 'react';
import { ProductGridSkeleton } from './SkeletonLoader';

export async function ProductList({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  const supabase = await createClient();
  const query = productQuerySchema.parse({
    ...searchParams,
    search: typeof searchParams.search === 'string' ? searchParams.search : undefined,
    category: typeof searchParams.category === 'string' ? searchParams.category : undefined,
    sortBy: typeof searchParams.sortBy === 'string' ? searchParams.sortBy : undefined,
  });

  // Build base query conditions function
  const applyFilters = (builder: any) => {
    let query = builder.eq('status', 'active');
    
    // Apply search filter
    if (query.search && query.search.trim()) {
      const searchTerm = query.search.trim().slice(0, 200);
      if (searchTerm.length >= 2) {
        // Escape special characters for ILIKE
        const escapedTerm = searchTerm.replace(/[%_\\]/g, '\\$&');
        const searchWords = searchTerm.split(/\s+/).filter((word: string) => word.length > 0);
        
        if (searchWords.length > 1) {
          // Multiple words: require exact phrase to appear as complete phrase
          // Escape only special ILIKE characters, preserve spaces for phrase matching
          const phraseForPattern = searchTerm.replace(/[%_\\]/g, '\\$&');
          const fullPhrasePattern = `%${phraseForPattern}%`;
          
          // Debug: Log the search pattern being used
          console.log('Search phrase pattern:', fullPhrasePattern);
          console.log('Search term:', searchTerm);
          
          // Use PostgREST or() filter - format: column.operator.value,column.operator.value
          // This checks if the exact phrase appears in title OR description OR reason_for_selling
          query = query.or(`title.ilike.${fullPhrasePattern},description.ilike.${fullPhrasePattern},reason_for_selling.ilike.${fullPhrasePattern}`);
        } else {
          // Single word: use word boundary patterns
          const escapedWord = escapedTerm.replace(/[%_\\]/g, '\\$&');
          // Word at start, middle, end, or exact match
          const startPattern = `${escapedWord} %`;
          const middlePattern = `% ${escapedWord} %`;
          const endPattern = `% ${escapedWord}`;
          const exactPattern = escapedWord;
          const wordBoundaryCondition = `title.ilike.${startPattern},title.ilike.${middlePattern},title.ilike.${endPattern},title.ilike.${exactPattern},description.ilike.${startPattern},description.ilike.${middlePattern},description.ilike.${endPattern},description.ilike.${exactPattern},reason_for_selling.ilike.${startPattern},reason_for_selling.ilike.${middlePattern},reason_for_selling.ilike.${endPattern},reason_for_selling.ilike.${exactPattern}`;
          query = query.or(wordBoundaryCondition);
        }
      }
    }
    
    // Apply category filter
    if (query.category) {
      query = query.eq('category_id', query.category);
    }
    
    // Apply price filters
    if (query.minPrice) {
      query = query.gte('price', query.minPrice);
    }
    if (query.maxPrice) {
      query = query.lte('price', query.maxPrice);
    }
    
    return query;
  };

  // Run count and data queries in parallel for faster loading
  const [countResult, dataResult] = await Promise.all([
    // Count query - only get count, no data
    applyFilters(
      supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
    ),
    // Data query - optimized: only select needed fields
    (async () => {
      let queryBuilder = applyFilters(
        supabase
          .from('products')
          .select('id, title, description, price, images, condition, created_at, seller:profiles!products_seller_id_fkey(full_name, avatar_url), category:categories(name, icon), reason_for_selling')
      );

      // Sorting
      if (query.sortBy === 'price_asc') {
        queryBuilder = queryBuilder.order('price', { ascending: true });
      } else if (query.sortBy === 'price_desc') {
        queryBuilder = queryBuilder.order('price', { ascending: false });
      } else if (query.sortBy === 'oldest') {
        queryBuilder = queryBuilder.order('created_at', { ascending: true });
      } else {
        queryBuilder = queryBuilder.order('created_at', { ascending: false });
      }

      // Pagination
      const from = (query.page - 1) * query.limit;
      const to = from + query.limit - 1;
      queryBuilder = queryBuilder.range(from, to);

      return queryBuilder;
    })()
  ]);

  // Process count
  const { count } = await countResult;
  const totalCount = count || 0;

  // Process data
  const { data: products, error } = await dataResult;

  if (error) {
    console.error('Error loading products:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    return (
      <div className="text-center py-12">
        <div className="text-red-600 mb-4">Error loading products</div>
        <p className="text-gray-600 text-sm">{error.message}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  // Debug: Log search results (server-side logs appear in terminal, not browser console)
  if (query.search) {
    console.log('[SERVER] Search term:', query.search);
    console.log('[SERVER] Products found:', products?.length || 0);
    if (products && products.length > 0) {
      console.log('[SERVER] Sample product titles:', products.slice(0, 3).map((p: any) => p.title));
    }
  }

  return (
    <Suspense fallback={<ProductGridSkeleton count={query.limit} />}>
      <ProductListClient
        initialProducts={products || []}
        initialPage={query.page}
        initialLimit={query.limit}
        totalCount={totalCount}
      />
    </Suspense>
  );
}
