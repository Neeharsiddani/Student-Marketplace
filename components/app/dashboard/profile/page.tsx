import { createClient } from '@/lib/supabase/server';
import { ProfileForm } from '@/components/profile/ProfileForm';
import { ProfileOverview } from '@/components/profile/ProfileOverview';
import { ProtectedProfile } from '@/components/dashboard/ProtectedProfile';

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Get profile and stats in parallel for faster loading
  let profile = null;
  let activeListings = 0;
  let totalListings = 0;
  let soldListings = 0;
  let reviews = 0;
  let messages = 0;
  let offers = 0;

  if (user) {
    // Run profile and all count queries in parallel for faster loading
    const [profileResult, activeResult, totalResult, soldResult, reviewsResult, messagesResult, offersResult] = await Promise.all([
      supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single(),
      supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', user.id)
        .eq('status', 'active'),
      supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', user.id)
        .neq('status', 'deleted'),
      supabase
        .from('products')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', user.id)
        .eq('status', 'sold'),
      supabase
        .from('reviews')
        .select('*', { count: 'exact', head: true })
        .eq('seller_id', user.id),
      supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`),
      supabase
        .from('offers')
        .select('*', { count: 'exact', head: true })
        .or(`seller_id.eq.${user.id},buyer_id.eq.${user.id}`)
    ]);

    if (profileResult.error) {
      console.error('Error fetching profile:', profileResult.error);
      profile = null;
    } else {
      profile = profileResult.data;
      // Debug: Log profile data to help diagnose (server-side, will show in terminal/browser console)
      if (profile) {
        console.log('Profile fetched from database:', {
          hasData: true,
          student_id: profile.student_id,
          campus_name: profile.campus_name,
          full_name: profile.full_name,
          allKeys: Object.keys(profile)
        });
      } else {
        console.log('Profile is null - no data returned');
      }
    }
    activeListings = activeResult.count ?? 0;
    totalListings = totalResult.count ?? 0;
    soldListings = soldResult.count ?? 0;
    reviews = reviewsResult?.count ?? 0;
    messages = messagesResult?.count ?? 0;
    offers = offersResult?.count ?? 0;
  }

  return (
    <ProtectedProfile>
      <div className="min-h-screen max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">My Profile</h1>
          <p className="text-gray-600 dark:text-gray-400">Manage your account settings and view your activity</p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Overview */}
          <div className="lg:col-span-1">
            <ProfileOverview
              user={user || { id: '', email: '' }}
              profile={profile}
              stats={{
                activeListings: activeListings,
                totalListings: totalListings,
                soldListings: soldListings,
                reviews: reviews,
                messages: messages,
                offers: offers,
              }}
            />
          </div>

          {/* Profile Edit Form */}
          <div className="lg:col-span-2">
            <ProfileForm profile={profile} />
          </div>
        </div>
      </div>
    </ProtectedProfile>
  );
}
