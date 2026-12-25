import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useEffect } from 'react'
import type { BloodGroup } from '../demoData'
import { getPreviewReports, subscribePreviewReports, xid, type PreviewReport } from '../interactions'

import {
  ADMIN_NAME, HOSPITAL_SELF, ORG_SELF,
  adminChats, adminNotifications, hospitalChats, hospitalFollowers, hospitalNotifications, hospitalPartners,
  initialAccounts, initialAiFlags, initialAnnouncements, initialApplications, initialAudit, initialCamps, initialFamilyDrafts,
  initialGroups, initialMembers, initialReports, initialRolePosts, initialRoleStories, initialStock, initialVerifications,
  orgChats, orgFollowers, orgNotifications, orgPartners, rpages, rpeople,
  type Account, type AiFlag, type Announcement, type Application, type AuditEntry, type FamilyDraft, type Member, type OrgGroup,
  type Partner, type RCamp, type RComment, type RMessage, type RChat, type RNotification, type RPage, type RPerson, type RPost, type RPostKind, type RStory,
  type Report, type ReportTarget, type RoleKey, type StockLevel, type Verification, type ReactionKey,
} from './roleData'

let seq = 5000
const uid = (p: string) => `${p}${++seq}`

function nowLabel() {
  return new Date().toLocaleString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })
}

interface RoleStore {
  role: RoleKey
  selfPageId: string
  people: RPerson[]
  pages: RPage[]
  person: (id: string) => RPerson
  page: (id: string) => RPage
  nameOf: (type: 'person' | 'page' | 'admin', id: string) => string
  posts: RPost[]
  stories: RStory[]
  toasts: { id: string; text: string }[]
  toast: (t: string) => void
  reactPost: (id: string) => void
  setReaction: (id: string, r: ReactionKey | null) => void
  reactComment: (postId: string, commentId: string, r: ReactionKey | null) => void
  hiddenComments: string[]
  hideComment: (id: string) => void
  toggleSave: (id: string) => void
  hidePost: (id: string) => void
  unhidePost: (id: string) => void
  editPost: (id: string, text: string) => void
  deleteOwnPost: (id: string) => void
  deleteStory: (id: string) => void
  sendPostToChat: (chatId: string, postId: string) => void
  removeNotification: (id: string) => void
  toggleNotificationRead: (id: string) => void
  mutedNotifTexts: string[]
  muteNotif: (text: string) => void
  notifPrefs: Record<string, boolean>
  setNotifPref: (key: string, v: boolean) => void
  markChatUnread: (chatId: string) => void
  archiveChat: (chatId: string) => void
  deleteChat: (chatId: string) => void
  commentPost: (id: string, text: string) => void
  sharePost: (id: string, shareText?: string) => void
  replyComment: (postId: string, parentId: string, text: string) => void
  toggleCommentLike: (postId: string, commentId: string) => void
  editComment: (postId: string, commentId: string, text: string) => void
  deleteComment: (postId: string, commentId: string) => void
  reportPost: (postId: string, reason: string, byAdmin?: boolean) => void
  reportChat: (chatId: string, reason: string) => void
  blockedChats: string[]
  blockChat: (chatId: string) => void
  unblockChat: (chatId: string) => void
  photos: { avatar?: string; cover?: string }
  setPhoto: (kind: 'avatar' | 'cover', url?: string) => void
  recentSearches: string[]
  addRecentSearch: (q: string) => void
  removeRecentSearch: (q: string) => void
  sendMessage: (chatId: string, text: string, replyToId?: string) => void
  sendPhoto: (chatId: string, image: string, replyToId?: string) => void
  reactMessage: (chatId: string, messageId: string, emoji: string) => void
  unsendMessage: (chatId: string, messageId: string) => void
  typing: Record<string, boolean>
  storyReactions: Record<string, string>
  reactStory: (storyId: string, emoji: string) => void
  replyToStory: (story: RStory, text: string) => string | null
  orgFollowed: boolean
  toggleOrgFollow: () => void
  volunteerStatus: 'none' | 'applied'
  applyVolunteer: () => void
  cancelVolunteer: () => void
  followedPages: string[]
  toggleFollowPage: (id: string) => void
  removePost: (id: string) => void
  createPost: (kind: RPostKind, text: string, extra?: Partial<RPost>) => string
  boostRequest: (postId: string) => void
  createVerifiedRequest: (r: { bloodGroup: BloodGroup; units: number; neededBy: string; urgency: 'জরুরি' | 'সাধারণ'; text: string }) => void
  setResponder: (postId: string, personId: string, status: 'confirmed' | 'declined') => void
  // hospital
  stock: { group: BloodGroup; level: StockLevel }[]
  setStock: (group: BloodGroup, level: StockLevel) => void
  followers: typeof hospitalFollowers
  partners: Partner[]
  setPartner: (id: string, status: Partner['status'] | 'removed') => void
  familyDrafts: FamilyDraft[]
  setFamilyDraft: (id: string, status: 'approved' | 'rejected') => void
  pageInfo: { address: string; hotline: string; hours: string; about: string }
  updatePageInfo: (p: Partial<RoleStore['pageInfo']>) => void
  // org
  members: Member[]
  applications: Application[]
  decideApplication: (id: string, accept: boolean) => void
  notifiedMembers: string[]
  notifyMembers: (postId: string, memberIds: string[]) => void
  camps: RCamp[]
  createCamp: (c: { title: string; date: string; area: string; partnerHospitalId: string }) => void
  campUpdates: Record<string, string[]>
  addCampUpdate: (campId: string, text: string) => void
  groups: OrgGroup[]
  decideGroupMember: (groupId: string, id: string, accept: boolean) => void
  decideGroupPost: (groupId: string, id: string, action: 'approve' | 'reject' | 'escalate') => void
  escalations: { id: string; groupName: string; text: string }[]
  // admin
  reports: Report[]
  resolveReport: (id: string, action: 'removed' | 'dismissed' | 'restricted') => void
  aiFlags: AiFlag[]
  resolveAiFlag: (id: string, action: 'actioned' | 'dismissed') => void
  verifications: Verification[]
  decideVerification: (id: string, approve: boolean, reason?: string) => void
  decideCamp: (id: string, approve: boolean) => void
  accounts: Account[]
  setAccount: (id: string, patch: Partial<Account>, actionLabel: string) => void
  audit: AuditEntry[]
  logAudit: (action: string, target: string) => void
  announcements: Announcement[]
  publishAnnouncement: (kind: Announcement['kind'], text: string, scope: string) => void
  // messenger + notifications
  chats: RChat[]
  openChatWith: (type: 'person' | 'page', id: string, requestCode?: string) => string
  toggleMute: (chatId: string) => void
  markChatRead: (chatId: string) => void
  notifications: RNotification[]
  markAllNotificationsRead: () => void
  markNotificationRead: (id: string) => void
}

