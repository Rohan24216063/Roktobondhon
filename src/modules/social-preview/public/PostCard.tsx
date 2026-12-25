import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bookmark, Clock, Copy, Droplets, EyeOff, Flag, Globe, Heart, Hospital, MapPin, MessageCircle, MoreHorizontal,
  Pencil, Share2, Trash2, UserX, Users, Ban, Undo2,
} from 'lucide-react'
import { ME, bn, mutualFriends, type Comment, type Post } from '../demoData'
import { CommentThread, ReportDialog, ShareDialog, copyText, countComments, previewLink, pushPreviewReport, useDismiss, type ThreadComment } from '../interactions'
import { HoverCard, ReactionButton, ReactionSummaryIcons, ReactionsDialog, SeeMoreText, fullTimeLabel, type HoverCardData, type ReactionKey } from '../smallBits'
import { useSocial } from '../store'
import { AntiBrokerNote, AuthorAvatar, BloodBadge, DemoBadge, Modal, PersonAvatar, VerifiedMark, btnPrimary, btnSoft, cn, inputCls } from '../ui'
import { PUB } from './PublicLayout'

function authorLink(type: 'person' | 'page', id: string) {
  if (type === 'page') return `${PUB}/pages/${id}`
  return id === ME ? `${PUB}/profile` : `${PUB}/profile/${id}`
}

function MenuItem({ icon: Icon, label, onClick, danger }: { icon: typeof Pencil; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button type="button" role="menuitem" onClick={onClick} className={cn('flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium hover:bg-slate-100', danger ? 'text-red-600' : 'text-slate-700')}>
      <Icon className="h-4 w-4" /> {label}
    </button>
  )
}

