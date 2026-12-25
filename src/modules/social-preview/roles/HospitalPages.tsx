import { PhotoViewer, useHashHighlight } from '../smallBits'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity, ArrowRightLeft, Camera, ClipboardCheck, Package, Thermometer,
  BadgeCheck, Building2, CalendarDays, Check, Clock, Droplets, MapPin, Megaphone, MessageCircle, Pencil, Phone, Plus,
  Search, Share2, ShieldCheck, Users, X,
} from 'lucide-react'
import { bn, type BloodGroup } from '../demoData'
import { AntiBrokerNote, Card, DemoBadge, Modal, VerifiedMark, btnPrimary, btnSoft, cn, inputCls } from '../ui'
import { useRole } from './roleStore'
import { PageTitle, RoleAvatar, RoleEntityAvatar, StatusPill } from './RoleLayout'
import { RolePostCard, StoryRow } from './RolePostCard'
import type { StockLevel } from './roleData'
import { PhotoChangeDialog, ShareDialog, previewLink } from '../interactions'

const H = '/social-preview/hospital'
const GROUPS: BloodGroup[] = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−']

/* ---------- composer modals ---------- */

function GroupPicker({ value, onChange }: { value: BloodGroup; onChange: (g: BloodGroup) => void }) {
  return <div className="flex flex-wrap gap-1.5">{GROUPS.map((g) => <button key={g} type="button" onClick={() => onChange(g)} className={cn('min-w-11 rounded-lg border px-2.5 py-1.5 text-sm font-bold', value === g ? 'border-red-600 bg-red-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-red-200')}>{g}</button>)}</div>
}

export function VerifiedRequestModal({ onClose }: { onClose: () => void }) {
  const s = useRole()
  const [group, setGroup] = useState<BloodGroup>('O−')
  const [units, setUnits] = useState(1)
  const [neededBy, setNeededBy] = useState('')
  const [urgency, setUrgency] = useState<'জরুরি' | 'সাধারণ'>('জরুরি')
  const [text, setText] = useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    s.createVerifiedRequest({ bloodGroup: group, units, neededBy: neededBy.trim(), urgency, text: text.trim() })
    onClose()
  }
  return (
    <Modal title={<><ShieldCheck className="h-5 w-5 text-sky-600" /> Verified Blood Request তৈরি</>} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-xs text-slate-500">Request-এ একটি code থাকবে এবং Newsfeed-এ "Hospital Verified" card হিসেবে দেখাবে। রোগীর নাম বা রোগের তথ্য নেওয়া হয় না।</p>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="সংক্ষেপে লিখুন (রোগীর নাম নয়)" className={inputCls} />
        <div><p className="mb-1 text-xs font-semibold text-slate-600">রক্তের গ্রুপ *</p><GroupPicker value={group} onChange={setGroup} /></div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-slate-600">ব্যাগের সংখ্যা<input type="number" min={1} max={10} value={units} onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))} className={cn(inputCls, 'mt-1')} /></label>
          <label className="text-xs font-semibold text-slate-600">ধরন<select value={urgency} onChange={(e) => setUrgency(e.target.value as 'জরুরি' | 'সাধারণ')} className={cn(inputCls, 'mt-1')}><option>জরুরি</option><option>সাধারণ</option></select></label>
        </div>
        <label className="block text-xs font-semibold text-slate-600">কখন দরকার<input value={neededBy} onChange={(e) => setNeededBy(e.target.value)} placeholder="যেমন: আজ রাতের মধ্যে" className={cn(inputCls, 'mt-1')} /></label>
        <AntiBrokerNote />
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className={btnSoft}>বাতিল</button><button type="submit" className={btnPrimary}>প্রকাশ করুন</button></div>
      </form>
    </Modal>
  )
}