const Ctx = createContext<RoleStore | null>(null)

export function RolePreviewProvider({ role, children }: { role: RoleKey; children: ReactNode }) {
  const selfPageId = role === 'hospital' ? HOSPITAL_SELF : role === 'organization' ? ORG_SELF : 'admin'
  const [posts, setPosts] = useState<RPost[]>(initialRolePosts)
  const [stories, setStories] = useState<RStory[]>(initialRoleStories)
  const [toasts, setToasts] = useState<{ id: string; text: string }[]>([])
  const [stock, setStockState] = useState(initialStock)
  const [partners, setPartners] = useState<Partner[]>(role === 'hospital' ? hospitalPartners : orgPartners)
  const [familyDrafts, setFamilyDrafts] = useState(initialFamilyDrafts)
  const [pageInfo, setPageInfo] = useState({ address: 'শাহবাগ, ঢাকা', hotline: '01XXX-XXX900', hours: 'প্রতিদিন সকাল ৮টা – রাত ৮টা', about: 'ডেমো মেডিকেল কলেজ হাসপাতালের blood bank। যাচাইকৃত রক্তের অনুরোধ এখান থেকে প্রকাশিত হয়।' })
  const [members, setMembers] = useState(initialMembers)
  const [applications, setApplications] = useState(initialApplications)
  const [notifiedMembers, setNotifiedMembers] = useState<string[]>([])
  const [camps, setCamps] = useState(initialCamps)
  const [campUpdates, setCampUpdates] = useState<Record<string, string[]>>({ cp1: ['ক্যাম্পের স্থান: ডেমো কমিউনিটি সেন্টার, মিরপুর।'] })
  const [groups, setGroups] = useState(initialGroups)
  const [escalations, setEscalations] = useState<{ id: string; groupName: string; text: string }[]>([])
  const [aiFlags, setAiFlags] = useState(initialAiFlags)
  const [verifications, setVerifications] = useState(initialVerifications)
  const [accounts, setAccounts] = useState(initialAccounts)
  const [audit, setAudit] = useState(initialAudit)
  const [announcements, setAnnouncements] = useState(initialAnnouncements)
  const [chats, setChats] = useState<RChat[]>(role === 'hospital' ? hospitalChats : role === 'organization' ? orgChats : adminChats)
  const [blockedChats, setBlockedChats] = useState<string[]>([])
  const [photos, setPhotos] = useState<{ avatar?: string; cover?: string }>({})
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [typing, setTyping] = useState<Record<string, boolean>>({})
  const [storyReactions, setStoryReactions] = useState<Record<string, string>>({})
  const [orgFollowed, setOrgFollowed] = useState(false)
  const [volunteerStatus, setVolunteerStatus] = useState<'none' | 'applied'>('none')
  const [followedPages, setFollowedPages] = useState<string[]>([])
  const [hiddenComments, setHiddenComments] = useState<string[]>([])
  const [mutedNotifTexts, setMutedNotifTexts] = useState<string[]>([])
  const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean>>({ request: true, social: true, camp: true, sound: true })
  const toReport = (r: PreviewReport, i: number): Report => ({
    id: `xr-${i}-${r.subject}`, target: r.target as ReportTarget, targetId: r.targetId, subject: r.subject, reason: r.reason,
    money: /টাকা/.test(r.reason), severity: /টাকা/.test(r.reason) ? 3 : 2, count: 1, time: 'এইমাত্র', excerpt: r.excerpt, status: 'open',
  })
  const [reports, setReports] = useState<Report[]>(() => [...getPreviewReports().map(toReport), ...initialReports])
  useEffect(() => {
    let known = getPreviewReports().length
    return subscribePreviewReports(() => {
      const all = getPreviewReports()
      const fresh = all.slice(0, Math.max(0, all.length - known)).map((r, i) => toReport(r, all.length - i))
      known = all.length
      if (fresh.length) setReports((prev) => [...fresh, ...prev])
    })
  }, [])
  const [notifications, setNotifications] = useState<RNotification[]>(role === 'hospital' ? hospitalNotifications : role === 'organization' ? orgNotifications : adminNotifications)

  const toast = useCallback((text: string) => {
    const id = uid('t')
    setToasts((t) => [...t, { id, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3400)
  }, [])

  const person = useCallback((id: string) => rpeople.find((p) => p.id === id) ?? rpeople[0], [])
  const page = useCallback((id: string) => rpages.find((p) => p.id === id) ?? rpages[0], [])
  const nameOf = useCallback((type: 'person' | 'page' | 'admin', id: string) => (type === 'admin' ? ADMIN_NAME : type === 'page' ? page(id).name : person(id).name), [page, person])

  const logAudit = (action: string, target: string) => setAudit((a) => [{ id: uid('au'), actor: ADMIN_NAME, action, target, time: nowLabel() }, ...a])

  const addStoryForSelf = (kind: RPostKind, title: string, bloodGroup?: BloodGroup) =>
    setStories((s) => [{ id: uid('rs'), authorType: role === 'admin' ? 'admin' : 'page', authorId: selfPageId, kind, title, bloodGroup, time: 'এইমাত্র' }, ...s])

  const selfName = role === 'admin' ? ADMIN_NAME : page(selfPageId).name
  const mapRComments = (list: RComment[], id: string, fn: (c: RComment) => RComment | null): RComment[] =>
    list.flatMap((c) => {
      if (c.id === id) { const r = fn(c); return r ? [r] : [] }
      return [{ ...c, replies: c.replies ? mapRComments(c.replies, id, fn) : c.replies }]
    })
  const updateRComments = (postId: string, fn: (list: RComment[]) => RComment[]) =>
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: fn(p.comments) } : p)))
  const scheduleSeen = (chatId: string) => {
    setTimeout(() => {
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((m) => (m.fromSelf ? { ...m, seen: true } : m)) } : c)))
      setTyping((t) => ({ ...t, [chatId]: true }))
      setTimeout(() => setTyping((t) => ({ ...t, [chatId]: false })), 2600)
    }, 1200)
  }

  const value = useMemo<RoleStore>(() => ({
    role, selfPageId, people: rpeople, pages: rpages, person, page, nameOf, posts, stories, toasts, toast,
    blockedChats, photos, recentSearches, typing, storyReactions, orgFollowed, volunteerStatus, followedPages,
    replyComment: (postId, parentId, text) =>
      updateRComments(postId, (list) => list.map(function add(c: RComment): RComment {
        if (c.id === parentId) return { ...c, replies: [...(c.replies ?? []), { id: xid('rc'), author: selfName, mine: true, text, time: 'এইমাত্র' }] }
        return c.replies ? { ...c, replies: c.replies.map(add) } : c
      })),
    toggleCommentLike: (postId, commentId) =>
      updateRComments(postId, (list) => mapRComments(list, commentId, (c) => {
        const had = c.myReaction !== undefined ? Boolean(c.myReaction) : Boolean(c.liked)
        return { ...c, liked: !had, myReaction: had ? null : 'like', likes: Math.max(0, (c.likes ?? 0) + (had ? -1 : 1)) }
      })),
    editComment: (postId, commentId, text) =>
      updateRComments(postId, (list) => mapRComments(list, commentId, (c) => (c.mine ? { ...c, text, edited: true } : c))),
    deleteComment: (postId, commentId) =>
      updateRComments(postId, (list) => mapRComments(list, commentId, (c) => (c.mine ? null : c))),
    reportPost: (postId, reason, byAdmin) => {
      const p = posts.find((x) => x.id === postId)
      if (!p) return
      setReports((r) => [{ id: uid('rp'), target: 'post', targetId: postId, subject: `${nameOf(p.authorType, p.authorId)}-এর post${byAdmin ? ' (Admin চিহ্নিত করেছেন)' : ''}`, reason, money: /টাকা/.test(reason), severity: /টাকা/.test(reason) ? 3 : 2, count: 1, time: 'এইমাত্র', excerpt: p.text, status: 'open' }, ...r])
    },
    reportChat: (chatId, reason) => {
      const c = chats.find((x) => x.id === chatId)
      if (!c) return
      setReports((r) => [{ id: uid('rp'), target: 'message', subject: `${nameOf(c.withType, c.withId)}-এর সাথে chat (${role === 'hospital' ? 'Hospital' : role === 'organization' ? 'Organization' : 'Admin'} report করেছেন)`, reason, money: /টাকা/.test(reason), severity: /টাকা/.test(reason) ? 3 : 2, count: 1, time: 'এইমাত্র', excerpt: 'Report করা chat-এর শুধু report করা অংশ Admin দেখতে পারেন।', status: 'open' }, ...r])
    },
    blockChat: (chatId) => setBlockedChats((b) => (b.includes(chatId) ? b : [...b, chatId])),
    unblockChat: (chatId) => setBlockedChats((b) => b.filter((x) => x !== chatId)),
    setPhoto: (kind, url) => setPhotos((p) => ({ ...p, [kind]: url })),
    addRecentSearch: (q) => setRecentSearches((r) => [q, ...r.filter((x) => x !== q)].slice(0, 6)),
    removeRecentSearch: (q) => setRecentSearches((r) => r.filter((x) => x !== q)),
    toggleOrgFollow: () => setOrgFollowed((f) => !f),
    applyVolunteer: () => setVolunteerStatus('applied'),
    cancelVolunteer: () => setVolunteerStatus('none'),
    toggleFollowPage: (id) => setFollowedPages((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),
    reactStory: (storyId, emoji) => setStoryReactions((r) => ({ ...r, [storyId]: r[storyId] === emoji ? '' : emoji })),
    replyToStory: (story, text) => {
      const self = role === 'admin' ? story.authorType === 'admin' : story.authorType === 'page' && story.authorId === selfPageId
      if (self || story.authorType === 'admin') return null
      const msg: RMessage = { id: xid('m'), fromSelf: true, text: `Story-তে reply: ${text}`, time: 'এইমাত্র', seen: false }
      const existing = chats.find((c) => c.withType === story.authorType && c.withId === story.authorId && !c.reportedOnly)
      if (existing) {
        setChats((prev) => prev.map((c) => (c.id === existing.id ? { ...c, messages: [...c.messages, msg] } : c)))
        scheduleSeen(existing.id)
        return existing.id
      }
      const nid = uid('ch')
      const t = story.authorType === 'person' ? 'person' : 'page'
      setChats((c) => [{ id: nid, withType: t, withId: story.authorId, category: t === 'page' ? (page(story.authorId).kind === 'hospital' ? 'hospital' : 'org') : 'public', unread: 0, muted: false, messages: [msg] }, ...c])
      scheduleSeen(nid)
      return nid
    },
    sendPhoto: (chatId, image, replyToId) => {
      setChats((prev) => prev.map((c) => {
        if (c.id !== chatId) return c
        const rt = replyToId ? c.messages.find((m) => m.id === replyToId) : undefined
        return { ...c, messages: [...c.messages, { id: xid('m'), fromSelf: true, text: '', time: 'এইমাত্র', image, seen: false, replyTo: rt ? { text: rt.image && !rt.text ? '📷 ছবি' : rt.text, mine: rt.fromSelf } : undefined }] }
      }))
      scheduleSeen(chatId)
    },
    reactMessage: (chatId, messageId, emoji) =>
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((m) => (m.id === messageId ? { ...m, reaction: m.reaction === emoji ? undefined : emoji } : m)) } : c))),
    unsendMessage: (chatId, messageId) =>
      setChats((prev) => prev.map((c) => (c.id === chatId ? { ...c, messages: c.messages.map((m) => (m.id === messageId && m.fromSelf ? { ...m, unsent: true, text: '', image: undefined, reaction: undefined, replyTo: undefined } : m)) } : c))),

    reactPost: (id) => setPosts((p) => p.map((x) => (x.id === id ? { ...x, reactions: x.reactions + 1 } : x))),
    hiddenComments, mutedNotifTexts, notifPrefs,
    setReaction: (id, r) => setPosts((p) => p.map((x) => {
      if (x.id !== id) return x
      const had = Boolean(x.myReaction)
      const has = Boolean(r)
      return { ...x, myReaction: r, reactions: Math.max(0, x.reactions + (has ? 1 : 0) - (had ? 1 : 0)) }
    })),
    reactComment: (postId, commentId, r) =>
      updateRComments(postId, (list) => mapRComments(list, commentId, (c) => {
        const had = c.myReaction !== undefined ? Boolean(c.myReaction) : Boolean(c.liked)
        return { ...c, myReaction: r, liked: Boolean(r), likes: Math.max(0, (c.likes ?? 0) + (r ? 1 : 0) - (had ? 1 : 0)) }
      })),
    hideComment: (id) => setHiddenComments((h) => (h.includes(id) ? h : [...h, id])),
    toggleSave: (id) => {
      setPosts((p) => p.map((x) => (x.id === id ? { ...x, saved: !x.saved } : x)))
      toast('Saved তালিকা বদলেছে (শুধু এই preview-তে)।')
    },
    hidePost: (id) => setPosts((p) => p.map((x) => (x.id === id ? { ...x, hidden: true } : x))),
    unhidePost: (id) => setPosts((p) => p.map((x) => (x.id === id ? { ...x, hidden: false } : x))),
    editPost: (id, text) => setPosts((p) => p.map((x) => (x.id === id ? { ...x, text, edited: true } : x))),
    deleteOwnPost: (id) => setPosts((p) => p.map((x) => (x.id === id || x.sharedFromId === id ? { ...x, removed: true } : x))),
    deleteStory: (id) => setStories((x) => x.filter((y) => y.id !== id)),
    sendPostToChat: (chatId, postId) => {
      const post = posts.find((x) => x.id === postId)
      if (!post) return
      const label = post.request ? `Blood Request · ${post.request.bloodGroup} · ${post.request.code}` : post.kind === 'donation' ? 'Donation post' : 'Post'
      setChats((prev) => prev.map((c) => (c.id === chatId && !c.reportedOnly ? { ...c, archived: false, messages: [...c.messages, { id: xid('m'), fromSelf: true, text: `🔗 Shared post: ${label} — ${post.text}`, time: 'এইমাত্র', seen: false }] } : c)))
      toast('Post Messenger-এ পাঠানো হয়েছে (DEMO)।')
    },
    removeNotification: (id) => setNotifications((n) => n.filter((x) => x.id !== id)),
    toggleNotificationRead: (id) => setNotifications((n) => n.map((x) => (x.id === id ? { ...x, read: !x.read } : x))),
    muteNotif: (text) => setMutedNotifTexts((m) => (m.includes(text) ? m : [...m, text])),
    setNotifPref: (key, v) => setNotifPrefs((x) => ({ ...x, [key]: v })),
    markChatUnread: (chatId) => setChats((c) => c.map((x) => (x.id === chatId ? { ...x, unread: Math.max(1, x.unread) } : x))),
    archiveChat: (chatId) => setChats((c) => c.map((x) => (x.id === chatId ? { ...x, archived: !x.archived } : x))),
    deleteChat: (chatId) => setChats((c) => c.filter((x) => x.id !== chatId)),
    commentPost: (id, text) => setPosts((p) => p.map((x) => (x.id === id ? { ...x, comments: [...x.comments, { id: uid('rc'), author: role === 'admin' ? ADMIN_NAME : page(selfPageId).name, mine: true, text, time: 'এইমাত্র' }] } : x))),
    sharePost: (id, shareText) => {
      const src = posts.find((p) => p.id === id)
      if (!src) return
      const original = src.sharedFromId ? posts.find((p) => p.id === src.sharedFromId) ?? src : src
      setPosts((p) => [
        { ...original, id: uid('rp'), sharedFromId: original.id, sharedBy: selfPageId, shareText: shareText || undefined, boostedBy: undefined, boostedFromId: undefined, time: 'এইমাত্র', reactions: 0, comments: [], shares: 0, responders: undefined },
        ...p.map((x) => (x.id === original.id ? { ...x, shares: x.shares + 1 } : x)),
      ])
      // share শেয়ারকারীর নিজের story হয়ে যায়
      addStoryForSelf(original.kind, `${original.request?.bloodGroup ? original.request.bloodGroup + ' ' : ''}post share করেছেন`, original.request?.bloodGroup ?? original.donation?.bloodGroup)
      toast('Post share হয়েছে এবং আপনার story-তে যোগ হয়েছে।')
    },
    removePost: (id) => setPosts((p) => p.map((x) => (x.id === id ? { ...x, removed: true } : x))),
    createPost: (kind, text, extra) => {
      const id = uid('rp')
      setPosts((p) => [{ id, kind, authorType: role === 'admin' ? 'admin' : 'page', authorId: selfPageId, time: 'এইমাত্র', text, reactions: 0, comments: [], shares: 0, ...extra }, ...p])
      if (kind !== 'normal') addStoryForSelf(kind, text.slice(0, 40) || kind, extra?.request?.bloodGroup)
      return id
    },
    boostRequest: (postId) => {
      const src = posts.find((p) => p.id === postId)
      if (!src) return
      setPosts((p) => [{ ...src, id: uid('rp'), boostedFromId: src.id, boostedBy: selfPageId, time: 'এইমাত্র', reactions: 0, comments: [], shares: 0 }, ...p.map((x) => (x.id === postId ? { ...x, shares: x.shares + 1 } : x))])
      addStoryForSelf('verified_request', `${src.request?.bloodGroup ?? ''} Verified Request boost`, src.request?.bloodGroup)
      toast('Verified Request share/boost হয়েছে।')
    },
    createVerifiedRequest: ({ bloodGroup, units, neededBy, urgency, text }) => {
      const id = uid('rp')
      const code = `REQ-DMCH-2026-${1200 + (seq % 700)}`
      setPosts((p) => [{ id, kind: 'verified_request', authorType: 'page', authorId: HOSPITAL_SELF, time: 'এইমাত্র', text: text || `${bloodGroup} রক্তের প্রয়োজন।`,
        request: { code, bloodGroup, units, neededBy: neededBy || 'যত দ্রুত সম্ভব', urgency, hospitalId: HOSPITAL_SELF, status: 'open' }, reactions: 0, comments: [], shares: 0, responders: [] }, ...p])
      addStoryForSelf('verified_request', `${bloodGroup} রক্ত দরকার`, bloodGroup)
      toast(`Verified Request ${code} তৈরি হয়েছে এবং Newsfeed-এ গেছে।`)
    },
    setResponder: (postId, personId, status) => {
      setPosts((p) => p.map((x) => (x.id === postId ? { ...x, responders: (x.responders ?? []).map((r) => (r.personId === personId ? { ...r, status } : r)) } : x)))
      if (status === 'confirmed') toast(`${person(personId).name}-এর রক্তদান confirm হয়েছে। donor-এর profile-এ Donation post-এর draft তৈরি হয়েছে (DEMO)।`)
    },
    stock, setStock: (group, level) => setStockState((s) => s.map((x) => (x.group === group ? { ...x, level } : x))),
    followers: role === 'hospital' ? hospitalFollowers : orgFollowers,
    partners,
    setPartner: (id, status) => setPartners((p) => (status === 'removed' ? p.filter((x) => x.id !== id) : p.map((x) => (x.id === id ? { ...x, status } : x)))),
    familyDrafts,
    setFamilyDraft: (id, status) => {
      setFamilyDrafts((d) => d.map((x) => (x.id === id ? { ...x, status } : x)))
      if (status === 'approved') {
        const d = familyDrafts.find((x) => x.id === id)
        if (d) {
          const pid = uid('rp')
          setPosts((p) => [{ id: pid, kind: 'verified_request', authorType: 'page', authorId: HOSPITAL_SELF, time: 'এইমাত্র', text: `${d.bloodGroup} রক্তের প্রয়োজন।`,
            request: { code: `REQ-DMCH-2026-${1250 + (seq % 700)}`, bloodGroup: d.bloodGroup, units: 1, neededBy: 'যত দ্রুত সম্ভব', urgency: 'সাধারণ', hospitalId: HOSPITAL_SELF, status: 'open' }, reactions: 0, comments: [], shares: 0, responders: [] }, ...p])
        }
      }
      toast(status === 'approved' ? 'Draft অনুমোদিত — Verified Request প্রকাশিত হয়েছে।' : 'Draft বাতিল করা হয়েছে।')
    },
    pageInfo, updatePageInfo: (p) => setPageInfo((x) => ({ ...x, ...p })),
    members, applications,
    decideApplication: (id, accept) => {
      const a = applications.find((x) => x.id === id)
      if (a && accept) setMembers((m) => [...m, { id: uid('mb'), personId: a.personId, role: a.type, consented: true, joined: 'এইমাত্র' }])
      setApplications((x) => x.filter((y) => y.id !== id))
      toast(accept ? 'আবেদন গ্রহণ করা হয়েছে।' : 'আবেদন বাতিল করা হয়েছে।')
    },
    notifiedMembers,
    notifyMembers: (postId, ids) => { setNotifiedMembers((n) => [...new Set([...n, ...ids.map((i) => `${postId}:${i}`)])]); toast(`${ids.length} জন উপযুক্ত সদস্যকে app-এর ভেতরে জানানো হয়েছে (phone নম্বর ব্যবহার হয়নি)।`) },
    camps,
    createCamp: (c) => { setCamps((x) => [{ id: uid('cp'), ...c, organizerId: ORG_SELF, status: 'pending_admin', rsvps: [] }, ...x]); toast('Camp তৈরি হয়েছে — Admin অনুমোদনের পর প্রকাশিত হবে।') },
    campUpdates,
    addCampUpdate: (campId, text) => setCampUpdates((u) => ({ ...u, [campId]: [...(u[campId] ?? []), text] })),
    groups,
    decideGroupMember: (groupId, id, accept) => { setGroups((g) => g.map((x) => (x.id === groupId ? { ...x, pendingMembers: x.pendingMembers.filter((m) => m.id !== id), members: x.members + (accept ? 1 : 0) } : x))); toast(accept ? 'সদস্য অনুমোদিত।' : 'সদস্যের আবেদন বাতিল।') },
    decideGroupPost: (groupId, id, action) => {
      const g = groups.find((x) => x.id === groupId)
      const post = g?.pendingPosts.find((p) => p.id === id)
      setGroups((gs) => gs.map((x) => (x.id === groupId ? { ...x, pendingPosts: x.pendingPosts.filter((p) => p.id !== id) } : x)))
      if (action === 'escalate' && g && post) {
        setEscalations((e) => [...e, { id: uid('es'), groupName: g.name, text: post.text }])
        setReports((r) => [{ id: uid('r'), target: 'group', subject: `${g.name}-এর post (Organization পাঠিয়েছে)`, reason: 'টাকার বিনিময়ে রক্ত', money: true, severity: 3, count: 1, time: 'এইমাত্র', excerpt: post.text, status: 'open' }, ...r])
      }
      toast(action === 'approve' ? 'Post অনুমোদিত।' : action === 'reject' ? 'Post বাতিল।' : 'বিষয়টি Admin-এর কাছে পাঠানো হয়েছে।')
    },
    escalations,
    reports,
    resolveReport: (id, action) => {
      const r = reports.find((x) => x.id === id)
      setReports((rs) => rs.map((x) => (x.id === id ? { ...x, status: action } : x)))
      if (action === 'removed' && r?.targetId) setPosts((p) => p.map((x) => (x.id === r.targetId ? { ...x, removed: true } : x)))
      if (r) logAudit(action === 'removed' ? 'Report অনুযায়ী সরানো' : action === 'restricted' ? 'Account সীমিত করা' : 'Report খারিজ', r.subject)
      toast(action === 'dismissed' ? 'Report খারিজ হয়েছে।' : 'ব্যবস্থা নেওয়া হয়েছে এবং Audit Log-এ লেখা হয়েছে।')
    },
    aiFlags,
    resolveAiFlag: (id, action) => {
      const f = aiFlags.find((x) => x.id === id)
      setAiFlags((fs) => fs.map((x) => (x.id === id ? { ...x, status: action } : x)))
      if (action === 'actioned' && f?.postId) setPosts((p) => p.map((x) => (x.id === f.postId ? { ...x, removed: true } : x)))
      if (f) logAudit(action === 'actioned' ? 'AI Flag অনুযায়ী ব্যবস্থা' : 'AI Flag খারিজ', f.subject)
    },
    verifications,
    decideVerification: (id, approve, reason) => {
      const v = verifications.find((x) => x.id === id)
      setVerifications((vs) => vs.map((x) => (x.id === id ? { ...x, status: approve ? 'approved' : 'rejected', reason } : x)))
      if (v) logAudit(approve ? 'Verification অনুমোদন' : `Verification বাতিল (${reason || 'কারণ দেওয়া হয়নি'})`, v.name)
      toast(approve ? 'অনুমোদিত হয়েছে।' : 'বাতিল হয়েছে।')
    },
    decideCamp: (id, approve) => {
      const c = camps.find((x) => x.id === id)
      setCamps((cs) => cs.map((x) => (x.id === id ? { ...x, status: approve ? 'published' : 'rejected' } : x)))
      if (c) logAudit(approve ? 'Camp অনুমোদন' : 'Camp বাতিল', c.title)
    },
    accounts,
    setAccount: (id, patch, actionLabel) => {
      const a = accounts.find((x) => x.id === id)
      setAccounts((as) => as.map((x) => (x.id === id ? { ...x, ...patch } : x)))
      if (a) logAudit(actionLabel, a.name)
      toast(`${actionLabel} — Audit Log-এ লেখা হয়েছে।`)
    },
    audit, logAudit, announcements,
    publishAnnouncement: (kind, text, scope) => {
      setAnnouncements((a) => [{ id: uid('an'), kind, text, scope, time: 'এইমাত্র' }, ...a])
      const pid = uid('rp')
      setPosts((p) => [{ id: pid, kind: kind === 'emergency' ? 'emergency' : 'announcement', authorType: 'admin', authorId: 'admin', time: 'এইমাত্র', text, reactions: 0, comments: [], shares: 0, audience: scope }, ...p])
      logAudit(kind === 'emergency' ? 'জরুরি ঘোষণা' : kind === 'rule' ? 'নিয়ম হালনাগাদ প্রকাশ' : 'ঘোষণা প্রকাশ', scope)
      toast('প্রকাশিত হয়েছে এবং Newsfeed-এ গেছে।')
    },
    chats,
    sendMessage: (chatId, text, replyToId) => {
      setChats((prev) => prev.map((c) => {
        if (c.id !== chatId) return c
        const rt = replyToId ? c.messages.find((m) => m.id === replyToId) : undefined
        return { ...c, messages: [...c.messages, { id: uid('m'), fromSelf: true, text, time: 'এইমাত্র', seen: false, replyTo: rt ? { text: rt.image && !rt.text ? '📷 ছবি' : rt.text, mine: rt.fromSelf } : undefined }] }
      }))
      scheduleSeen(chatId)
    },
    openChatWith: (type, id, requestCode) => {
      const existing = chats.find((c) => c.withType === type && c.withId === id && (!requestCode || c.requestCode === requestCode))
      if (existing) return existing.id
      const nid = uid('ch')
      setChats((c) => [{ id: nid, withType: type, withId: id, category: type === 'page' ? (page(id).kind === 'hospital' ? 'hospital' : 'org') : 'public', requestCode, unread: 0, muted: false, messages: [] }, ...c])
      return nid
    },
    toggleMute: (chatId) => setChats((c) => c.map((x) => (x.id === chatId ? { ...x, muted: !x.muted } : x))),
    markChatRead: (chatId) => setChats((c) => (c.some((x) => x.id === chatId && x.unread > 0) ? c.map((x) => (x.id === chatId ? { ...x, unread: 0 } : x)) : c)),
    notifications,
    markAllNotificationsRead: () => setNotifications((n) => n.map((x) => ({ ...x, read: true }))),
    markNotificationRead: (id) => setNotifications((n) => n.map((x) => (x.id === id ? { ...x, read: true } : x))),
  }), [role, selfPageId, person, page, nameOf, posts, stories, toasts, toast, stock, blockedChats, photos, recentSearches, typing, storyReactions, orgFollowed, volunteerStatus, followedPages, partners, familyDrafts, pageInfo, members, applications, notifiedMembers, camps, campUpdates, groups, escalations, reports, aiFlags, verifications, accounts, audit, announcements, chats, notifications, hiddenComments, mutedNotifTexts, notifPrefs])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useRole(): RoleStore {
  const c = useContext(Ctx)
  if (!c) throw new Error('useRole must be used inside RolePreviewProvider')
  return c
}
