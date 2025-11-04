# Student-to-Student Marketplace - Implementation Plan

## 📋 Project Overview

Build a secure, centralized marketplace where students can safely buy and sell used items (books, electronics, etc.) within their campus community.

---

## 🏗️ Architecture & Tech Stack

### Frontend
- **Framework**: Next.js 14+ (App Router) with TypeScript
- **UI Library**: React with Tailwind CSS
- **Forms**: React Hook Form + Zod for validation
- **State Management**: React Context / Zustand (for global state)
- **Image Upload**: Cloudinary or Supabase Storage

### Backend
- **Database & Auth**: Supabase (PostgreSQL + Row Level Security)
- **Real-time**: Supabase Realtime (for chat/messages)
- **Storage**: Supabase Storage (for product images)

### Additional Tools
- **API Contracts**: OpenAPI specification (contract-first approach)
- **Type Safety**: Generated TypeScript clients from OpenAPI

---

## 📦 Core Features Implementation Plan

### Phase 1: Foundation & Authentication (Week 1)

#### 1.1 Project Setup
- [ ] Initialize Next.js project with TypeScript
- [ ] Configure Tailwind CSS
- [ ] Set up Supabase project and initialize client
- [ ] Configure environment variables (.env.local)
- [ ] Set up project structure (components, lib, app, types)

#### 1.2 Database Schema Design
```sql
-- Core Tables:
- users (extends Supabase auth.users)
  - student_id, campus_name, verified_student (boolean)
  
- products
  - id, seller_id, title, description, price, category_id
  - condition, images[], created_at, updated_at, status (active/sold/deleted)
  
- categories
  - id, name, icon, slug
  
- messages
  - id, sender_id, receiver_id, product_id, content, read_at, created_at
  
- offers
  - id, product_id, buyer_id, seller_id, amount, status (pending/accepted/rejected), created_at
  
- admin_moderation
  - id, product_id, admin_id, action, reason, created_at
```

#### 1.3 Authentication System
- [ ] Supabase Auth setup (email/password, optional OAuth)
- [ ] Student verification system (email domain check or manual verification)
- [ ] Protected routes middleware
- [ ] User profile page (view/edit)
- [ ] Role-based access (student/admin)

**Zod Schemas:**
- `SignUpSchema`, `SignInSchema`, `ProfileUpdateSchema`

---

### Phase 2: Product Listings (Week 2)

#### 2.1 Product CRUD Operations
- [ ] Create product listing page (form with image upload)
- [ ] List products page (grid/list view)
- [ ] Product detail page
- [ ] Edit/delete own listings
- [ ] Image upload to Supabase Storage

**Zod Schemas:**
- `ProductCreateSchema`, `ProductUpdateSchema`, `ProductQuerySchema`

#### 2.2 Categories & Filtering
- [ ] Category management (admin-only)
- [ ] Category filter sidebar/component
- [ ] Multi-select category filter
- [ ] URL query params for filters

---

### Phase 3: Search & Discovery (Week 2-3)

#### 3.1 Search Functionality
- [ ] Full-text search (PostgreSQL `tsvector` or Supabase full-text search)
- [ ] Search bar component (debounced input)
- [ ] Search results page with highlighting

#### 3.2 Sorting Options
- [ ] Sort by: Price (low-high, high-low), Date (newest, oldest), Relevance
- [ ] Sort dropdown component
- [ ] Persist sort preference in URL

#### 3.3 Category Filters
- [ ] Filter by category (single/multiple)
- [ ] Filter by price range (min/max sliders)
- [ ] Filter by condition (new, like-new, used, etc.)
- [ ] Clear filters button

**Components:**
- `SearchBar`, `SortDropdown`, `CategoryFilter`, `PriceRangeFilter`

---

### Phase 4: Messaging System (Week 3-4)

