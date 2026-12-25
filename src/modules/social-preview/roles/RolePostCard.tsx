import { useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { Link } from 'react-router-dom'
import {
  CalendarDays, Check, Clock, Droplets, Flag, Heart, Hospital, MapPin, Megaphone, MessageCircle, Send, Share2,
  ShieldAlert, Trash2, Users, X, Zap, Copy, MoreHorizontal, Bookmark, EyeOff, Pencil, Undo2,
} from 'lucide-react'
import { bn } from '../demoData'
import { AntiBrokerNote, BloodBadge, DemoBadge, VerifiedMark, btnPrimary, btnSoft, cn, inputCls } from '../ui'
import { useRole } from './roleStore'
import { ROLE_BASE, RoleAvatar, RoleEntityAvatar, StatusPill } from './RoleLayout'
import type { RComment, RPost, RPostKind, ReactionKey } from './roleData'
import { HoverCard, OwnStoryFooter, ReactionButton, ReactionSummaryIcons, ReactionsDialog, SeeMoreText, StoryShell, fullTimeLabel, type HoverCardData } from '../smallBits'
import { Modal } from '../ui'
import { StoryFooter, CommentThread, ReportDialog, ShareDialog, copyText, countComments, previewLink, useDismiss, type ThreadComment } from '../interactions'
import { ADMIN_NAME } from './roleData'

export const KIND_LABEL: Record<RPostKind, string> = {
  verified_request: 'Hospital Verified',
  request: 'Blood Request',
  donation: 'Donation',
  normal: 'Post',
  camp: 'Camp',
  awareness: 'সচেতনতা',
  announcement: 'ঘোষণা',
  emergency: 'জরুরি ঘোষণা',
}

export function authorHref(role: string, type: 'person' | 'page' | 'admin', id: string, selfPageId: string) {
  const base = ROLE_BASE[role as keyof typeof ROLE_BASE]
  if (type === 'admin') return '/social-preview/admin/official'
  if (type === 'page') {
    if (id === selfPageId) return `${base}/page`
    return `${base}/pages/${id}`
  }
  return `${base}/people/${id}`
}

export function RolePostCard({ post, adminActions, extraFooter, highlight }: { post: RPost; adminActions?: boolean; extraFooter?: ReactNode; highlight?: boolean }) {
  const s = useRole()
  const [showComments, setShowComments] = useState(false)
  const navigate = useNavigate()
  const [reactionsOpen, setReactionsOpen] = useState(false)
  const [focusComments, setFocusComments] = useState(0)
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(post.text)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [reported, setReported] = useState(false)
  const menuRef = useDismiss(menuOpen, () => setMenuOpen(false))
  if (post.removed) return null
  if (post.hidden) {
    return (
      <article id={'post-' + post.id} data-testid="hidden-post" className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <EyeOff className="h-5 w-5 text-slate-400" />
        <p className="min-w-0 flex-1 text-sm text-slate-600">Post-টি লুকানো হয়েছে। এমন post আপনাকে কম দেখানো হবে।</p>
        <button type="button" onClick={() => s.unhidePost(post.id)} className={btnSoft}><Undo2 className="h-4 w-4" /> ফিরিয়ে আনুন (Undo)</button>
      </article>
    )
  }

  const boosted = Boolean(post.boostedBy)
  const headType = post.authorType
  const verified = post.authorType === 'admin' ? true : post.authorType === 'page' ? s.page(post.authorId).verified : s.person(post.authorId).verified
  const href = authorHref(s.role, headType, post.authorId, s.selfPageId)
  const isReq = post.kind === 'verified_request' || post.kind === 'request'
  const ownHospitalRequest = post.kind === 'verified_request' && post.authorId === 'h1' && s.role === 'hospital'
  const tone = post.kind === 'donation' ? 'bg-emerald-50 text-emerald-700' : post.kind === 'camp' || post.kind === 'awareness' ? 'bg-amber-50 text-amber-700' : post.kind === 'announcement' || post.kind === 'emergency' ? 'bg-slate-800 text-white' : 'bg-rose-50 text-red-700'

  const selfName = s.role === 'admin' ? ADMIN_NAME : s.page(s.selfPageId).name
  const filterHidden = (list: RComment[]): RComment[] =>
    list.filter((c) => !s.hiddenComments.includes(c.id)).map((c) => ({ ...c, replies: c.replies ? filterHidden(c.replies) : undefined }))
  const toThread = (list: RComment[]): ThreadComment[] =>
    filterHidden(list).map((c) => ({ id: c.id, author: c.author, authorId: c.mine || c.author === selfName ? 'self' : s.people.find((x) => x.name === c.author)?.id, mine: Boolean(c.mine) || c.author === selfName, text: c.text, time: c.time, likes: c.likes, liked: c.liked, myReaction: c.myReaction, edited: c.edited, replies: c.replies ? toThread(c.replies) : undefined }))
  const base = ROLE_BASE[s.role]
  const myReaction: ReactionKey | null = post.myReaction ?? null
  const openComments = () => { setShowComments(true); setFocusComments((n) => n + 1) }
  const selfHref = s.role === 'admin' ? base + '/official' : base + '/page'
  const hoverFor = (type: 'person' | 'page' | 'admin', id: string): HoverCardData => {
    if (type === 'admin') return { avatar: <RoleEntityAvatar type="admin" id="admin" size={60} />, name: ADMIN_NAME, verifiedMark: <VerifiedMark />, href: '/social-preview/admin/official', subtitle: 'রক্তবন্ধন Official account' }
    if (type === 'page') {
      const pg = s.page(id)
      const self = id === s.selfPageId
      const followed = s.followedPages.includes(id)
      return {
        avatar: <RoleEntityAvatar type="page" id={id} size={60} />, name: pg.name, verifiedMark: pg.verified ? <VerifiedMark /> : undefined, href: authorHref(s.role, 'page', id, s.selfPageId),
        subtitle: (pg.kind === 'hospital' ? 'Hospital Page' : 'Organization Page') + ' · ' + pg.area,
        lines: [self ? 'এটি আপনার Page' : followed ? 'Following' : 'Page'],
        actions: self ? <Link to={selfHref} className={btnSoft}>আপনার Page দেখুন</Link> : <>
          <button type="button" className={followed ? btnSoft : btnPrimary} onClick={() => s.toggleFollowPage(id)}>{followed ? 'Following' : 'Follow'}</button>
          <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith('page', id); navigate(base + '/messenger?chat=' + c) }}>Message</button>
        </>,
      }
    }
    const pp = s.person(id)
    return {
      avatar: <RoleEntityAvatar type="person" id={id} size={60} />, name: pp.name, verifiedMark: pp.verified ? <VerifiedMark /> : undefined, href: base + '/people/' + id,
      subtitle: <span className="flex items-center gap-1.5"><BloodBadge group={pp.bloodGroup} size="sm" /> {pp.area}</span>,
      lines: [pp.lastDonationDaysAgo === null || pp.lastDonationDaysAgo >= 120 ? 'এখন রক্ত দিতে পারবেন' : 'আবার দিতে পারবেন ' + bn(120 - pp.lastDonationDaysAgo) + ' দিন পর'],
      actions: <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith('person', id); navigate(base + '/messenger?chat=' + c) }}>Message</button>,
    }
  }
  const reactors = s.people.filter((x) => x.id !== 'me').map((x) => ({ key: x.id, name: x.name, avatar: <RoleEntityAvatar type="person" id={x.id} size={40} />, href: base + '/people/' + x.id }))
  const commentCount = countComments(toThread(post.comments))
  const shared = Boolean(post.sharedBy)
  const original = post.sharedFromId ? s.posts.find((p) => p.id === post.sharedFromId) : undefined
  const isOwnPost = !shared && !boosted && (s.role === 'admin' ? post.authorType === 'admin' : post.authorType === 'page' && post.authorId === s.selfPageId) || (shared && (s.role === 'admin' ? post.sharedBy === 'admin' : post.sharedBy === s.selfPageId))
  const orgCannotShare = s.role === 'organization' && !(post.kind === 'verified_request' && !boosted)
  const postLink = previewLink(`${ROLE_BASE[s.role]}#post-${post.sharedFromId ?? post.boostedFromId ?? post.id}`)

  return (
    <article id={`post-${post.id}`} data-testid="role-post-card" className={cn('rounded-xl border bg-white shadow-sm', highlight ? 'border-red-400 ring-2 ring-red-200' : post.kind === 'emergency' ? 'border-red-300' : 'border-slate-200')}>
      {boosted && (
        <p className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2 text-xs text-slate-500"><Zap className="h-3.5 w-3.5 text-amber-500" /> {s.page(post.boostedBy!).name} এই Verified Request share/boost করেছেন</p>
      )}
      {shared && (
        <p className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2 text-xs text-slate-500"><Share2 className="h-3.5 w-3.5" /> {post.sharedBy === 'admin' ? ADMIN_NAME : s.page(post.sharedBy!).name} একটি post share করেছেন</p>
      )}
      <header className="flex items-start gap-2.5 px-3 pt-3 sm:px-4">
        <HoverCard data={hoverFor(headType, post.authorId)} inline={false}><Link to={href}><RoleEntityAvatar type={headType} id={post.authorId} size={42} /></Link></HoverCard>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1 text-[15px] font-bold leading-tight text-slate-900">
            <HoverCard data={hoverFor(headType, post.authorId)}><Link to={href} className="hover:underline">{s.nameOf(headType, post.authorId)}</Link></HoverCard>
            {verified && <VerifiedMark />}
          </p>
          <p className="mt-0.5 text-xs text-slate-500"><Link to={base + '#post-' + (post.sharedFromId ?? post.boostedFromId ?? post.id)} title={fullTimeLabel(post.time)} className="hover:underline" data-testid="post-time">{post.time}</Link>{post.edited && ' · সম্পাদিত'}{post.audience && ` · ${post.audience}`}</p>
        </div>
        <span className={cn('hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline-flex', tone)}>{KIND_LABEL[post.kind]}</span>
        <DemoBadge className="shrink-0" />
        <div className="relative shrink-0" ref={menuRef}>
          <button type="button" aria-label="আরও অপশন" aria-haspopup="menu" onClick={() => setMenuOpen((m) => !m)} className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
            <MoreHorizontal className="h-5 w-5" />
          </button>
          {menuOpen && (
            <div role="menu" className="absolute right-0 z-20 mt-1 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
              {isOwnPost && <button type="button" role="menuitem" onClick={() => { setEditing(true); setEditText(post.text); setMenuOpen(false) }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"><Pencil className="h-4 w-4" /> Edit</button>}
              {isOwnPost && <button type="button" role="menuitem" onClick={() => { setConfirmDelete(true); setMenuOpen(false) }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-slate-100"><Trash2 className="h-4 w-4" /> Delete</button>}
              <button type="button" role="menuitem" onClick={() => { s.toggleSave(post.id); setMenuOpen(false) }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"><Bookmark className="h-4 w-4" /> {post.saved ? 'Saved থেকে সরান' : 'Save post'}</button>
              <button type="button" role="menuitem" onClick={async () => { setMenuOpen(false); await copyText(postLink); s.toast('Link copy হয়েছে') }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"><Copy className="h-4 w-4" /> Link copy করুন</button>
              {!isOwnPost && <button type="button" role="menuitem" onClick={() => { s.hidePost(post.id); setMenuOpen(false) }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"><EyeOff className="h-4 w-4" /> Hide post</button>}
              {s.role !== 'admin' && (
                <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setReportOpen(true) }} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-100"><Flag className="h-4 w-4" /> {reported ? 'Report করা হয়েছে' : 'Report post'}</button>
              )}
            </div>
          )}
        </div>
      </header>
      <div className="px-3 pt-2 sm:px-4">
        <span className={cn('mb-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold sm:hidden', tone)}>{KIND_LABEL[post.kind]}</span>
        {editing ? (
          <div className="space-y-2">
            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={2} className={inputCls} aria-label="Post সম্পাদনা" />
            <div className="flex justify-end gap-2">
              <button type="button" className={btnSoft} onClick={() => setEditing(false)}>বাতিল</button>
              <button type="button" className={btnPrimary} onClick={() => { s.editPost(post.id, editText.trim()); setEditing(false) }}>সংরক্ষণ</button>
            </div>
          </div>
        ) : (
          <SeeMoreText text={shared && post.shareText ? post.shareText : post.text} className="text-[15px] text-slate-800" />
        )}
        {shared && post.shareText && (
          <div className="mt-2 rounded-xl border border-slate-200 p-3">
            <p className="text-xs font-bold text-slate-700">{s.nameOf(post.authorType, post.authorId)} · মূল post</p>
            <SeeMoreText text={post.text} className="text-sm text-slate-800" />
          </div>
        )}
        {shared && !original && !post.shareText && null}
      </div>

      {post.request && (
        <div className="mx-3 mt-3 overflow-hidden rounded-xl border border-rose-200 sm:mx-4">
          <div className="flex items-center gap-3 bg-gradient-to-r from-rose-50 to-white p-3">
            <BloodBadge group={post.request.bloodGroup} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-slate-900">{post.request.bloodGroup} রক্ত দরকার · {bn(post.request.units)} ব্যাগ</p>
              <p className="text-xs text-slate-500">Request code: <span className="font-semibold text-slate-700">{post.request.code}</span>{post.kind === 'verified_request' && <span className="ml-1 font-semibold text-sky-700">· Hospital Verified</span>}</p>
            </div>
            <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold', post.request.urgency === 'জরুরি' ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700')}>{post.request.urgency}</span>
          </div>
          <dl className="grid gap-1.5 px-3 pb-3 pt-1 text-sm text-slate-700 sm:grid-cols-2">
            <div className="flex items-center gap-1.5"><Hospital className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{s.page(post.request.hospitalId).name}</span></div>
            <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{s.page(post.request.hospitalId).area}</span></div>
            <div className="flex items-center gap-1.5"><Clock className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">দরকার: {post.request.neededBy}</span></div>
            {post.responders && <div className="flex items-center gap-1.5"><Users className="h-4 w-4 shrink-0 text-slate-400" /><span>{bn(post.responders.length)} জন "রক্ত দিতে চাই" বলেছেন</span></div>}
          </dl>
          <p className="px-3 pb-2 text-[11px] text-slate-400">রোগীর নাম বা রোগের তথ্য দেখানো হয় না।</p>
          <div className="border-t border-rose-100 bg-rose-50/40 px-3 py-2"><AntiBrokerNote compact /></div>
        </div>
      )}

      {post.donation && (
        <div className="mx-3 mt-3 flex items-center gap-3 rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-white p-3 sm:mx-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Heart className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-slate-900">রক্তদান সম্পন্ন · {post.donation.bloodGroup}</p>
            <p className="truncate text-xs text-slate-500">{post.donation.hospital} · {post.donation.date}</p>
          </div>
        </div>
      )}

      {post.camp && (
        <div className="mx-3 mt-3 flex items-center gap-3 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 to-white p-3 sm:mx-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white"><CalendarDays className="h-6 w-6" /></span>
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold text-slate-900">{post.camp.title}</p>
            <p className="truncate text-xs text-slate-500">{post.camp.date} · {post.camp.area}</p>
          </div>
        </div>
      )}

      {(post.kind === 'announcement' || post.kind === 'emergency') && (
        <div className="mx-3 mt-3 sm:mx-4"><AntiBrokerNote compact /></div>
      )}

      <div className="flex items-center justify-between px-4 pb-1 pt-3 text-xs text-slate-500">
        <button type="button" onClick={() => setReactionsOpen(true)} aria-label={bn(post.reactions) + ' জন react করেছেন — তালিকা দেখুন'} className="flex items-center gap-1 rounded px-1 hover:underline" data-testid="reaction-count"><ReactionSummaryIcons total={post.reactions} mine={myReaction} />{bn(post.reactions)}</button>
        <span><button type="button" onClick={openComments} className="rounded px-0.5 hover:underline" data-testid="comment-count">{bn(commentCount)} টি comment</button> · {bn(post.shares)} টি share</span>
      </div>

      {!adminActions ? (
        <div className="mx-3 flex items-center gap-1 border-t border-slate-100 py-1 sm:mx-4">
          <ReactionButton current={myReaction} onReact={(r) => s.setReaction(post.id, r)} />
          <button type="button" onClick={() => { if (showComments) setShowComments(false); else openComments() }} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"><MessageCircle className="h-[18px] w-[18px]" /> Comment</button>
          {s.role === 'organization' && post.kind === 'verified_request' && !boosted ? (
            <button type="button" onClick={() => setShareOpen(true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-amber-700 hover:bg-amber-50"><Zap className="h-[18px] w-[18px]" /> Share / Boost</button>
          ) : (
            <button type="button" onClick={() => setShareOpen(true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100"><Share2 className="h-[18px] w-[18px]" /> Share</button>
          )}
        </div>
      ) : (
        <div className="mx-3 flex flex-wrap items-center gap-2 border-t border-slate-100 py-2 sm:mx-4">
          <button type="button" onClick={() => { if (showComments) setShowComments(false); else openComments() }} className={btnSoft}><MessageCircle className="h-4 w-4" /> Comment দেখুন</button>
          <span className="flex-1" />
          <button type="button" onClick={() => setReportOpen(true)} className={btnSoft}><Flag className="h-4 w-4" /> {reported ? 'Report করা হয়েছে' : 'Report'}</button>
          <button type="button" onClick={() => { s.removePost(post.id); s.logAudit('Post সরানো', s.nameOf(post.authorType, post.authorId) + '-এর post'); s.toast('Post সরানো হয়েছে এবং Audit Log-এ লেখা হয়েছে (DEMO)।') }} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700"><Trash2 className="h-4 w-4" /> সরিয়ে দিন</button>
        </div>
      )}

      {ownHospitalRequest && (post.responders?.length ?? 0) > 0 && (
        <div className="mx-3 mb-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:mx-4">
          যারা সাড়া দিয়েছেন: {post.responders!.map((r) => s.person(r.personId).name).join(', ')} · <Link to={`${ROLE_BASE.hospital}/blood-request`} className="font-semibold text-red-600 hover:underline">Blood Request পাতায় দেখুন</Link>
        </div>
      )}
      {extraFooter}

      {showComments && (
        <CommentThread
          comments={toThread(post.comments)}
          avatar={(c, size) => (c.mine ? <RoleAvatar size={size} /> : <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-full bg-slate-300 text-xs font-bold text-slate-700" style={{ width: size, height: size }}>{c.author.replace(/^ডেমো\s*/, '').charAt(0)}</span>)}
          composerAvatar={<RoleAvatar size={32} />}
          focusSignal={focusComments}
          renderAuthor={(c, node, kind) => {
            if (c.authorId === 'self' || !c.authorId) return kind === 'name' ? <Link to={selfHref} className="hover:underline">{node}</Link> : <Link to={selfHref}>{node}</Link>
            const link = <Link to={base + '/people/' + c.authorId} className={kind === 'name' ? 'hover:underline' : ''}>{node}</Link>
            return <HoverCard data={hoverFor('person', c.authorId)} inline={kind === 'name'}>{link}</HoverCard>
          }}
          onReport={(c) => { s.reportPost(post.id, 'Comment report: ' + c.author + '-এর comment', s.role === 'admin'); s.toast('Comment report করা হয়েছে (DEMO)') }}
          onHide={(id) => { s.hideComment(id); s.toast('Comment লুকানো হয়েছে') }}
          onReact={(id, r) => s.reactComment(post.id, id, r)}
          onAdd={(t) => s.commentPost(post.id, t)}
          onReply={(parentId, t) => s.replyComment(post.id, parentId, t)}
          onLike={(id) => s.toggleCommentLike(post.id, id)}
          onEdit={(id, t) => s.editComment(post.id, id, t)}
          onDelete={(id) => s.deleteComment(post.id, id)}
          readOnly={adminActions}
        />
      )}

      {shareOpen && (
        <ShareDialog
          title={s.role === 'organization' && post.kind === 'verified_request' ? 'Verified Request share / boost করুন' : 'Share করুন'}
          sharerName={selfName}
          sharerAvatar={<RoleAvatar size={40} />}
          audience={post.audience ?? 'Public'}
          copyLink={postLink}
          shareLabel={s.role === 'organization' ? 'এখনই share / boost' : 'এখনই share'}
          blockedReason={orgCannotShare ? 'Organization শুধু হাসপাতালের Verified Request share/boost করতে পারে।' : undefined}
          note="Share করলে post-টি আপনার feed-এ যাবে এবং আপনার story-তেও যোগ হবে।"
          preview={(
            <>
              <p className="text-xs font-bold text-slate-700">{s.nameOf(post.authorType, post.authorId)} · {post.time}</p>
              <p className="mt-1 line-clamp-3 text-sm text-slate-800">{post.text}</p>
              <p className="mt-1 text-xs text-slate-500">{KIND_LABEL[post.kind]}{post.request ? ` · ${post.request.bloodGroup} · ${post.request.code}` : ''}</p>
            </>
          )}
          onShare={(t) => {
            if (s.role === 'organization') {
              s.boostRequest(post.id)
              if (t) s.toast(`আপনার কথা "${t}" boost-এর সাথে যোগ হয়েছে (DEMO)।`)
            } else s.sharePost(post.id, t)
          }}
          onClose={() => setShareOpen(false)}
          messengerTargets={s.role === 'admin' ? undefined : s.chats.filter((c) => !c.reportedOnly).map((c) => ({ id: c.id, name: s.nameOf(c.withType, c.withId), avatar: <RoleEntityAvatar type={c.withType} id={c.withId} size={32} /> }))}
          onSendMessenger={s.role === 'admin' ? undefined : (chatId) => s.sendPostToChat(chatId, post.sharedFromId ?? post.boostedFromId ?? post.id)}
        />
      )}

      {reactionsOpen && (
        <ReactionsDialog total={post.reactions} mine={myReaction} people={reactors} selfName={selfName} selfAvatar={<RoleAvatar size={40} />} onClose={() => setReactionsOpen(false)} />
      )}

      {confirmDelete && (
        <Modal title="Post মুছবেন?" onClose={() => setConfirmDelete(false)}>
          <p className="text-sm text-slate-600">এই post মুছে গেলে আর ফেরানো যাবে না (শুধু এই preview-তে)।</p>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={btnSoft} onClick={() => setConfirmDelete(false)}>বাতিল</button>
            <button type="button" className={btnPrimary} onClick={() => { s.deleteOwnPost(post.id); setConfirmDelete(false); s.toast('Post মুছে ফেলা হয়েছে') }}>Delete</button>
          </div>
        </Modal>
      )}

      {reportOpen && (
        <ReportDialog
          title="Post report করুন"
          subject={`${s.nameOf(post.authorType, post.authorId)}-এর post`}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason) => { setReported(true); s.reportPost(post.id, reason, s.role === 'admin') }}
        />
      )}
    </article>
  )
}
export function StoryRow({ onCreate, createLabel = 'Create story' }: { onCreate?: () => void; createLabel?: string }) {
  const s = useRole()
  const [open, setOpen] = useState<string | null>(null)
  const story = s.stories.find((x) => x.id === open)
  return (
    <>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" data-testid="role-stories">
        {onCreate && (
          <button type="button" onClick={onCreate} className="relative flex h-[170px] w-[108px] shrink-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm">
            <span className="flex flex-1 items-center justify-center bg-rose-100"><RoleEntityAvatar type={s.role === 'admin' ? 'admin' : 'page'} id={s.selfPageId} size={52} /></span>
            <span className="flex h-[44px] items-center justify-center text-xs font-semibold text-slate-800">{createLabel}</span>
          </button>
        )}
        {s.stories.map((st) => (
          <button key={st.id} type="button" onClick={() => setOpen(st.id)} className={cn('relative flex h-[170px] w-[108px] shrink-0 flex-col justify-between overflow-hidden rounded-xl p-2 text-left text-white shadow-sm', st.kind === 'donation' ? 'bg-gradient-to-b from-emerald-500 to-teal-800' : st.kind === 'camp' || st.kind === 'awareness' ? 'bg-gradient-to-b from-amber-500 to-orange-700' : 'bg-gradient-to-b from-red-500 to-rose-800')}>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-white bg-white/20 text-sm font-bold">{st.bloodGroup ?? <Droplets className="h-4 w-4" />}</span>
            <span>
              <span className="block text-[10px] font-semibold uppercase tracking-wide text-white/80">{KIND_LABEL[st.kind]}</span>
              <span className="line-clamp-2 block text-xs font-bold leading-tight">{st.title}</span>
              <span className="mt-0.5 block truncate text-[10px] text-white/85">{s.nameOf(st.authorType, st.authorId)}</span>
            </span>
          </button>
        ))}
      </div>
      {story && <RoleStoryViewer initialId={story.id} onClose={() => setOpen(null)} />}
    </>
  )
}

function RoleStoryViewer({ initialId, onClose }: { initialId: string; onClose: () => void }) {
  const s = useRole()
  const list = s.stories
  const [idx, setIdx] = useState(Math.max(0, list.findIndex((x) => x.id === initialId)))
  const [paused, setPaused] = useState(false)
  const [replying, setReplying] = useState(false)
  const story = list[Math.min(idx, list.length - 1)]
  if (!story) return null
  const mine = s.role === 'admin' ? story.authorType === 'admin' : story.authorType === 'page' && story.authorId === s.selfPageId
  const goPrev = () => setIdx((i) => Math.max(0, i - 1))
  const goNext = () => { if (idx >= list.length - 1) onClose(); else setIdx(idx + 1) }
  const viewers = s.people.filter((p) => p.id !== 'me').slice(0, 4).map((p, i) => ({ key: p.id, name: p.name, avatar: <RoleEntityAvatar type="person" id={p.id} size={26} />, reaction: i === 1 ? '❤️' : undefined }))
  return (
    <StoryShell index={idx} count={list.length} storyKey={story.id} paused={paused || replying} onPrev={goPrev} onNext={goNext} onClose={onClose} onPausedChange={setPaused} bg={story.kind === 'donation' ? 'from-emerald-600 to-teal-800' : 'from-red-600 to-rose-800'}>
      <div className="mt-2 flex items-center justify-between gap-2"><p className="truncate text-sm font-bold">{s.nameOf(story.authorType, story.authorId)}</p><span className="rounded-md bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">DEMO</span><button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="rounded-full bg-white/20 px-2.5 py-1 text-sm">✕</button></div>
      <div className="text-center"><span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{KIND_LABEL[story.kind]}</span>{story.bloodGroup && <p className="mt-4 text-7xl font-extrabold">{story.bloodGroup}</p>}<p className="mt-4 text-xl font-bold">{story.title}</p><p className="mt-1 text-sm text-white/90">{story.time}</p></div>
      <div className="space-y-2">
        <p className="text-center text-xs font-semibold text-white/90">রক্তের জন্য কখনো টাকা দেবেন না</p>
        {mine ? (
          <OwnStoryFooter viewers={viewers} onDelete={() => { s.deleteStory(story.id); s.toast('Story মুছে ফেলা হয়েছে (শুধু এই preview-তে)'); if (list.length <= 1) onClose(); else setIdx(Math.min(idx, list.length - 2)) }} />
        ) : (
          <div onFocus={() => setReplying(true)} onBlur={() => setReplying(false)}>
            <StoryFooter
              mine={false}
              authorName={s.nameOf(story.authorType, story.authorId)}
              reaction={s.storyReactions[story.id]}
              onReact={(e) => { s.reactStory(story.id, e); if (s.storyReactions[story.id] !== e) s.toast(`Story-তে ${e} reaction দেওয়া হয়েছে`) }}
              onReply={(text) => {
                const chatId = s.replyToStory(story, text)
                s.toast(chatId ? `${s.nameOf(story.authorType, story.authorId)}-কে reply Messenger-এ পাঠানো হয়েছে` : 'এই story-তে reply পাঠানো যায়নি')
              }}
            />
          </div>
        )}
      </div>
    </StoryShell>
  )
}

export { Check, Megaphone, ShieldAlert, X, StatusPill, btnPrimary, btnSoft, inputCls, Users }
