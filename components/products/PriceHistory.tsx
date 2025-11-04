'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { IndianRupee, TrendingUp, TrendingDown, Calendar } from 'lucide-react';

type PriceHistoryItem = {
  id: string;
  price: number;
  changed_at: string;
  reason: string | null;
};

export function PriceHistory({ productId }: { productId: string }) {
  const [history, setHistory] = useState<PriceHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadPriceHistory();
  }, [productId]);

  const loadPriceHistory = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('price_history')
        .select('*')
        .eq('product_id', productId)
        .order('changed_at', { ascending: false })
        .limit(10);

      if (error && error.code !== 'PGRST116') throw error;
      setHistory(data || []);
    } catch (error: any) {
      console.error('Error loading price history:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
        <div className="flex items-center space-x-2 mb-4">
          <TrendingUp className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Price History</h3>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400">Loading...</p>
      </div>
    );
  }

  if (history.length === 0) {
    return null; // Don't show if no history
  }

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-6">
      <div className="flex items-center space-x-2 mb-4">
        <TrendingUp className="h-5 w-5 text-gray-600 dark:text-gray-400" />
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Price History</h3>
      </div>
      
      <div className="space-y-3">
        {history.map((item, index) => {
          const prevPrice = index < history.length - 1 ? history[index + 1].price : null;
          const priceChange = prevPrice ? item.price - prevPrice : 0;
          const isIncrease = priceChange > 0;
          const isDecrease = priceChange < 0;

          return (
            <div
              key={item.id}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700 rounded-lg"
            >
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-1">
                  {isIncrease && <TrendingUp className="h-4 w-4 text-green-600" />}
                  {isDecrease && <TrendingDown className="h-4 w-4 text-red-600" />}
                  {!isIncrease && !isDecrease && <Calendar className="h-4 w-4 text-gray-400" />}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white flex items-center space-x-1">
                    <IndianRupee className="h-4 w-4" />
                    <span>{Number(item.price).toFixed(2)}</span>
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {new Date(item.changed_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
              {prevPrice && priceChange !== 0 && (
                <span
                  className={`text-sm font-semibold ${
                    isIncrease
                      ? 'text-green-600 dark:text-green-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {isIncrease ? '+' : ''}
                  <IndianRupee className="h-3 w-3 inline" />
                  {Math.abs(priceChange).toFixed(2)}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}