export function PostCard({ post, highlight }: { post: Post; highlight?: boolean }) {
  const s = useSocial()
  const navigate = useNavigate()
  const [menu, setMenu] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [reported, setReported] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editText, setEditText] = useState(post.text)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [reactionsOpen, setReactionsOpen] = useState(false)
  const [focusComments, setFocusComments] = useState(0)
  const menuRef = useDismiss(menu, () => setMenu(false))

  if (post.hidden) {
    return (
      <article id={'post-' + post.id} data-testid="hidden-post" className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <EyeOff className="h-5 w-5 text-slate-400" />
        <p className="min-w-0 flex-1 text-sm text-slate-600">Post-টি লুকানো হয়েছে। এমন post আপনাকে কম দেখানো হবে।</p>
        <button type="button" onClick={() => s.unhidePost(post.id)} className={btnSoft}><Undo2 className="h-4 w-4" /> ফিরিয়ে আনুন (Undo)</button>
      </article>
    )
  }

  const shared = Boolean(post.sharedById)
  const headType = shared ? 'person' : post.authorType
  const headId = shared ? post.sharedById! : post.authorId
  const isOwn = !shared && post.authorType === 'person' && post.authorId === ME
  const original = post.sharedFromId ? s.posts.find((p) => p.id === post.sharedFromId) : undefined
  const verified = post.authorType === 'page' ? s.page(post.authorId).verified : s.person(post.authorId).verified
  const isRequest = post.kind === 'request'
  const pageVerifiedRequest = isRequest && post.authorType === 'page' && s.page(post.authorId).kind === 'hospital'
  const iAmWilling = post.willingDonorIds.includes(ME)

  const filterHidden = (list: Comment[]): Comment[] =>
    list.filter((c) => !s.hiddenComments.includes(c.id)).map((c) => ({ ...c, replies: c.replies ? filterHidden(c.replies) : undefined }))
  const toThread = (list: Comment[]): ThreadComment[] =>
    filterHidden(list).map((c) => ({ id: c.id, author: s.person(c.authorId).name, authorId: c.authorId, mine: c.authorId === ME, text: c.text, time: c.time, likes: c.likes, liked: c.liked, myReaction: c.myReaction, edited: c.edited, replies: c.replies ? toThread(c.replies) : undefined }))
  const authorKey = (t: 'person' | 'page', id: string) => t + ':' + id
  const blockedAuthor = s.blocked.includes(post.authorId) || (post.sharedById ? s.blocked.includes(post.sharedById) : false)
  const hiddenByAuthor = s.hiddenAuthors.includes(authorKey(post.authorType, post.authorId)) || (post.sharedById ? s.hiddenAuthors.includes(authorKey('person', post.sharedById)) : false)
  if (blockedAuthor) return null
  if (hiddenByAuthor) {
    const key = s.hiddenAuthors.includes(authorKey(post.authorType, post.authorId)) ? authorKey(post.authorType, post.authorId) : authorKey('person', post.sharedById!)
    return (
      <article id={'post-' + post.id} data-testid="hidden-author-post" className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <UserX className="h-5 w-5 text-slate-400" />
        <p className="min-w-0 flex-1 text-sm text-slate-600">{s.authorName(post.authorType, post.authorId)}-এর সব post লুকানো হয়েছে।</p>
        <button type="button" onClick={() => s.unhideAuthor(key)} className={btnSoft}><Undo2 className="h-4 w-4" /> ফিরিয়ে আনুন (Undo)</button>
      </article>
    )
  }
  const myReaction: ReactionKey | null = post.myReaction !== undefined ? post.myReaction : post.reacted ? 'like' : null
  const openComments = () => { setShowComments(true); setFocusComments((n) => n + 1) }
  const hoverFor = (type: 'person' | 'page', id: string): HoverCardData => {
    if (type === 'page') {
      const pg = s.page(id)
      return {
        avatar: <AuthorAvatar type="page" id={id} size={60} />, name: pg.name, verifiedMark: pg.verified ? <VerifiedMark /> : undefined, href: authorLink('page', id),
        subtitle: (pg.kind === 'hospital' ? 'Hospital Page' : 'Organization Page') + ' · ' + pg.area,
        lines: [bn(pg.followers) + ' জন follower' + (s.following.includes(id) ? ' · Following' : '')],
        actions: <>
          <button type="button" className={s.following.includes(id) ? btnSoft : btnPrimary} onClick={() => s.toggleFollow(id)}>{s.following.includes(id) ? 'Following' : 'Follow'}</button>
          <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith('page', id); navigate(PUB + '/messenger?chat=' + c) }}>Message</button>
        </>,
      }
    }
    const pp = s.person(id)
    const rel = s.relations[id] ?? 'none'
    return {
      avatar: <PersonAvatar id={id} size={60} />, name: pp.name, verifiedMark: pp.verified ? <VerifiedMark /> : undefined, href: authorLink('person', id),
      subtitle: <span className="flex items-center gap-1.5"><BloodBadge group={pp.bloodGroup} size="sm" /> {pp.area}</span>,
      lines: id === ME ? ['এটি আপনার profile'] : [bn(mutualFriends[id] ?? 0) + ' জন mutual friends'],
      actions: id === ME ? <Link to={PUB + '/profile'} className={btnSoft}>Profile দেখুন</Link> : <>
        {rel === 'friend' ? <span className={btnSoft}><Users className="h-4 w-4" /> Friends</span>
          : rel === 'outgoing' ? <span className={btnSoft}>Request পাঠানো হয়েছে</span>
            : rel === 'incoming' ? <button type="button" className={btnPrimary} onClick={() => s.setRelation(id, 'friend')}>Confirm</button>
              : <button type="button" className={btnPrimary} onClick={() => { s.setRelation(id, 'outgoing'); s.toast('Friend request পাঠানো হয়েছে') }}>Add Friend</button>}
        <button type="button" className={btnSoft} onClick={() => { const c = s.openChatWith('person', id); navigate(PUB + '/messenger?chat=' + c) }}>Message</button>
      </>,
    }
  }
  const reactors = s.people.filter((x) => x.id !== ME).map((x) => ({ key: x.id, name: x.name, avatar: <PersonAvatar id={x.id} size={40} />, href: PUB + '/profile/' + x.id }))
  const commentCount = countComments(toThread(post.comments))

  return (
    <article id={`post-${post.id}`} data-testid="post-card" className={cn('rounded-xl border bg-white shadow-sm', highlight ? 'border-red-400 ring-2 ring-red-200' : 'border-slate-200')}>
      {shared && (
        <p className="flex items-center gap-1.5 border-b border-slate-100 px-4 py-2 text-xs text-slate-500"><Share2 className="h-3.5 w-3.5" /> {s.person(post.sharedById!).name} একটি post share করেছেন</p>
      )}
      <header className="flex items-start gap-2.5 px-3 pt-3 sm:px-4">
        <HoverCard data={hoverFor(headType, headId)} inline={false}><Link to={authorLink(headType, headId)}><AuthorAvatar type={headType} id={headId} size={42} /></Link></HoverCard>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1 text-[15px] font-bold leading-tight text-slate-900">
            <HoverCard data={hoverFor(headType, headId)}><Link to={authorLink(headType, headId)} className="hover:underline">{s.authorName(headType, headId)}</Link></HoverCard>
            {(shared ? s.person(headId).verified : verified) && <VerifiedMark />}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-1 text-xs text-slate-500">
            <Link to={PUB + '#post-' + (post.sharedFromId ?? post.id)} title={fullTimeLabel(post.time)} className="hover:underline" data-testid="post-time">{post.time}</Link>{post.edited && ' · সম্পাদিত'} · {post.audience === 'Public' ? <Globe className="h-3 w-3" /> : <Users className="h-3 w-3" />} {post.audience}
          </p>
        </div>
        <span className={cn('hidden shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline-flex', isRequest ? 'bg-rose-50 text-red-700' : 'bg-emerald-50 text-emerald-700')}>
          {isRequest ? (pageVerifiedRequest ? 'Verified Blood Request' : 'Blood Request') : 'Donation'}
        </span>
        <DemoBadge className="shrink-0" />
        <div className="relative shrink-0" ref={menuRef}>
          <button type="button" aria-label="আরও অপশন" aria-haspopup="menu" onClick={() => setMenu((m) => !m)} className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
            <MoreHorizontal className="h-5 w-5" />
          </button>
          {menu && (
            <div role="menu" className="absolute right-0 z-20 mt-1 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-lg">
              {isOwn && <MenuItem icon={Pencil} label="Edit" onClick={() => { setEditing(true); setEditText(post.text); setMenu(false) }} />}
              {(isOwn || shared) && <MenuItem icon={Trash2} label="Delete" danger onClick={() => { setConfirmDelete(true); setMenu(false) }} />}
              <MenuItem icon={Bookmark} label={post.saved ? 'Saved থেকে সরান' : 'Save post'} onClick={() => { s.toggleSave(post.id); setMenu(false) }} />
              <MenuItem icon={Copy} label="Link copy করুন" onClick={async () => { setMenu(false); await copyText(previewLink(`/social-preview/public#post-${post.sharedFromId ?? post.id}`)); s.toast('Link copy হয়েছে') }} />
              {!isOwn && <MenuItem icon={EyeOff} label="Hide post" onClick={() => { s.hidePost(post.id); setMenu(false) }} />}
              {!isOwn && !shared && <MenuItem icon={UserX} label={(post.authorType === 'page' ? 'এই Page-এর' : 'এই ব্যক্তির') + ' সব post লুকান'} onClick={() => { s.hideAuthor(authorKey(post.authorType, post.authorId)); setMenu(false); s.toast('এই ' + (post.authorType === 'page' ? 'Page' : 'ব্যক্তি') + '-এর সব post লুকানো হয়েছে') }} />}
              {!isOwn && !shared && post.authorType === 'person' && <MenuItem icon={Ban} label={s.person(post.authorId).name + '-কে Block করুন'} danger onClick={() => { s.block(post.authorId); setMenu(false); s.toast(s.person(post.authorId).name + '-কে block করা হয়েছে') }} />}
              {!isOwn && <MenuItem icon={Flag} label={reported ? 'Report করা হয়েছে' : 'Report post'} onClick={() => { setMenu(false); setReportOpen(true) }} />}
            </div>
          )}
        </div>
      </header>

      <div className="px-3 pt-2 sm:px-4">
        <span className={cn('mb-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold sm:hidden', isRequest ? 'bg-rose-50 text-red-700' : 'bg-emerald-50 text-emerald-700')}>
          {isRequest ? (pageVerifiedRequest ? 'Verified Blood Request' : 'Blood Request') : 'Donation'}
        </span>
        {editing ? (
          <div className="space-y-2">
            <textarea value={editText} onChange={(e) => setEditText(e.target.value)} rows={2} className={inputCls} />
            <div className="flex justify-end gap-2">
              <button type="button" className={btnSoft} onClick={() => setEditing(false)}>বাতিল</button>
              <button type="button" className={btnPrimary} onClick={() => { s.editPost(post.id, editText.trim()); setEditing(false) }}>সংরক্ষণ</button>
            </div>
          </div>
        ) : (
          <SeeMoreText text={shared && post.shareText ? post.shareText : post.text} className="text-[15px] text-slate-800" />
        )}
        {shared && original && post.shareText && (
          <div className="mt-2 rounded-xl border border-slate-200 p-3">
            <p className="text-xs font-bold text-slate-700">{s.authorName(original.authorType, original.authorId)} · {original.time}</p>
            <SeeMoreText text={original.text} className="text-sm text-slate-800" />
          </div>
        )}
        {shared && !original && <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-500">মূল post-টি মুছে ফেলা হয়েছে।</p>}
        {shared && original && (
          <p className="mt-2 text-xs text-slate-500">মূল post: <Link className="font-semibold text-slate-700 hover:underline" to={authorLink(original.authorType, original.authorId)}>{s.authorName(original.authorType, original.authorId)}</Link></p>
        )}
      </div>

      {post.request && (
        <div className="mx-3 mt-3 overflow-hidden rounded-xl border border-rose-200 sm:mx-4">
          <div className="flex items-center gap-3 bg-gradient-to-r from-rose-50 to-white p-3">
            <BloodBadge group={post.request.bloodGroup} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-slate-900">{post.request.bloodGroup} রক্ত দরকার · {bn(post.request.units)} ব্যাগ</p>
              <p className="text-xs text-slate-500">Request code: <span className="font-semibold text-slate-700">{post.request.code}</span></p>
            </div>
            <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold', post.request.urgency === 'জরুরি' ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-700')}>{post.request.urgency}</span>
          </div>
          <dl className="grid gap-1.5 px-3 pb-3 pt-1 text-sm text-slate-700 sm:grid-cols-2">
            <div className="flex items-center gap-1.5"><Hospital className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{post.request.hospital}</span></div>
            <div className="flex items-center gap-1.5"><MapPin className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{post.request.area}</span></div>
            <div className="flex items-center gap-1.5"><Clock className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">দরকার: {post.request.neededBy}</span></div>
            <div className="flex items-center gap-1.5"><Droplets className="h-4 w-4 shrink-0 text-slate-400" /><span className="truncate">{post.request.patientNote}</span></div>
            <div className="flex items-center gap-1.5 sm:col-span-2"><span className="text-xs text-slate-500">যোগাযোগ:</span> <span className="font-mono text-xs">{post.request.contact}</span></div>
          </dl>
          <div className="border-t border-rose-100 bg-rose-50/40 px-3 py-2"><AntiBrokerNote compact /></div>
        </div>
      )}

      {post.donation && (
        <div className="mx-3 mt-3 overflow-hidden rounded-xl border border-emerald-200 sm:mx-4">
          <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-50 to-white p-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white"><Heart className="h-6 w-6" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-base font-bold text-slate-900">রক্তদান সম্পন্ন · {post.donation.bloodGroup}</p>
              <p className="truncate text-xs text-slate-500">{post.donation.hospital} · {post.donation.date}</p>
            </div>
            {post.donation.verifiedByHospital && <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">হাসপাতাল যাচাই করেছে</span>}
          </div>
          {post.donation.requestCode && <p className="px-3 pb-2 text-xs text-slate-500">Request code: {post.donation.requestCode}</p>}
        </div>
      )}

      <div className="flex items-center justify-between px-4 pb-1 pt-3 text-xs text-slate-500">
        <button type="button" onClick={() => setReactionsOpen(true)} aria-label={bn(post.reactions) + ' জন react করেছেন — তালিকা দেখুন'} className="flex items-center gap-1 rounded px-1 hover:underline" data-testid="reaction-count"><ReactionSummaryIcons total={post.reactions} mine={myReaction} />{bn(post.reactions)}</button>
        <span><button type="button" onClick={openComments} className="rounded px-0.5 hover:underline" data-testid="comment-count">{bn(commentCount)} টি comment</button> · {bn(post.shares)} টি share{post.willingDonorIds.length > 0 && ` · ${bn(post.willingDonorIds.length)} জন রক্ত দিতে চেয়েছেন`}</span>
      </div>

      <div className="mx-3 flex items-center gap-1 border-t border-slate-100 py-1 sm:mx-4">
        <ReactionButton current={myReaction} onReact={(r) => s.reactPost(post.id, r)} />
        <button type="button" onClick={() => { if (showComments) setShowComments(false); else openComments() }} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
          <MessageCircle className="h-[18px] w-[18px]" /> Comment
        </button>
        <button type="button" onClick={() => setShareOpen(true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
          <Share2 className="h-[18px] w-[18px]" /> Share
        </button>
      </div>

      {isRequest && !isOwn && (
        <div className="px-3 pb-3 sm:px-4">
          <button
            type="button"
            disabled={iAmWilling}
            onClick={() => {
              const chatId = s.willingToDonate(post.id)
              s.toast('আপনি রক্ত দিতে চেয়েছেন। Request-এর সাথে যুক্ত chat খোলা হলো।')
              if (chatId) navigate(`${PUB}/messenger?chat=${chatId}`)
            }}
            className={cn('flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold', iAmWilling ? 'bg-emerald-50 text-emerald-700' : 'bg-red-600 text-white hover:bg-red-700')}
          >
            <Droplets className="h-4 w-4" /> {iAmWilling ? 'আপনি রক্ত দিতে চেয়েছেন' : 'রক্ত দিতে চাই'}
          </button>
        </div>
      )}

      {showComments && (
        <CommentThread
          comments={toThread(post.comments)}
          avatar={(c, size) => <PersonAvatar id={c.authorId ?? ME} size={size} />}
          composerAvatar={<PersonAvatar id={ME} size={32} />}
          focusSignal={focusComments}
          renderAuthor={(c, node, kind) => {
            const cid = c.authorId ?? ME
            const link = <Link to={authorLink('person', cid)} className={kind === 'name' ? 'hover:underline' : ''}>{node}</Link>
            return <HoverCard data={hoverFor('person', cid)} inline={kind === 'name'}>{link}</HoverCard>
          }}
          onReport={(c) => pushPreviewReport({ target: 'post', targetId: post.id, subject: c.author + '-এর comment', reason: 'Comment report', excerpt: c.text, from: 'Public User' })}
          onHide={(id) => { s.hideComment(id); s.toast('Comment লুকানো হয়েছে') }}
          onAdd={(t) => s.addComment(post.id, t)}
          onReply={(parentId, t) => s.replyComment(post.id, parentId, t)}
          onLike={(id) => s.toggleCommentLike(post.id, id)}
          onReact={(id, r) => s.reactComment(post.id, id, r)}
          onEdit={(id, t) => s.editComment(post.id, id, t)}
          onDelete={(id) => s.deleteComment(post.id, id)}
        />
      )}

      {shareOpen && (
        <ShareDialog
          sharerName={s.person(ME).name}
          sharerAvatar={<PersonAvatar id={ME} size={40} />}
          audience={post.audience}
          copyLink={previewLink(`/social-preview/public#post-${post.sharedFromId ?? post.id}`)}
          note="Share করলে post-টি আপনার feed-এ যাবে এবং আপনার story-তেও যোগ হবে।"
          preview={(
            <>
              <p className="text-xs font-bold text-slate-700">{s.authorName(post.authorType, post.authorId)} · {post.time}</p>
              <p className="mt-1 line-clamp-3 text-sm text-slate-800">{post.text}</p>
              <p className="mt-1 text-xs text-slate-500">{isRequest ? `Blood Request · ${post.request?.bloodGroup ?? ''} · ${post.request?.code ?? ''}` : `Donation · ${post.donation?.bloodGroup ?? ''}`}</p>
            </>
          )}
          onShare={(t) => s.sharePost(post.id, t)}
          onClose={() => setShareOpen(false)}
          messengerTargets={s.chats.filter((c) => !c.messageRequest).map((c) => ({ id: c.id, name: s.authorName(c.withType, c.withId), avatar: <AuthorAvatar type={c.withType} id={c.withId} size={32} /> }))}
          onSendMessenger={(chatId) => s.sendPostToChat(chatId, post.sharedFromId ?? post.id)}
        />
      )}

      {reactionsOpen && (
        <ReactionsDialog total={post.reactions} mine={myReaction} people={reactors} selfName={s.person(ME).name} selfAvatar={<PersonAvatar id={ME} size={40} />} onClose={() => setReactionsOpen(false)} />
      )}

      {reportOpen && (
        <ReportDialog
          title="Post report করুন"
          subject={`${s.authorName(post.authorType, post.authorId)}-এর post`}
          onClose={() => setReportOpen(false)}
          onSubmit={(reason) => {
            setReported(true)
            pushPreviewReport({ target: 'post', targetId: post.id, subject: `${s.authorName(post.authorType, post.authorId)}-এর post`, reason, excerpt: post.text, from: 'Public User' })
          }}
        />
      )}

      {confirmDelete && (
        <Modal title="Post মুছবেন?" onClose={() => setConfirmDelete(false)}>
          <p className="text-sm text-slate-600">এই post মুছে গেলে আর ফেরানো যাবে না (শুধু এই preview-তে)।</p>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className={btnSoft} onClick={() => setConfirmDelete(false)}>বাতিল</button>
            <button type="button" className={btnPrimary} onClick={() => { s.deletePost(post.id); setConfirmDelete(false) }}>Delete</button>
          </div>
        </Modal>
      )}
    </article>
  )
}
