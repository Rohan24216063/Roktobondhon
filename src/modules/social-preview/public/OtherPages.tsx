import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Bell, Building2, CalendarDays, Check, CheckCheck, ChevronDown, ChevronUp, Flag, Link2, MessageCircle, MoreHorizontal, Share2, Star, Construction, Settings, Droplets, MapPin, Search, Users } from 'lucide-react'
import { bn, campaigns } from '../demoData'
import { useSocial } from '../store'
import { AntiBrokerNote, Avatar, BloodBadge, Card, DemoBadge, PersonAvatar, VerifiedMark, cn } from '../ui'
import { PUB } from './PublicLayout'
import { PostCard } from './PostCard'
import { NotifMenu, PhotoViewer, SettingsDialog } from '../smallBits'
import { ReportDialog, ShareDialog, previewLink, pushPreviewReport, useDismiss } from '../interactions'
import { PersonAvatar as _PA } from '../ui'
import { ME } from '../demoData'

/* ---------------- Search ---------------- */

type ResultKind = 'person' | 'hospital' | 'organization' | 'camp' | 'request' | 'post'
interface Result { key: string; kind: ResultKind; title: string; subtitle: string; to: string; id: string; group?: string; verified?: boolean }

const KIND_LABEL: Record<ResultKind, string> = { person: 'Profile', hospital: 'Hospital', organization: 'Organization', camp: 'Camp', request: 'Blood Request', post: 'Post' }

export function isContactQuery(q: string) {
  const t = q.trim()
  if (t.includes('@')) return true
  const digits = t.replace(/[\s\-+()০-৯]/g, (m) => (/[০-৯]/.test(m) ? '0' : ''))
  return /^\d{4,}$/.test(digits)
}

