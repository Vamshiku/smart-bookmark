# Smart Bookmark App

A private, real-time bookmark manager built with Next.js 14, Supabase, and Tailwind CSS.

## Live URL
[Your Vercel URL here]

## Tech Stack
- **Next.js 14** — App Router
- **Supabase** — Auth (Google OAuth), PostgreSQL database, Realtime subscriptions
- **Tailwind CSS** — Styling

## Features
- Google OAuth sign-in (no email/password)
- Add bookmarks (URL + title)
- Private per-user bookmarks (Row Level Security)
- Real-time updates across tabs (Supabase Realtime)
- Delete bookmarks

## Setup

### 1. Clone and install
```bash
git clone <your-repo>
cd smart-bookmark
npm install
```

### 2. Create a Supabase project
Go to [supabase.com](https://supabase.com) and create a new project.

### 3. Run the database schema
In Supabase Dashboard → SQL Editor, run the contents of `supabase-schema.sql`.

### 4. Enable Google OAuth in Supabase
- Supabase Dashboard → Authentication → Providers → Google
- Enable Google, add your Google OAuth Client ID and Secret
- Add `https://your-project.supabase.co/auth/v1/callback` as an authorized redirect URI in Google Cloud Console

### 5. Set environment variables
Copy `.env.local.example` to `.env.local` and fill in:
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 6. Run locally
```bash
npm run dev
```

### 7. Deploy to Vercel
```bash
npx vercel
```
Add the same environment variables in Vercel Dashboard → Settings → Environment Variables.

Also add your Vercel URL to Supabase → Authentication → URL Configuration:
- Site URL: `https://your-app.vercel.app`
- Redirect URLs: `https://your-app.vercel.app/**`

## Problems & Solutions

### Problem 1: Realtime not updating
**Issue:** Supabase Realtime requires the table to be added to the `supabase_realtime` publication.  
**Solution:** Added `alter publication supabase_realtime add table public.bookmarks;` in the schema SQL.

### Problem 2: Auth cookies and middleware
**Issue:** The `@supabase/ssr` package requires careful cookie handling in both middleware and server components to properly persist sessions.  
**Solution:** Used `createServerClient` in middleware to refresh the session on every request, and separate browser/server Supabase clients.

### Problem 3: Duplicate bookmarks on optimistic update + realtime
**Issue:** Adding a bookmark optimistically and then receiving the same record via realtime created duplicates.  
**Solution:** Added deduplication check in the realtime INSERT handler — if the ID already exists in state, skip the update.

### Problem 4: RLS blocking realtime events
**Issue:** Row Level Security can block Realtime from delivering events if not configured with a `filter`.  
**Solution:** Added `filter: \`user_id=eq.${user.id}\`` to the realtime subscription so Supabase filters server-side before broadcasting.
