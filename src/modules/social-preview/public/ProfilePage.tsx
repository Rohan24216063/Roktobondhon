import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Award, Ban, Camera, Calendar, Check, Droplets, Flag, Heart, Mail, MapPin, MessageCircle, MoreHorizontal, Pencil,
  Phone, Share2, ShieldCheck, UserCheck, UserPlus, UserRound, Users,
} from 'lucide-react'
import { ME, badges, bn, donationStatus, mutualFriends } from '../demoData'
import { useSocial } from '../store'
import { AntiBrokerNote, Avatar, BloodBadge, Card, DemoBadge, PersonAvatar, VerifiedMark, btnPrimary, btnSoft, cn, inputCls } from '../ui'
import { PUB } from './PublicLayout'
import { PostCard } from './PostCard'
import { BloodRequestModal } from './Forms'
import { PhotoChangeDialog, ReportDialog, ShareDialog, previewLink, pushPreviewReport, useDismiss } from '../interactions'
import { ConfirmDialog, PhotoViewer, type ViewerPhoto } from '../smallBits'
import { Copy, Link2 } from 'lucide-react'

type Tab = 'posts' | 'stories' | 'about' | 'friends' | 'photos'
const TABS: { key: Tab; label: string }[] = [
  { key: 'posts', label: 'Posts' },
  { key: 'stories', label: 'Donation Stories' },
  { key: 'about', label: 'About' },
  { key: 'friends', label: 'Friends' },
  { key: 'photos', label: 'Photos' },
]