export function HospitalComposerModal({ initial, onClose }: { initial: 'normal' | 'camp' | 'verified'; onClose: () => void }) {
  const s = useRole()
  const [kind, setKind] = useState<'normal' | 'camp' | 'verified'>(initial)
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  if (kind === 'verified') return <VerifiedRequestModal onClose={onClose} />
  function submit(e: FormEvent) {
    e.preventDefault()
    if (kind === 'camp') s.createPost('camp', text.trim() || title.trim(), { camp: { title: title.trim() || 'রক্তদান ক্যাম্প', date: date.trim() || 'তারিখ জানানো হবে', area: s.pageInfo.address } })
    else s.createPost('normal', text.trim())
    s.toast('Post প্রকাশিত হয়েছে (DEMO)।')
    onClose()
  }
  return (
    <Modal title="কিছু লিখুন" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {([['verified', 'Verified Request', ShieldCheck], ['normal', 'সাধারণ post', Megaphone], ['camp', 'Camp-এর খবর', CalendarDays]] as const).map(([k, label, Icon]) => (
            <button key={k} type="button" onClick={() => setKind(k)} className={cn('flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold', kind === k ? 'border-red-600 bg-rose-50 text-red-700' : 'border-slate-200 text-slate-700')}><Icon className="h-4 w-4" />{label}</button>
          ))}
        </div>
        {kind === 'camp' && (
          <div className="grid grid-cols-2 gap-3">
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Camp-এর নাম" className={inputCls} required />
            <input value={date} onChange={(e) => setDate(e.target.value)} placeholder="তারিখ" className={inputCls} />
          </div>
        )}
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="কিছু লিখুন..." className={inputCls} required={kind === 'normal'} />
        <AntiBrokerNote compact />
        <div className="flex justify-end gap-2"><button type="button" onClick={onClose} className={btnSoft}>বাতিল</button><button type="submit" className={btnPrimary}>Post করুন</button></div>
      </form>
    </Modal>
  )
}

/* ---------- sidebars ---------- */

