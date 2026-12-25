import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  ME,
  contacts as demoContacts,
  initialChats,
  initialDrafts,
  initialFollowing,
  initialNotifications,
  initialPosts,
  initialRelations,
  initialStories,
  orgPages,
  people,
  type BloodGroup,
  type Chat,
  type DonationDraft,
  type Notification,
  type OrgPage,
  type Person,
  type Post,
  type Relation,
  type RequestInfo,
  type Story,
  type ChatMessage,
  type Comment,
  type ReactionKey,
} from './demoData'
import { pushPreviewReport, xid } from './interactions'

let seq = 1000
const uid = (p: string) => `${p}${++seq}`

export interface ToastMsg {
  id: string
  text: string
}

interface Store {
  people: Person[]
  pages: OrgPage[]
  posts: Post[]
  stories: Story[]
  relations: Record<string, Relation>
  following: string[]
  drafts: DonationDraft[]
  chats: Chat[]
  notifications: Notification[]
  profile: { name: string; area: string; about: string; phoneVisibility: string; emailVisibility: string }
  toasts: ToastMsg[]
  toast: (text: string) => void
  person: (id: string) => Person
  page: (id: string) => OrgPage
  authorName: (type: 'person' | 'page', id: string) => string
  toggleReact: (postId: string) => void
  reactPost: (postId: string, r: ReactionKey | null) => void
  reactComment: (postId: string, commentId: string, r: ReactionKey | null) => void
  hiddenComments: string[]
  hideComment: (id: string) => void
  unhidePost: (postId: string) => void
  hiddenAuthors: string[]
  hideAuthor: (key: string) => void
  unhideAuthor: (key: string) => void
  deleteStory: (id: string) => void
  sendPostToChat: (chatId: string, postId: string) => void
  removeNotification: (id: string) => void
  toggleNotificationRead: (id: string) => void
  mutedNotifKinds: string[]
  muteNotifKind: (kind: string) => void
  notifPrefs: Record<string, boolean>
  setNotifPref: (key: string, v: boolean) => void
  markChatUnread: (chatId: string) => void
  archiveChat: (chatId: string) => void
  addComment: (postId: string, text: string) => void
  sharePost: (postId: string, shareText?: string) => void
  replyComment: (postId: string, parentId: string, text: string) => void
  toggleCommentLike: (postId: string, commentId: string) => void
  editComment: (postId: string, commentId: string, text: string) => void
  deleteComment: (postId: string, commentId: string) => void
  reportContent: (r: { target: 'post' | 'profile' | 'message'; targetId?: string; subject: string; reason: string; excerpt: string }) => void
  blocked: string[]
  block: (id: string) => void
  unblock: (id: string) => void
  blockChat: (chatId: string) => void
  unblockChat: (chatId: string) => void
  photos: { avatar?: string; cover?: string }
  setPhoto: (kind: 'avatar' | 'cover', url?: string) => void
  recentSearches: string[]
  addRecentSearch: (q: string) => void
  removeRecentSearch: (q: string) => void
  sendPhoto: (chatId: string, image: string, replyToId?: string) => void
  sendMessage: (chatId: string, text: string, replyToId?: string) => void
  reactMessage: (chatId: string, messageId: string, emoji: string) => void
  unsendMessage: (chatId: string, messageId: string) => void
  typing: Record<string, boolean>
  storyReactions: Record<string, string>
  reactStory: (storyId: string, emoji: string) => void
  replyToStory: (story: Story, text: string) => string | null
  invitedContacts: string[]
  inviteContact: (id: string) => void
  deletePost: (postId: string) => void
  editPost: (postId: string, text: string) => void
  toggleSave: (postId: string) => void
  hidePost: (postId: string) => void
  willingToDonate: (postId: string) => string
  createRequest: (info: Omit<RequestInfo, 'code' | 'contact'>, text: string) => void
  createStory: (kind: 'request' | 'donation', bloodGroup: BloodGroup, text: string, hospital: string) => void
  publishDraft: (draftId: string, text: string) => void
  markStorySeen: (id: string) => void
  setRelation: (id: string, rel: Relation) => void
  toggleFollow: (pageId: string) => void
  openChatWith: (type: 'person' | 'page', id: string) => string
  openRequestChat: (post: Post) => string
  acceptMessageRequest: (chatId: string) => void
  toggleMute: (chatId: string) => void
  deleteChat: (chatId: string) => void
  markRead: (chatId: string) => void
  markAllNotificationsRead: () => void
  markNotificationRead: (id: string) => void
  updateProfile: (p: Partial<Store['profile']>) => void
  contacts: typeof demoContacts
}