export function SearchPage() {
  const s = useSocial()
  const [params] = useSearchParams()
  const q = (params.get('q') ?? '').trim()
  const [filter, setFilter] = useState<'all' | ResultKind>('all')
  const [more, setMore] = useState(false)
  const contact = isContactQuery(q)

  const results = useMemo<Result[]>(() => {
    if (!q || contact) return []
    const hit = (t: string) => t.toLowerCase().includes(q.toLowerCase())
    const out: Result[] = []
    s.people.forEach((p) => { if (hit(p.name)) out.push({ key: 'p' + p.id, kind: 'person', title: p.name, subtitle: `${p.bloodGroup} · ${p.area}`, to: p.id === 'me' ? `${PUB}/profile` : `${PUB}/profile/${p.id}`, id: p.id, group: p.bloodGroup, verified: p.verified }) })
    s.pages.forEach((p) => { if (hit(p.name)) out.push({ key: p.id, kind: p.kind, title: p.name, subtitle: `${p.area} · ${bn(p.followers)} followers`, to: `${PUB}/pages/${p.id}`, id: p.id, verified: p.verified }) })
    campaigns.forEach((c) => { if (hit(c.title) || hit(c.organizer)) out.push({ key: c.id, kind: 'camp', title: c.title, subtitle: `${c.organizer} · ${c.date} · ${c.area}`, to: `${PUB}/campaigns`, id: c.id }) })
    s.posts.filter((p) => !p.hidden).forEach((p) => {
      const author = s.authorName(p.authorType, p.authorId)
      if (p.kind === 'request' && p.request && (hit(author) || hit(p.text) || hit(p.request.hospital) || hit(p.request.code) || hit(p.request.bloodGroup + ' রক্ত') )) {
        out.push({ key: 'r' + p.id, kind: 'request', title: `${p.request.bloodGroup} রক্ত দরকার · ${p.request.hospital}`, subtitle: `${author} · ${p.request.code} · ${p.time}`, to: `${PUB}#post-${p.id}`, id: p.id, group: p.request.bloodGroup })
      } else if (p.kind === 'donation' && (hit(author) || hit(p.text))) {
        out.push({ key: 'd' + p.id, kind: 'post', title: p.text, subtitle: `Donation · ${author} · ${p.time}`, to: `${PUB}#post-${p.id}`, id: p.id })
      }
    })
    return out
  }, [q, contact, s])

  const filtered = filter === 'all' ? results : results.filter((r) => r.kind === filter)
  const shown = more ? filtered : filtered.slice(0, 10)
  const filters: { key: 'all' | ResultKind; label: string }[] = [
    { key: 'all', label: 'সব' }, { key: 'person', label: 'মানুষ' }, { key: 'hospital', label: 'Hospital' }, { key: 'organization', label: 'Organization' },
    { key: 'camp', label: 'Camp' }, { key: 'request', label: 'Blood Request' }, { key: 'post', label: 'Post' },
  ]

  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-3 py-4 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="min-w-0 space-y-2">
        <Card className="p-2">
          <div className="flex items-center gap-2 px-2 py-1"><h1 className="text-lg font-bold">Search ফলাফল</h1><DemoBadge /></div>
          <div className="flex gap-1 overflow-x-auto lg:flex-col">
            {filters.map((f) => (
              <button key={f.key} type="button" onClick={() => { setFilter(f.key); setMore(false) }} className={cn('shrink-0 rounded-lg px-3 py-2 text-left text-sm font-semibold', filter === f.key ? 'bg-rose-50 text-red-700' : 'text-slate-700 hover:bg-slate-100')}>{f.label}</button>
            ))}
          </div>
        </Card>
        <p className="px-2 text-[11px] text-slate-500">Search শুধু নাম দিয়ে হয়। Phone নম্বর বা email দিয়ে কিছু পাওয়া যায় না।</p>
      </aside>
      <section className="min-w-0 space-y-2">
        {!q && <Card className="p-8 text-center text-sm text-slate-500"><Search className="mx-auto mb-2 h-8 w-8 text-slate-300" />উপরের Search bar-এ নাম লিখে Enter চাপুন।</Card>}
        {q && contact && <Card className="p-8 text-center text-sm text-slate-600" data-testid="search-contact-blocked"><Search className="mx-auto mb-2 h-8 w-8 text-slate-300" />কোনো ফলাফল পাওয়া যায়নি।<br />Search শুধু নাম দিয়ে করা যায়; phone নম্বর বা email দিয়ে খোঁজা যায় না।</Card>}
        {q && !contact && (
          <>
            <p className="px-1 text-sm text-slate-600">"<span className="font-semibold">{q}</span>" এর জন্য {bn(filtered.length)} টি ফলাফল</p>
            {filtered.length === 0 && <Card className="p-8 text-center text-sm text-slate-500">কোনো ফলাফল পাওয়া যায়নি।</Card>}
            {shown.map((r) => (
              <Link key={r.key} to={r.to} className="block">
                <Card className="flex items-center gap-3 p-3 hover:bg-slate-50">
                  {r.kind === 'person' ? <PersonAvatar id={r.id} size={52} />
                    : r.kind === 'hospital' || r.kind === 'organization' ? <Avatar name={r.title} kind={r.kind} size={52} />
                    : r.kind === 'camp' ? <span className="flex h-[52px] w-[52px] items-center justify-center rounded-xl bg-amber-50 text-amber-600"><CalendarDays className="h-6 w-6" /></span>
                    : <span className={cn('flex h-[52px] w-[52px] items-center justify-center rounded-xl', r.kind === 'request' ? 'bg-rose-50 text-red-600' : 'bg-emerald-50 text-emerald-600')}>{r.kind === 'request' ? <Droplets className="h-6 w-6" /> : <Bell className="h-6 w-6" />}</span>}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1"><span className="truncate font-bold text-slate-900">{r.title}</span>{r.verified && <VerifiedMark />}</span>
                    <span className="block truncate text-xs text-slate-500">{r.subtitle}</span>
                  </span>
                  {r.group && <BloodBadge group={r.group} size="sm" />}
                  <span className="hidden shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 sm:inline">{KIND_LABEL[r.kind]}</span>
                </Card>
              </Link>
            ))}
            {!more && filtered.length > 10 && <button type="button" onClick={() => setMore(true)} className="w-full rounded-lg bg-white py-2.5 text-sm font-semibold text-red-600 shadow-sm ring-1 ring-slate-200 hover:bg-rose-50">See more</button>}
          </>
        )}
        <AntiBrokerNote compact />
      </section>
    </div>
  )
}

/* ---------------- Notifications (proposal, not confirmed) ---------------- */