#### 4.1 In-App Chat
- [ ] Messages table with real-time subscriptions
- [ ] Chat list page (conversations)
- [ ] Chat detail page (one-on-one with seller)
- [ ] Real-time message updates (Supabase Realtime)
- [ ] Message notifications (unread count)
- [ ] "Message Seller" button on product pages

**Zod Schemas:**
- `MessageCreateSchema`, `MessageQuerySchema`

**Components:**
- `ChatList`, `ChatWindow`, `MessageBubble`, `MessageInput`

---

### Phase 5: Admin Dashboard (Week 4)

#### 5.1 Admin Moderation
- [ ] Admin-only routes and middleware
- [ ] Admin dashboard layout
- [ ] Product moderation queue (pending/reported listings)
- [ ] Actions: Approve, Reject, Delete
- [ ] Moderation history/logs
- [ ] Admin user management (verify students)

**Components:**
- `AdminDashboard`, `ModerationQueue`, `ProductModerationCard`

---

### Phase 6: Bonus Features (Week 5)

#### 6.1 Mock Payment Gateway
- [ ] Payment simulation flow
- [ ] Order/transaction table
- [ ] Payment status tracking (pending, completed, failed)
- [ ] "Buy Now" button integration
- [ ] Transaction history page

**Zod Schemas:**
- `PaymentIntentSchema`, `TransactionSchema`

#### 6.2 Offer Negotiation System
- [ ] Offers table (bonus feature)
- [ ] "Make Offer" button on product pages
- [ ] Offer creation form (amount input)
- [ ] Seller offer management (accept/reject/counter)
- [ ] Offer notifications
- [ ] Offer history

**Zod Schemas:**
- `OfferCreateSchema`, `OfferUpdateSchema`, `OfferStatusSchema`

**Components:**
- `OfferForm`, `OffersList`, `OfferCard`

---

## 📁 Project Structure

```
student-marketplace/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── signup/
│   ├── (dashboard)/
│   │   ├── profile/
│   │   ├── listings/
│   │   │   ├── new/
│   │   │   └── [id]/edit
│   │   ├── messages/
│   │   └── admin/
│   ├── products/
│   │   ├── page.tsx (listings)
│   │   ├── [id]/page.tsx (detail)
│   │   └── search/page.tsx
│   ├── api/
│   │   └── (route handlers)
│   └── layout.tsx
├── components/
│   ├── ui/ (shadcn/ui or custom)
│   ├── products/
│   ├── chat/
│   ├── admin/
│   └── shared/
├── lib/
│   ├── supabase/
│   ├── validations/ (Zod schemas)
│   ├── api/ (typed clients)
│   └── utils/
├── types/
│   └── database.ts (generated from Supabase)
├── hooks/
│   └── (custom React hooks)
└── public/
```

---

## 🔒 Security Considerations

1. **Row Level Security (RLS)** in Supabase:
   - Products: Users can only edit/delete their own listings
   - Messages: Users can only see their own conversations
   - Admin: Special admin role with elevated permissions

2. **Image Upload Security**:
   - File type validation (images only)
   - File size limits
   - Virus scanning (optional)

3. **Input Validation**:
   - All forms validated with Zod
   - Sanitize user inputs
   - SQL injection prevention (Supabase handles this)

4. **Authentication**:
   - Protected API routes
   - Session management
   - CSRF protection (Next.js built-in)

---

## 🧪 Testing Strategy

1. **Unit Tests**: Zod schemas, utility functions
2. **Component Tests**: React Testing Library
3. **Integration Tests**: API routes, database operations
4. **E2E Tests**: Critical user flows (list, search, message)

---

## 📊 Database Schema (Detailed)

### Tables:

1. **users** (extends Supabase auth)
   - id (UUID, PK)
   - email
   - full_name
   - student_id (text, unique)
   - campus_name (text)
   - verified_student (boolean, default false)
   - role (enum: student, admin)
   - avatar_url (text)
   - created_at, updated_at

