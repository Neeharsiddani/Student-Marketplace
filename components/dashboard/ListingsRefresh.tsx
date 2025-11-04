'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/providers/AuthProvider';
import { useRouter } from 'next/navigation';

export function ListingsRefresh() {
  const { user } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!user) return;

    // Check if we just came from creating a listing (check URL params or local storage)
    const justCreated = sessionStorage.getItem('justCreatedListing');
    
    if (justCreated === 'true') {
      // Clear the flag
      sessionStorage.removeItem('justCreatedListing');
      
      // Force a hard refresh after a short delay to ensure data is committed
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } else {
      setChecking(false);
    }
  }, [user]);

  if (checking) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return null;
}


