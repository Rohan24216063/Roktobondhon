import { Bookmark } from 'lucide-react'
import { useSocial } from './store'
import { useRole } from './roles/roleStore'
import { Card, DemoBadge } from './ui'
import { PostCard } from './public/PostCard'
import { RolePostCard } from './roles/RolePostCard'

function SavedHeader({ count }: { count: number }) {
  return (
    <Card className="flex items-center gap-3 p-4">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-100 text-violet-700"><Bookmark className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1">
        <h1 className="text-lg font-bold text-slate-800">Saved</h1>
        <p className="text-xs text-slate-500">Post-এর "..." menu থেকে Save করা post এখানে থাকে।</p>
      </div>
      <DemoBadge />
      <span className="sr-only">{count}</span>
    </Card>
  )
}

/** Public: Save করা post */
export function SavedPage() {
  const s = useSocial()
  const saved = s.posts.filter((p) => p.saved)
  return (
    <div className="mx-auto max-w-2xl space-y-3 px-3 py-4" data-testid="saved-page">
      <SavedHeader count={saved.length} />
      {saved.map((p) => <PostCard key={p.id} post={p} />)}
      {saved.length === 0 && <Card className="p-8 text-center text-sm text-slate-500">এখনো কোনো post Save করা হয়নি।</Card>}
    </div>
  )
}

/** Hospital / Organization / Admin: Save করা post */
export function RoleSavedPage() {
  const s = useRole()
  const saved = s.posts.filter((p) => p.saved && !p.removed)
  return (
    <div className="mx-auto max-w-2xl space-y-3 px-3 py-4" data-testid="saved-page">
      <SavedHeader count={saved.length} />
      {saved.map((p) => <RolePostCard key={p.id} post={p} adminActions={s.role === 'admin'} />)}
      {saved.length === 0 && <Card className="p-8 text-center text-sm text-slate-500">এখনো কোনো post Save করা হয়নি।</Card>}
    </div>
  )
}