2. **categories**
   - id (UUID, PK)
   - name (text)
   - slug (text, unique)
   - icon (text)
   - created_at

3. **products**
   - id (UUID, PK)
   - seller_id (UUID, FK → users.id)
   - category_id (UUID, FK → categories.id)
   - title (text)
   - description (text)
   - price (decimal)
   - condition (enum: new, like_new, used, fair)
   - images (text[]) - URLs from Supabase Storage
   - status (enum: active, sold, deleted, pending_moderation)
   - created_at, updated_at
   - Indexes: seller_id, category_id, status, created_at

4. **messages**
   - id (UUID, PK)
   - sender_id (UUID, FK → users.id)
   - receiver_id (UUID, FK → users.id)
   - product_id (UUID, FK → products.id, nullable)
   - content (text)
   - read_at (timestamp, nullable)
   - created_at
   - Indexes: (sender_id, receiver_id), product_id

5. **offers** (bonus)
   - id (UUID, PK)
   - product_id (UUID, FK → products.id)
   - buyer_id (UUID, FK → users.id)
   - seller_id (UUID, FK → users.id)
   - amount (decimal)
   - status (enum: pending, accepted, rejected, counter_offer)
   - counter_amount (decimal, nullable)
   - created_at, updated_at
   - Indexes: product_id, buyer_id, seller_id

6. **transactions** (bonus - mock payments)
   - id (UUID, PK)
   - product_id (UUID, FK → products.id)
   - buyer_id (UUID, FK → users.id)
   - seller_id (UUID, FK → users.id)
   - amount (decimal)
   - status (enum: pending, completed, failed, refunded)
   - payment_intent_id (text, nullable)
   - created_at, updated_at

7. **admin_moderation**
   - id (UUID, PK)
   - product_id (UUID, FK → products.id)
   - admin_id (UUID, FK → users.id)
   - action (enum: approve, reject, delete)
   - reason (text, nullable)
   - created_at

---

## 🚀 Development Phases Summary

| Phase | Features | Estimated Time |
|-------|----------|----------------|
| Phase 1 | Auth, Database Setup, User Profiles | Week 1 |
| Phase 2 | Product CRUD, Categories | Week 2 |
| Phase 3 | Search, Sort, Filters | Week 2-3 |
| Phase 4 | Messaging/Chat System | Week 3-4 |
| Phase 5 | Admin Dashboard | Week 4 |
| Phase 6 | Payment Gateway + Offers (Bonus) | Week 5 |

**Total Estimated Time**: 4-5 weeks (core features) + 1 week (bonus)

---

## ✅ Definition of Done

- [ ] All core features implemented and tested
- [ ] Responsive design (mobile + desktop)
- [ ] RLS policies configured for security
- [ ] Type-safe API contracts (OpenAPI + Zod)
- [ ] Error handling and loading states
- [ ] Basic documentation for setup/deployment
- [ ] No new dependencies beyond approved stack
- [ ] Tests passing

---

## 📝 Next Steps

1. Initialize Next.js project
2. Set up Supabase project and configure environment
3. Design and create database schema with migrations
4. Implement authentication flow
5. Build product listing features incrementally
6. Add search, filters, and sorting
7. Implement messaging system
8. Create admin dashboard
9. Add bonus features (if time permits)
10. Testing and deployment preparation

---

## 🔗 Key Dependencies

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "@supabase/supabase-js": "^2.38.0",
    "@supabase/ssr": "^0.0.0",
    "zod": "^3.22.0",
    "react-hook-form": "^7.48.0",
    "@hookform/resolvers": "^3.3.0",
    "zustand": "^4.4.0"
  },
  "devDependencies": {
    "typescript": "^5.0.0",
    "tailwindcss": "^3.3.0",
    "@types/node": "^20.0.0"
  }
}
```

---

This plan follows a modular, contract-first approach with Supabase as the backend, ensuring security, scalability, and maintainability.