export function ProfilePage() {
  const { userId } = useParams()
  const s = useSocial()
  const navigate = useNavigate()
  const id = userId ?? ME
  const exists = s.people.some((p) => p.id === id)
  const p = s.person(id)
  const own = id === ME
  const status = donationStatus(p)
  const [tab, setTab] = useState<Tab>('posts')
  const [menu, setMenu] = useState(false)
  const blocked = s.blocked.includes(id)
  const [shareOpen, setShareOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [photoDialog, setPhotoDialog] = useState<null | 'avatar' | 'cover'>(null)
  const [followingPerson, setFollowingPerson] = useState(false)
  const [requestOpen, setRequestOpen] = useState(false)
  const [draftText, setDraftText] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState<null | 'unfriend' | 'cancel'>(null)
  const [viewer, setViewer] = useState<null | { list: ViewerPhoto[]; index: number }>(null)
  const menuRef = useDismiss(menu, () => setMenu(false))

  if (!exists) return <div className="p-8 text-center text-sm text-slate-500">এই profile পাওয়া যায়নি।</div>

  const rel = s.relations[id] ?? 'none'
  const myPosts = s.posts.filter((x) => ((x.authorType === 'person' && x.authorId === id && !x.sharedById) || x.sharedById === id))
  const donationPosts = myPosts.filter((x) => x.kind === 'donation')
  const friends = own
    ? s.people.filter((x) => s.relations[x.id] === 'friend')
    : s.people.filter((x) => x.id !== id && x.id !== ME && s.relations[x.id] === 'friend').concat(own ? [] : [s.person(ME)].filter(() => rel === 'friend'))
  const badgeList = badges.filter((b) => (b.id === 'b1' ? p.donations >= 3 : b.id === 'b2' ? p.verified : p.donations > 0))
  const photoList: ViewerPhoto[] = [0, 1, 2].map((i) => ({ key: 'ph' + i, label: p.name + ' · ছবি ' + bn(i + 1), tone: i === 1 ? 'bg-gradient-to-br from-emerald-500 to-teal-700' : 'bg-gradient-to-br from-red-500 to-rose-700', icon: i === 1 ? <Heart className="h-16 w-16" /> : <Droplets className="h-16 w-16" /> }))
  const friendCount = own ? friends.length : friends.length + (id === 'u3' ? 40 : 25)

  const stats = [
    { label: 'মোট রক্তদান', value: bn(p.donations), icon: Droplets },
    { label: 'শেষ রক্তদান', value: p.lastDonationDaysAgo === null ? 'এখনো দেননি' : `${bn(p.lastDonationDaysAgo)} দিন আগে`, icon: Calendar },
    { label: 'Friends', value: bn(friendCount), icon: Users },
    { label: 'Blood Request post', value: bn(myPosts.filter((x) => x.kind === 'request').length), icon: Heart },
  ]

  return (
    <div className="pb-6">
      {/* Cover */}
      <div className="mx-auto max-w-[1250px] lg:px-4">
        <div role="button" tabIndex={0} aria-label="Cover ছবি বড় করে দেখুন" onClick={() => setViewer({ list: [{ key: 'cover', src: own ? s.photos.cover : undefined, label: p.name + ' · Cover ছবি', tone: 'bg-gradient-to-br from-red-700 to-rose-500', icon: <Droplets className="h-16 w-16" /> }], index: 0 })} onKeyDown={(e) => { if (e.key === 'Enter') (e.currentTarget as HTMLElement).click() }} className="relative h-[160px] cursor-pointer overflow-hidden bg-gradient-to-r from-red-700 via-rose-600 to-red-500 sm:h-[240px] lg:rounded-b-2xl lg:h-[320px]">
          {own && s.photos.cover && <img src={s.photos.cover} alt="Cover ছবি" className="absolute inset-0 h-full w-full object-cover" data-testid="cover-photo" />}
          {own && (
            <button type="button" onClick={(e) => { e.stopPropagation(); setPhotoDialog('cover') }} className="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow hover:bg-white sm:bottom-4 sm:right-5 sm:top-auto">
              <Camera className="h-4 w-4" /> <span className="hidden sm:inline">Cover ছবি বদলান</span><span className="sm:hidden">Cover</span>
            </button>
          )}
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 20% 30%, white 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, white 0 3px, transparent 4px)', backgroundSize: '60px 60px' }} />
          <Droplets className="absolute -right-6 -top-6 h-48 w-48 text-white/15 sm:h-72 sm:w-72" />
          <div className="absolute bottom-3 right-3 flex items-center gap-2 sm:bottom-4 sm:right-5">
            <DemoBadge className="!border-white/40 !bg-white/20 !text-white" />
          </div>
          <p className="absolute left-4 top-4 text-sm font-semibold text-white/90 sm:text-base">রক্তবন্ধন · এক ফোঁটা রক্ত, একটি জীবন</p>
        </div>

        {/* Header info */}
        <div className="border-b border-slate-200 bg-white px-4 pb-3 lg:rounded-b-none">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="relative -mt-12 shrink-0 self-center sm:-mt-8 sm:self-auto">
              <button type="button" aria-label="Profile ছবি বড় করে দেখুন" onClick={() => setViewer({ list: [{ key: 'avatar', src: own ? s.photos.avatar : undefined, label: p.name + ' · Profile ছবি', tone: 'bg-gradient-to-br from-slate-500 to-slate-700', icon: <UserRound className="h-20 w-20" /> }], index: 0 })} className="block cursor-pointer rounded-full">
                <PersonAvatar id={id} size={132} className="ring-4 ring-white" />
              </button>
              {own && (
                <button type="button" aria-label="Profile ছবি বদলান" title="Profile ছবি বদলান" onClick={(e) => { e.stopPropagation(); setPhotoDialog('avatar') }} className="absolute bottom-1 left-0 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-slate-800 shadow ring-2 ring-white hover:bg-slate-300">
                  <Camera className="h-[18px] w-[18px]" />
                </button>
              )}
              <span className="absolute -bottom-1 -right-1"><BloodBadge group={p.bloodGroup} className="ring-2 ring-white" /></span>
            </div>
            <div className="min-w-0 flex-1 text-center sm:pb-2 sm:text-left">
              <h1 className="flex flex-wrap items-center justify-center gap-1.5 text-2xl font-bold text-slate-900 sm:justify-start sm:text-3xl">
                {p.name} {p.verified && <VerifiedMark className="h-6 w-6" />}
              </h1>
              <p className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-slate-600 sm:justify-start">
                <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {p.area}</span>
                <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {bn(friendCount)} জন friends</span>
                {!own && <span className="flex items-center gap-1" data-testid="mutual-friends"><Users className="h-4 w-4" /> {bn(mutualFriends[id] ?? 0)} জন mutual friends</span>}
              </p>
              <p className="mt-1.5">
                <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold', status.eligible ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}>
                  <Droplets className="h-3.5 w-3.5" /> {status.text}
                </span>
                <span className="ml-2 text-[11px] text-slate-400">(দুইবার রক্তদানের মাঝে ১২০ দিন)</span>
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 sm:pb-2 sm:justify-end">
              {own ? (
                <>
                  <Link to={`${PUB}/profile/edit`} className={btnSoft}><Pencil className="h-4 w-4" /> Edit Profile</Link>
                  <button type="button" className={btnPrimary} onClick={() => setShareOpen(true)}><Share2 className="h-4 w-4" /> Share Profile</button>
                </>
              ) : (
                <>
                  {!blocked && rel === 'friend' && <button type="button" className={btnSoft} onClick={() => setConfirm('unfriend')}><UserCheck className="h-4 w-4" /> Friends</button>}
                  {!blocked && rel === 'incoming' && <button type="button" className={btnPrimary} onClick={() => s.setRelation(id, 'friend')}><Check className="h-4 w-4" /> Confirm</button>}
                  {!blocked && rel === 'outgoing' && <button type="button" className={btnSoft} onClick={() => setConfirm('cancel')}>Request পাঠানো হয়েছে</button>}
                  {!blocked && (rel === 'suggestion' || rel === 'none') && <button type="button" className={btnPrimary} onClick={() => { s.setRelation(id, 'outgoing'); s.toast('Friend request পাঠানো হয়েছে') }}><UserPlus className="h-4 w-4" /> Add Friend</button>}
                  {!blocked && <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith('person', id); navigate(`${PUB}/messenger?chat=${c}`) }}><MessageCircle className="h-4 w-4" /> Message</button>}
                  {!blocked && <button type="button" className={followingPerson ? btnSoft : btnRose()} onClick={() => setFollowingPerson((f) => !f)}>{followingPerson ? 'Following' : 'Follow'}</button>}
                  {!blocked && <button type="button" className={btnRose()} onClick={() => setRequestOpen(true)}><Droplets className="h-4 w-4" /> রক্তের অনুরোধ</button>}
                  <div className="relative" ref={menuRef}>
                    <button type="button" aria-label="আরও" onClick={() => setMenu((m) => !m)} className={btnSoft}><MoreHorizontal className="h-4 w-4" /></button>
                    {menu && (
                      <div role="menu" className="absolute right-0 z-20 mt-1 w-56 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
                        <button type="button" role="menuitem" onClick={async () => { setMenu(false); try { await navigator.clipboard?.writeText(previewLink(`${PUB}/profile/${id}`)) } catch { /* clipboard unavailable */ } s.toast('Profile link copy করা হয়েছে') }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Link2 className="h-4 w-4" /> Link copy করুন</button>
                        <button type="button" role="menuitem" onClick={() => { setMenu(false); setShareOpen(true) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Share2 className="h-4 w-4" /> Share করুন</button>
                        <button type="button" onClick={() => { setMenu(false); setReportOpen(true) }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-100"><Flag className="h-4 w-4" /> Report</button>
                        <button type="button" onClick={() => { setMenu(false); if (blocked) { s.unblock(id); s.toast('Unblock করা হয়েছে') } else { s.block(id); s.toast(`${p.name}-কে block করা হয়েছে`) } }} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-slate-100"><Ban className="h-4 w-4" /> {blocked ? 'Unblock' : 'Block'}</button>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
          {blocked && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-600" data-testid="blocked-note">
              <span className="flex items-center gap-1.5"><Ban className="h-4 w-4" /> আপনি এই ব্যক্তিকে block করেছেন। তিনি আপনাকে message দিতে বা আপনার profile দেখতে পারবেন না, আর তার post আপনার feed-এ আসবে না।</span>
              <button type="button" className={btnSoft} onClick={() => { s.unblock(id); s.toast('Unblock করা হয়েছে') }}>Unblock</button>
            </div>
          )}

          {/* Stats */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {stats.map((st) => (
              <div key={st.label} className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-red-600"><st.icon className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0"><span className="block truncate text-base font-bold text-slate-900">{st.value}</span><span className="block truncate text-xs text-slate-500">{st.label}</span></span>
              </div>
            ))}
          </div>

          {/* Tabs */}
          <nav className="mt-3 flex flex-wrap gap-1 border-t border-slate-100 pt-1" aria-label="Profile tabs">
            {TABS.map((t) => (
              <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn('relative shrink-0 rounded-lg px-3 py-2.5 text-sm font-semibold', tab === t.key ? 'text-red-600' : 'text-slate-600 hover:bg-slate-100')}>
                {t.label}
                {tab === t.key && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-red-600" />}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Body */}
      <div className="mx-auto mt-4 grid max-w-[1250px] gap-4 px-2 sm:px-4 lg:grid-cols-[40%_1fr]">
        <div className="space-y-4">
          {(tab === 'posts' || tab === 'about') && (
            <Card className="p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-base font-bold"><Droplets className="h-4 w-4 text-red-600" /> রক্তের তথ্য</h2>
              <dl className="space-y-1.5 text-sm">
                <Row label="Blood group" value={<BloodBadge group={p.bloodGroup} size="sm" />} />
                <Row label="মোট রক্তদান" value={`${bn(p.donations)} বার`} />
                <Row label="শেষ রক্তদান" value={p.lastDonationDaysAgo === null ? 'এখনো দেননি' : `${bn(p.lastDonationDaysAgo)} দিন আগে`} />
                <Row label="অবস্থা" value={<span className={status.eligible ? 'font-semibold text-emerald-700' : 'font-semibold text-amber-700'}>{status.text}</span>} />
                <Row label="যোগ দিয়েছেন" value={p.joined} />
              </dl>
            </Card>
          )}
          {(tab === 'posts' || tab === 'about') && (
            <Card className="p-4">
              <h2 className="mb-2 text-base font-bold">যোগাযোগ</h2>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-slate-400" /><span className="font-mono">{p.phone}</span><span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">{own ? s.profile.phoneVisibility : 'ঢাকা রাখা'}</span></li>
                <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" /><span className="truncate">{own ? p.email : p.email.replace(/^(.).*(@.*)$/, '$1***$2')}</span><span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">{own ? s.profile.emailVisibility : 'ঢাকা রাখা'}</span></li>
                <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-slate-400" />{p.area}</li>
              </ul>
              <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400"><ShieldCheck className="h-3.5 w-3.5" /> Phone নম্বর সবসময় ঢাকা থাকে।</p>
            </Card>
          )}
          {tab === 'about' && (
            <Card className="p-4"><h2 className="mb-2 text-base font-bold">নিজের সম্পর্কে</h2><p className="text-sm text-slate-700">{p.about}</p></Card>
          )}
          {(tab === 'posts' || tab === 'about') && (
            <Card className="p-4">
              <h2 className="mb-2 flex items-center gap-1.5 text-base font-bold"><Award className="h-4 w-4 text-amber-500" /> Badge</h2>
              <ul className="space-y-2">
                {badgeList.map((b) => (
                  <li key={b.id} className="flex items-center gap-2.5"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-50 text-amber-600"><Award className="h-4 w-4" /></span><span><span className="block text-sm font-semibold">{b.label}</span><span className="block text-xs text-slate-500">{b.detail}</span></span></li>
                ))}
                {badgeList.length === 0 && <li className="text-sm text-slate-500">এখনো কোনো badge নেই।</li>}
              </ul>
            </Card>
          )}
          {(tab === 'posts' || tab === 'friends') && (
            <Card className="p-4">
              <div className="mb-2 flex items-center justify-between"><h2 className="text-base font-bold">Friends <span className="text-sm font-normal text-slate-500">· {bn(friendCount)} জন</span></h2>{own && <Link to={`${PUB}/friends?section=all`} className="text-sm font-semibold text-red-600 hover:underline">সব দেখুন</Link>}</div>
              <div className="grid grid-cols-3 gap-2">
                {friends.slice(0, 6).map((f) => (
                  <Link key={f.id} to={f.id === ME ? `${PUB}/profile` : `${PUB}/profile/${f.id}`} className="min-w-0">
                    <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg"><Avatar name={f.name} hue={f.hue} size={200} className="!h-full !w-full !rounded-lg !text-3xl" /></span>
                    <span className="mt-1 block truncate text-xs font-semibold">{f.name}</span>
                    <span className="block text-[11px] text-slate-500">{f.bloodGroup}</span>
                  </Link>
                ))}
              </div>
              {friends.length === 0 && <p className="text-sm text-slate-500">কোনো friend নেই।</p>}
            </Card>
          )}
          {(tab === 'posts' || tab === 'photos') && (
            <Card className="p-4">
              <h2 className="mb-2 text-base font-bold">Photos</h2>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((i) => (
                  <button key={i} type="button" aria-label={`ছবি ${bn(i + 1)} বড় করে দেখুন`} onClick={() => setViewer({ list: photoList, index: i })} className={cn('flex aspect-square cursor-pointer items-center justify-center rounded-lg text-white hover:opacity-90', i === 1 ? 'bg-gradient-to-br from-emerald-500 to-teal-700' : 'bg-gradient-to-br from-red-500 to-rose-700')}>
                    {i === 1 ? <Heart className="h-7 w-7" /> : <Droplets className="h-7 w-7" />}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-400">DEMO ছবি — আসল কোনো ছবি নয়।</p>
            </Card>
          )}
          <AntiBrokerNote />
        </div>

        <div className="min-w-0 space-y-3">
          {own && s.drafts.length > 0 && tab !== 'about' && (
            <div className="space-y-3">
              {s.drafts.map((d) => (
                <Card key={d.id} className="border-emerald-200 p-4" data-testid="donation-draft">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white"><Heart className="h-4 w-4" /></span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900">আপনার Donation post-এর draft প্রস্তুত</p>
                      <p className="text-xs text-slate-500">{d.hospital} আপনার রক্তদান confirm করেছে · {d.date} · {d.requestCode}</p>
                    </div>
                    <DemoBadge />
                  </div>
                  <textarea value={draftText[d.id] ?? 'আজ রক্ত দিলাম। আপনিও সুযোগ পেলে রক্ত দিন।'} onChange={(e) => setDraftText((t) => ({ ...t, [d.id]: e.target.value }))} rows={2} className={cn(inputCls, 'mt-3')} aria-label="Donation post draft" />
                  <p className="mt-1 text-[11px] text-slate-500">Draft নিজে থেকে post হয় না। আপনি "Post করুন" চাপলে তবেই feed ও story-তে যাবে।</p>
                  <div className="mt-2 flex justify-end"><button type="button" className={btnPrimary} onClick={() => s.publishDraft(d.id, (draftText[d.id] ?? 'আজ রক্ত দিলাম। আপনিও সুযোগ পেলে রক্ত দিন।').trim())}>Post করুন</button></div>
                </Card>
              ))}
            </div>
          )}

          {own && (tab === 'posts' || tab === 'stories') && (
            <Card className="flex items-center gap-2 p-3">
              <PersonAvatar id={ME} size={40} />
              <button type="button" onClick={() => setRequestOpen(true)} className="h-10 min-w-0 flex-1 truncate rounded-full bg-slate-100 px-4 text-left text-[15px] text-slate-500 hover:bg-slate-200">What's on your mind?</button>
            </Card>
          )}

          {tab === 'stories' && donationPosts.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">এখনো কোনো Donation Story নেই।</Card>}
          {tab === 'about' && <Card className="p-4 text-sm text-slate-600 lg:hidden">বিস্তারিত তথ্য উপরের কার্ডগুলোতে দেওয়া আছে।</Card>}
          {(blocked ? [] : tab === 'posts' ? myPosts : tab === 'stories' ? donationPosts : []).map((post) => <PostCard key={post.id} post={post} />)}
          {tab === 'posts' && myPosts.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">এখনো কোনো post নেই।</Card>}
          {(tab === 'friends' || tab === 'photos') && <Card className="hidden p-6 text-center text-sm text-slate-500 lg:block">{tab === 'friends' ? 'Friends তালিকা বাম পাশে দেখানো হয়েছে।' : 'Photos বাম পাশে দেখানো হয়েছে।'}</Card>}
        </div>
      </div>
      {requestOpen && <BloodRequestModal onClose={() => setRequestOpen(false)} />}
      {shareOpen && (
        <ShareDialog
          title="Profile share করুন"
          sharerName={p.name}
          sharerAvatar={<PersonAvatar id={id} size={40} />}
          audience="Public"
          allowText={false}
          copyLink={previewLink(own ? `${PUB}/profile` : `${PUB}/profile/${id}`)}
          preview={<p className="text-sm text-slate-700">{p.name} · {p.bloodGroup} · {p.area}</p>}
          onClose={() => setShareOpen(false)}
        />
      )}
      {reportOpen && (
        <ReportDialog
          title="Profile report করুন"
          subject={`${p.name}-এর profile`}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason) => pushPreviewReport({ target: 'profile', targetId: id, subject: `${p.name}-এর profile`, reason, excerpt: `${p.name} · ${p.area}`, from: 'Public User' })}
        />
      )}
      {viewer && <PhotoViewer photos={viewer.list} index={viewer.index} onIndex={(i) => setViewer((v) => (v ? { ...v, index: i } : v))} onClose={() => setViewer(null)} />}
      {confirm === 'unfriend' && <ConfirmDialog title="Unfriend করবেন?" text={`${p.name}-কে friend তালিকা থেকে সরাতে চান?`} confirmLabel="Unfriend" danger onConfirm={() => { s.setRelation(id, 'none'); s.toast('Friend তালিকা থেকে সরানো হয়েছে'); setConfirm(null) }} onClose={() => setConfirm(null)} />}
      {confirm === 'cancel' && <ConfirmDialog title="Friend request বাতিল করবেন?" text={`${p.name}-কে পাঠানো friend request বাতিল করতে চান?`} confirmLabel="Request বাতিল করুন" onConfirm={() => { s.setRelation(id, 'suggestion'); s.toast('Friend request বাতিল করা হয়েছে'); setConfirm(null) }} onClose={() => setConfirm(null)} />}
      {photoDialog && (
        <PhotoChangeDialog
          title={photoDialog === 'avatar' ? 'Profile ছবি বদলান' : 'Cover ছবি বদলান'}
          kind={photoDialog}
          current={photoDialog === 'avatar' ? s.photos.avatar : s.photos.cover}
          onSave={(url) => { s.setPhoto(photoDialog, url); s.toast(photoDialog === 'avatar' ? 'Profile ছবি বদলেছে (শুধু এই preview-তে)' : 'Cover ছবি বদলেছে (শুধু এই preview-তে)') }}
          onRemove={() => s.setPhoto(photoDialog, undefined)}
          onClose={() => setPhotoDialog(null)}
        />
      )}
    </div>
  )
}

function btnRose() {
  return 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-rose-100'
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2"><dt className="text-slate-500">{label}</dt><dd className="text-right font-medium text-slate-800">{value}</dd></div>
  )
}

export function EditProfilePage() {
  const s = useSocial()
  const [form, setForm] = useState(s.profile)
  return (
    <div className="mx-auto max-w-2xl px-3 py-6">
      <Card className="p-5">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold">Edit Profile & Privacy</h1>
          <DemoBadge />
        </div>
        <p className="mt-1 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">এই পাতার নকশা এখনো চূড়ান্ত হয়নি — এটি একটি সাধারণ নমুনা।</p>
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-slate-600">নাম<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
          <label className="block text-xs font-semibold text-slate-600">এলাকা<input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className={cn(inputCls, 'mt-1')} /></label>
          <label className="block text-xs font-semibold text-slate-600">নিজের সম্পর্কে<textarea value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} rows={3} className={cn(inputCls, 'mt-1')} /></label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-semibold text-slate-600">Phone ({s.person(ME).phone}) কে দেখবে
              <select value={form.phoneVisibility} onChange={(e) => setForm({ ...form, phoneVisibility: e.target.value })} className={cn(inputCls, 'mt-1')}><option>শুধু আমি</option><option>শুধু বন্ধুরা</option></select>
            </label>
            <label className="block text-xs font-semibold text-slate-600">Email কে দেখবে
              <select value={form.emailVisibility} onChange={(e) => setForm({ ...form, emailVisibility: e.target.value })} className={cn(inputCls, 'mt-1')}><option>শুধু আমি</option><option>শুধু বন্ধুরা</option></select>
            </label>
          </div>
          <p className="text-[11px] text-slate-500">যে-ই দেখুক, নম্বর সবসময় ঢাকা অবস্থায় দেখাবে: 01XXX-XXX678</p>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Link to={`${PUB}/profile`} className={btnSoft}>ফিরে যান</Link>
          <button type="button" className={btnPrimary} onClick={() => { s.updateProfile(form); s.toast('Profile সংরক্ষণ হয়েছে (শুধু এই preview-তে)') }}>সংরক্ষণ</button>
        </div>
      </Card>
    </div>
  )
}
void UserRound
