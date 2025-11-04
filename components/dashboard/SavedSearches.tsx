'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { Search, Bell, BellOff, Trash2, Plus } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';

type SavedSearch = {
  id: string;
  name: string;
  search_query: string;
  filters: any;
  notify_on_match: boolean;
  last_matched_at: string | null;
  created_at: string;
};

export function SavedSearches() {
  const { user } = useAuth();
  const supabase = createClient();
  const router = useRouter();
  const { showToast } = useToast();
  const [searches, setSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchName, setSearchName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [topOffset, setTopOffset] = useState('calc(6rem + 28rem)');
  const filtersRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (user) {
      loadSearches();
    }
  }, [user]);

  // Calculate top offset based on Filters component height when sticky
  useEffect(() => {
    const updateTopOffset = () => {
      const filtersElement = document.getElementById('search-filters') as HTMLElement;
      if (!filtersElement) {
        setTopOffset('9999px'); // Prevent sticking if Filters not found
        return;
      }

      // Get Filters position and dimensions
      const filtersRect = filtersElement.getBoundingClientRect();
      const filtersHeight = filtersElement.offsetHeight;
      const stickyTop = 96; // top-24 = 6rem = 96px
      
      // Check if Filters is actually sticky (at or very close to sticky position)
      // Use a tighter tolerance to ensure Filters is truly sticky
      const isSticky = Math.abs(filtersRect.top - stickyTop) <= 1;
      
      if (isSticky) {
        // Filters is sticky, position Saved Searches below it
        // Add extra padding to ensure no overlap - use a larger gap
        const gap = 40; // Increased gap to prevent overlap
        const calculatedOffset = stickyTop + filtersHeight + gap;
        setTopOffset(`${calculatedOffset}px`);
      } else {
        // Filters is not sticky yet, use a very high offset to prevent Saved Searches from sticking
        // This ensures Saved Searches only becomes sticky when Filters is already sticky
        setTopOffset('9999px');
      }
    };

    // Initial calculation
    updateTopOffset();
    
    // Use scroll listener to continuously check Filters position
    const handleScroll = () => {
      requestAnimationFrame(updateTopOffset);
    };
    
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', updateTopOffset);
    
    // Use MutationObserver to watch for Filters height changes
    const filtersElement = document.getElementById('search-filters');
    if (filtersElement) {
      const mutationObserver = new MutationObserver(() => {
        requestAnimationFrame(updateTopOffset);
      });
      
      mutationObserver.observe(filtersElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class']
      });
      
      // Delayed updates to ensure DOM is ready
      const timeouts = [
        setTimeout(updateTopOffset, 100),
        setTimeout(updateTopOffset, 300),
        setTimeout(updateTopOffset, 500),
        setTimeout(updateTopOffset, 1000)
      ];

      return () => {
        mutationObserver.disconnect();
        window.removeEventListener('scroll', handleScroll);
        window.removeEventListener('resize', updateTopOffset);
        timeouts.forEach(timeout => clearTimeout(timeout));
      };
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', updateTopOffset);
    };
  }, []);

  const loadSearches = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_searches')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSearches(data || []);
    } catch (error: any) {
      console.error('Error loading saved searches:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCurrentSearch = () => {
    if (!user) {
      showToast('Please log in to save searches', 'info');
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const query = params.get('search') || '';
    const category = params.get('category') || '';
    const minPrice = params.get('minPrice') || '';
    const maxPrice = params.get('maxPrice') || '';

    if (!query && !category && !minPrice && !maxPrice) {
      showToast('No search criteria to save', 'info');
      return;
    }

    setSearchQuery(query);
    setShowForm(true);
  };

  const handleSaveSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !searchName.trim()) {
      showToast('Please enter a name for this search', 'error');
      return;
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const filters: any = {};
      if (params.get('category')) filters.category = params.get('category');
      if (params.get('minPrice')) filters.minPrice = params.get('minPrice');
      if (params.get('maxPrice')) filters.maxPrice = params.get('maxPrice');

      const { error } = await supabase
        .from('saved_searches')
        .insert({
          user_id: user.id,
          name: searchName.trim(),
          search_query: searchQuery,
          filters,
          notify_on_match: true,
        });

      if (error) throw error;

      showToast('Search saved successfully!', 'success');
      setShowForm(false);
      setSearchName('');
      setSearchQuery('');
      loadSearches();
    } catch (error: any) {
      console.error('Error saving search:', error);
      showToast(error.message || 'Failed to save search', 'error');
    }
  };

  const toggleNotifications = async (searchId: string, currentValue: boolean) => {
    try {
      const { error } = await supabase
        .from('saved_searches')
        .update({ notify_on_match: !currentValue })
        .eq('id', searchId);

      if (error) throw error;
      loadSearches();
    } catch (error: any) {
      showToast('Failed to update notifications', 'error');
    }
  };

  const deleteSearch = async (searchId: string) => {
    if (!confirm('Are you sure you want to delete this saved search?')) return;

    try {
      const { error } = await supabase
        .from('saved_searches')
        .delete()
        .eq('id', searchId);

      if (error) throw error;
      showToast('Search deleted', 'success');
      loadSearches();
    } catch (error: any) {
      showToast('Failed to delete search', 'error');
    }
  };

  const runSearch = (search: SavedSearch) => {
    const params = new URLSearchParams();
    if (search.search_query) params.set('search', search.search_query);
    if (search.filters?.category) params.set('category', search.filters.category);
    if (search.filters?.minPrice) params.set('minPrice', search.filters.minPrice);
    if (search.filters?.maxPrice) params.set('maxPrice', search.filters.maxPrice);
    router.push(`/products?${params.toString()}`);
  };

  if (!user) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 mb-6" style={{ position: 'sticky', top: topOffset, zIndex: 20 }}>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center space-x-2">
          <Search className="h-5 w-5" />
          <span>Saved Searches</span>
        </h3>
        <button
          onClick={saveCurrentSearch}
          className="flex items-center space-x-1 text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          <span>Save Current</span>
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSaveSearch} className="mb-4 p-4 bg-gray-50 dark:bg-slate-700 rounded-lg space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Search Name
            </label>
            <input
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              placeholder="e.g., 'Textbooks under ₹500'"
              className="w-full px-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-primary-500 text-gray-800 dark:text-white dark:bg-slate-800"
              required
            />
          </div>
          <div className="flex space-x-2">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2 px-4 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setSearchName('');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-slate-500 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-gray-600 dark:text-gray-400 text-sm">Loading...</p>
      ) : searches.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-400 text-sm">
          No saved searches yet. Save your current search to get notified of new matches!
        </p>
      ) : (
        <div className="space-y-2">
          {searches.map((search) => (
            <div
              key={search.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <h4 className="font-medium text-gray-900 dark:text-white truncate">
                  {search.name}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  {search.search_query || 'No query'}
                </p>
              </div>
              <div className="flex items-center space-x-2 ml-4">
                <button
                  onClick={() => runSearch(search)}
                  className="p-2 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900 rounded-lg transition-colors"
                  title="Run this search"
                >
                  <Search className="h-4 w-4" />
                </button>
                <button
                  onClick={() => toggleNotifications(search.id, search.notify_on_match)}
                  className={`p-2 rounded-lg transition-colors ${
                    search.notify_on_match
                      ? 'text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900'
                      : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-600'
                  }`}
                  title={search.notify_on_match ? 'Disable notifications' : 'Enable notifications'}
                >
                  {search.notify_on_match ? (
                    <Bell className="h-4 w-4" />
                  ) : (
                    <BellOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  onClick={() => deleteSearch(search.id)}
                  className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900 rounded-lg transition-colors"
                  title="Delete search"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

