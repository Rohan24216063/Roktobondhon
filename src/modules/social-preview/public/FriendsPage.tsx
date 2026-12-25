import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Contact, Home, Search, Send, UserCheck, UserPlus, UserRound, Users } from 'lucide-react'
import { ME, bn, donationStatus, mutualFriends } from '../demoData'
import { useSocial } from '../store'
import { AntiBrokerNote, Avatar, BloodBadge, Card, DemoBadge, PersonAvatar, cn } from '../ui'
import { PUB } from './PublicLayout'

type Section = 'home' | 'requests' | 'suggestions' | 'contacts' | 'all' | 'sent'
const MENU: { key: Section; label: string; icon: typeof Home }[] = [
  { key: 'home', label: 'Home', icon: Home },
  { key: 'requests', label: 'Friend Requests', icon: UserCheck },
  { key: 'suggestions', label: 'Suggestions', icon: UserPlus },
  { key: 'contacts', label: 'Contacts', icon: Contact },
  { key: 'all', label: 'All Friends', icon: Users },
  { key: 'sent', label: 'Sent Requests', icon: Send },
]

const primary = 'rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700'
const soft = 'rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-200'

function PersonCard({ id, children, note }: { id: string; children: React.ReactNode; note?: string }) {
  const { person } = useSocial()
  const p = person(id)
  const st = donationStatus(p)
  return (
    <Card className="flex gap-3 p-3">
      <Link to={`${PUB}/profile/${id}`} className="shrink-0"><Avatar name={p.name} hue={p.hue} size={84} className="!rounded-xl" /></Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <Link to={`${PUB}/profile/${id}`} className="truncate text-[15px] font-bold hover:underline">{p.name}</Link>
          <BloodBadge group={p.bloodGroup} size="sm" />
        </div>
        <p className="truncate text-xs text-slate-500">{bn(mutualFriends[id] ?? 0)} জন mutual friends · {p.area}</p>
        <p className={cn('mt-0.5 text-xs font-semibold', st.eligible ? 'text-emerald-700' : 'text-amber-700')}>{st.text}</p>
        {note && <p className="text-xs text-slate-500">{note}</p>}
        <div className="mt-2 flex flex-wrap gap-2">{children}</div>
      </div>
    </Card>
  )
}

