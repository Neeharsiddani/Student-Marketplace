import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/shared/Navbar';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { ToastProvider } from '@/components/shared/ToastProvider';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import dynamic from 'next/dynamic';

// Lazy load heavy components that aren't needed on initial render
const ProductComparison = dynamic(() => import('@/components/products/ProductComparison').then(mod => ({ default: mod.ProductComparison })), {
  ssr: false,
});
const KeyboardShortcuts = dynamic(() => import('@/components/shared/KeyboardShortcuts').then(mod => ({ default: mod.KeyboardShortcuts })), {
  ssr: false,
});

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Student Marketplace - Buy & Sell Campus Items',
  description: 'A secure marketplace for students to buy and sell used items within campus',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <ErrorBoundary>
            <AuthProvider>
              <ToastProvider>
                <Navbar />
                <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
                  {children}
                  <ProductComparison />
                  <KeyboardShortcuts />
                </main>
              </ToastProvider>
            </AuthProvider>
          </ErrorBoundary>
        </ThemeProvider>
      </body>
    </html>
  );
}
