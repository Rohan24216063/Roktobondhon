import { PhotoViewer, useHashHighlight } from '../smallBits'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Camera,
  AlertTriangle, BadgeCheck, Ban, Bot, Building2, CalendarDays, Check, Flag, Lock, Megaphone, MessageCircle, RotateCcw,
  ScrollText, Search, Send, ShieldCheck, Trash2, UserRound, Users, X,
} from 'lucide-react'
import { bn } from '../demoData'
import { AntiBrokerNote, Card, DemoBadge, Modal, VerifiedMark, btnPrimary, btnSoft, cn, inputCls } from '../ui'
import { useRole } from './roleStore'
import { PageTitle, RoleAvatar, RoleEntityAvatar, StatusPill } from './RoleLayout'
import { RolePostCard } from './RolePostCard'
import { ADMIN_NAME } from './roleData'
import { PhotoChangeDialog } from '../interactions'

const A = '/social-preview/admin'

function AdminLeftList() {
  const items = [
    { to: `${A}/official`, label: 'Official Account', icon: Megaphone },
    { to: `${A}/reports`, label: 'Reports ও AI Flags', icon: Flag },
    { to: `${A}/verification`, label: 'Verification', icon: ShieldCheck },
    { to: `${A}/accounts`, label: 'User & Page Management', icon: Users },
    { to: `${A}/audit`, label: 'Audit Log', icon: ScrollText },
    { to: `${A}/messenger`, label: 'Messenger', icon: MessageCircle },
  ]
  return (
    <aside className="space-y-3">
      <Card className="p-2">
        <Link to={`${A}/official`} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100"><RoleAvatar size={36} /><span className="min-w-0"><span className="block truncate text-sm font-bold">{ADMIN_NAME}</span><span className="text-[11px] text-slate-500">Social Media নিরাপদ রাখা</span></span></Link>
        {items.slice(1).map((it) => <Link key={it.to} to={it.to} className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-slate-100"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-700"><it.icon className="h-[18px] w-[18px]" /></span><span className="text-sm font-semibold">{it.label}</span></Link>)}
      </Card>
      <AntiBrokerNote compact />
    </aside>
  )
}