export function NotificationsPage() {
  const s = useSocial()
  const [tab, setTab] = useState<'all' | 'unread' | 'request' | 'social'>('all')
  const [settings, setSettings] = useState(false)
  const list = s.notifications.filter((n) => !s.mutedNotifKinds.includes(n.kind) && (s.notifPrefs[n.kind] ?? true)).filter((n) => tab === 'all' || (tab === 'unread' ? !n.read : n.kind === tab))
  const linkOf = (n: (typeof s.notifications)[number]) => n.link ?? (n.id === 'n5' || n.id === 'n6' ? PUB + '#post-p6' : n.id === 'n7' ? PUB + '/pages/o1' : undefined)
  const tabs = [{ key: 'all', label: 'সব' }, { key: 'unread', label: 'না পড়া' }, { key: 'request', label: 'Blood Request' }, { key: 'social', label: 'Social' }] as const
  return (
    <div className="mx-auto max-w-3xl px-3 py-4">
      <Card className="p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2"><h1 className="text-2xl font-bold">Notifications</h1><DemoBadge /></div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={s.markAllNotificationsRead} className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"><CheckCheck className="h-4 w-4" /> সব পড়া হয়েছে</button>
            <button type="button" aria-label="Notification settings" title="Notification settings" onClick={() => setSettings(true)} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200"><Settings className="h-4 w-4" /></button>
          </div>
        </div>
        <p className="mt-1 text-[11px] text-amber-700">Notifications পাতার নকশা এখনো চূড়ান্ত হয়নি — এটি সাধারণ নমুনা।</p>
        <div className="mt-3 flex gap-1 overflow-x-auto">
          {tabs.map((t) => <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn('shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold', tab === t.key ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>{t.label}</button>)}
        </div>
        <ul className="mt-3 divide-y divide-slate-100">
          {list.map((n) => {
            const inner = (
              <span className="flex items-start gap-3">
                <span className={cn('mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full', n.kind === 'request' ? 'bg-rose-50 text-red-600' : 'bg-sky-50 text-sky-600')}>{n.kind === 'request' ? <Droplets className="h-5 w-5" /> : <Users className="h-5 w-5" />}</span>
                <span className="min-w-0 flex-1"><span className={cn('block text-sm', n.read ? 'text-slate-700' : 'font-semibold text-slate-900')}>{n.text}</span><span className="text-xs text-slate-500">{n.time}</span></span>
                {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-red-600" />}
              </span>
            )
            const to = linkOf(n)
            return (
              <li key={n.id} className="flex items-center gap-1" data-testid="notification-item">
                {to ? <Link to={to} onClick={() => s.markNotificationRead(n.id)} className={cn('block min-w-0 flex-1 rounded-lg px-2 py-2.5 hover:bg-slate-50', !n.read && 'bg-rose-50/40')}>{inner}</Link> : <button type="button" onClick={() => s.markNotificationRead(n.id)} className={cn('block min-w-0 flex-1 rounded-lg px-2 py-2.5 text-left hover:bg-slate-50', !n.read && 'bg-rose-50/40')}>{inner}</button>}
                <NotifMenu read={n.read} onToggleRead={() => s.toggleNotificationRead(n.id)} onRemove={() => s.removeNotification(n.id)} onTurnOff={() => { s.muteNotifKind(n.kind); s.toast('এমন notification বন্ধ করা হয়েছে') }} />
              </li>
            )
          })}
          {list.length === 0 && <li className="py-8 text-center text-sm text-slate-500">কোনো notification নেই।</li>}
        </ul>
      </Card>
      {settings && (
        <SettingsDialog
          title="Notification settings"
          rows={[
            { key: 'request', label: 'Blood Request notification', value: s.notifPrefs.request ?? true, onChange: (v) => s.setNotifPref('request', v) },
            { key: 'social', label: 'Social notification (comment, reaction, friend)', value: s.notifPrefs.social ?? true, onChange: (v) => s.setNotifPref('social', v) },
            { key: 'camp', label: 'Campaign / Camp notification', value: s.notifPrefs.camp ?? true, onChange: (v) => s.setNotifPref('camp', v) },
          ]}
          onClose={() => setSettings(false)}
        />
      )}
    </div>
  )
}

/* ---------------- Placeholders ---------------- */

export function NotDesignedPage({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-3xl px-3 py-10">
      <Card className="flex flex-col items-center p-10 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-red-600"><Construction className="h-7 w-7" /></span>
        <div className="mt-3 flex items-center gap-2"><h1 className="text-2xl font-bold">{title}</h1><DemoBadge /></div>
        <p className="mt-2 text-sm text-slate-600">এই পাতার নকশা এখনো করা হয়নি।</p>
        <Link to={PUB} className="mt-5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Newsfeed-এ ফিরুন</Link>
      </Card>
    </div>
  )
}

function CampaignItem({ c }: { c: (typeof campaigns)[number] }) {
  const s = useSocial()
  const [state, setState] = useState<'none' | 'interested' | 'going'>('none')
  const [details, setDetails] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const soft = 'inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-200'
  return (
    <li className="rounded-xl border border-slate-200 p-3" data-testid="campaign-item">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><CalendarDays className="h-5 w-5" /></span>
        <span className="min-w-0 flex-1"><span className="block font-bold">{c.title}</span><span className="block text-sm text-slate-600">{c.organizer}</span><span className="flex items-center gap-1 text-xs text-slate-500"><MapPin className="h-3 w-3" /> {c.date} · {c.area}</span></span>
      </div>
      <div className="mt-2 flex flex-wrap gap-2 sm:pl-14">
        <button type="button" aria-pressed={state === 'interested'} onClick={() => { setState((x) => (x === 'interested' ? 'none' : 'interested')); if (state !== 'interested') s.toast('Interested হিসেবে চিহ্নিত হয়েছে (DEMO)') }} className={cn(soft, state === 'interested' && '!bg-amber-100 !text-amber-800')}><Star className="h-4 w-4" /> {state === 'interested' ? 'Interested ✓' : 'Interested'}</button>
        <button type="button" aria-pressed={state === 'going'} onClick={() => { setState((x) => (x === 'going' ? 'none' : 'going')); if (state !== 'going') s.toast('যাব হিসেবে চিহ্নিত হয়েছে (DEMO)') }} className={cn(soft, state === 'going' && '!bg-emerald-100 !text-emerald-800')}><Check className="h-4 w-4" /> {state === 'going' ? 'যাব ✓' : 'যাব'}</button>
        <button type="button" onClick={() => setShareOpen(true)} className={soft}><Share2 className="h-4 w-4" /> Share</button>
        <button type="button" aria-expanded={details} onClick={() => setDetails((d) => !d)} className={soft}>{details ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />} বিস্তারিত</button>
      </div>
      {details && (
        <div className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700 sm:ml-14" data-testid="campaign-details">
          <p><span className="font-semibold">আয়োজক:</span> {c.organizer}</p>
          <p><span className="font-semibold">তারিখ:</span> {c.date}</p>
          <p><span className="font-semibold">স্থান:</span> {c.area}</p>
          <p className="mt-1 text-xs text-slate-500">রক্তদানের আগে আয়োজকের নির্দেশনা মেনে চলুন। রক্তদান সবসময় বিনামূল্যে — রক্তের জন্য কখনো টাকা দেবেন না।</p>
          <p className="mt-1 text-[11px] text-slate-400">DEMO তথ্য — সময় ও নিবন্ধনের বিস্তারিত এখানে দেখানো হয়নি।</p>
        </div>
      )}
      {shareOpen && (
        <ShareDialog
          title="Campaign share করুন"
          sharerName={s.person(ME).name}
          sharerAvatar={<PersonAvatar id={ME} size={40} />}
          copyLink={previewLink(`${PUB}/campaigns#${c.id}`)}
          allowText={false}
          preview={<p className="text-sm text-slate-700">{c.title} · {c.date} · {c.area}</p>}
          onClose={() => setShareOpen(false)}
        />
      )}
    </li>
  )
}

export function CampaignsPage() {
  return (
    <div className="mx-auto max-w-3xl px-3 py-4">
      <Card className="p-4">
        <div className="flex items-center gap-2"><h1 className="text-2xl font-bold">Campaign ও Blood Camp</h1><DemoBadge /></div>
        <ul className="mt-3 space-y-2">
          {campaigns.map((c) => <CampaignItem key={c.id} c={c} />)}
        </ul>
      </Card>
    </div>
  )
}

function PageActions({ pageId }: { pageId: string }) {
  const s = useSocial()
  const navigate = useNavigate()
  const p = s.pages.find((x) => x.id === pageId)!
  const [shareOpen, setShareOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const ref = useDismiss(menu, () => setMenu(false))
  const soft = 'inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200'
  return (
    <>
      <button type="button" className={soft} onClick={() => { const c = s.openChatWith('page', p.id); navigate(`${PUB}/messenger?chat=${c}`) }}><MessageCircle className="h-4 w-4" /> Message</button>
      <button type="button" className={soft} onClick={() => setShareOpen(true)}><Share2 className="h-4 w-4" /> Share</button>
      <div className="relative" ref={ref}>
        <button type="button" aria-label="Page-এর আরও option" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)} className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200"><MoreHorizontal className="h-4 w-4" /></button>
        {menu && (
          <div role="menu" className="absolute right-0 z-20 mt-1 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
            <button type="button" role="menuitem" onClick={async () => { setMenu(false); try { await navigator.clipboard?.writeText(previewLink(`${PUB}/pages/${p.id}`)) } catch { /* clipboard unavailable */ } s.toast('Page link copy করা হয়েছে') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Link2 className="h-4 w-4" /> Link copy করুন</button>
            <button type="button" role="menuitem" onClick={() => { setMenu(false); setReportOpen(true) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Flag className="h-4 w-4" /> Report</button>
          </div>
        )}
      </div>
      {shareOpen && (
        <ShareDialog
          title="Page share করুন"
          sharerName={s.person(ME).name}
          sharerAvatar={<PersonAvatar id={ME} size={40} />}
          copyLink={previewLink(`${PUB}/pages/${p.id}`)}
          allowText={false}
          preview={<p className="text-sm text-slate-700">{p.name} · {p.area}</p>}
          onClose={() => setShareOpen(false)}
        />
      )}
      {reportOpen && (
        <ReportDialog title="Page report করুন" subject={`${p.name}-এর Page`} onClose={() => setReportOpen(false)} onSubmit={(reason) => pushPreviewReport({ target: 'profile', targetId: p.id, subject: `${p.name}-এর Page`, reason, excerpt: `${p.name} · ${p.area}`, from: 'Public User' })} />
      )}
    </>
  )
}

export function OrgProfilePage({ pageId }: { pageId: string }) {
  const s = useSocial()
  const p = s.pages.find((x) => x.id === pageId)
  if (!p) return <div className="p-8 text-center text-sm text-slate-500">এই Page পাওয়া যায়নি।</div>
  const posts = s.posts.filter((x) => x.authorType === 'page' && x.authorId === p.id && !x.sharedById)
  const [photoOpen, setPhotoOpen] = useState<null | 'avatar' | 'cover'>(null)
  const following = s.following.includes(p.id)
  return (
    <div className="mx-auto max-w-4xl px-3 py-4">
      <Card className="overflow-hidden">
        <button type="button" aria-label="Cover ছবি বড় করে দেখুন" onClick={() => setPhotoOpen('cover')} className={cn('block h-32 w-full cursor-pointer sm:h-44', p.kind === 'hospital' ? 'bg-gradient-to-r from-sky-600 to-blue-700' : 'bg-gradient-to-r from-amber-500 to-red-600')} />
        <div className="flex flex-wrap items-end gap-3 px-4 pb-4">
          <button type="button" aria-label="Page-এর ছবি বড় করে দেখুন" onClick={() => setPhotoOpen('avatar')} className="-mt-10 cursor-pointer rounded-2xl"><Avatar name={p.name} kind={p.kind} size={96} className="ring-4 ring-white" /></button>
          <div className="min-w-0 flex-1">
            <h1 className="flex items-center gap-1.5 text-xl font-bold sm:text-2xl">{p.name} {p.verified && <VerifiedMark className="h-5 w-5" />} <DemoBadge /></h1>
            <p className="flex items-center gap-1 text-sm text-slate-500"><Building2 className="h-4 w-4" /> {p.kind === 'hospital' ? 'Hospital Page' : 'Organization Page'} · {p.area} · {bn(p.followers)} followers</p>
          </div>
          <button type="button" onClick={() => s.toggleFollow(p.id)} className={cn('rounded-lg px-4 py-2 text-sm font-semibold', following ? 'bg-slate-100 text-slate-800' : 'bg-red-600 text-white')}>{following ? 'Following' : 'Follow'}</button>
          <PageActions pageId={p.id} />
        </div>
      </Card>
      <div className="mt-4 space-y-3">
        {posts.map((post) => <PostCard key={post.id} post={post} />)}
        {posts.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">এই Page-এ এখনো কোনো post নেই।</Card>}
      </div>
      {photoOpen && <PhotoViewer photos={[{ key: photoOpen, label: p.name + (photoOpen === 'cover' ? ' · Cover ছবি' : ' · Page-এর ছবি'), tone: p.kind === 'hospital' ? 'bg-gradient-to-br from-sky-600 to-blue-700' : 'bg-gradient-to-br from-amber-500 to-red-600', icon: <Building2 className="h-16 w-16" /> }]} index={0} onIndex={() => {}} onClose={() => setPhotoOpen(null)} />}
    </div>
  )
}
