import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Bell, Bookmark, Building2, CalendarDays, Droplets, HeartHandshake, History, MessageCircle, Plus, Trophy, UserCheck, UserPlus, UserRound, Users,
} from 'lucide-react'
import { ME, bn, campaigns, mutualFriends } from '../demoData'
import { useSocial } from '../store'
import { AntiBrokerNote, Avatar, BloodBadge, Card, DemoBadge, PersonAvatar, ViewMore, cn } from '../ui'
import { PUB } from './PublicLayout'
import { PostCard } from './PostCard'
import { BloodRequestModal, CreateStoryModal, StoryViewer } from './Forms'
import type { Story } from '../demoData'

export function LeftPageList() {
  const { person, pages, following } = useSocial()
  const me = person(ME)
  const items = [
    { to: `${PUB}/friends`, label: 'Friends', icon: Users },
    { to: `${PUB}/blood-request`, label: 'Blood Request', icon: Droplets },
    { to: `${PUB}/blood-donation`, label: 'Blood Donation', icon: HeartHandshake },
    { to: `${PUB}/donor`, label: 'Donor Dashboard', icon: HeartHandshake },
    { to: `${PUB}/donor-registration`, label: 'Donor Registration', icon: UserCheck },
    { to: `${PUB}/donation-history`, label: 'Donation History', icon: History },
    { to: `${PUB}/leaderboard`, label: 'Donor Leaderboard', icon: Trophy },
    { to: `${PUB}/hospitals`, label: 'Hospitals Directory', icon: Building2 },
    { to: `${PUB}/messenger`, label: 'Messenger', icon: MessageCircle },
    { to: `${PUB}/notifications`, label: 'Notifications', icon: Bell },
    { to: `${PUB}/saved`, label: 'Saved', icon: Bookmark },
  ]
  const hospitals = pages.filter((p) => p.kind === 'hospital')
  const orgs = pages.filter((p) => p.kind === 'organization')
  return (
    <aside className="space-y-3" aria-label="Page list">
      <Card className="p-2">
        <div className="flex items-center justify-between px-2 pb-1 pt-1">
          <h2 className="text-sm font-bold text-slate-700">Page list</h2>
          <DemoBadge />
        </div>
        <Link to={`${PUB}/profile`} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100">
          <PersonAvatar id={ME} size={34} />
          <span className="truncate text-sm font-semibold">{me.name}</span>
        </Link>
        {items.map((it) => (
          <Link key={it.to} to={it.to} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100">
            <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-rose-50 text-red-600"><it.icon className="h-[18px] w-[18px]" /></span>
            <span className="truncate text-sm font-semibold">{it.label}</span>
          </Link>
        ))}
      </Card>
      <Card className="p-2">
        <h2 className="flex items-center gap-1.5 px-2 py-1 text-sm font-bold text-slate-700"><Building2 className="h-4 w-4 text-sky-600" /> Hospital Pages</h2>
        {hospitals.map((p) => (
          <Link key={p.id} to={`${PUB}/pages/${p.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100">
            <Avatar name={p.name} kind="hospital" size={32} />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span>{following.includes(p.id) && <span className="text-[11px] text-slate-500">Following</span>}</span>
          </Link>
        ))}
      </Card>
      <Card className="p-2">
        <h2 className="flex items-center gap-1.5 px-2 py-1 text-sm font-bold text-slate-700"><Users className="h-4 w-4 text-amber-600" /> Organization Pages</h2>
        {orgs.map((p) => (
          <Link key={p.id} to={`${PUB}/pages/${p.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100">
            <Avatar name={p.name} kind="organization" size={32} />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span>{following.includes(p.id) && <span className="text-[11px] text-slate-500">Following</span>}</span>
          </Link>
        ))}
      </Card>
      <p className="px-2 text-[11px] text-slate-400">Page list-এর তালিকা নমুনা (DEMO); কোনগুলো থাকবে তা এখনো চূড়ান্ত নয়।</p>
      <AntiBrokerNote compact />
    </aside>
  )
}

export function RightSidebar() {
  const s = useSocial()
  const incoming = s.people.filter((p) => s.relations[p.id] === 'incoming')
  const suggestions = s.people.filter((p) => (s.relations[p.id] ?? 'none') === 'suggestion' || s.relations[p.id] === 'none').filter((p) => p.id !== ME)
  return (
    <aside className="space-y-3" aria-label="ডান পাশের তালিকা">
      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><CalendarDays className="h-4 w-4 text-red-600" /> Campaign</h2>
        <ul className="space-y-1">
          {campaigns.slice(0, 3).map((c) => (
            <li key={c.id}>
              <Link to={`${PUB}/campaigns`} className="flex items-start gap-2.5 rounded-lg p-1.5 hover:bg-slate-100">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><CalendarDays className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0"><span className="block truncate text-sm font-semibold">{c.title}</span><span className="block truncate text-xs text-slate-500">{c.date} · {c.area}</span></span>
              </Link>
            </li>
          ))}
        </ul>
        <ViewMore to={`${PUB}/campaigns`} />
      </Card>

      <Card className="p-3">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-700">Friend Request</h2>
          {incoming.length > 0 && <span className="rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">{bn(incoming.length)}</span>}
        </div>
        {incoming.length === 0 && <p className="px-1 text-xs text-slate-500">কোনো নতুন request নেই।</p>}
        <ul className="space-y-2">
          {incoming.slice(0, 2).map((p) => (
            <li key={p.id} className="flex items-start gap-2.5">
              <Link to={`${PUB}/profile/${p.id}`}><PersonAvatar id={p.id} size={44} /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`${PUB}/profile/${p.id}`} className="block truncate text-sm font-semibold hover:underline">{p.name}</Link>
                <p className="text-xs text-slate-500">{p.bloodGroup} · {bn((mutualFriends[p.id] ?? 0))} জন mutual</p>
                <div className="mt-1.5 flex gap-1.5">
                  <button type="button" onClick={() => { s.setRelation(p.id, 'friend'); s.toast(`${p.name} এখন আপনার friend`) }} className="flex-1 rounded-md bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700">Confirm</button>
                  <button type="button" onClick={() => s.setRelation(p.id, 'none')} className="flex-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200">Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <ViewMore to={`${PUB}/friends?section=requests`} />
      </Card>

      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><UserPlus className="h-4 w-4 text-red-600" /> Friend request পাঠান</h2>
        {suggestions.length === 0 && <p className="px-1 text-xs text-slate-500">কোনো suggestion নেই।</p>}
        <ul className="space-y-2">
          {suggestions.slice(0, 2).map((p) => (
            <li key={p.id} className="flex items-center gap-2.5">
              <Link to={`${PUB}/profile/${p.id}`}><PersonAvatar id={p.id} size={40} /></Link>
              <div className="min-w-0 flex-1">
                <Link to={`${PUB}/profile/${p.id}`} className="block truncate text-sm font-semibold hover:underline">{p.name}</Link>
                <p className="truncate text-xs text-slate-500">{p.bloodGroup} · {p.area}</p>
              </div>
              <button type="button" aria-label={`${p.name}-কে friend request পাঠান`} onClick={() => { s.setRelation(p.id, 'outgoing'); s.toast('Friend request পাঠানো হয়েছে') }} className="rounded-md bg-rose-50 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-rose-100">Add</button>
            </li>
          ))}
        </ul>
        <ViewMore to={`${PUB}/friends?section=suggestions`} />
      </Card>

      <Card className="p-3">
        <h2 className="mb-2 text-sm font-bold text-slate-700">Contacts</h2>
        <ul className="space-y-1">
          {s.contacts.slice(0, 3).map((c) => (
            <li key={c.id} className="flex items-center gap-2.5 rounded-lg p-1 hover:bg-slate-50">
              {c.joinedUserId ? <PersonAvatar id={c.joinedUserId} size={34} /> : <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-slate-200 text-slate-500"><UserRound className="h-4 w-4" /></span>}
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{c.name}</span><span className="block font-mono text-[11px] text-slate-500">{c.phone}</span></span>
              <span className={cn('shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold', c.joinedUserId ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>{c.joinedUserId ? 'যোগ দিয়েছেন' : 'যোগ দেননি'}</span>
            </li>
          ))}
        </ul>
        <ViewMore to={`${PUB}/friends?section=contacts`} />
      </Card>
    </aside>
  )
}

function Stories({ onCreate, onOpen }: { onCreate: () => void; onOpen: (s: Story) => void }) {
  const { stories, authorName } = useSocial()
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" data-testid="stories">
      <button type="button" onClick={onCreate} className="relative flex h-[190px] w-[112px] shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm">
        <span className="flex flex-1 items-center justify-center bg-rose-100"><PersonAvatar id={ME} size={56} /></span>
        <span className="absolute left-1/2 top-[104px] flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full border-4 border-white bg-red-600 text-white"><Plus className="h-4 w-4" /></span>
        <span className="flex h-[56px] items-end justify-center pb-2 text-xs font-semibold text-slate-800">Create story</span>
      </button>
      {stories.map((st) => (
        <button key={st.id} type="button" onClick={() => onOpen(st)} className={cn('relative flex h-[190px] w-[112px] shrink-0 flex-col justify-between overflow-hidden rounded-xl p-2 text-left text-white shadow-sm', st.kind === 'request' ? 'bg-gradient-to-b from-red-500 to-rose-800' : 'bg-gradient-to-b from-emerald-500 to-teal-800')}>
          <span className={cn('flex h-9 w-9 items-center justify-center rounded-full border-[3px] bg-white/20 text-sm font-bold', st.seen ? 'border-white/40' : 'border-white')}>{st.bloodGroup}</span>
          <span>
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-white/80">{st.kind === 'request' ? 'Blood Request' : 'Donation'}</span>
            <span className="line-clamp-2 block text-xs font-bold leading-tight">{st.title}</span>
            <span className="mt-0.5 block truncate text-[10px] text-white/85">{authorName(st.authorType, st.authorId)}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

export function NewsfeedPage() {
  const s = useSocial()
  const location = useLocation()
  const [requestOpen, setRequestOpen] = useState(false)
  const [storyOpen, setStoryOpen] = useState(false)
  const [viewing, setViewing] = useState<Story | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)
  const me = s.person(ME)

  useEffect(() => {
    const id = location.hash.replace('#post-', '')
    if (!id) return
    setHighlight(id)
    setTimeout(() => document.getElementById(`post-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100)
  }, [location.hash])

  const visible = s.posts.filter((p) => !s.blocked.includes(p.authorId) && !(p.sharedById && s.blocked.includes(p.sharedById)))

  return (
    <div className="grid gap-4 px-2 py-4 sm:px-3 lg:grid-cols-[20%_60%_20%] lg:gap-0">
      <div className="hidden lg:block lg:px-3"><LeftPageList /></div>

      <section className="min-w-0 space-y-3 lg:px-3" aria-label="Newsfeed">
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <Link to={`${PUB}/profile`}><PersonAvatar id={ME} size={40} /></Link>
            <button type="button" onClick={() => setRequestOpen(true)} className="h-10 min-w-0 flex-1 truncate rounded-full bg-slate-100 px-4 text-left text-[15px] text-slate-500 hover:bg-slate-200">
              What's on your mind?
            </button>
            <BloodBadge group={me.bloodGroup} size="sm" className="hidden sm:inline-flex" />
          </div>
          <p className="mt-2 flex items-center gap-1 px-1 text-[11px] text-slate-500"><Droplets className="h-3 w-3 text-red-500" /> এখানে চাপলে Blood Request form খুলবে। Post শুধু Blood Request বা Donation হতে পারে।</p>
        </Card>

        <Stories onCreate={() => setStoryOpen(true)} onOpen={(st) => { s.markStorySeen(st.id); setViewing(st) }} />

        <div className="flex items-center justify-between px-1">
          <h1 className="text-sm font-bold text-slate-600">সাম্প্রতিক post</h1>
          <DemoBadge />
        </div>

        {visible.map((p) => <PostCard key={p.id} post={p} highlight={highlight === p.id} />)}
        {visible.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">কোনো post নেই।</Card>}

        {/* Mobile: left/right sidebar content below the feed */}
        <div className="space-y-3 pt-2 lg:hidden">
          <RightSidebar />
        </div>
        <div className="lg:hidden">
          <LeftPageList />
        </div>
      </section>

      <div className="hidden lg:block lg:px-3"><RightSidebar /></div>

      {requestOpen && <BloodRequestModal onClose={() => setRequestOpen(false)} />}
      {storyOpen && <CreateStoryModal onClose={() => setStoryOpen(false)} />}
      {viewing && <StoryViewer story={viewing} onClose={() => setViewing(null)} onOpenPost={(pid) => { setViewing(null); document.getElementById(`post-${pid}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); setHighlight(pid) }} />}
    </div>
  )
}
