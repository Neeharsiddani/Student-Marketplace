'use client';

import { useState, useEffect } from 'react';
import { Scale } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';

export function CompareCheckbox({ productId }: { productId: string }) {
  const [isCompared, setIsCompared] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem('comparison_products');
    if (saved) {
      const productIds = JSON.parse(saved);
      setIsCompared(productIds.includes(productId));
    }
  }, [productId]);

  const toggleComparison = () => {
    const saved = localStorage.getItem('comparison_products');
    const productIds = saved ? JSON.parse(saved) : [];

    if (isCompared) {
      const updated = productIds.filter((id: string) => id !== productId);
      localStorage.setItem('comparison_products', JSON.stringify(updated));
      setIsCompared(false);
      showToast('Removed from comparison', 'info');
    } else {
      if (productIds.length >= 4) {
        showToast('You can compare up to 4 products at a time', 'error');
        return;
      }
      const updated = [...productIds, productId];
      localStorage.setItem('comparison_products', JSON.stringify(updated));
      setIsCompared(true);
      showToast('Added to comparison', 'success');
    }

    // Trigger custom event to update comparison widget
    window.dispatchEvent(new CustomEvent('comparisonUpdated'));
  };

  return (
    <button
      onClick={toggleComparison}
      className={`p-2 rounded-lg transition-colors ${
        isCompared
          ? 'bg-primary-600 text-white'
          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
      }`}
      title={isCompared ? 'Remove from comparison' : 'Add to comparison'}
      aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
    >
      <Scale className="h-5 w-5" />
    </button>
  );
}


