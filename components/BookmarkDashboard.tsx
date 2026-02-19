'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase-client'
import { User } from '@supabase/supabase-js'

interface Bookmark {
  id: string
  url: string
  title: string
  created_at: string
  user_id: string
}

interface Props {
  user: User
  initialBookmarks: Bookmark[]
}

export default function BookmarkDashboard({ user, initialBookmarks }: Props) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const supabase = createClient()

  // Set up realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('bookmarks-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setBookmarks((prev) => {
            // Avoid duplicate if we already added optimistically
            if (prev.find(b => b.id === payload.new.id)) return prev
            return [payload.new as Bookmark, ...prev]
          })
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'bookmarks',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id))
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user.id, supabase])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!url.trim() || !title.trim()) {
      setError('Both URL and title are required.')
      return
    }

    // Basic URL validation
    let parsedUrl = url.trim()
    if (!parsedUrl.startsWith('http://') && !parsedUrl.startsWith('https://')) {
      parsedUrl = 'https://' + parsedUrl
    }

    setLoading(true)
    const { data, error: insertError } = await supabase
      .from('bookmarks')
      .insert({ url: parsedUrl, title: title.trim(), user_id: user.id })
      .select()
      .single()

    if (insertError) {
      setError(insertError.message)
    } else if (data) {
      // Optimistic update
      setBookmarks((prev) => {
        if (prev.find(b => b.id === data.id)) return prev
        return [data, ...prev]
      })
      setUrl('')
      setTitle('')
    }
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const { error: deleteError } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (deleteError) {
      setError(deleteError.message)
      setDeletingId(null)
    }
    // Realtime will remove from state
    setTimeout(() => setDeletingId(null), 500)
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  }

  const getDomain = (urlStr: string) => {
    try {
      return new URL(urlStr).hostname.replace('www.', '')
    } catch {
      return urlStr
    }
  }

  return (
    <div className="grain min-h-screen bg-paper">
      {/* Header */}
      <header className="border-b border-cream bg-paper/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 border border-ink flex items-center justify-center">
              <span className="font-display text-sm font-semibold">B</span>
            </div>
            <span className="font-display text-lg font-semibold">Bookmark</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              {user.user_metadata?.avatar_url && (
                <img
                  src={user.user_metadata.avatar_url}
                  alt="avatar"
                  className="w-7 h-7 rounded-full border border-cream"
                />
              )}
              <span className="text-sm text-muted font-light hidden sm:block">
                {user.user_metadata?.name || user.email}
              </span>
            </div>
            <button
              onClick={handleSignOut}
              className="text-xs text-muted hover:text-accent transition-colors uppercase tracking-widest font-medium"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-12">
        {/* Title section */}
        <div className="mb-10 animate-fade-up">
          <h1 className="font-display text-4xl font-semibold mb-1">
            Your Library
          </h1>
          <div className="flex items-center gap-3">
            <div className="h-px w-8 bg-gold" />
            <p className="text-muted text-sm font-light">
              {bookmarks.length} {bookmarks.length === 1 ? 'bookmark' : 'bookmarks'} saved
            </p>
          </div>
        </div>

        {/* Add bookmark form */}
        <div className="mb-10 p-6 bg-cream border border-cream/80 animate-fade-up" style={{ animationDelay: '0.1s' }}>
          <h2 className="font-display text-lg font-semibold mb-4">Add a bookmark</h2>
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <input
                type="text"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full bg-paper border border-cream focus:border-ink outline-none px-4 py-3 text-sm font-mono placeholder:text-muted/50 transition-colors"
              />
            </div>
            <div>
              <input
                type="text"
                placeholder="Title or description"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-paper border border-cream focus:border-ink outline-none px-4 py-3 text-sm placeholder:text-muted/50 transition-colors"
              />
            </div>
            {error && (
              <p className="text-accent text-xs font-medium">{error}</p>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ink text-paper py-3 text-sm font-medium tracking-wider uppercase hover:bg-accent transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving…' : 'Save Bookmark'}
            </button>
          </form>
        </div>

        {/* Bookmark list */}
        <div className="space-y-2">
          {bookmarks.length === 0 ? (
            <div className="text-center py-16 animate-fade-up">
              <div className="w-12 h-px bg-gold mx-auto mb-4" />
              <p className="text-muted font-light text-sm">No bookmarks yet.</p>
              <p className="text-muted font-light text-xs mt-1">Add your first link above.</p>
            </div>
          ) : (
            bookmarks.map((bookmark, i) => (
              <div
                key={bookmark.id}
                className={`group flex items-start gap-4 p-4 bg-paper border border-cream hover:border-ink/20 transition-all duration-200 animate-slide-in ${
                  deletingId === bookmark.id ? 'opacity-30 scale-98' : ''
                }`}
                style={{ animationDelay: `${i * 0.04}s` }}
              >
                {/* Favicon */}
                <div className="mt-0.5 flex-shrink-0">
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${getDomain(bookmark.url)}&sz=32`}
                    alt=""
                    className="w-5 h-5 opacity-70"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-sm text-ink hover:text-accent transition-colors line-clamp-1 block"
                  >
                    {bookmark.title}
                  </a>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-muted font-mono">{getDomain(bookmark.url)}</span>
                    <span className="text-xs text-cream">·</span>
                    <span className="text-xs text-muted font-light">{formatDate(bookmark.created_at)}</span>
                  </div>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => handleDelete(bookmark.id)}
                  disabled={deletingId === bookmark.id}
                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted hover:text-accent p-1"
                  aria-label="Delete bookmark"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Realtime indicator */}
        <div className="mt-8 flex items-center gap-2 justify-center">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs text-muted font-light">Live — updates in real-time</span>
        </div>
      </main>
    </div>
  )
}
