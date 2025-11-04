'use client';

import { useState, useEffect } from 'react';
import { getRecentlyViewed, RecentlyViewedItem, clearRecentlyViewed, removeFromRecentlyViewed } from '@/lib/utils/recentlyViewed';
import { SafeImage } from '@/components/shared/SafeImage';
import { IndianRupee, Trash2, Clock, X } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/components/shared/ToastProvider';

export function RecentlyViewedPage() {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);
  const { showToast } = useToast();

  const loadItems = () => {
    const recent = getRecentlyViewed();
    setItems(recent);
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all recently viewed items?')) {
      clearRecentlyViewed();
      setItems([]);
      showToast('All recently viewed items cleared', 'success');
    }
  };

  const handleRemove = (e: React.MouseEvent, itemId: string) => {
    e.preventDefault();
    e.stopPropagation();
    removeFromRecentlyViewed(itemId);
    loadItems();
    showToast('Removed from recently viewed', 'success');
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-16">
        <Clock className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">No recently viewed items</h2>
        <p className="text-gray-600 mb-6">Start browsing products to see them here!</p>
        <a
          href="/products"
          className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          Browse Products
        </a>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-gray-600">You've viewed {items.length} {items.length === 1 ? 'item' : 'items'} recently</p>
        <button
          onClick={handleClear}
          className="flex items-center space-x-2 text-red-600 hover:text-red-700 font-medium"
        >
          <Trash2 className="h-4 w-4" />
          <span>Clear All</span>
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div key={item.id} className="bg-white rounded-xl shadow-md hover:shadow-xl transition-all transform hover:scale-105 overflow-hidden group relative">
            <Link
              href={`/products/${item.id}`}
              className="block"
            >
              <div className="relative h-48 bg-gray-200 overflow-hidden">
                <SafeImage
                  src={item.image}
                  alt={item.title}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-300"
                />
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-lg text-gray-800 mb-2 line-clamp-2">
                  {item.title}
                </h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-primary-600 font-bold text-xl">
                    <IndianRupee className="h-5 w-5" />
                    <span>{item.price.toFixed(2)}</span>
                  </div>
                  <span className="text-xs text-gray-500">
                    {new Date(item.viewedAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </Link>
            <button
              onClick={(e) => handleRemove(e, item.id)}
              className="absolute top-3 right-3 p-2 bg-white/90 hover:bg-white rounded-full shadow-md text-gray-600 hover:text-red-600 transition-colors z-10"
              aria-label="Remove from recently viewed"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