function AdminComposer() {
  const s = useRole()
  const [text, setText] = useState('')
  const [kind, setKind] = useState<'announcement' | 'emergency'>('announcement')
  function submit(e: FormEvent) {
    e.preventDefault()
    if (!text.trim()) return
    s.publishAnnouncement(kind, text.trim(), 'সবাই')
    setText('')
  }
  return (
    <Card className="p-3">
      <form onSubmit={submit}>
        <div className="flex items-center gap-2"><RoleAvatar size={40} /><input value={text} onChange={(e) => setText(e.target.value)} placeholder="নিরাপত্তা ঘোষণা বা জরুরি বার্তা লিখুন..." aria-label="ঘোষণা লিখুন" className="h-10 min-w-0 flex-1 rounded-full bg-slate-100 px-4 text-[15px] outline-none focus:ring-2 focus:ring-red-200" /></div>
        <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2">
          <button type="button" onClick={() => setKind('announcement')} className={cn('rounded-full px-3 py-1 text-xs font-semibold', kind === 'announcement' ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600')}><Megaphone className="mr-1 inline h-3.5 w-3.5" />নিরাপত্তা ঘোষণা</button>
          <button type="button" onClick={() => setKind('emergency')} className={cn('rounded-full px-3 py-1 text-xs font-semibold', kind === 'emergency' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600')}><AlertTriangle className="mr-1 inline h-3.5 w-3.5" />জরুরি বার্তা</button>
          <span className="flex-1" />
          <button type="submit" disabled={!text.trim()} className={btnPrimary}><Send className="h-4 w-4" /> প্রকাশ</button>
        </div>
      </form>
    </Card>
  )
}

function AdminRightSidebar() {
  const s = useRole()
  const open = s.reports.filter((r) => r.status === 'open')
  const money = open.filter((r) => r.money).length
  const pendingV = s.verifications.filter((v) => v.status === 'pending').length
  const pendingC = s.camps.filter((c) => c.status === 'pending_admin').length
  const ai = s.aiFlags.filter((f) => f.status === 'open').length
  const rows = [
    { to: `${A}/reports`, label: 'খোলা Report', value: open.length, icon: Flag },
    { to: `${A}/reports`, label: 'টাকার Report', value: money, icon: AlertTriangle },
    { to: `${A}/reports?tab=ai`, label: 'AI Flags', value: ai, icon: Bot },
    { to: `${A}/verification`, label: 'Verification অপেক্ষায়', value: pendingV, icon: ShieldCheck },
    { to: `${A}/verification?tab=camps`, label: 'Camp অনুমোদন অপেক্ষায়', value: pendingC, icon: CalendarDays },
  ]
  return (
    <aside className="space-y-3">
      <Card className="p-3">
        <h2 className="mb-2 text-sm font-bold text-slate-700">Moderation সারাংশ <DemoBadge /></h2>
        <ul className="space-y-1">{rows.map((r) => <li key={r.label}><Link to={r.to} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50"><r.icon className="h-4 w-4 text-slate-500" /><span className="flex-1 text-sm">{r.label}</span><span className="rounded-full bg-rose-50 px-2 text-xs font-bold text-red-700">{bn(r.value)}</span></Link></li>)}</ul>
      </Card>
      <Card className="p-3 text-xs text-slate-600"><p className="flex items-start gap-1.5"><Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Admin ব্যক্তিগত chat পড়েন না; শুধু Report করা অংশ দেখেন। Reportকারীর পরিচয় গোপন থাকে।</p></Card>
    </aside>
  )
}

export function AdminNewsfeed() {
  const s = useRole()
  const highlight = useHashHighlight()
  const [filter, setFilter] = useState<'all' | 'request' | 'pages' | 'people' | 'official'>('all')
  const posts = s.posts.filter((p) => !p.removed).filter((p) => filter === 'all' || (filter === 'request' ? Boolean(p.request) : filter === 'pages' ? p.authorType === 'page' : filter === 'people' ? p.authorType === 'person' : p.authorType === 'admin'))
  const filters = [{ key: 'all', label: 'সব' }, { key: 'request', label: 'Blood Request' }, { key: 'pages', label: 'Hospital / Org' }, { key: 'people', label: 'Public user' }, { key: 'official', label: 'Official' }] as const
  return (
    <div className="grid gap-4 px-2 py-4 sm:px-3 lg:grid-cols-[20%_60%_20%] lg:gap-0">
      <div className="hidden lg:block lg:px-3"><AdminLeftList /></div>
      <section className="min-w-0 space-y-3 lg:px-3" aria-label="Admin Newsfeed">
        <AdminComposer />
        <div className="flex items-center gap-1 overflow-x-auto px-1">{filters.map((f) => <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={cn('shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold', filter === f.key ? 'bg-rose-100 text-red-700' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{f.label}</button>)}<span className="ml-auto"><DemoBadge /></span></div>
        <p className="px-1 text-xs text-slate-500">Admin সব ব্যবহারকারীর post দেখেন; পাশে Report বা সরানোর অপশন আছে।</p>
        {posts.map((p) => <RolePostCard key={p.id} post={p} adminActions highlight={highlight === p.id} />)}
        {posts.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">কোনো post নেই।</Card>}
        <div className="space-y-3 pt-2 lg:hidden"><AdminRightSidebar /><AdminLeftList /></div>
      </section>
      <div className="hidden lg:block lg:px-3"><AdminRightSidebar /></div>
    </div>
  )
}

/* ---------- Reports + AI flags ---------- */
export function AdminReportsPage() {
  const s = useRole()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'ai' ? 'ai' : 'reports'
  const [showClosed, setShowClosed] = useState(false)
  const sorted = [...s.reports].filter((r) => showClosed || r.status === 'open').sort((a, b) => Number(b.money) - Number(a.money) || b.severity - a.severity || b.count - a.count)
  const sev = (n: number) => (n === 3 ? <StatusPill tone="red">গুরুতর</StatusPill> : n === 2 ? <StatusPill tone="amber">মাঝারি</StatusPill> : <StatusPill tone="slate">সাধারণ</StatusPill>)
  const targetLabel = { post: 'Post', profile: 'Profile', message: 'Message', group: 'Group' }
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4">
        <PageTitle title="Reports" subtitle="সবচেয়ে গুরুতর আগে; টাকার অনুরোধ সবার আগে। Reportকারীর পরিচয় গোপন।" />
        <div className="mt-3 flex flex-wrap gap-1">
          <button type="button" onClick={() => setParams({})} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', tab === 'reports' ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>Reports ({bn(s.reports.filter((r) => r.status === 'open').length)})</button>
          <button type="button" onClick={() => setParams({ tab: 'ai' })} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', tab === 'ai' ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}><Bot className="mr-1 inline h-4 w-4" />AI Flags ({bn(s.aiFlags.filter((f) => f.status === 'open').length)})</button>
          {tab === 'reports' && <label className="ml-auto flex items-center gap-1.5 text-xs text-slate-600"><input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} /> নিষ্পত্তি হওয়া দেখান</label>}
        </div>
      </Card>
      {tab === 'reports' ? (
        <ul className="mt-3 space-y-3">
          {sorted.map((r) => (
            <li key={r.id}><Card className={cn('p-4', r.money && r.status === 'open' && 'border-red-300')} data-testid="report-card">
              <div className="flex flex-wrap items-center gap-2">
                <Flag className={cn('h-4 w-4', r.money ? 'text-red-600' : 'text-slate-500')} />
                <span className="font-bold">{r.subject}</span>
                <StatusPill tone="slate">{targetLabel[r.target]}</StatusPill>
                {r.money && <StatusPill tone="red"><AlertTriangle className="h-3 w-3" /> টাকার বিষয়</StatusPill>}
                {sev(r.severity)}
              </div>
              <p className="mt-1 text-sm text-slate-700">কারণ: {r.reason} · {bn(r.count)} জন report করেছেন · {r.time}</p>
              <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">"{r.excerpt}"</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {r.status === 'open' ? <>
                  <button type="button" className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700" onClick={() => s.resolveReport(r.id, 'removed')}><Trash2 className="h-4 w-4" /> সরিয়ে দিন</button>
                  <button type="button" className={btnSoft} onClick={() => s.resolveReport(r.id, 'restricted')}><Ban className="h-4 w-4" /> Account সীমিত করুন</button>
                  <button type="button" className={btnSoft} onClick={() => s.resolveReport(r.id, 'dismissed')}><X className="h-4 w-4" /> খারিজ</button>
                </> : <StatusPill tone="green">{r.status === 'removed' ? 'সরানো হয়েছে' : r.status === 'restricted' ? 'Account সীমিত' : 'খারিজ'}</StatusPill>}
              </div>
            </Card></li>
          ))}
          {sorted.length === 0 && <li><Card className="p-6 text-center text-sm text-slate-500">কোনো খোলা Report নেই।</Card></li>}
        </ul>
      ) : (
        <div className="mt-3 space-y-3">
          <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-800">AI শুধু পরামর্শ দেয়; সিদ্ধান্ত Admin নেন।</p>
          {s.aiFlags.map((f) => (
            <Card key={f.id} className="p-4" data-testid="ai-flag">
              <div className="flex flex-wrap items-center gap-2"><Bot className="h-4 w-4 text-sky-600" /><span className="font-bold">{f.subject}</span><StatusPill tone="blue">{f.type === 'money' ? 'টাকার শব্দ' : f.type === 'fake' ? 'ভুয়া profile' : 'একই request বারবার'}</StatusPill><StatusPill tone={f.confidence === 'উচ্চ' ? 'red' : 'amber'}>নিশ্চয়তা: {f.confidence}</StatusPill></div>
              <p className="mt-1 text-sm text-slate-700">{f.detail}</p>
              <div className="mt-3 flex flex-wrap gap-2">{f.status === 'open' ? <><button type="button" className={btnPrimary} onClick={() => s.resolveAiFlag(f.id, 'actioned')}>ব্যবস্থা নিন{f.postId ? ' (post সরান)' : ''}</button><button type="button" className={btnSoft} onClick={() => s.resolveAiFlag(f.id, 'dismissed')}>উপেক্ষা করুন</button></> : <StatusPill tone="green">{f.status === 'actioned' ? 'ব্যবস্থা নেওয়া হয়েছে' : 'উপেক্ষা করা হয়েছে'}</StatusPill>}</div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------- Verification ---------- */
export function AdminVerificationPage() {
  const s = useRole()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') === 'camps' ? 'camps' : 'verification'
  const [filter, setFilter] = useState<'all' | 'hospital' | 'organization' | 'nid'>('all')
  const [rejecting, setRejecting] = useState<string | null>(null)
  const [reason, setReason] = useState('')
  const list = s.verifications.filter((v) => filter === 'all' || v.type === filter)
  const typeLabel = { hospital: 'Hospital', organization: 'Organization', nid: 'Public NID' }
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4">
        <PageTitle title="Verification" subtitle="Hospital, Organization ও Public NID যাচাইয়ের আবেদন · Approve বা কারণসহ Reject" />
        <div className="mt-3 flex flex-wrap gap-1">
          <button type="button" onClick={() => setParams({})} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', tab === 'verification' ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>যাচাইয়ের আবেদন</button>
          <button type="button" onClick={() => setParams({ tab: 'camps' })} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', tab === 'camps' ? 'bg-rose-100 text-red-700' : 'bg-slate-100 text-slate-600')}>Camp অনুমোদন ({bn(s.camps.filter((c) => c.status === 'pending_admin').length)})</button>
        </div>
      </Card>
      {tab === 'verification' ? (
        <>
          <div className="mt-3 flex gap-1 overflow-x-auto">{(['all', 'hospital', 'organization', 'nid'] as const).map((f) => <button key={f} type="button" onClick={() => setFilter(f)} className={cn('shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold', filter === f ? 'bg-slate-800 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>{f === 'all' ? 'সব' : typeLabel[f]}</button>)}</div>
          <ul className="mt-3 space-y-2">{list.map((v) => (
            <li key={v.id}><Card className="flex flex-wrap items-center gap-3 p-3" data-testid="verification-card">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{v.type === 'hospital' ? <Building2 className="h-5 w-5" /> : v.type === 'organization' ? <Users className="h-5 w-5" /> : <UserRound className="h-5 w-5" />}</span>
              <div className="min-w-0 flex-1"><p className="font-bold">{v.name}</p><p className="text-xs text-slate-500">{typeLabel[v.type]} · জমা: {v.submitted} · {v.document}</p>{v.reason && <p className="text-xs text-red-600">কারণ: {v.reason}</p>}</div>
              {v.status === 'pending' ? <><button type="button" className={btnPrimary} onClick={() => s.decideVerification(v.id, true)}><Check className="h-4 w-4" /> Approve</button><button type="button" className={btnSoft} onClick={() => { setRejecting(v.id); setReason('') }}><X className="h-4 w-4" /> Reject</button></>
                : <StatusPill tone={v.status === 'approved' ? 'green' : 'red'}>{v.status === 'approved' ? 'Approved' : 'Rejected'}</StatusPill>}
            </Card></li>
          ))}</ul>
        </>
      ) : (
        <ul className="mt-3 space-y-2">{s.camps.map((c) => (
          <li key={c.id}><Card className="flex flex-wrap items-center gap-3 p-3"><CalendarDays className="h-5 w-5 text-amber-600" /><div className="min-w-0 flex-1"><p className="font-bold">{c.title}</p><p className="text-xs text-slate-500">{c.date} · {c.area} · আয়োজক: {s.page(c.organizerId).name} · Partner: {s.page(c.partnerHospitalId).name}</p></div>
            {c.status === 'pending_admin' ? <><button type="button" className={btnPrimary} onClick={() => s.decideCamp(c.id, true)}>Approve</button><button type="button" className={btnSoft} onClick={() => s.decideCamp(c.id, false)}>Reject</button></> : <StatusPill tone={c.status === 'published' ? 'green' : 'red'}>{c.status === 'published' ? 'প্রকাশিত' : 'Rejected'}</StatusPill>}</Card></li>
        ))}</ul>
      )}
      {rejecting && (
        <Modal title="Reject করার কারণ" onClose={() => setRejecting(null)}>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="কারণ লিখুন" className={inputCls} />
          <div className="mt-3 flex justify-end gap-2"><button type="button" className={btnSoft} onClick={() => setRejecting(null)}>বাতিল</button><button type="button" disabled={!reason.trim()} className={btnPrimary} onClick={() => { s.decideVerification(rejecting, false, reason.trim()); setRejecting(null) }}>Reject</button></div>
        </Modal>
      )}
    </div>
  )
}

/* ---------- Accounts ---------- */
export function AdminAccountsPage() {
  const s = useRole()
  const [q, setQ] = useState('')
  const list = s.accounts.filter((a) => a.name.includes(q.trim()))
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4">
        <PageTitle title="User & Page Management" subtitle="Account খুঁজুন, সীমিত করুন, ফিরিয়ে আনুন, verified চিহ্ন সরান" />
        <div className="relative mt-3"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম দিয়ে খুঁজুন" className="h-10 w-full rounded-full bg-slate-100 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-red-200" /></div>
      </Card>
      <ul className="mt-3 space-y-2">{list.map((a) => (
        <li key={a.id}><Card className="flex flex-wrap items-center gap-3 p-3" data-testid="account-row">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">{a.type === 'Public' ? <UserRound className="h-5 w-5" /> : a.type === 'Hospital' ? <Building2 className="h-5 w-5" /> : <Users className="h-5 w-5" />}</span>
          <div className="min-w-0 flex-1"><p className="flex items-center gap-1 font-bold">{a.name} {a.verified && <VerifiedMark />}</p><p className="text-xs text-slate-500">{a.type}</p></div>
          <StatusPill tone={a.status === 'active' ? 'green' : 'red'}>{a.status === 'active' ? 'সক্রিয়' : 'সীমিত'}</StatusPill>
          {a.status === 'active' ? <button type="button" className={btnSoft} onClick={() => s.setAccount(a.id, { status: 'restricted' }, 'Account সীমিত করা')}><Ban className="h-4 w-4" /> সীমিত করুন</button>
            : <button type="button" className={btnSoft} onClick={() => s.setAccount(a.id, { status: 'active' }, 'Account ফিরিয়ে আনা')}><RotateCcw className="h-4 w-4" /> ফিরিয়ে আনুন</button>}
          {a.verified && <button type="button" className={btnSoft} onClick={() => s.setAccount(a.id, { verified: false }, 'Verified চিহ্ন সরানো')}><BadgeCheck className="h-4 w-4" /> Verified চিহ্ন সরান</button>}
        </Card></li>
      ))}</ul>
    </div>
  )
}

/* ---------- Official account ---------- */
export function AdminOfficialPage() {
  const s = useRole()
  const [photoDialog, setPhotoDialog] = useState<null | 'avatar' | 'cover'>(null)
  const [viewPhoto, setViewPhoto] = useState<null | 'avatar' | 'cover'>(null)
  const [kind, setKind] = useState<'announcement' | 'rule' | 'emergency'>('announcement')
  const [text, setText] = useState('')
  const [area, setArea] = useState('সব এলাকা')
  const [group, setGroup] = useState('সব গ্রুপ')
  const kinds = [{ key: 'announcement', label: 'ঘোষণা' }, { key: 'rule', label: 'নিয়ম হালনাগাদ' }, { key: 'emergency', label: 'জরুরি broadcast' }] as const
  return (
    <div className="mx-auto max-w-4xl space-y-4 px-3 py-4">
      <Card className="overflow-hidden">
        <div role="button" tabIndex={0} aria-label="Cover ছবি বড় করে দেখুন" onClick={() => setViewPhoto('cover')} onKeyDown={(e) => { if (e.key === 'Enter') setViewPhoto('cover') }} className="relative cursor-pointer h-28 bg-gradient-to-r from-slate-800 to-slate-600">
          {s.photos.cover && <img src={s.photos.cover} alt="Cover ছবি" className="absolute inset-0 h-full w-full object-cover" data-testid="cover-photo" />}
          <button type="button" onClick={(e) => { e.stopPropagation(); setPhotoDialog('cover') }} className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow hover:bg-white"><Camera className="h-4 w-4" /> Cover ছবি বদলান</button>
        </div>
        <div className="flex items-end gap-3 px-4 pb-4"><span className="relative -mt-8"><button type="button" aria-label="Profile ছবি বড় করে দেখুন" onClick={() => setViewPhoto('avatar')} className="block cursor-pointer rounded-full"><RoleAvatar size={88} className="ring-4 ring-white" /></button><button type="button" aria-label="Official account-এর ছবি বদলান" onClick={(e) => { e.stopPropagation(); setPhotoDialog('avatar') }} className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-slate-800 shadow ring-2 ring-white hover:bg-slate-300"><Camera className="h-4 w-4" /></button></span><div><h1 className="flex items-center gap-1.5 text-2xl font-bold">{ADMIN_NAME} <VerifiedMark className="h-5 w-5" /> <DemoBadge /></h1><p className="text-sm text-slate-500">Social Media নিরাপদ রাখা ও নিয়ম মানানো</p></div></div>
      </Card>
      <Card className="p-4">
        <h2 className="text-base font-bold">নতুন ঘোষণা</h2>
        <div className="mt-2 flex flex-wrap gap-1">{kinds.map((k) => <button key={k.key} type="button" onClick={() => setKind(k.key)} className={cn('rounded-full px-3 py-1.5 text-sm font-semibold', kind === k.key ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600')}>{k.label}</button>)}</div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder="বার্তা লিখুন..." className={cn(inputCls, 'mt-3')} />
        {kind === 'emergency' && (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-600">এলাকা<select value={area} onChange={(e) => setArea(e.target.value)} className={cn(inputCls, 'mt-1')}>{['সব এলাকা', 'ঢাকা', 'মিরপুর, ঢাকা', 'সাভার, ঢাকা', 'চট্টগ্রাম'].map((x) => <option key={x}>{x}</option>)}</select></label>
            <label className="text-xs font-semibold text-slate-600">রক্তের গ্রুপ<select value={group} onChange={(e) => setGroup(e.target.value)} className={cn(inputCls, 'mt-1')}>{['সব গ্রুপ', 'A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−'].map((x) => <option key={x}>{x}</option>)}</select></label>
          </div>
        )}
        <div className="mt-3 flex justify-end"><button type="button" disabled={!text.trim()} className={btnPrimary} onClick={() => { s.publishAnnouncement(kind, text.trim(), kind === 'emergency' ? `${area} · ${group}` : 'সবাই'); setText('') }}><Send className="h-4 w-4" /> প্রকাশ করুন</button></div>
      </Card>
      <Card className="p-4">
        <h2 className="mb-2 text-base font-bold">প্রকাশিত ঘোষণা</h2>
        <ul className="space-y-2">{s.announcements.map((a) => <li key={a.id} className="rounded-lg border border-slate-200 p-3"><div className="flex flex-wrap items-center gap-2"><StatusPill tone={a.kind === 'emergency' ? 'red' : a.kind === 'rule' ? 'blue' : 'slate'}>{a.kind === 'emergency' ? 'জরুরি' : a.kind === 'rule' ? 'নিয়ম' : 'ঘোষণা'}</StatusPill><span className="text-xs text-slate-500">{a.scope} · {a.time}</span></div><p className="mt-1 text-sm">{a.text}</p></li>)}</ul>
      </Card>
      <AntiBrokerNote />
      {viewPhoto && <PhotoViewer photos={[{ key: viewPhoto, src: viewPhoto === 'cover' ? s.photos.cover : s.photos.avatar, label: viewPhoto === 'cover' ? 'Cover ছবি' : 'Profile ছবি', tone: 'bg-gradient-to-br from-slate-700 to-slate-900' }]} index={0} onIndex={() => {}} onClose={() => setViewPhoto(null)} />}
      {photoDialog && (
        <PhotoChangeDialog
          title={photoDialog === 'avatar' ? 'Official account-এর ছবি বদলান' : 'Cover ছবি বদলান'}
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

/* ---------- Audit log ---------- */
export function AdminAuditPage() {
  const s = useRole()
  return (
    <div className="mx-auto max-w-5xl px-3 py-4">
      <Card className="p-4">
        <PageTitle title="Audit Log" subtitle="কে কখন কী করেছেন · মুছে ফেলা যায় না" right={<StatusPill tone="slate"><Lock className="h-3 w-3" /> শুধু পড়া যায়</StatusPill>} />
        <ul className="mt-3 space-y-2 md:hidden" data-testid="audit-cards">{s.audit.map((a) => <li key={a.id} className="rounded-xl border border-slate-200 p-3 text-sm"><p className="font-semibold">{a.action}</p><p className="break-words text-slate-700">{a.target}</p><p className="mt-1 text-xs text-slate-500">{a.actor} · {a.time}</p></li>)}</ul>
        <div className="mt-3 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead><tr className="border-b border-slate-200 text-xs text-slate-500"><th className="py-2 pr-3">সময়</th><th className="py-2 pr-3">কে</th><th className="py-2 pr-3">কাজ</th><th className="py-2">কীসের উপর</th></tr></thead>
            <tbody>{s.audit.map((a) => <tr key={a.id} className="border-b border-slate-100" data-testid="audit-row"><td className="py-2 pr-3 text-xs text-slate-600">{a.time}</td><td className="py-2 pr-3">{a.actor}</td><td className="py-2 pr-3 font-semibold">{a.action}</td><td className="py-2">{a.target}</td></tr>)}</tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
