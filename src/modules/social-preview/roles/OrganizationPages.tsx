import { PhotoViewer, useHashHighlight } from '../smallBits'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity, Camera, CheckCircle2,
  BellRing, CalendarDays, Check, Droplets, Gift, HeartHandshake, MapPin, Megaphone, MessageCircle, Plus, Send, ShieldAlert,
  Inbox, Search, ShieldCheck, UserPlus, Users, X, Zap,
} from 'lucide-react'
import { bn } from '../demoData'
import { AntiBrokerNote, Card, DemoBadge, Modal, VerifiedMark, btnPrimary, btnSoft, cn, inputCls } from '../ui'
import { useRole } from './roleStore'
import { PageTitle, RoleAvatar, RoleEntityAvatar, StatusPill } from './RoleLayout'
import { RolePostCard, StoryRow } from './RolePostCard'
import { PartnerList } from './HospitalPages'
import { PhotoChangeDialog, ShareDialog, previewLink } from '../interactions'
import { Share2 } from 'lucide-react'

const O = '/social-preview/organization'

/* ---------- composer ---------- */
function OrgComposerModal({ initial, onClose }: { initial: 'awareness' | 'camp' | 'boost'; onClose: () => void }) {
  const s = useRole()
  const [kind, setKind] = useState(initial)
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const boostable = s.posts.filter((p) => !p.removed && p.kind === 'verified_request' && !p.boostedBy)
  const [pick, setPick] = useState(boostable[0]?.id ?? '')
  function submit(e: FormEvent) {
    e.preventDefault()
    if (kind === 'boost') { if (pick) s.boostRequest(pick) }
    else if (kind === 'camp') { s.createPost('camp', text.trim() || title.trim(), { camp: { title: title.trim() || 'রক্তদান ক্যাম্প', date: 'তারিখ Camp পাতায়', area: s.page('o1').area } }); s.toast('Camp-এর খবর post হয়েছে (DEMO)।') }
    else { s.createPost('awareness', text.trim()); s.toast('সচেতনতা post প্রকাশিত হয়েছে (DEMO)।') }
    onClose()
  }
  return (
    <Modal title="কিছু লিখুন" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {([['awareness', 'সচেতনতা', Megaphone], ['camp', 'Camp-এর খবর', CalendarDays], ['boost', 'Verified Request share', Zap]] as const).map(([k, label, Icon]) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={cn('flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold', kind === k ? 'border-red-600 bg-rose-50 text-red-700' : 'border-slate-200 text-slate-700')}><Icon className="h-4 w-4" />{label}</button>
          ))}
        </div>
        {kind === 'boost' ? (
          <div className="space-y-2">
            <p className="text-xs text-slate-500">Organization নিজে Verified Request তৈরি করতে পারে না; শুধু হাসপাতালের Verified Request share/boost করতে পারে।</p>
            {boostable.map((p) => (
              <label key={p.id} className={cn('flex cursor-pointer items-center gap-2 rounded-lg border p-2 text-sm', pick === p.id ? 'border-red-400 bg-rose-50' : 'border-slate-200')}>
                <input type="radio" name="boost" checked={pick === p.id} onChange={() => setPick(p.id)} />
                <span className="font-semibold">{p.request?.code}</span> · {p.request?.bloodGroup} · {s.page(p.authorId).name}
              </label>
            ))}
          </div>
        ) : (
          <>
            {kind === 'camp' && <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Camp-এর নাম" className={inputCls} />}
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="কিছু লিখুন..." className={inputCls} required={kind === 'awareness'} />
          </>
        )}
        <AntiBrokerNote compact />
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className={btnSoft}>বাতিল</button><button type="submit" className={btnPrimary}>{kind === 'boost' ? 'Share / Boost' : 'Post করুন'}</button></div>
      </form>
    </Modal>
  )
}

