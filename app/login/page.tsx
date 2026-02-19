'use client'

import { createClient } from '@/lib/supabase-client'

export default function LoginPage() {
  const supabase = createClient()

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    })
  }

  return (
    <div className="grain min-h-screen flex items-center justify-center bg-paper relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cream rounded-full -translate-y-1/2 translate-x-1/2 opacity-60" />
      <div className="absolute bottom-0 left-0 w-64 h-64 bg-cream rounded-full translate-y-1/2 -translate-x-1/2 opacity-40" />
      <div className="absolute top-1/3 left-1/4 w-2 h-32 bg-gold opacity-30" />
      <div className="absolute bottom-1/3 right-1/4 w-2 h-24 bg-accent opacity-20" />

      <div className="relative z-10 text-center px-8 animate-fade-up">
        {/* Logo mark */}
        <div className="inline-flex items-center justify-center w-16 h-16 border-2 border-ink mb-8">
          <span className="font-display text-2xl font-semibold">B</span>
        </div>

        <h1 className="font-display text-5xl md:text-6xl font-semibold text-ink mb-3 leading-tight">
          Bookmark
        </h1>
        <p className="font-body text-muted text-lg mb-2 font-light tracking-wide">
          Save what matters. Find it again.
        </p>
        <div className="w-12 h-px bg-gold mx-auto mb-10" />

        <p className="text-muted text-sm mb-8 font-light">
          Your private collection of links, organized and real-time.
        </p>

        <button
          onClick={handleGoogleLogin}
          className="group relative inline-flex items-center gap-3 bg-ink text-paper px-8 py-4 text-sm font-medium tracking-wider uppercase transition-all duration-200 hover:bg-accent"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#fff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#fff" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#fff" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continue with Google
        </button>

        <p className="mt-8 text-xs text-muted font-light">
          Bookmarks are private to your account only.
        </p>
      </div>
    </div>
  )
}
