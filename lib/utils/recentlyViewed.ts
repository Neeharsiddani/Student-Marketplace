// Utility functions for recently viewed items (localStorage-based)

const RECENTLY_VIEWED_KEY = 'student_marketplace_recently_viewed';
const MAX_RECENT_ITEMS = 10;

export interface RecentlyViewedItem {
  id: string;
  title: string;
  price: number;
  image: string;
  viewedAt: number;
}

export function addToRecentlyViewed(item: {
  id: string;
  title: string;
  price: number;
  image: string;
}) {
  if (typeof window === 'undefined') return;

  try {
    const existing = getRecentlyViewed();
    
    // Remove if already exists
    const filtered = existing.filter((i) => i.id !== item.id);
    
    // Add to beginning
    const updated = [
      { ...item, viewedAt: Date.now() },
      ...filtered,
    ].slice(0, MAX_RECENT_ITEMS);

    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(updated));
  } catch (error) {
    console.error('Failed to save recently viewed:', error);
  }
}

export function getRecentlyViewed(): RecentlyViewedItem[] {
  if (typeof window === 'undefined') return [];

  try {
    const data = localStorage.getItem(RECENTLY_VIEWED_KEY);
    if (!data) return [];
    
    const items = JSON.parse(data) as RecentlyViewedItem[];
    // Sort by viewedAt (most recent first) and limit
    return items.sort((a, b) => b.viewedAt - a.viewedAt).slice(0, MAX_RECENT_ITEMS);
  } catch (error) {
    console.error('Failed to load recently viewed:', error);
    return [];
  }
}

export function clearRecentlyViewed() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(RECENTLY_VIEWED_KEY);
}

export function removeFromRecentlyViewed(itemId: string) {
  if (typeof window === 'undefined') return;

  try {
    const existing = getRecentlyViewed();
    const filtered = existing.filter((i) => i.id !== itemId);
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to remove recently viewed item:', error);
  }
}