function HospitalLeftList() {
  const s = useRole()
  const hospitals = s.pages.filter((p) => p.kind === 'hospital')
  return (
    <aside className="space-y-3" aria-label="হাসপাতাল Page তালিকা">
      <Card className="p-2">
        <Link to={`${H}/page`} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100"><RoleAvatar size={36} /><span className="min-w-0"><span className="block truncate text-sm font-bold">{s.page('h1').name}</span><span className="text-[11px] text-slate-500">নিজের Page</span></span></Link>
        {[
          { to: `${H}/dashboard`, label: 'Hospital Dashboard', icon: Activity },
          { to: `${H}/ops-requests`, label: 'Blood Requests (যাচাই)', icon: Droplets },
          { to: `${H}/donors`, label: 'Donors', icon: Users },
          { to: `${H}/inventory`, label: 'Blood Inventory (FEFO)', icon: Package },
          { to: `${H}/fridge`, label: 'Fridge & IoT Monitor', icon: Thermometer },
          { to: `${H}/confirmation`, label: 'Donation Confirmation', icon: ClipboardCheck },
          { to: `${H}/transfer`, label: 'Hospital Transfer', icon: ArrowRightLeft },
          { to: `${H}/profile`, label: 'Hospital Profile', icon: Building2 },
          { to: `${H}/staff`, label: 'Staff & Access', icon: ShieldCheck },
          { to: `${H}/followers`, label: 'Follower', icon: Users },
          { to: `${H}/messenger`, label: 'Messenger', icon: MessageCircle },
        ].map((it) => <Link key={it.to} to={it.to} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-red-600"><it.icon className="h-[18px] w-[18px]" /></span><span className="truncate text-sm font-semibold">{it.label}</span></Link>)}
      </Card>
      <Card className="p-2">
        <h2 className="flex items-center gap-1.5 px-2 py-1 text-sm font-bold text-slate-700"><Building2 className="h-4 w-4 text-sky-600" /> Hospital Pages</h2>
        {hospitals.filter((p) => p.id !== 'h1').map((p) => (
          <Link key={p.id} to={`${H}/pages/${p.id}`} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-slate-100">
            <RoleEntityAvatar type="page" id={p.id} size={32} />
            <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{p.name}</span><span className="text-[11px] text-slate-500">{p.verified ? p.area : 'যাচাই হয়নি — public নয়'}</span></span>
          </Link>
        ))}
      </Card>
      <AntiBrokerNote compact />
    </aside>
  )
}

function HospitalRightSidebar() {
  const s = useRole()
  const requests = s.posts.filter((p) => !p.removed && p.request && p.request.status === 'open' && !p.boostedBy)
  const responders = s.posts.filter((p) => p.kind === 'verified_request' && p.authorId === 'h1').flatMap((p) => (p.responders ?? []).map((r) => ({ ...r, code: p.request?.code ?? '' })))
  const camps = s.camps.filter((c) => c.status === 'published')
  const partners = s.partners.filter((p) => p.status === 'partner')
  return (
    <aside className="space-y-3">
      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><Droplets className="h-4 w-4 text-red-600" /> চলতি Blood Request</h2>
        <ul className="space-y-1.5">{requests.slice(0, 3).map((p) => (
          <li key={p.id}><a href={`#post-${p.id}`} className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-50"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white">{p.request!.bloodGroup}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.request!.code}</span><span className="block truncate text-xs text-slate-500">{s.nameOf(p.authorType, p.authorId)}</span></span>{p.kind === 'verified_request' && <ShieldCheck className="h-4 w-4 text-sky-600" />}</a></li>
        ))}</ul>
        <Link to={`${H}/blood-request`} className="mt-1 block rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">View more</Link>
      </Card>
      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><Users className="h-4 w-4 text-red-600" /> "রক্ত দিতে চাই" বলেছেন</h2>
        <ul className="space-y-1.5">{responders.slice(0, 3).map((r) => (
          <li key={r.personId + r.code} className="flex items-center gap-2"><RoleEntityAvatar type="person" id={r.personId} size={34} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{s.person(r.personId).name}</span><span className="block truncate text-xs text-slate-500">{s.person(r.personId).bloodGroup} · {r.code}</span></span>{r.status === 'confirmed' && <StatusPill tone="green">confirm</StatusPill>}</li>
        ))}</ul>
        <Link to={`${H}/blood-request`} className="mt-1 block rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">View more</Link>
      </Card>
      <Card className="p-3">
        <h2 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-700"><CalendarDays className="h-4 w-4 text-amber-600" /> আসন্ন Camp</h2>
        <ul className="space-y-1.5">{camps.slice(0, 3).map((c) => <li key={c.id} className="flex items-start gap-2"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><CalendarDays className="h-[18px] w-[18px]" /></span><span className="min-w-0"><span className="block truncate text-sm font-semibold">{c.title}</span><span className="block truncate text-xs text-slate-500">{c.date} · {c.area}</span></span></li>)}</ul>
      </Card>
      <Card className="p-3">
        <h2 className="mb-2 text-sm font-bold text-slate-700">Partner Organization</h2>
        <ul className="space-y-1.5">{partners.slice(0, 3).map((p) => <li key={p.id}><Link to={`${H}/pages/${p.pageId}`} className="flex items-center gap-2 rounded-lg p-1 hover:bg-slate-50"><RoleEntityAvatar type="page" id={p.pageId} size={34} /><span className="truncate text-sm font-semibold">{s.page(p.pageId).name}</span></Link></li>)}</ul>
        <Link to={`${H}/followers`} className="mt-1 block rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50">View more</Link>
      </Card>
    </aside>
  )
}

/* ---------- newsfeed ---------- */

export function HospitalNewsfeed() {
  const s = useRole()
  const highlight = useHashHighlight()
  const [composer, setComposer] = useState<null | 'normal' | 'camp' | 'verified'>(null)
  const posts = s.posts.filter((p) => !p.removed)
  return (
    <div className="grid gap-4 px-2 py-4 sm:px-3 lg:grid-cols-[20%_60%_20%] lg:gap-0">
      <div className="hidden lg:block lg:px-3"><HospitalLeftList /></div>
      <section className="min-w-0 space-y-3 lg:px-3" aria-label="Hospital Newsfeed">
        <Card className="p-3">
          <div className="flex items-center gap-2">
            <Link to={`${H}/page`}><RoleAvatar size={40} /></Link>
            <button type="button" onClick={() => setComposer('normal')} className="h-10 min-w-0 flex-1 truncate rounded-full bg-slate-100 px-4 text-left text-[15px] text-slate-500 hover:bg-slate-200">কিছু লিখুন...</button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1 border-t border-slate-100 pt-2">
            <button type="button" onClick={() => setComposer('verified')} className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50 sm:text-sm"><ShieldCheck className="h-4 w-4" /> Verified Request</button>
            <button type="button" onClick={() => setComposer('normal')} className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 sm:text-sm"><Megaphone className="h-4 w-4" /> সাধারণ post</button>
            <button type="button" onClick={() => setComposer('camp')} className="flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-50 sm:text-sm"><CalendarDays className="h-4 w-4" /> Camp-এর খবর</button>
          </div>
        </Card>
        <StoryRow />
        <div className="flex items-center justify-between px-1"><h1 className="text-sm font-bold text-slate-600">সাম্প্রতিক post</h1><DemoBadge /></div>
        {posts.map((p) => <RolePostCard key={p.id} post={p} highlight={highlight === p.id} />)}
        <div className="space-y-3 pt-2 lg:hidden"><HospitalRightSidebar /><HospitalLeftList /></div>
      </section>
      <div className="hidden lg:block lg:px-3"><HospitalRightSidebar /></div>
      {composer && <HospitalComposerModal initial={composer} onClose={() => setComposer(null)} />}
    </div>
  )
}

/* ---------- own page ---------- */

const LEVEL_TONE: Record<StockLevel, string> = { 'পর্যাপ্ত': 'border-emerald-200 bg-emerald-50 text-emerald-700', 'কম': 'border-amber-200 bg-amber-50 text-amber-700', 'জরুরি': 'border-rose-200 bg-rose-50 text-red-700' }
type Tab = 'posts' | 'requests' | 'camps' | 'about' | 'partners'

export function HospitalPage() {
  const s = useRole()
  const highlight = useHashHighlight()
  const [tab, setTab] = useState<Tab>('posts')
  const [verifiedOpen, setVerifiedOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [edit, setEdit] = useState(s.pageInfo)
  const [shareOpen, setShareOpen] = useState(false)
  const [photoDialog, setPhotoDialog] = useState<null | 'avatar' | 'cover'>(null)
  const [viewPhoto, setViewPhoto] = useState<null | 'avatar' | 'cover'>(null)
  const me = s.page('h1')
  const own = s.posts.filter((p) => !p.removed && p.authorType === 'page' && p.authorId === 'h1' && !p.boostedBy)
  const tabs: { key: Tab; label: string }[] = [{ key: 'posts', label: 'Posts' }, { key: 'requests', label: 'Blood Requests' }, { key: 'camps', label: 'Camps' }, { key: 'about', label: 'About' }, { key: 'partners', label: 'Partners' }]
  return (
    <div className="pb-6">
      <div className="mx-auto max-w-[1250px] lg:px-4">
        <div role="button" tabIndex={0} aria-label="Cover ছবি বড় করে দেখুন" onClick={() => setViewPhoto('cover')} onKeyDown={(e) => { if (e.key === 'Enter') setViewPhoto('cover') }} className="relative cursor-pointer h-[150px] overflow-hidden bg-gradient-to-r from-sky-700 via-blue-600 to-sky-500 sm:h-[240px] lg:h-[300px] lg:rounded-b-2xl">
          {s.photos.cover && <img src={s.photos.cover} alt="Cover ছবি" className="absolute inset-0 h-full w-full object-cover" data-testid="cover-photo" />}
          <button type="button" onClick={(e) => { e.stopPropagation(); setPhotoDialog('cover') }} className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow hover:bg-white">
            <Camera className="h-4 w-4" /> <span className="hidden sm:inline">Cover ছবি বদলান</span><span className="sm:hidden">Cover</span>
          </button>
          <Droplets className="absolute -right-6 -top-6 h-48 w-48 text-white/15 sm:h-72 sm:w-72" />
          <span className="absolute bottom-3 right-3"><DemoBadge className="!border-white/40 !bg-white/20 !text-white" /></span>
        </div>
        <div className="border-b border-slate-200 bg-white px-4 pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative -mt-12 shrink-0 self-center sm:-mt-8 sm:self-auto"><button type="button" aria-label="Profile ছবি বড় করে দেখুন" onClick={() => setViewPhoto('avatar')} className="block cursor-pointer rounded-full"><RoleAvatar size={128} className="ring-4 ring-white" /></button><button type="button" aria-label="Page-এর profile ছবি বদলান" title="Profile ছবি বদলান" onClick={(e) => { e.stopPropagation(); setPhotoDialog('avatar') }} className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-slate-800 shadow ring-2 ring-white hover:bg-slate-300"><Camera className="h-[18px] w-[18px]" /></button></div>
            <div className="min-w-0 flex-1 text-center sm:pb-2 sm:text-left">
              <h1 className="flex flex-wrap items-center justify-center gap-1.5 text-2xl font-bold sm:justify-start sm:text-3xl">{me.name} <VerifiedMark className="h-6 w-6" /></h1>
              <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-slate-600 sm:justify-start">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {s.pageInfo.address}</span>
                <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> Hotline: <span className="font-mono">{s.pageInfo.hotline}</span></span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> Blood bank: {s.pageInfo.hours}</span>
                <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {bn(s.followers.length + 1233)} জন follower</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:pb-2 sm:justify-end">
              <button type="button" className={btnSoft} onClick={() => { setEdit(s.pageInfo); setEditOpen(true) }}><Pencil className="h-4 w-4" /> Edit Page</button>
              <button type="button" className={btnPrimary} onClick={() => setVerifiedOpen(true)}><ShieldCheck className="h-4 w-4" /> Verified Request তৈরি</button>
              <button type="button" className={btnSoft} onClick={() => setShareOpen(true)}><Share2 className="h-4 w-4" /> Share</button>
            </div>
          </div>

          <div className="mt-4">
            <p className="mb-2 text-sm font-bold text-slate-700">রক্তের মজুতের অবস্থা <span className="font-normal text-slate-400">(ব্যাগের সংখ্যা দেখানো হয় না)</span></p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {s.stock.map((st) => (
                <div key={st.group} className={cn('rounded-xl border p-2 text-center', LEVEL_TONE[st.level])}>
                  <p className="text-base font-extrabold">{st.group}</p>
                  <p className="text-xs font-semibold">{st.level}</p>
                </div>
              ))}
            </div>
          </div>

          <nav className="mt-3 flex flex-wrap gap-1 border-t border-slate-100 pt-1" aria-label="Page tabs">
            {tabs.map((t) => <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn('relative shrink-0 rounded-lg px-3 py-2.5 text-sm font-semibold', tab === t.key ? 'text-red-600' : 'text-slate-600 hover:bg-slate-100')}>{t.label}{tab === t.key && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-red-600" />}</button>)}
          </nav>
        </div>
      </div>

      <div className="mx-auto mt-4 grid max-w-[1250px] gap-4 px-2 sm:px-4 lg:grid-cols-[36%_1fr]">
        <div className="space-y-4">
          <Card className="p-4">
            <h2 className="mb-2 text-base font-bold">About</h2>
            <p className="text-sm text-slate-700">{s.pageInfo.about}</p>
            <dl className="mt-2 space-y-1 text-sm text-slate-600">
              <div className="flex gap-2"><MapPin className="h-4 w-4 shrink-0 text-slate-400" />{s.pageInfo.address}</div>
              <div className="flex gap-2"><Phone className="h-4 w-4 shrink-0 text-slate-400" /><span className="font-mono">{s.pageInfo.hotline}</span></div>
              <div className="flex gap-2"><Clock className="h-4 w-4 shrink-0 text-slate-400" />{s.pageInfo.hours}</div>
              <div className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 shrink-0 text-sky-500" />Admin যাচাই করেছেন</div>
            </dl>
          </Card>
          <Card className="p-4">
            <h2 className="mb-2 text-base font-bold">মজুতের অবস্থা বদলান</h2>
            <ul className="space-y-1.5">{s.stock.map((st) => (
              <li key={st.group} className="flex items-center gap-2 text-sm"><span className="w-10 font-bold">{st.group}</span>
                <select value={st.level} onChange={(e) => s.setStock(st.group, e.target.value as StockLevel)} aria-label={`${st.group} মজুতের অবস্থা`} className="h-8 flex-1 rounded-lg border border-slate-200 px-2 text-sm"><option>পর্যাপ্ত</option><option>কম</option><option>জরুরি</option></select>
              </li>))}</ul>
          </Card>
          <AntiBrokerNote />
        </div>
        <div className="min-w-0 space-y-3">
          {tab === 'posts' && own.map((p) => <RolePostCard key={p.id} post={p} highlight={highlight === p.id} />)}
          {tab === 'requests' && own.filter((p) => p.kind === 'verified_request').map((p) => <RolePostCard key={p.id} post={p} highlight={highlight === p.id} />)}
          {tab === 'camps' && (
            <Card className="p-4"><h2 className="mb-2 text-base font-bold">Camps</h2><ul className="space-y-2">{s.camps.filter((c) => c.partnerHospitalId === 'h1').map((c) => <li key={c.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2.5"><CalendarDays className="h-5 w-5 text-amber-600" /><span className="min-w-0 flex-1"><span className="block font-semibold">{c.title}</span><span className="block text-xs text-slate-500">{c.date} · {c.area} · আয়োজক: {s.page(c.organizerId).name}</span></span><StatusPill tone={c.status === 'published' ? 'green' : 'amber'}>{c.status === 'published' ? 'প্রকাশিত' : 'Admin অনুমোদনের অপেক্ষায়'}</StatusPill></li>)}</ul></Card>
          )}
          {tab === 'about' && <Card className="p-4 text-sm text-slate-700">{s.pageInfo.about}</Card>}
          {tab === 'partners' && <PartnerList />}
        </div>
      </div>
      {verifiedOpen && <VerifiedRequestModal onClose={() => setVerifiedOpen(false)} />}
      {shareOpen && (
        <ShareDialog
          title="Page share করুন"
          sharerName={me.name}
          sharerAvatar={<RoleAvatar size={40} />}
          audience="Public"
          allowText={false}
          copyLink={previewLink('/social-preview/hospital/page')}
          preview={<p className="text-sm text-slate-700">{me.name} · Hospital Page · {s.pageInfo.address}</p>}
          onClose={() => setShareOpen(false)}
        />
      )}
      {viewPhoto && <PhotoViewer photos={[{ key: viewPhoto, src: viewPhoto === 'cover' ? s.photos.cover : s.photos.avatar, label: viewPhoto === 'cover' ? 'Cover ছবি' : 'Profile ছবি', tone: 'bg-gradient-to-br from-sky-700 to-blue-600' }]} index={0} onIndex={() => {}} onClose={() => setViewPhoto(null)} />}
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
      {editOpen && (
        <Modal title="Edit Page" onClose={() => setEditOpen(false)}>
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-slate-600">ঠিকানা<input value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
            <label className="block text-xs font-semibold text-slate-600">Hotline (ঢাকা অবস্থায় দেখাবে)<input value={edit.hotline} onChange={(e) => setEdit({ ...edit, hotline: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
            <label className="block text-xs font-semibold text-slate-600">Blood bank সময়<input value={edit.hours} onChange={(e) => setEdit({ ...edit, hours: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
            <label className="block text-xs font-semibold text-slate-600">About<textarea value={edit.about} onChange={(e) => setEdit({ ...edit, about: e.target.value })} rows={3} className={cn(inputCls, 'mt-1')} /></label>
            <div className="flex justify-end gap-2"><button type="button" className={btnSoft} onClick={() => setEditOpen(false)}>বাতিল</button><button type="button" className={btnPrimary} onClick={() => { s.updatePageInfo(edit); setEditOpen(false); s.toast('Page তথ্য সংরক্ষণ হয়েছে (DEMO)') }}>সংরক্ষণ</button></div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export function PartnerList() {
  const s = useRole()
  return (
    <Card className="p-4">
      <h2 className="mb-2 text-base font-bold">Partner {s.role === 'hospital' ? 'Organization' : 'Hospital'}</h2>
      <ul className="space-y-2">
        {s.partners.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-2.5">
            <RoleEntityAvatar type="page" id={p.pageId} size={40} />
            <span className="min-w-0 flex-1"><Link to={`${s.role === 'hospital' ? H : '/social-preview/organization'}/pages/${p.pageId}`} className="block truncate font-semibold hover:underline">{s.page(p.pageId).name}</Link><span className="block text-xs text-slate-500">{s.page(p.pageId).area}</span></span>
            {p.status === 'partner' && <StatusPill tone="green">Partner</StatusPill>}
            {p.status === 'pending_in' && <><StatusPill tone="amber">অনুরোধ এসেছে</StatusPill><button type="button" className={btnPrimary} onClick={() => s.setPartner(p.id, 'partner')}><Check className="h-4 w-4" /> Approve</button><button type="button" className={btnSoft} onClick={() => s.setPartner(p.id, 'removed')}>বাতিল</button></>}
            {p.status === 'pending_out' && <StatusPill tone="amber">অনুমোদনের অপেক্ষায়</StatusPill>}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] text-slate-400">Partnership দুই পক্ষ approve করলে কার্যকর হয়।</p>
    </Card>
  )
}

/* ---------- followers ---------- */

export function HospitalFollowersPage() {
  const s = useRole()
  const [tab, setTab] = useState<'followers' | 'partners'>('followers')
  const [q, setQ] = useState('')
  const followers = s.followers.filter((f) => (f.type === 'person' ? s.person(f.refId).name : s.page(f.refId).name).includes(q.trim()))
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4">
        <PageTitle title="Follower" subtitle={`${bn(s.followers.length + 1233)} জন follower (DEMO)`} />
        <div className="mt-3 flex gap-1">
          <button type="button" onClick={() => setTab('followers')} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', tab === 'followers' ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>Followers</button>
          <button type="button" onClick={() => setTab('partners')} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', tab === 'partners' ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>Partner Organizations</button>
        </div>
        {tab === 'followers' && (
          <div className="relative mt-3 max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম দিয়ে follower খুঁজুন" aria-label="নাম দিয়ে follower খুঁজুন" className="h-9 w-full rounded-full bg-slate-100 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-red-200" /></div>
        )}
      </Card>
      {tab === 'followers' ? (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {followers.map((f) => (
            <Card key={f.id} className="flex min-w-0 flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
              <RoleEntityAvatar type={f.type} id={f.refId} size={56} />
              <div className="min-w-0 flex-1">
                <Link to={`${H}/${f.type === 'person' ? 'people' : 'pages'}/${f.refId}`} className="block truncate font-bold hover:underline">{f.type === 'person' ? s.person(f.refId).name : s.page(f.refId).name}</Link>
                <p className="truncate text-xs text-slate-500">{f.type === 'person' ? `${s.person(f.refId).bloodGroup} · ${s.person(f.refId).area}` : s.page(f.refId).area} · follow করেছেন {f.since}</p>
              </div>
              <FollowerMessage type={f.type} id={f.refId} />
            </Card>
          ))}
          {followers.length === 0 && <p className="text-sm text-slate-500">নামের সাথে মেলে এমন কোনো follower নেই।</p>}
        </div>
      ) : <div className="mt-3"><PartnerList /></div>}
    </div>
  )
}

function FollowerMessage({ type, id }: { type: 'person' | 'page'; id: string }) {
  const s = useRole()
  const navigate = useNavigate()
  return <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith(type, id); navigate(`${H}/messenger?chat=${c}`) }}><MessageCircle className="h-4 w-4" /> Message</button>
}

/* ---------- blood request management ---------- */

export function HospitalRequestsPage() {
  const s = useRole()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const reqs = s.posts.filter((p) => !p.removed && p.kind === 'verified_request' && p.authorId === 'h1' && !p.boostedBy)
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4">
      <Card className="p-4">
        <PageTitle title="Blood Request ও সাড়া" subtitle="Verified Request, যারা রক্ত দিতে চাই বলেছেন, এবং পরিবারের পাঠানো draft" right={<button type="button" className={btnPrimary} onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> Verified Request তৈরি</button>} />
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">Navbar-এর Blood Request পাতার নকশা আলাদাভাবে ঠিক হয়নি; এখানে হাসপাতালের request ব্যবস্থাপনা নমুনা হিসেবে দেখানো।</p>
      </Card>
      {s.familyDrafts.some((d) => d.status === 'pending') && (
        <Card className="p-4">
          <h2 className="mb-2 text-base font-bold">রোগীর পরিবারের পাঠানো draft</h2>
          <ul className="space-y-2">{s.familyDrafts.filter((d) => d.status === 'pending').map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-2.5">
              <RoleEntityAvatar type="person" id={d.fromId} size={40} />
              <span className="min-w-0 flex-1"><span className="block font-semibold">{s.person(d.fromId).name} · {d.bloodGroup}</span><span className="block text-xs text-slate-500">{d.note} · {d.time}</span></span>
              <button type="button" className={btnPrimary} onClick={() => s.setFamilyDraft(d.id, 'approved')}>অনুমোদন করে প্রকাশ</button>
              <button type="button" className={btnSoft} onClick={() => s.setFamilyDraft(d.id, 'rejected')}>বাতিল</button>
            </li>))}</ul>
        </Card>
      )}
      {reqs.map((p) => (
        <Card key={p.id} className="p-4" data-testid="hospital-request">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-base font-bold text-white">{p.request!.bloodGroup}</span>
            <div className="min-w-0 flex-1"><p className="font-bold">{p.request!.code} · {p.request!.bloodGroup} · {bn(p.request!.units)} ব্যাগ</p><p className="text-xs text-slate-500">দরকার: {p.request!.neededBy} · {p.time}</p></div>
            <StatusPill tone="blue"><ShieldCheck className="h-3 w-3" /> Hospital Verified</StatusPill>
          </div>
          <h3 className="mt-3 text-sm font-bold text-slate-700">যারা "রক্ত দিতে চাই" বলেছেন ({bn((p.responders ?? []).length)})</h3>
          <ul className="mt-1 space-y-2">
            {(p.responders ?? []).map((r) => {
              const d = s.person(r.personId)
              return (
                <li key={r.personId} className="flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-2.5">
                  <RoleEntityAvatar type="person" id={r.personId} size={40} />
                  <span className="min-w-0 flex-1"><span className="block font-semibold">{d.name} · {d.bloodGroup}</span><span className="block text-xs text-slate-500">Phone (ঢাকা): <span className="font-mono">{d.phone}</span> · {r.time}</span></span>
                  {r.status === 'confirmed' ? <StatusPill tone="green"><Check className="h-3 w-3" /> রক্তদান confirm হয়েছে</StatusPill>
                    : r.status === 'declined' ? <StatusPill tone="slate">বাতিল</StatusPill>
                    : <>
                      <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith('person', r.personId, p.request!.code); navigate(`${H}/messenger?chat=${c}`) }}><MessageCircle className="h-4 w-4" /> Chat</button>
                      <button type="button" className={btnPrimary} onClick={() => s.setResponder(p.id, r.personId, 'confirmed')}>Donation confirm</button>
                    </>}
                </li>
              )
            })}
            {(p.responders ?? []).length === 0 && <li className="text-sm text-slate-500">এখনো কেউ সাড়া দেননি।</li>}
          </ul>
        </Card>
      ))}
      <AntiBrokerNote />
      {open && <VerifiedRequestModal onClose={() => setOpen(false)} />}
    </div>
  )
}
void X