export function FriendsPage() {
  const s = useSocial()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const raw = params.get('section') as Section | null
  const section: Section = raw && MENU.some((m) => m.key === raw) ? raw : 'home'
  const [q, setQ] = useState('')
  const go = (k: Section) => setParams(k === 'home' ? {} : { section: k })

  const by = (rel: string) => s.people.filter((p) => p.id !== ME && (s.relations[p.id] ?? 'none') === rel)
  const incoming = by('incoming')
  const suggestions = s.people.filter((p) => p.id !== ME && ['suggestion', 'none'].includes(s.relations[p.id] ?? 'none'))
  const friends = by('friend').filter((p) => p.name.includes(q.trim()))
  const sent = by('outgoing')

  const requestCards = (list: typeof incoming) => (
    <div className="grid gap-3 md:grid-cols-2">
      {list.map((p) => (
        <PersonCard key={p.id} id={p.id}>
          <button type="button" className={primary} onClick={() => { s.setRelation(p.id, 'friend'); s.toast(`${p.name} এখন আপনার friend`) }}>Confirm</button>
          <button type="button" className={soft} onClick={() => s.setRelation(p.id, 'none')}>Delete</button>
        </PersonCard>
      ))}
      {list.length === 0 && <p className="text-sm text-slate-500">কোনো friend request নেই।</p>}
    </div>
  )
  const suggestionCards = (list: typeof suggestions) => (
    <div className="grid gap-3 md:grid-cols-2">
      {list.map((p) => (
        <PersonCard key={p.id} id={p.id}>
          <button type="button" className={primary} onClick={() => { s.setRelation(p.id, 'outgoing'); s.toast('Friend request পাঠানো হয়েছে') }}>Add Friend</button>
          <button type="button" className={soft} onClick={() => s.setRelation(p.id, 'removed')}>Remove</button>
        </PersonCard>
      ))}
      {list.length === 0 && <p className="text-sm text-slate-500">কোনো suggestion নেই।</p>}
    </div>
  )

  return (
    <div className="lg:grid lg:grid-cols-[280px_1fr]">
      <aside className="border-b border-slate-200 bg-white p-3 lg:min-h-[calc(100vh-100px)] lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-2 px-2 pb-2">
          <h1 className="text-2xl font-bold">Friends</h1>
          <DemoBadge />
        </div>
        <nav className="flex flex-wrap gap-1 lg:flex-col lg:flex-nowrap" aria-label="Friends মেনু">
          {MENU.map((m) => {
            const count = m.key === 'requests' ? incoming.length : m.key === 'sent' ? sent.length : 0
            return (
              <button key={m.key} type="button" onClick={() => go(m.key)} className={cn('flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold', section === m.key ? 'bg-rose-50 text-red-700' : 'text-slate-700 hover:bg-slate-100')}>
                <span className={cn('flex h-9 w-9 items-center justify-center rounded-full', section === m.key ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600')}><m.icon className="h-[18px] w-[18px]" /></span>
                {m.label}
                {count > 0 && <span className="ml-auto rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">{bn(count)}</span>}
              </button>
            )
          })}
        </nav>
        <div className="mt-3 hidden lg:block"><AntiBrokerNote compact /></div>
      </aside>

      <section className="min-w-0 space-y-6 p-3 sm:p-5">
        {(section === 'home' || section === 'requests') && (
          <div>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Friend Requests</h2>{section === 'home' && <button type="button" onClick={() => go('requests')} className="text-sm font-semibold text-red-600 hover:underline">সব দেখুন</button>}</div>
            {requestCards(section === 'home' ? incoming.slice(0, 4) : incoming)}
          </div>
        )}
        {(section === 'home' || section === 'suggestions') && (
          <div>
            <div className="mb-3 flex items-center justify-between"><h2 className="text-lg font-bold">Suggestions</h2>{section === 'home' && <button type="button" onClick={() => go('suggestions')} className="text-sm font-semibold text-red-600 hover:underline">সব দেখুন</button>}</div>
            {suggestionCards(section === 'home' ? suggestions.slice(0, 4) : suggestions)}
          </div>
        )}
        {section === 'contacts' && (
          <div>
            <h2 className="mb-3 text-lg font-bold">Contacts</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {s.contacts.map((c) => (
                <Card key={c.id} className="flex items-center gap-3 p-3">
                  {c.joinedUserId ? <PersonAvatar id={c.joinedUserId} size={56} /> : <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 text-slate-500"><UserRound className="h-6 w-6" /></span>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{c.name}</p>
                    <p className="font-mono text-xs text-slate-500">{c.phone}</p>
                    <p className={cn('text-xs font-semibold', c.joinedUserId ? 'text-emerald-700' : 'text-slate-500')}>{c.joinedUserId ? 'রক্তবন্ধনে যোগ দিয়েছেন' : 'এখনো যোগ দেননি'}</p>
                  </div>
                  {c.joinedUserId ? (
                    s.relations[c.joinedUserId] === 'friend'
                      ? <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">Friends</span>
                      : <button type="button" className={primary} onClick={() => s.setRelation(c.joinedUserId!, 'outgoing')}>Add Friend</button>
                  ) : (
                    s.invitedContacts.includes(c.id)
                      ? <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">আমন্ত্রণ পাঠানো হয়েছে</span>
                      : <button type="button" className={soft} onClick={() => { s.inviteContact(c.id); s.toast('আমন্ত্রণ পাঠানো হয়েছে (DEMO — কোনো SMS যায়নি)') }}>আমন্ত্রণ</button>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
        {section === 'all' && (
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold">All Friends · {bn(by('friend').length)} জন</h2>
              <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম দিয়ে খুঁজুন" className="h-9 rounded-full bg-white pl-9 pr-3 text-sm ring-1 ring-slate-200 outline-none focus:ring-red-300" /></div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {friends.map((p) => (
                <PersonCard key={p.id} id={p.id}>
                  <Link to={`${PUB}/profile/${p.id}`} className={soft}>Profile</Link>
                  <button type="button" className={soft} onClick={() => { const c = s.openChatWith('person', p.id); navigate(`${PUB}/messenger?chat=${c}`) }}>Message</button>
                </PersonCard>
              ))}
              {friends.length === 0 && <p className="text-sm text-slate-500">কোনো friend পাওয়া যায়নি।</p>}
            </div>
          </div>
        )}
        {section === 'sent' && (
          <div>
            <h2 className="mb-3 text-lg font-bold">Sent Requests</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {sent.map((p) => (
                <PersonCard key={p.id} id={p.id} note="Request পাঠানো হয়েছে">
                  <button type="button" className={soft} onClick={() => s.setRelation(p.id, 'suggestion')}>Cancel Request</button>
                </PersonCard>
              ))}
              {sent.length === 0 && <p className="text-sm text-slate-500">কোনো পাঠানো request নেই।</p>}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