const Ctx = createContext<Store | null>(null)

export function SocialPreviewProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>(initialPosts)
  const [stories, setStories] = useState<Story[]>(initialStories)
  const [relations, setRelations] = useState<Record<string, Relation>>(initialRelations)
  const [following, setFollowing] = useState<string[]>(initialFollowing)
  const [drafts, setDrafts] = useState<DonationDraft[]>(initialDrafts)
  const [chats, setChats] = useState<Chat[]>(initialChats)
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications)
  const [toasts, setToasts] = useState<ToastMsg[]>([])
  const [blocked, setBlocked] = useState<string[]>([])
  const [photos, setPhotos] = useState<{ avatar?: string; cover?: string }>({})
  const [recentSearches, setRecentSearches] = useState<string[]>(['ডেমো রাকিব', 'ডেমো মেডিকেল কলেজ হাসপাতাল'])
  const [typing, setTyping] = useState<Record<string, boolean>>({})
  const [storyReactions, setStoryReactions] = useState<Record<string, string>>({})
  const [invitedContacts, setInvitedContacts] = useState<string[]>([])
  const [hiddenComments, setHiddenComments] = useState<string[]>([])
  const [hiddenAuthors, setHiddenAuthors] = useState<string[]>([])
  const [mutedNotifKinds, setMutedNotifKinds] = useState<string[]>([])
  const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean>>({ request: true, social: true, camp: true, sound: true })
  const [profile, setProfile] = useState({
    name: people[0].name,
    area: people[0].area,
    about: people[0].about,
    phoneVisibility: 'শুধু আমি',
    emailVisibility: 'শুধু বন্ধুরা',
  })

  const toast = useCallback((text: string) => {
    const id = uid('t')
    setToasts((t) => [...t, { id, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200)
  }, [])

  const person = useCallback((id: string) => {
    const p = people.find((x) => x.id === id) ?? people[0]
    return id === ME ? { ...p, name: profile.name, area: profile.area, about: profile.about } : p
  }, [profile])
  const page = useCallback((id: string) => orgPages.find((x) => x.id === id) ?? orgPages[0], [])
  const authorName = useCallback(
    (type: 'person' | 'page', id: string) => (type === 'page' ? page(id).name : person(id).name),
    [page, person],
  )

  const mapComments = (list: Comment[], id: string, fn: (c: Comment) => Comment | null): Comment[] =>
    list.flatMap((c) => {
      if (c.id === id) { const r = fn(c); return r ? [r] : [] }
      return [{ ...c, replies: c.replies ? mapComments(c.replies, id, fn) : c.replies }]
    })
  const updateComments = (postId: string, fn: (list: Comment[]) => Comment[]) =>
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: fn(p.comments) } : p)))

  const scheduleSeen = (chatId: string) => {
    // DEMO: অন্য পক্ষ কিছুক্ষণ পরে message দেখে এবং "লিখছে..." দেখায়
    setTimeout(() => {
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((m) => (m.fromMe ? { ...m, seen: true } : m)) } : c)))
      setTyping((t) => ({ ...t, [chatId]: true }))
      setTimeout(() => setTyping((t) => ({ ...t, [chatId]: false })), 2600)
    }, 1200)
  }

  const addStory = (s: Omit<Story, 'id' | 'time' | 'seen'>) =>
    setStories((prev) => [{ ...s, id: uid('s'), time: 'এইমাত্র', seen: false }, ...prev])

  const value = useMemo<Store>(() => ({
    people,
    pages: orgPages,
    posts,
    stories,
    relations,
    following,
    drafts,
    chats,
    notifications,
    profile,
    toasts,
    toast,
    person,
    page,
    authorName,
    contacts: demoContacts,
    toggleReact: (postId) =>
      setPosts((prev) => prev.map((p) => {
        if (p.id !== postId) return p
        const had = p.myReaction !== undefined ? Boolean(p.myReaction) : p.reacted
        return { ...p, reacted: !had, myReaction: had ? null : 'like', reactions: Math.max(0, p.reactions + (had ? -1 : 1)) }
      })),
    addComment: (postId, text) =>
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, { id: uid('cm'), authorId: ME, text, time: 'এইমাত্র' }] } : p))),
    blocked,
    photos,
    recentSearches,
    typing,
    storyReactions,
    invitedContacts,
    hiddenComments,
    hiddenAuthors,
    mutedNotifKinds,
    notifPrefs,
    reactPost: (postId, r) =>
      setPosts((prev) => prev.map((p) => {
        if (p.id !== postId) return p
        const had = p.myReaction !== undefined ? Boolean(p.myReaction) : p.reacted
        const has = Boolean(r)
        return { ...p, myReaction: r, reacted: has, reactions: Math.max(0, p.reactions + (has ? 1 : 0) - (had ? 1 : 0)) }
      })),
    reactComment: (postId, commentId, r) =>
      updateComments(postId, (list) => mapComments(list, commentId, (c) => {
        const had = c.myReaction !== undefined ? Boolean(c.myReaction) : Boolean(c.liked)
        return { ...c, myReaction: r, liked: Boolean(r), likes: Math.max(0, (c.likes ?? 0) + (r ? 1 : 0) - (had ? 1 : 0)) }
      })),
    hideComment: (id) => setHiddenComments((h) => (h.includes(id) ? h : [...h, id])),
    unhidePost: (postId) => setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, hidden: false } : p))),
    hideAuthor: (key) => setHiddenAuthors((h) => (h.includes(key) ? h : [...h, key])),
    unhideAuthor: (key) => setHiddenAuthors((h) => h.filter((x) => x !== key)),
    deleteStory: (id) => setStories((prev) => prev.filter((x) => x.id !== id)),
    sendPostToChat: (chatId, postId) => {
      const post = posts.find((x) => x.id === postId)
      if (!post) return
      const label = post.kind === 'request' ? `Blood Request · ${post.request?.bloodGroup ?? ''} · ${post.request?.code ?? ''}` : `Donation post · ${post.donation?.bloodGroup ?? ''}`
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, archived: false, messages: [...c.messages, { id: xid('m'), fromMe: true, text: `🔗 Shared post: ${label} — ${post.text}`, time: 'এইমাত্র', seen: false }] } : c)))
      toast('Post Messenger-এ পাঠানো হয়েছে (DEMO)।')
    },
    removeNotification: (id) => setNotifications((prev) => prev.filter((n) => n.id !== id)),
    toggleNotificationRead: (id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n))),
    muteNotifKind: (kind) => setMutedNotifKinds((m) => (m.includes(kind) ? m : [...m, kind])),
    setNotifPref: (key, v) => setNotifPrefs((x) => ({ ...x, [key]: v })),
    markChatUnread: (chatId) => setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, unread: Math.max(1, c.unread) } : c))),
    archiveChat: (chatId) => setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, archived: !c.archived } : c))),
    replyComment: (postId, parentId, text) =>
      updateComments(postId, (list) => list.map(function add(c: Comment): Comment {
        if (c.id === parentId) return { ...c, replies: [...(c.replies ?? []), { id: xid('cm'), authorId: ME, text, time: 'এইমাত্র' }] }
        return c.replies ? { ...c, replies: c.replies.map(add) } : c
      })),
    toggleCommentLike: (postId, commentId) =>
      updateComments(postId, (list) => mapComments(list, commentId, (c) => {
        const had = c.myReaction !== undefined ? Boolean(c.myReaction) : Boolean(c.liked)
        return { ...c, liked: !had, myReaction: had ? null : 'like', likes: Math.max(0, (c.likes ?? 0) + (had ? -1 : 1)) }
      })),
    editComment: (postId, commentId, text) =>
      updateComments(postId, (list) => mapComments(list, commentId, (c) => (c.authorId === ME ? { ...c, text, edited: true } : c))),
    deleteComment: (postId, commentId) =>
      updateComments(postId, (list) => mapComments(list, commentId, (c) => (c.authorId === ME ? null : c))),
    reportContent: (r) => pushPreviewReport({ ...r, from: 'Public User' }),
    block: (id) => setBlocked((b) => (b.includes(id) ? b : [...b, id])),
    unblock: (id) => {
      setBlocked((b) => b.filter((x) => x !== id))
      setChats((prev) => prev.map((c) => (c.withId === id ? { ...c, blocked: false } : c)))
    },
    blockChat: (chatId) => {
      const c = chats.find((x) => x.id === chatId)
      setChats((prev) => prev.map((x) => (x.id === chatId ? { ...x, blocked: true } : x)))
      if (c) setBlocked((b) => (b.includes(c.withId) ? b : [...b, c.withId]))
    },
    unblockChat: (chatId) => {
      const c = chats.find((x) => x.id === chatId)
      setChats((prev) => prev.map((x) => (x.id === chatId ? { ...x, blocked: false } : x)))
      if (c) setBlocked((b) => b.filter((x) => x !== c.withId))
    },
    setPhoto: (kind, url) => setPhotos((p) => ({ ...p, [kind]: url })),
    addRecentSearch: (q) => setRecentSearches((r) => [q, ...r.filter((x) => x !== q)].slice(0, 6)),
    removeRecentSearch: (q) => setRecentSearches((r) => r.filter((x) => x !== q)),
    inviteContact: (id) => setInvitedContacts((x) => (x.includes(id) ? x : [...x, id])),
    reactStory: (storyId, emoji) => setStoryReactions((r) => ({ ...r, [storyId]: r[storyId] === emoji ? '' : emoji })),
    replyToStory: (story, text) => {
      if (story.authorType === 'person' && story.authorId === ME) return null
      const body = `Story-তে reply: ${text}`
      const existing = chats.find((c) => c.withType === story.authorType && c.withId === story.authorId && c.kind !== 'request')
        ?? chats.find((c) => c.withType === story.authorType && c.withId === story.authorId)
      const msg: ChatMessage = { id: xid('m'), fromMe: true, text: body, time: 'এইমাত্র', storyReply: true }
      if (existing) {
        setChats((prev) => prev.map((c) => (c.id === existing.id ? { ...c, messages: [...c.messages, msg] } : c)))
        scheduleSeen(existing.id)
        return existing.id
      }
      const nid = xid('ch')
      setChats((prev) => [{ id: nid, kind: story.authorType === 'page' ? 'page' : 'normal', withType: story.authorType, withId: story.authorId, messageRequest: false, muted: false, unread: 0, messages: [msg] }, ...prev])
      scheduleSeen(nid)
      return nid
    },
    sendPhoto: (chatId, image, replyToId) => {
      setChats((prev) => prev.map((c) => {
        if (c.id !== chatId) return c
        const rt = replyToId ? c.messages.find((m) => m.id === replyToId) : undefined
        return { ...c, messages: [...c.messages, { id: xid('m'), fromMe: true, text: '', time: 'এইমাত্র', image, seen: false, replyTo: rt ? { text: rt.image && !rt.text ? '📷 ছবি' : rt.text, mine: rt.fromMe } : undefined }] }
      }))
      scheduleSeen(chatId)
    },
    reactMessage: (chatId, messageId, emoji) =>
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((m) => (m.id === messageId ? { ...m, reaction: m.reaction === emoji ? undefined : emoji } : m)) } : c))),
    unsendMessage: (chatId, messageId) =>
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((m) => (m.id === messageId && m.fromMe ? { ...m, unsent: true, text: '', image: undefined, reaction: undefined, replyTo: undefined } : m)) } : c))),

    sharePost: (postId, shareText) => {
      const src = posts.find((p) => p.id === postId)
      if (!src) return
      const original = src.sharedFromId ? posts.find((p) => p.id === src.sharedFromId) ?? src : src
      setPosts((prev) => [
        { ...original, id: uid('p'), sharedFromId: original.id, sharedById: ME, shareText: shareText || undefined, time: 'এইমাত্র', reactions: 0, reacted: false, comments: [], shares: 0, willingDonorIds: [], saved: false },
        ...prev.map((p) => (p.id === original.id ? { ...p, shares: p.shares + 1 } : p)),
      ])
      // Share করলে সেই share শেয়ারকারীর নিজের story হয়ে যায়
      addStory({
        authorId: ME,
        authorType: 'person',
        kind: original.kind,
        title: original.kind === 'request' ? `${original.request?.bloodGroup ?? ''} রক্তের request share করেছেন` : 'Donation post share করেছেন',
        subtitle: 'Share থেকে তৈরি story',
        bloodGroup: original.request?.bloodGroup ?? original.donation?.bloodGroup ?? 'O+',
        postId: original.id,
      })
      toast('Post share হয়েছে এবং আপনার story-তে যোগ হয়েছে।')
    },
    deletePost: (postId) => setPosts((prev) => prev.filter((p) => p.id !== postId && p.sharedFromId !== postId)),
    editPost: (postId, text) => setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, text, edited: true } : p))),
    toggleSave: (postId) => {
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, saved: !p.saved } : p)))
      toast('Saved তালিকা বদলেছে (শুধু এই preview-তে)।')
    },
    hidePost: (postId) => setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, hidden: true } : p))),
    willingToDonate: (postId) => {
      const post = posts.find((p) => p.id === postId)
      if (!post) return ''
      setPosts((prev) => prev.map((p) => (p.id === postId && !p.willingDonorIds.includes(ME) ? { ...p, willingDonorIds: [...p.willingDonorIds, ME] } : p)))
      const existing = chats.find((c) => c.requestPostId === postId || (post.request && c.requestCode === post.request.code))
      if (existing) return existing.id
      const id = uid('ch')
      setChats((prev) => [
        { id, kind: 'request', withType: post.authorType, withId: post.authorId, requestCode: post.request?.code, requestPostId: postId, messageRequest: false, muted: false, unread: 0,
          messages: [{ id: uid('m'), fromMe: true, text: `${post.request?.code ?? ''} request-এ আমি রক্ত দিতে চাই।`, time: 'এইমাত্র' }] },
        ...prev,
      ])
      return id
    },
    createRequest: (info, text) => {
      const id = uid('p')
      const code = `REQ-DMCH-2026-${1100 + seq}`
      const post: Post = {
        id, kind: 'request', authorType: 'person', authorId: ME, time: 'এইমাত্র', audience: 'Public',
        text: text || `${info.bloodGroup} রক্তের প্রয়োজন।`,
        request: { ...info, code, contact: people[0].phone },
        reactions: 0, reacted: false, comments: [], shares: 0, willingDonorIds: [],
      }
      setPosts((prev) => [post, ...prev])
      addStory({ authorId: ME, authorType: 'person', kind: 'request', title: `${info.bloodGroup} রক্ত দরকার`, subtitle: info.hospital, bloodGroup: info.bloodGroup, postId: id })
      toast('Blood Request feed-এ post হয়েছে, সাথে story-ও যোগ হয়েছে।')
    },
    createStory: (kind, bloodGroup, text, hospital) => {
      const id = uid('p')
      const post: Post = kind === 'request'
        ? { id, kind, authorType: 'person', authorId: ME, time: 'এইমাত্র', audience: 'Public', text: text || `${bloodGroup} রক্তের প্রয়োজন।`,
            request: { code: `REQ-DMCH-2026-${1100 + seq}`, bloodGroup, units: 1, hospital: hospital || 'ডেমো হাসপাতাল', area: profile.area, neededBy: 'যত দ্রুত সম্ভব', urgency: 'সাধারণ', patientNote: 'Story থেকে তৈরি', contact: people[0].phone },
            reactions: 0, reacted: false, comments: [], shares: 0, willingDonorIds: [] }
        : { id, kind, authorType: 'person', authorId: ME, time: 'এইমাত্র', audience: 'Public', text: text || 'আজ রক্ত দিলাম।',
            donation: { hospital: hospital || 'ডেমো হাসপাতাল', date: 'আজ', bloodGroup, verifiedByHospital: false },
            reactions: 0, reacted: false, comments: [], shares: 0, willingDonorIds: [] }
      setPosts((prev) => [post, ...prev])
      addStory({ authorId: ME, authorType: 'person', kind, title: text || (kind === 'request' ? `${bloodGroup} রক্ত দরকার` : 'রক্ত দিয়েছি'), subtitle: 'Create story থেকে', bloodGroup, postId: id })
      toast('Story যোগ হয়েছে, আর সেটি post হিসেবেও feed-এ গেছে।')
    },
    publishDraft: (draftId, text) => {
      const d = drafts.find((x) => x.id === draftId)
      if (!d) return
      const id = uid('p')
      setPosts((prev) => [{
        id, kind: 'donation', authorType: 'person', authorId: ME, time: 'এইমাত্র', audience: 'Public',
        text: text || 'আজ রক্ত দিলাম। আপনিও সুযোগ পেলে রক্ত দিন।',
        donation: { hospital: d.hospital, date: d.date, bloodGroup: d.bloodGroup, verifiedByHospital: true, requestCode: d.requestCode },
        reactions: 0, reacted: false, comments: [], shares: 0, willingDonorIds: [],
      }, ...prev])
      addStory({ authorId: ME, authorType: 'person', kind: 'donation', title: 'রক্ত দিয়েছেন', subtitle: d.hospital, bloodGroup: d.bloodGroup, postId: id })
      setDrafts((prev) => prev.filter((x) => x.id !== draftId))
      toast('Donation post প্রকাশিত হয়েছে, সাথে story-ও যোগ হয়েছে।')
    },
    markStorySeen: (id) => setStories((prev) => prev.map((s) => (s.id === id ? { ...s, seen: true } : s))),
    setRelation: (id, rel) => setRelations((prev) => ({ ...prev, [id]: rel })),
    toggleFollow: (pageId) => setFollowing((prev) => (prev.includes(pageId) ? prev.filter((x) => x !== pageId) : [...prev, pageId])),
    sendMessage: (chatId, text, replyToId) => {
      setChats((prev) => prev.map((c) => {
        if (c.id !== chatId) return c
        const rt = replyToId ? c.messages.find((m) => m.id === replyToId) : undefined
        return { ...c, messages: [...c.messages, { id: uid('m'), fromMe: true, text, time: 'এইমাত্র', seen: false, replyTo: rt ? { text: rt.image && !rt.text ? '📷 ছবি' : rt.text, mine: rt.fromMe } : undefined }] }
      }))
      scheduleSeen(chatId)
    },
    openChatWith: (type, id) => {
      const existing = chats.find((c) => c.withType === type && c.withId === id && c.kind !== 'request')
      if (existing) return existing.id
      const nid = uid('ch')
      setChats((prev) => [{ id: nid, kind: type === 'page' ? 'page' : 'normal', withType: type, withId: id, messageRequest: false, muted: false, unread: 0, messages: [] }, ...prev])
      return nid
    },
    openRequestChat: (post) => {
      const existing = chats.find((c) => c.requestPostId === post.id)
      return existing ? existing.id : ''
    },
    acceptMessageRequest: (chatId) => setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messageRequest: false } : c))),
    toggleMute: (chatId) => setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, muted: !c.muted } : c))),
    deleteChat: (chatId) => setChats((prev) => prev.filter((c) => c.id !== chatId)),
    markRead: (chatId) => setChats((prev) => (prev.some((c) => c.id === chatId && c.unread > 0) ? prev.map((c) => (c.id === chatId ? { ...c, unread: 0 } : c)) : prev)),
    markAllNotificationsRead: () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
    markNotificationRead: (id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
    updateProfile: (p) => setProfile((prev) => ({ ...prev, ...p })),
  }), [posts, stories, relations, following, drafts, chats, notifications, profile, toasts, toast, person, page, authorName, blocked, photos, recentSearches, typing, storyReactions, invitedContacts, hiddenComments, hiddenAuthors, mutedNotifKinds, notifPrefs])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSocial(): Store {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useSocial must be used inside SocialPreviewProvider')
  return ctx
}
