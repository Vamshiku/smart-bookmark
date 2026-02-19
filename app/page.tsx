import { createClient } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import BookmarkDashboard from '@/components/BookmarkDashboard'

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: bookmarks } = await supabase
    .from('bookmarks')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <BookmarkDashboard
      user={user}
      initialBookmarks={bookmarks || []}
    />
  )
}
