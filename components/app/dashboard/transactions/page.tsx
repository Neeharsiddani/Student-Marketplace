'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';
import { 
  ShoppingBag, 
  ArrowRight, 
  Calendar, 
  DollarSign,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  Receipt
} from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import { SafeImage } from '@/components/shared/SafeImage';
import Link from 'next/link';
import { IndianRupee } from 'lucide-react';

type Transaction = {
  id: string;
  product_id: string;
  product: {
    id: string;
    title: string;
    images: string[];
    price: number;
  } | null;
  buyer_id: string;
  buyer: {
    full_name: string | null;
    student_id: string | null;
  } | null;
  seller_id: string;
  seller: {
    full_name: string | null;
    student_id: string | null;
  } | null;
  amount: number;
  status: string;
  payment_method: string | null;
  transaction_date: string;
  completed_at: string | null;
  notes: string | null;
};

export default function TransactionsPage() {
  const { user } = useAuth();
  const supabase = createClient();
  const router = useRouter();
  const { showToast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'buyer' | 'seller'>('all');

  useEffect(() => {
    if (user) {
      loadTransactions();
    } else {
      router.push('/auth/login');
    }
  }, [user, filter]);

  const loadTransactions = async () => {
    if (!user) return;

    setLoading(true);
    try {
      let query = supabase
        .from('transactions')
        .select(`
          *,
          product:products(id, title, images, price),
          buyer:profiles!transactions_buyer_id_fkey(id, full_name, student_id),
          seller:profiles!transactions_seller_id_fkey(id, full_name, student_id)
        `)
        .order('transaction_date', { ascending: false });

      if (filter === 'buyer') {
        query = query.eq('buyer_id', user.id);
      } else if (filter === 'seller') {
        query = query.eq('seller_id', user.id);
      } else {
        query = query.or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`);
      }

      const { data, error } = await query;

      if (error) throw error;
      setTransactions(data || []);
    } catch (error: any) {
      console.error('Error loading transactions:', error);
      showToast(error.message || 'Failed to load transactions', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'cancelled':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'refunded':
        return <XCircle className="h-5 w-5 text-orange-600" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'refunded':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    }
  };

  const calculateTotals = () => {
    const completed = transactions.filter(t => t.status === 'completed');
    const asBuyer = completed.filter(t => t.buyer_id === user?.id);
    const asSeller = completed.filter(t => t.seller_id === user?.id);
    
    return {
      totalSpent: asBuyer.reduce((sum, t) => sum + Number(t.amount), 0),
      totalEarned: asSeller.reduce((sum, t) => sum + Number(t.amount), 0),
      totalTransactions: transactions.length,
    };
  };

  const totals = calculateTotals();

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600 dark:text-gray-400">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Transaction History</h1>
        <p className="text-gray-600 dark:text-gray-400">
          View all your purchases and sales
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-4 mb-6 border-b border-gray-200 dark:border-slate-700">
        <button
          onClick={() => setFilter('all')}
          className={`pb-3 px-4 font-medium transition-colors ${
            filter === 'all'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          All Transactions
        </button>
        <button
          onClick={() => setFilter('buyer')}
          className={`pb-3 px-4 font-medium transition-colors ${
            filter === 'buyer'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          My Purchases
        </button>
        <button
          onClick={() => setFilter('seller')}
          className={`pb-3 px-4 font-medium transition-colors ${
            filter === 'seller'
              ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600 dark:border-primary-400'
              : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
          }`}
        >
          My Sales
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 mb-2">
            <ShoppingBag className="h-5 w-5 text-blue-600" />
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Transactions</h3>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">{totals.totalTransactions}</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 mb-2">
            <ArrowRight className="h-5 w-5 text-green-600" />
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Spent</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">
            <IndianRupee className="h-6 w-6 inline" />
            {totals.totalSpent.toFixed(2)}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 mb-2">
            <DollarSign className="h-5 w-5 text-purple-600" />
            <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Earned</h3>
          </div>
          <p className="text-3xl font-bold text-purple-600">
            <IndianRupee className="h-6 w-6 inline" />
            {totals.totalEarned.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Transactions List */}
      {transactions.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-slate-800 rounded-xl shadow-md border border-gray-200 dark:border-slate-700">
          <Receipt className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            No Transactions Yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {filter === 'buyer' 
              ? "You haven't made any purchases yet"
              : filter === 'seller'
              ? "You haven't made any sales yet"
              : "You don't have any transactions yet"}
          </p>
          <Link
            href="/products"
            className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-colors inline-block"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-md border border-gray-200 dark:border-slate-700 p-6"
            >
              <div className="flex items-start space-x-4">
                {/* Product Image */}
                {transaction.product?.images?.[0] && (
                  <Link href={`/products/${transaction.product.id}`}>
                    <SafeImage
                      src={transaction.product.images[0]}
                      alt={transaction.product.title}
                      width={80}
                      height={80}
                      className="rounded-lg object-cover"
                    />
                  </Link>
                )}

                <div className="flex-1">
                  {/* Transaction Header */}
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <Link
                        href={`/products/${transaction.product?.id}`}
                        className="text-lg font-semibold text-gray-900 dark:text-white hover:text-primary-600 dark:hover:text-primary-400 mb-1"
                      >
                        {transaction.product?.title || 'Product Deleted'}
                      </Link>
                      <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {new Date(transaction.transaction_date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(transaction.status)}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(transaction.status)}`}>
                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  {/* Transaction Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                        {transaction.buyer_id === user?.id ? 'Seller' : 'Buyer'}
                      </p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {(transaction.buyer_id === user?.id 
                          ? transaction.seller?.full_name 
                          : transaction.buyer?.full_name) || 'Anonymous'}
                      </p>
                      {(transaction.buyer_id === user?.id 
                        ? transaction.seller?.student_id 
                        : transaction.buyer?.student_id) && (
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          ID: {transaction.buyer_id === user?.id 
                            ? transaction.seller?.student_id 
                            : transaction.buyer?.student_id}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Amount</p>
                      <p className="text-2xl font-bold text-primary-600 dark:text-primary-400 flex items-center space-x-1">
                        <IndianRupee className="h-6 w-6" />
                        <span>{Number(transaction.amount).toFixed(2)}</span>
                      </p>
                    </div>
                  </div>

                  {/* Additional Info */}
                  <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                    {transaction.payment_method && (
                      <span>Payment: {transaction.payment_method}</span>
                    )}
                    {transaction.completed_at && (
                      <span>
                        Completed: {new Date(transaction.completed_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  {transaction.notes && (
                    <div className="mt-3 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg">
                      <p className="text-sm text-gray-700 dark:text-gray-300">{transaction.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


