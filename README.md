# Student Marketplace

A secure, centralized marketplace platform where students can safely buy and sell used items within their campus community.

## Features

### Core Features ✅
- **User Authentication & Profiles**: Secure signup/login with student verification
- **Product Listings**: Create, view, edit, and manage product listings with images
- **Search & Sort**: Full-text search with price, category, and date sorting
- **Category Filters**: Easy navigation through categorized listings
- **In-App Messaging**: Direct chat with sellers for inquiries and negotiations
- **Admin Portal**: Complete moderation system for listing approval and category management

### UI/UX Highlights
- Modern, student-friendly interface with gradient designs
- Responsive layout for mobile and desktop
- Intuitive navigation and filtering
- Real-time updates

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Realtime)
- **Validation**: Zod + React Hook Form
- **Icons**: Lucide React

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- Supabase account (free tier works)

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Set up Supabase**:
   - Create a new Supabase project at https://supabase.com
   - Go to SQL Editor and run the migration file: `supabase/migrations/001_initial_schema.sql`
   - Get your project URL and anon key from Settings > API

3. **Configure environment variables**:
   Create a `.env.local` file in the root directory:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. **Run the development server**:
```bash
npm run dev
```

5. **Open your browser**:
   Navigate to http://localhost:3000

## Database Setup

The migration file (`supabase/migrations/001_initial_schema.sql`) creates:
- `profiles` table (extends auth.users)
- `categories` table
- `products` table
- `messages` table
- `admin_moderation` table
- Row Level Security (RLS) policies
- Default categories (Books, Electronics, Furniture, etc.)

### Creating an Admin User

After signing up as a regular user, you can manually set a user as admin in Supabase:

```sql
UPDATE profiles SET role = 'admin' WHERE email = 'your-admin-email@campus.edu';
```

## Project Structure

```
├── app/                    # Next.js app router pages
│   ├── auth/              # Authentication pages
│   ├── products/          # Product listing pages
│   ├── dashboard/         # User dashboard
│   ├── admin/             # Admin portal
│   └── messages/          # Messaging system
├── components/            # React components
│   ├── products/          # Product-related components
│   ├── messages/          # Chat/messaging components
│   ├── admin/             # Admin components
│   └── shared/            # Shared components (Navbar, etc.)
├── lib/
│   ├── supabase/          # Supabase client configuration
│   ├── validations/       # Zod validation schemas
│   └── utils/             # Utility functions
├── types/                 # TypeScript type definitions
└── supabase/
    └── migrations/        # Database migrations
```

## Features in Detail

### Authentication
- Email/password authentication via Supabase Auth
- Student verification with student ID and campus name
- Protected routes with middleware

### Product Listings
- Rich product creation with images, descriptions, pricing
- Status workflow: pending_moderation → active → sold/deleted
- Category-based organization
- Search across title and description

### Admin Portal
- Product moderation queue (approve/reject/delete)
- Category management (add/delete categories)
- Admin-only access with role-based permissions

### Messaging
- Direct one-on-one messaging between users
- Conversation list
- Real-time updates (ready for Supabase Realtime integration)

## Security

- Row Level Security (RLS) policies on all tables
- User can only edit their own products
- Messages are private between sender/receiver
- Admin-only access to moderation features

## Next Steps / Future Enhancements

- Image upload to Supabase Storage (currently using data URLs)
- Real-time chat with Supabase Realtime subscriptions
- Offer negotiation system
- Mock payment gateway
- Email notifications
- Product favorites/wishlist
- Rating/review system

## License

MIT License - feel free to use this project for your own purposes.

## Support

For issues or questions, please check the implementation plan document or create an issue in the repository.

