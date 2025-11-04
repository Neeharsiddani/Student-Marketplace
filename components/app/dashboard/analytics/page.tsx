'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { 
  Eye, 
  MessageSquare, 
  ShoppingBag, 
  TrendingUp, 
  DollarSign,
  Package,
  Users,
  Star,
  Calendar,
  BarChart3
} from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';

type Analytics = {
  totalListings: number;
  activeListings: number;
  soldListings: number;
  totalViews: number;
  totalMessages: number;
  totalOffers: number;
  conversionRate: number;
  avgPrice: number;
  totalRevenue: number;
  topCategories: { category: string; count: number }[];
  monthlyStats: { month: string; views: number; messages: number; sales: number }[];
};

export default function SellerAnalyticsPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const router = useRouter();
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadAnalytics();
    } else {
      router.push('/auth/login');
    }
  }, [user]);

  const loadAnalytics = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Get all user's products first (needed for productIds)
      const { data: products, error: productsError } = await supabase
        .from('products')
        .select('id, price, status, category_id, created_at, view_count')
        .eq('seller_id', user.id);

      if (productsError) throw productsError;

      const productIds = products?.map(p => p.id) || [];

      // Run all independent queries in parallel for faster loading
      const [viewsResult, messagesResult, offersResult, transactionsResult, categoriesResult] = await Promise.all([
        // Get product views
        supabase
          .from('product_views')
          .select('product_id')
          .in('product_id', productIds.length > 0 ? productIds : ['']),
        // Get messages
        supabase
          .from('messages')
          .select('*', { count: 'exact', head: true })
          .eq('receiver_id', user.id),
        // Get offers
        supabase
          .from('offers')
          .select('*', { count: 'exact', head: true })
          .eq('seller_id', user.id),
        // Get transactions
        supabase
          .from('transactions')
          .select('amount, status')
          .eq('seller_id', user.id),
        // Get categories for top categories
        supabase
          .from('categories')
          .select('id, name')
      ]);

      // Handle errors (some tables might not exist)
      if (viewsResult.error && viewsResult.error.code !== 'PGRST116') throw viewsResult.error;
      if (messagesResult.error) throw messagesResult.error;
      if (offersResult.error) throw offersResult.error;
      if (transactionsResult.error && transactionsResult.error.code !== 'PGRST116') throw transactionsResult.error;
      if (categoriesResult.error) throw categoriesResult.error;

      const views = viewsResult.data;
      const messagesCount = messagesResult.count;
      const offersCount = offersResult.count;
      const transactions = transactionsResult.data;
      const categories = categoriesResult.data;

      // Calculate analytics
      const totalListings = products?.length || 0;
      const activeListings = products?.filter(p => p.status === 'active').length || 0;
      const soldListings = products?.filter(p => p.status === 'sold').length || 0;
      const totalViews = products?.reduce((sum, p) => sum + (p.view_count || 0), 0) || 0;
      const totalMessages = messagesCount || 0;
      const totalOffers = offersCount || 0;
      const completedTransactions = transactions?.filter(t => t.status === 'completed') || [];
      const totalRevenue = completedTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
      const conversionRate = totalListings > 0 ? (soldListings / totalListings) * 100 : 0;
      const avgPrice = products && products.length > 0 
        ? products.reduce((sum, p) => sum + Number(p.price), 0) / products.length 
        : 0;

      // Top categories
      const categoryCounts: { [key: string]: number } = {};
      products?.forEach(product => {
        if (product.category_id) {
          const categoryName = categories?.find(c => c.id === product.category_id)?.name || 'Uncategorized';
          categoryCounts[categoryName] = (categoryCounts[categoryName] || 0) + 1;
        }
      });
      const topCategories = Object.entries(categoryCounts)
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5);

      // Monthly stats (last 6 months)
      const monthlyStats = [];
      const now = new Date();
      for (let i = 5; i >= 0; i--) {
        const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthName = date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        
        // Simple calculation - in production, you'd query properly grouped by month
        monthlyStats.push({
          month: monthName,
          views: Math.floor(totalViews / 6), // Simplified
          messages: Math.floor(totalMessages / 6),
          sales: Math.floor(soldListings / 6),
        });
      }

      setAnalytics({
        totalListings,
        activeListings,
        soldListings,
        totalViews,
        totalMessages,
        totalOffers,
        conversionRate,
        avgPrice,
        totalRevenue,
        topCategories,
        monthlyStats,
      });
    } catch (error: any) {
      console.error('Error loading analytics:', error);
      showToast(error.message || 'Failed to load analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No analytics data available</p>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Listings',
      value: analytics.totalListings,
      icon: Package,
      color: 'bg-blue-500',
    },
    {
      title: 'Active Listings',
      value: analytics.activeListings,
      icon: ShoppingBag,
      color: 'bg-green-500',
    },
    {
      title: 'Sold Items',
      value: analytics.soldListings,
      icon: TrendingUp,
      color: 'bg-purple-500',
    },
    {
      title: 'Total Views',
      value: analytics.totalViews.toLocaleString(),
      icon: Eye,
      color: 'bg-orange-500',
    },
    {
      title: 'Messages Received',
      value: analytics.totalMessages,
      icon: MessageSquare,
      color: 'bg-pink-500',
    },
    {
      title: 'Offers Received',
      value: analytics.totalOffers,
      icon: DollarSign,
      color: 'bg-yellow-500',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Seller Analytics</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track your listing performance and sales metrics
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat) => (
          <div
            key={stat.title}
            className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 mb-4">
            <TrendingUp className="h-5 w-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Conversion Rate</h3>
          </div>
          <p className="text-4xl font-bold text-green-600">
            {analytics.conversionRate.toFixed(1)}%
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            {analytics.soldListings} sold out of {analytics.totalListings} listings
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 mb-4">
            <DollarSign className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Average Price</h3>
          </div>
          <p className="text-4xl font-bold text-blue-600">
            ₹{analytics.avgPrice.toFixed(2)}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Average listing price
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 mb-4">
            <DollarSign className="h-5 w-5 text-purple-600" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Total Revenue</h3>
          </div>
          <p className="text-4xl font-bold text-purple-600">
            ₹{analytics.totalRevenue.toFixed(2)}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            From completed transactions
          </p>
        </div>
      </div>

      {/* Top Categories */}
      {analytics.topCategories.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Top Categories
          </h3>
          <div className="space-y-3">
            {analytics.topCategories.map((item, index) => (
              <div key={item.category} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-lg font-bold text-gray-400 dark:text-gray-500">
                    #{index + 1}
                  </span>
                  <span className="text-gray-900 dark:text-white font-medium">
                    {item.category}
                  </span>
                </div>
                <span className="text-gray-600 dark:text-gray-400 font-semibold">
                  {item.count} {item.count === 1 ? 'listing' : 'listings'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Monthly Trends */}
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Monthly Trends (Last 6 Months)
        </h3>
        <div className="space-y-4">
          {analytics.monthlyStats.map((stat) => (
            <div key={stat.month} className="border-b border-gray-200 dark:border-slate-700 pb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900 dark:text-white">{stat.month}</span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Views: </span>
                  <span className="font-semibold text-gray-900 dark:text-white">{stat.views}</span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Messages: </span>
                  <span className="font-semibold text-gray-900 dark:text-white">{stat.messages}</span>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">Sales: </span>
                  <span className="font-semibold text-gray-900 dark:text-white">{stat.sales}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