/* ---------- sidebars ---------- */
function OrgLeftList() {
  const s = useRole()
  const items = [
    { to: `${O}/page`, label: 'নিজের Organization Page', icon: null },
    { to: `${O}/dashboard`, label: 'Organization Dashboard', icon: Activity },
    { to: `${O}/ops-requests`, label: 'Blood Requests (Share)', icon: Droplets },
    { to: `${O}/ops-members`, label: 'Members ও আবেদন', icon: Users },
    { to: `${O}/ops-camps`, label: 'Blood Camps', icon: CalendarDays },
    { to: `${O}/ops-groups`, label: 'Groups', icon: HeartHandshake },
    { to: `${O}/notify`, label: 'Request জানানো', icon: Send },
    { to: `${O}/profile`, label: 'Organization Profile', icon: Megaphone },
    { to: `${O}/donations`, label: 'Donation Record', icon: CheckCircle2 },
    { to: `${O}/followers`, label: 'Follower', icon: UserPlus },
    { to: `${O}/messenger`, label: 'Messenger', icon: MessageCircle },
  ]
  return (
    <aside className="space-y-3">
      <Card className="p-2">
        {items.map((it, i) => (
          <Link key={it.to} to={it.to} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100">
            {i === 0 ? <RoleAvatar size={34} /> : <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-rose-50 text-red-600">{it.icon && <it.icon className="h-[18px] w-[18px]" />}</span>}
            <span className="truncate text-sm font-semibold">{it.label}</span>
          </Link>
        ))}
      </Card>
      <Card className="p-2">
        <h2 className="px-2 py-1 text-sm font-bold text-slate-700">Organization Pages</h2>
        {s.pages.filter((p) => p.kind === 'organization' && p.id !== 'o1').map((p) => (
          <Link key={p.id} to={`${O}/pages/${p.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100"><RoleEntityAvatar type="page" id={p.id} size={32} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span>{!p.verified && <span className="text-[11px] text-slate-500">যাচাই হয়নি — public নয়</span>}</span></Link>
        ))}
      </Card>
      <AntiBrokerNote compact />
    </aside>
  )
}

function OrgRightSidebar() {
  const s = useRole()
  const verified = s.posts.filter((p) => !p.removed && p.kind === 'verified_request' && !p.boostedBy)
  const camps = s.camps.filter((c) => c.status === 'published')
  return (
    <aside className="space-y-3">
      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><ShieldCheck className="h-4 w-4 text-sky-600" /> কাছের Verified Request</h2>
        <ul className="space-y-2">{verified.slice(0, 3).map((p) => (
          <li key={p.id} className="flex items-center gap-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">{p.request!.bloodGroup}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.request!.code}</span><span className="block truncate text-xs text-slate-500">{s.page(p.authorId).name}</span></span><button type="button" aria-label={`${p.request!.code} boost`} onClick={() => s.boostRequest(p.id)} className="rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-100">Boost</button></li>
        ))}</ul>
      </Card>
      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><CalendarDays className="h-4 w-4 text-amber-600" /> আসন্ন Camp</h2>
        <ul className="space-y-1.5">{camps.slice(0, 3).map((c) => <li key={c.id} className="text-sm"><span className="block truncate font-semibold">{c.title}</span><span className="block truncate text-xs text-slate-500">{c.date} · {c.area}</span></li>)}</ul>
        <Link to={`${O}/camps`} className="mt-1 block rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">View more</Link>
      </Card>
      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><UserPlus className="h-4 w-4 text-red-600" /> সদস্য হওয়ার আবেদন {s.applications.length > 0 && <span className="rounded-full bg-red-600 px-1.5 text-[11px] text-white">{bn(s.applications.length)}</span>}</h2>
        <ul className="space-y-2">{s.applications.slice(0, 3).map((a) => (
          <li key={a.id} className="flex items-center gap-2"><RoleEntityAvatar type="person" id={a.personId} size={34} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{s.person(a.personId).name}</span><span className="block text-xs text-slate-500">{a.type}</span></span><button type="button" aria-label="গ্রহণ" onClick={() => s.decideApplication(a.id, true)} className="rounded-md bg-red-600 px-2 py-1 text-xs font-semibold text-white">গ্রহণ</button></li>
        ))}{s.applications.length === 0 && <li className="text-xs text-slate-500">কোনো নতুন আবেদন নেই।</li>}</ul>
        <Link to={`${O}/members`} className="mt-1 block rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">View more</Link>
      </Card>
      <Card className="p-3">
        <h2 className="mb-2 text-sm font-bold text-slate-700">Partner Hospital</h2>
        <ul className="space-y-1.5">{s.partners.filter((p) => p.status === 'partner').slice(0, 3).map((p) => <li key={p.id}><Link to={`${O}/pages/${p.pageId}`} className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-50"><RoleEntityAvatar type="page" id={p.pageId} size={34} /><span className="truncate text-sm font-semibold">{s.page(p.pageId).name}</span></Link></li>)}</ul>
      </Card>
    </aside>
  )
}

export function OrgNewsfeed() {
  const s = useRole()
  const highlight = useHashHighlight()
  const [composer, setComposer] = useState<null | 'awareness' | 'camp' | 'boost'>(null)
  return (
    <div className="grid gap-4 px-2 py-4 sm:px-3 lg:grid-cols-[20%_60%_20%] lg:gap-0">
      <div className="hidden lg:block lg:px-3"><OrgLeftList /></div>
      <section className="min-w-0 space-y-3 lg:px-3" aria-label="Organization Newsfeed">
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <Link to={`${O}/page`}><RoleAvatar size={40} /></Link>
            <button type="button" onClick={() => setComposer('awareness')} className="h-10 min-w-0 flex-1 truncate rounded-full bg-slate-100 px-4 text-left text-[15px] text-slate-500 hover:bg-slate-200">কিছু লিখুন...</button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1 border-t border-slate-100 pt-2">
            <button type="button" onClick={() => setComposer('awareness')} className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:text-sm"><Megaphone className="h-4 w-4" /> সচেতনতা</button>
            <button type="button" onClick={() => setComposer('camp')} className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 sm:text-sm"><CalendarDays className="h-4 w-4" /> Camp-এর খবর</button>
            <button type="button" onClick={() => setComposer('boost')} className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 sm:text-sm"><Zap className="h-4 w-4" /> Request share</button>
          </div>
        </Card>
        <StoryRow />
        <div className="flex items-center justify-between px-1"><h1 className="text-sm font-bold text-slate-600">সাম্প্রতিক post</h1><DemoBadge /></div>
        {s.posts.filter((p) => !p.removed).map((p) => <RolePostCard key={p.id} post={p} highlight={highlight === p.id} />)}
        <div className="space-y-3 pt-2 lg:hidden"><OrgRightSidebar /><OrgLeftList /></div>
      </section>
      <div className="hidden lg:block lg:px-3"><OrgRightSidebar /></div>
      {composer && <OrgComposerModal initial={composer} onClose={() => setComposer(null)} />}
    </div>
  )
}

/* ---------- own page ---------- */
type Tab = 'posts' | 'camps' | 'groups' | 'members' | 'about'

export function MemberList({ consentedOnly = true, query = '' }: { consentedOnly?: boolean; query?: string }) {
  const s = useRole()
  const list = (consentedOnly ? s.members.filter((m) => m.consented) : s.members).filter((m) => s.person(m.personId).name.includes(query.trim()))
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {list.map((m) => (
        <div key={m.id} className="flex items-center gap-2.5 rounded-lg border border-slate-200 p-2.5">
          <RoleEntityAvatar type="person" id={m.personId} size={40} />
          <span className="min-w-0 flex-1"><Link to={`${O}/people/${m.personId}`} className="block truncate text-sm font-semibold hover:underline">{s.person(m.personId).name}</Link><span className="block text-xs text-slate-500">{m.role} · {s.person(m.personId).bloodGroup} · {m.joined}</span></span>
        </div>
      ))}
    </div>
  )
}

export function OrgPage() {
  const s = useRole()
  const highlight = useHashHighlight()
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('posts')
  const [shareOpen, setShareOpen] = useState(false)
  const [photoDialog, setPhotoDialog] = useState<null | 'avatar' | 'cover'>(null)
  const [viewPhoto, setViewPhoto] = useState<null | 'avatar' | 'cover'>(null)
  const me = s.page('o1')
  const own = s.posts.filter((p) => !p.removed && ((p.authorType === 'page' && p.authorId === 'o1') || p.boostedBy === 'o1'))
  const tabs: { key: Tab; label: string }[] = [{ key: 'posts', label: 'Posts' }, { key: 'camps', label: 'Camps' }, { key: 'groups', label: 'Groups' }, { key: 'members', label: 'Members' }, { key: 'about', label: 'About' }]
  const consented = s.members.filter((m) => m.consented).length
  return (
    <div className="pb-6">
      <div className="mx-auto max-w-[1250px] lg:px-4">
        <div role="button" tabIndex={0} aria-label="Cover ছবি বড় করে দেখুন" onClick={() => setViewPhoto('cover')} onKeyDown={(e) => { if (e.key === 'Enter') setViewPhoto('cover') }} className="relative cursor-pointer h-[150px] overflow-hidden bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 sm:h-[240px] lg:h-[300px] lg:rounded-b-2xl">
          {s.photos.cover && <img src={s.photos.cover} alt="Cover ছবি" className="absolute inset-0 h-full w-full object-cover" data-testid="cover-photo" />}
          <button type="button" onClick={(e) => { e.stopPropagation(); setPhotoDialog('cover') }} className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow hover:bg-white">
            <Camera className="h-4 w-4" /> <span className="hidden sm:inline">Cover ছবি বদলান</span><span className="sm:hidden">Cover</span>
          </button>
          <Users className="absolute -right-6 -top-6 h-48 w-48 text-white/15 sm:h-72 sm:w-72" />
          <span className="absolute bottom-3 right-3"><DemoBadge className="!border-white/40 !bg-white/20 !text-white" /></span>
        </div>
        <div className="border-b border-slate-200 bg-white px-4 pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative -mt-12 shrink-0 self-center sm:-mt-8 sm:self-auto"><button type="button" aria-label="Profile ছবি বড় করে দেখুন" onClick={() => setViewPhoto('avatar')} className="block cursor-pointer rounded-full"><RoleAvatar size={128} className="ring-4 ring-white" /></button><button type="button" aria-label="Page-এর profile ছবি বদলান" title="Profile ছবি বদলান" onClick={(e) => { e.stopPropagation(); setPhotoDialog('avatar') }} className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-slate-800 shadow ring-2 ring-white hover:bg-slate-300"><Camera className="h-[18px] w-[18px]" /></button></div>
            <div className="min-w-0 flex-1 text-center sm:pb-2 sm:text-left">
              <h1 className="flex flex-wrap items-center justify-center gap-1.5 text-2xl font-bold sm:justify-start sm:text-3xl">{me.name} <VerifiedMark className="h-6 w-6" /> <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700"><Gift className="h-3.5 w-3.5" /> সম্পূর্ণ বিনামূল্যে</span></h1>
              <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-slate-600 sm:justify-start">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> কাজের এলাকা: {me.area}</span>
                <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {bn(consented)} জন সদস্য (সম্মতি দিয়েছেন)</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">যেসব রক্তদানে সাহায্য করেছে: <span className="font-bold text-slate-700">{bn(128)}</span> <DemoBadge /></p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:pb-2 sm:justify-end">
              <button type="button" aria-pressed={s.orgFollowed} className={s.orgFollowed ? btnSoft : btnPrimary} onClick={() => { s.toggleOrgFollow(); s.toast(s.orgFollowed ? 'Page unfollow করা হয়েছে' : 'Page follow করা হয়েছে (public view, DEMO)') }}>{s.orgFollowed ? <><Check className="h-4 w-4" /> Following</> : 'Follow'}</button>
              {s.volunteerStatus === 'applied'
                ? <button type="button" className={btnSoft} onClick={() => { s.cancelVolunteer(); s.toast('আবেদন বাতিল করা হয়েছে') }}><Check className="h-4 w-4 text-emerald-600" /> আবেদন পাঠানো হয়েছে</button>
                : <button type="button" className={btnPrimary} onClick={() => { s.applyVolunteer(); s.toast('Join / Volunteer আবেদন পাঠানো হয়েছে (DEMO)') }}><UserPlus className="h-4 w-4" /> Join বা Volunteer হোন</button>}
              <button type="button" className={btnSoft} onClick={() => setShareOpen(true)}><Share2 className="h-4 w-4" /> Share</button>
              <button type="button" className={btnSoft} title="আপনার Messenger Inbox খুলুন" onClick={() => navigate(`${O}/messenger`)}><Inbox className="h-4 w-4" /> Inbox</button>
            </div>
          </div>
          <nav className="mt-3 flex flex-wrap gap-1 border-t border-slate-100 pt-1" aria-label="Page tabs">
            {tabs.map((t) => <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn('relative shrink-0 rounded-lg px-3 py-2.5 text-sm font-semibold', tab === t.key ? 'text-red-600' : 'text-slate-600 hover:bg-slate-100')}>{t.label}{tab === t.key && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-red-600" />}</button>)}
          </nav>
        </div>
      </div>
      <div className="mx-auto mt-4 grid max-w-[1250px] gap-4 px-2 sm:px-4 lg:grid-cols-[36%_1fr]">
        <div className="space-y-4">
          <Card className="p-4"><h2 className="mb-2 text-base font-bold">About</h2><p className="text-sm text-slate-700">স্বেচ্ছাসেবী রক্তদান ক্লাব। হাসপাতালের Verified Request সদস্যদের কাছে পৌঁছে দেয় এবং রক্তদান ক্যাম্প আয়োজন করে। সব সেবা সম্পূর্ণ বিনামূল্যে।</p></Card>
          <PartnerList />
          <AntiBrokerNote />
        </div>
        <div className="min-w-0 space-y-3">
          {tab === 'posts' && own.map((p) => <RolePostCard key={p.id} post={p} highlight={highlight === p.id} />)}
          {tab === 'camps' && <Card className="p-4"><ul className="space-y-2">{s.camps.filter((c) => c.organizerId === 'o1').map((c) => <li key={c.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5"><CalendarDays className="h-5 w-5 text-amber-600" /><span className="min-w-0 flex-1"><span className="block font-semibold">{c.title}</span><span className="block text-xs text-slate-500">{c.date} · {c.area}</span></span><CampStatus status={c.status} /></li>)}</ul><Link to={`${O}/camps`} className="mt-2 block text-sm font-semibold text-red-600 hover:underline">Camp ব্যবস্থাপনা</Link></Card>}
          {tab === 'groups' && <Card className="p-4"><ul className="space-y-2">{s.groups.map((g) => <li key={g.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5"><Users className="h-5 w-5 text-red-600" /><span className="min-w-0 flex-1"><span className="block font-semibold">{g.name}</span><span className="block text-xs text-slate-500">{g.type} · {bn(g.members)} জন</span></span></li>)}</ul><Link to={`${O}/groups`} className="mt-2 block text-sm font-semibold text-red-600 hover:underline">Group ব্যবস্থাপনা</Link></Card>}
          {tab === 'members' && <Card className="p-4"><p className="mb-2 text-xs text-slate-500">শুধু যেসব সদস্য তালিকায় নাম দেখাতে সম্মতি দিয়েছেন, তাদের দেখানো হয়।</p><MemberList /></Card>}
          {tab === 'about' && <Card className="p-4 text-sm text-slate-700">কাজের এলাকা: {me.area} · Partner hospital: {s.partners.filter((p) => p.status === 'partner').map((p) => s.page(p.pageId).name).join(', ')}</Card>}
        </div>
      </div>
      {shareOpen && (
        <ShareDialog
          title="Page share করুন"
          sharerName={me.name}
          sharerAvatar={<RoleAvatar size={40} />}
          audience="Public"
          allowText={false}
          copyLink={previewLink('/social-preview/organization/page')}
          preview={<p className="text-sm text-slate-700">{me.name} · Organization Page · {me.area}</p>}
          onClose={() => setShareOpen(false)}
        />
      )}
      {viewPhoto && <PhotoViewer photos={[{ key: viewPhoto, src: viewPhoto === 'cover' ? s.photos.cover : s.photos.avatar, label: viewPhoto === 'cover' ? 'Cover ছবি' : 'Profile ছবি', tone: 'bg-gradient-to-br from-amber-500 to-red-600' }]} index={0} onIndex={() => {}} onClose={() => setViewPhoto(null)} />}
      {photoDialog && (
        <PhotoChangeDialog
          title={photoDialog === 'avatar' ? 'Page-এর profile ছবি বদলান' : 'Cover ছবি বদলান'}
          kind={photoDialog}
          current={photoDialog === 'avatar' ? s.photos.avatar : s.photos.cover}
          onSave={(url) => { s.setPhoto(photoDialog, url); s.toast('ছবি বদলেছে (শুধু এই preview-তে)') }}
          onRemove={() => s.setPhoto(photoDialog, undefined)}
          onClose={() => setPhotoDialog(null)}
        />
      )}
    </div>
  )
}

export function CampStatus({ status }: { status: 'pending_admin' | 'published' | 'rejected' }) {
  return status === 'published' ? <StatusPill tone="green">প্রকাশিত</StatusPill> : status === 'rejected' ? <StatusPill tone="red">Admin বাতিল করেছেন</StatusPill> : <StatusPill tone="amber">Admin অনুমোদনের অপেক্ষায়</StatusPill>
}

/* ---------- members ---------- */
function NameSearch({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className="h-9 w-full rounded-full bg-slate-100 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-red-200" /></div>
  )
}

export function OrgMembersPage() {
  const s = useRole()
  const [tab, setTab] = useState<'members' | 'applications' | 'volunteers' | 'notify'>('members')
  const [mq, setMq] = useState('')
  const openRequests = s.posts.filter((p) => !p.removed && p.kind === 'verified_request' && !p.boostedBy && p.request?.status === 'open')
  const [reqId, setReqId] = useState(openRequests[0]?.id ?? '')
  const req = openRequests.find((p) => p.id === reqId)
  const suitable = s.members.filter((m) => req && (m.personId && (s.person(m.personId).bloodGroup === req.request?.bloodGroup || s.person(m.personId).bloodGroup === 'O−' || s.person(m.personId).bloodGroup === 'O+')) && (s.person(m.personId).lastDonationDaysAgo === null || (s.person(m.personId).lastDonationDaysAgo ?? 0) >= 120))
  const [picked, setPicked] = useState<string[]>([])
  const tabs = [{ key: 'members', label: 'সদস্য' }, { key: 'applications', label: `নতুন আবেদন (${bn(s.applications.length)})` }, { key: 'volunteers', label: 'স্বেচ্ছাসেবী' }, { key: 'notify', label: 'Request জানান' }] as const
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4">
        <PageTitle title="Members" subtitle="সদস্য, নতুন আবেদন ও স্বেচ্ছাসেবী · কোনো phone নম্বর দেখানো হয় না" />
        <div className="mt-3 flex flex-wrap gap-1">{tabs.map((t) => <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn('shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold', tab === t.key ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>{t.label}</button>)}</div>
      </Card>
      <div className="mt-3">
        {tab === 'members' && <Card className="p-4"><p className="mb-2 text-xs text-slate-500">শুধু যেসব সদস্য তালিকায় নাম দেখাতে সম্মতি দিয়েছেন, তাদের দেখানো হয়।</p><MemberList /></Card>}
        {tab === 'volunteers' && <Card className="p-4"><div className="grid gap-2 sm:grid-cols-2">{s.members.filter((m) => m.role === 'স্বেচ্ছাসেবী').map((m) => <div key={m.id} className="flex items-center gap-2.5 rounded-lg border border-slate-200 p-2.5"><RoleEntityAvatar type="person" id={m.personId} size={40} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{s.person(m.personId).name}</span><span className="block text-xs text-slate-500">স্বেচ্ছাসেবী · {s.person(m.personId).area}</span></span></div>)}</div></Card>}
        {tab === 'applications' && (
          <Card className="p-4">
            <ul className="space-y-2">{s.applications.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-2.5"><RoleEntityAvatar type="person" id={a.personId} size={44} /><span className="min-w-0 flex-1"><span className="block font-semibold">{s.person(a.personId).name}</span><span className="block text-xs text-slate-500">{a.type} হতে চান · {s.person(a.personId).bloodGroup} · {a.time}</span></span><button type="button" className={btnPrimary} onClick={() => s.decideApplication(a.id, true)}><Check className="h-4 w-4" /> গ্রহণ</button><button type="button" className={btnSoft} onClick={() => s.decideApplication(a.id, false)}>বাতিল</button></li>
            ))}{s.applications.length === 0 && <li className="text-sm text-slate-500">কোনো নতুন আবেদন নেই।</li>}</ul>
          </Card>
        )}
        {tab === 'notify' && (
          <Card className="p-4">
            <h2 className="flex items-center gap-1.5 text-base font-bold"><BellRing className="h-4 w-4 text-red-600" /> উপযুক্ত সদস্যদের Request জানান</h2>
            <p className="mt-1 text-xs text-slate-500">শুধু app-এর ভেতরে notification যাবে; phone নম্বর ব্যবহার বা দেখানো হয় না। মিল থাকা রক্তের গ্রুপ এবং ১২০ দিন পার হওয়া সদস্যদের দেখানো হচ্ছে (DEMO নিয়ম)।</p>
            <select value={reqId} onChange={(e) => { setReqId(e.target.value); setPicked([]) }} className={cn(inputCls, 'mt-3')} aria-label="Request বেছে নিন">{openRequests.map((p) => <option key={p.id} value={p.id}>{p.request!.code} · {p.request!.bloodGroup} · {s.page(p.authorId).name}</option>)}</select>
            <ul className="mt-3 space-y-2">{suitable.map((m) => {
              const key = `${reqId}:${m.id}`
              const done = s.notifiedMembers.includes(key)
              return <li key={m.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5"><input type="checkbox" disabled={done} checked={picked.includes(m.id)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, m.id] : p.filter((x) => x !== m.id)))} aria-label={s.person(m.personId).name} /><RoleEntityAvatar type="person" id={m.personId} size={38} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{s.person(m.personId).name}</span><span className="block text-xs text-slate-500">{s.person(m.personId).bloodGroup} · {m.role}</span></span>{done && <StatusPill tone="green">জানানো হয়েছে</StatusPill>}</li>
            })}{suitable.length === 0 && <li className="text-sm text-slate-500">উপযুক্ত সদস্য পাওয়া যায়নি।</li>}</ul>
            <div className="mt-3 flex justify-end"><button type="button" disabled={picked.length === 0} className={btnPrimary} onClick={() => { s.notifyMembers(reqId, picked); setPicked([]) }}><Send className="h-4 w-4" /> জানান</button></div>
          </Card>
        )}
      </div>
    </div>
  )
}

/* ---------- followers ---------- */
export function OrgFollowersPage() {
  const s = useRole()
  const [q, setQ] = useState('')
  const followers = s.followers.filter((f) => (f.type === 'person' ? s.person(f.refId).name : s.page(f.refId).name).includes(q.trim()))
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4"><PageTitle title="Follower" subtitle={`${bn(s.followers.length + 640)} জন follower (DEMO)`} /><div className="mt-3"><NameSearch value={q} onChange={setQ} placeholder="নাম দিয়ে follower খুঁজুন" /></div></Card>
      <div className="mt-3 grid gap-3 md:grid-cols-2">{followers.map((f) => (

        <Card key={f.id} className="flex items-center gap-3 p-3"><RoleEntityAvatar type={f.type} id={f.refId} size={52} /><div className="min-w-0 flex-1"><Link to={`${O}/${f.type === 'person' ? 'people' : 'pages'}/${f.refId}`} className="block truncate font-bold hover:underline">{f.type === 'person' ? s.person(f.refId).name : s.page(f.refId).name}</Link><p className="text-xs text-slate-500">follow করেছেন {f.since}</p></div></Card>
      ))}</div>
      <div className="mt-3"><PartnerList /></div>
    </div>
  )
}

/* ---------- camps ---------- */
export function OrgCampsPage() {
  const s = useRole()
  const hospitals = s.pages.filter((p) => p.kind === 'hospital' && p.verified)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ title: '', date: '', area: '', partnerHospitalId: hospitals[0]?.id ?? '' })
  const [rsvpFor, setRsvpFor] = useState<string | null>(null)
  const [updateText, setUpdateText] = useState<Record<string, string>>({})
  const camps = s.camps.filter((c) => c.organizerId === 'o1')
  const rsvpCamp = s.camps.find((c) => c.id === rsvpFor)
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4"><PageTitle title="Camps" subtitle="Camp-এর জন্য partner hospital লাগবে; Admin অনুমোদনের পরেই প্রকাশিত হয়।" right={<button type="button" className={btnPrimary} onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Camp তৈরি</button>} /></Card>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {camps.map((c) => (
          <Card key={c.id} className="p-4" data-testid="camp-card">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><CalendarDays className="h-5 w-5" /></span>
              <div className="min-w-0 flex-1"><p className="font-bold">{c.title}</p><p className="text-xs text-slate-500">{c.date} · {c.area}</p><p className="text-xs text-slate-500">Partner hospital: {s.page(c.partnerHospitalId).name}</p></div>
              <CampStatus status={c.status} />
            </div>
            {(s.campUpdates[c.id] ?? []).length > 0 && <ul className="mt-2 space-y-1 rounded-lg bg-slate-50 p-2 text-xs text-slate-600">{s.campUpdates[c.id].map((u, i) => <li key={i}>• {u}</li>)}</ul>}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button type="button" className={btnSoft} onClick={() => setRsvpFor(c.id)}><Users className="h-4 w-4" /> RSVP তালিকা ({bn(c.rsvps.length)})</button>
            </div>
            <form className="mt-2 flex gap-2" onSubmit={(e) => { e.preventDefault(); const t = (updateText[c.id] ?? '').trim(); if (t) { s.addCampUpdate(c.id, t); setUpdateText((u) => ({ ...u, [c.id]: '' })) } }}>
              <input value={updateText[c.id] ?? ''} onChange={(e) => setUpdateText((u) => ({ ...u, [c.id]: e.target.value }))} placeholder="Camp update লিখুন" className="h-9 min-w-0 flex-1 rounded-lg border border-slate-200 px-3 text-sm" />
              <button type="submit" className={btnSoft}>যোগ</button>
            </form>
          </Card>
        ))}
      </div>
      {creating && (
        <Modal title="নতুন Camp তৈরি" onClose={() => setCreating(false)}>
          <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); if (!form.partnerHospitalId) return; s.createCamp({ ...form, title: form.title.trim(), date: form.date.trim() || 'তারিখ জানানো হবে', area: form.area.trim() || 'ঢাকা' }); setCreating(false) }}>
            <label className="block text-xs font-semibold text-slate-600">Camp-এর নাম *<input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-semibold text-slate-600">তারিখ<input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
              <label className="block text-xs font-semibold text-slate-600">এলাকা<input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
            </div>
            <label className="block text-xs font-semibold text-slate-600">Partner hospital * (যাচাইকৃত)<select required value={form.partnerHospitalId} onChange={(e) => setForm({ ...form, partnerHospitalId: e.target.value })} className={cn(inputCls, 'mt-1')}>{hospitals.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select></label>
            <p className="text-xs text-slate-500">তৈরির পর Camp "Admin অনুমোদনের অপেক্ষায়" থাকবে।</p>
            <div className="flex justify-end gap-2"><button type="button" className={btnSoft} onClick={() => setCreating(false)}>বাতিল</button><button type="submit" className={btnPrimary}>তৈরি করুন</button></div>
          </form>
        </Modal>
      )}
      {rsvpCamp && (
        <Modal title={`RSVP তালিকা — ${rsvpCamp.title}`} onClose={() => setRsvpFor(null)}>
          <p className="mb-2 text-xs text-slate-500">শুধু আয়োজক Organization এই তালিকা দেখে। Phone নম্বর দেখানো হয় না।</p>
          <ul className="space-y-2">{rsvpCamp.rsvps.map((id) => <li key={id} className="flex items-center gap-2.5"><RoleEntityAvatar type="person" id={id} size={36} /><span className="text-sm font-semibold">{s.person(id).name}</span><span className="text-xs text-slate-500">{s.person(id).bloodGroup}</span></li>)}{rsvpCamp.rsvps.length === 0 && <li className="text-sm text-slate-500">এখনো কেউ RSVP করেননি।</li>}</ul>
        </Modal>
      )}
    </div>
  )
}

/* ---------- groups ---------- */
export function OrgGroupsPage() {
  const s = useRole()
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4"><PageTitle title="Groups" subtitle="Organization-এর পরিচালিত গ্রুপ (এলাকা, রক্তের গ্রুপ, বিশ্ববিদ্যালয়) · সদস্য ও post অনুমোদন" /></Card>
      <div className="mt-3 space-y-3">
        {s.groups.map((g) => (
          <Card key={g.id} className="p-4">
            <div className="flex flex-wrap items-center gap-2"><Users className="h-5 w-5 text-red-600" /><h2 className="text-base font-bold">{g.name}</h2><StatusPill tone="slate">{g.type}</StatusPill><span className="text-xs text-slate-500">{bn(g.members)} জন সদস্য</span></div>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <div>
                <p className="mb-1 text-sm font-semibold text-slate-700">সদস্যের আবেদন</p>
                {g.pendingMembers.map((m) => <div key={m.id} className="mb-1.5 flex items-center gap-2 rounded-lg bg-slate-50 p-2"><RoleEntityAvatar type="person" id={m.personId} size={32} /><span className="min-w-0 flex-1 truncate text-sm">{s.person(m.personId).name}</span><button type="button" className={btnPrimary} onClick={() => s.decideGroupMember(g.id, m.id, true)}>অনুমোদন</button><button type="button" className={btnSoft} onClick={() => s.decideGroupMember(g.id, m.id, false)}><X className="h-4 w-4" /></button></div>)}
                {g.pendingMembers.length === 0 && <p className="text-xs text-slate-500">কোনো আবেদন নেই।</p>}
              </div>
              <div>
                <p className="mb-1 text-sm font-semibold text-slate-700">অনুমোদনের অপেক্ষায় post</p>
                {g.pendingPosts.map((p) => (
                  <div key={p.id} className={cn('mb-1.5 rounded-lg p-2', p.moneyFlag ? 'bg-amber-50' : 'bg-slate-50')}>
                    <p className="text-xs font-semibold text-slate-600">{s.person(p.personId).name}</p>
                    <p className="text-sm">{p.text}</p>
                    {p.moneyFlag && <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber-800"><ShieldAlert className="h-3.5 w-3.5" /> টাকার কথা আছে — Admin-এর কাছে পাঠানো উচিত</p>}
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {!p.moneyFlag && <button type="button" className={btnPrimary} onClick={() => s.decideGroupPost(g.id, p.id, 'approve')}>অনুমোদন</button>}
                      <button type="button" className={btnSoft} onClick={() => s.decideGroupPost(g.id, p.id, 'reject')}>বাতিল</button>
                      <button type="button" className={btnSoft} onClick={() => s.decideGroupPost(g.id, p.id, 'escalate')}><ShieldAlert className="h-4 w-4" /> Admin-কে জানান</button>
                    </div>
                  </div>
                ))}
                {g.pendingPosts.length === 0 && <p className="text-xs text-slate-500">কোনো post অপেক্ষায় নেই।</p>}
              </div>
            </div>
          </Card>
        ))}
      </div>
      {s.escalations.length > 0 && <Card className="mt-3 p-4"><h2 className="text-sm font-bold">Admin-এর কাছে পাঠানো</h2><ul className="mt-1 text-sm text-slate-600">{s.escalations.map((e) => <li key={e.id}>• {e.groupName}: {e.text}</li>)}</ul></Card>}
    </div>
  )
}
void Droplets
