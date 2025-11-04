import Link from 'next/link';
import { ShoppingBag, Search, MessageCircle, Shield } from 'lucide-react';
import { SellItemButton } from '@/components/products/SellItemButton';
import { RecentlyViewed } from '@/components/shared/RecentlyViewed';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold mb-6 bg-gradient-to-r from-primary-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Your Campus Marketplace
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
            Buy and sell used items safely within your student community. Books, electronics,
            furniture, and more—all verified and secure.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              href="/products"
              className="bg-primary-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-primary-700 transition-all transform hover:scale-105 shadow-lg"
            >
              Browse Items
            </Link>
            <SellItemButton />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-center mb-12 text-gray-800 dark:text-white">
          Why Choose Student Marketplace?
        </h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 dark:border-slate-700">
            <Shield className="h-12 w-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Verified Students</h3>
            <p className="text-gray-600 dark:text-gray-300">
              All users are verified students from your campus, ensuring safe and trustworthy
              transactions.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 dark:border-slate-700">
            <Search className="h-12 w-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Easy Search</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Find exactly what you need with powerful search, filters, and category browsing.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 dark:border-slate-700">
            <MessageCircle className="h-12 w-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Direct Messaging</h3>
            <p className="text-gray-600 dark:text-gray-300">
              Chat directly with sellers to ask questions and negotiate prices.
            </p>
          </div>
          <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow border border-gray-200 dark:border-slate-700">
            <ShoppingBag className="h-12 w-12 text-primary-600 mb-4" />
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">Quick Listings</h3>
            <p className="text-gray-600 dark:text-gray-300">
              List your items in minutes with our simple, student-friendly interface.
            </p>
          </div>
        </div>
      </section>

      {/* Recently Viewed Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <RecentlyViewed />
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary-600 to-purple-600 text-white py-16">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of students buying and selling on campus
          </p>
          <Link
            href="/auth/signup"
            className="bg-white text-primary-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-100 transition-all inline-block transform hover:scale-105 shadow-lg"
          >
            Create Your Account
          </Link>
        </div>
      </section>
    </div>
  );
}
