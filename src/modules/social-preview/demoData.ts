// Social Media preview — DEMO data only. No backend, no database, no API calls.
// সব নাম কাল্পনিক (demo)। Phone নম্বর সবসময় masked: 01XXX-XXX678

export type BloodGroup = 'A+' | 'A−' | 'B+' | 'B−' | 'AB+' | 'AB−' | 'O+' | 'O−'
export type UserTypeKey = 'public' | 'hospital' | 'organization' | 'admin'

export const USER_TYPES: { key: UserTypeKey; label: string; labelEn: string }[] = [
  { key: 'public', label: 'Public User', labelEn: 'Donor / Receiver' },
  { key: 'hospital', label: 'Hospital', labelEn: 'Hospital Page' },
  { key: 'organization', label: 'Organization', labelEn: 'Organization Page' },
  { key: 'admin', label: 'Admin', labelEn: 'রক্তবন্ধন Official' },
]

export const ANTI_BROKER = 'রক্তের জন্য কখনো টাকা দেবেন না'
export const DONATION_INTERVAL_DAYS = 120
export const ME = 'me'

export interface Person {
  id: string
  name: string
  bloodGroup: BloodGroup
  area: string
  verified: boolean
  /** masked phone only */
  phone: string
  email: string
  /** দিন আগে শেষ রক্ত দিয়েছেন; null = কখনো দেননি */
  lastDonationDaysAgo: number | null
  donations: number
  joined: string
  hue: number
  about: string
}

export const people: Person[] = [
  { id: ME, name: 'ডেমো ইউজার (আপনি)', bloodGroup: 'O+', area: 'মিরপুর, ঢাকা', verified: true, phone: '01XXX-XXX678', email: 'demo.user@example.com', lastDonationDaysAgo: 45, donations: 4, joined: 'জানুয়ারি ২০২৫', hue: 0, about: 'নিয়মিত রক্তদাতা। জরুরি প্রয়োজনে সাড়া দিতে পছন্দ করি।' },
  { id: 'u1', name: 'ডেমো রাকিব', bloodGroup: 'A+', area: 'ধানমন্ডি, ঢাকা', verified: true, phone: '01XXX-XXX214', email: 'demo.rakib@example.com', lastDonationDaysAgo: 130, donations: 7, joined: 'মার্চ ২০২৫', hue: 210, about: 'A+ রক্তদাতা, ঢাকার ভেতরে যেকোনো হাসপাতালে যেতে পারি।' },
  { id: 'u2', name: 'ডেমো সাদিয়া', bloodGroup: 'B+', area: 'উত্তরা, ঢাকা', verified: false, phone: '01XXX-XXX905', email: 'demo.sadia@example.com', lastDonationDaysAgo: null, donations: 0, joined: 'জুলাই ২০২৬', hue: 320, about: 'প্রথমবার রক্ত দিতে আগ্রহী।' },
  { id: 'u3', name: 'ডেমো তানভীর', bloodGroup: 'O−', area: 'মোহাম্মদপুর, ঢাকা', verified: true, phone: '01XXX-XXX331', email: 'demo.tanvir@example.com', lastDonationDaysAgo: 150, donations: 11, joined: 'ফেব্রুয়ারি ২০২৫', hue: 150, about: 'O− বিরল গ্রুপ, জরুরি ডাকে সাড়া দিই।' },
  { id: 'u4', name: 'ডেমো নাফিসা', bloodGroup: 'AB+', area: 'বাড্ডা, ঢাকা', verified: true, phone: '01XXX-XXX742', email: 'demo.nafisa@example.com', lastDonationDaysAgo: 90, donations: 3, joined: 'এপ্রিল ২০২৫', hue: 40, about: 'বিশ্ববিদ্যালয়ের রক্তদান ক্লাবের সদস্য।' },
  { id: 'u5', name: 'ডেমো ইমরান', bloodGroup: 'O+', area: 'সাভার, ঢাকা', verified: false, phone: '01XXX-XXX118', email: 'demo.imran@example.com', lastDonationDaysAgo: 200, donations: 2, joined: 'আগস্ট ২০২৫', hue: 260, about: 'সাভার এলাকায় রক্ত দিতে পারি।' },
  { id: 'u6', name: 'ডেমো মিম', bloodGroup: 'B−', area: 'খিলগাঁও, ঢাকা', verified: true, phone: '01XXX-XXX560', email: 'demo.mim@example.com', lastDonationDaysAgo: 60, donations: 5, joined: 'মে ২০২৫', hue: 190, about: 'B− রক্তদাতা।' },
  { id: 'u7', name: 'ডেমো শুভ', bloodGroup: 'A−', area: 'যাত্রাবাড়ী, ঢাকা', verified: false, phone: '01XXX-XXX427', email: 'demo.shuvo@example.com', lastDonationDaysAgo: 125, donations: 1, joined: 'নভেম্বর ২০২৫', hue: 20, about: 'A− রক্তদাতা।' },
  { id: 'u8', name: 'ডেমো ফারহানা', bloodGroup: 'AB−', area: 'গুলশান, ঢাকা', verified: true, phone: '01XXX-XXX889', email: 'demo.farhana@example.com', lastDonationDaysAgo: null, donations: 0, joined: 'অক্টোবর ২০২৬', hue: 280, about: 'রক্তদানে উৎসাহী।' },
  { id: 'u9', name: 'ডেমো জয়', bloodGroup: 'B+', area: 'বনানী, ঢাকা', verified: false, phone: '01XXX-XXX036', email: 'demo.joy@example.com', lastDonationDaysAgo: 170, donations: 6, joined: 'জুন ২০২৫', hue: 100, about: 'স্বেচ্ছাসেবী রক্তদাতা।' },
  { id: 'u10', name: 'ডেমো তানিয়া', bloodGroup: 'O+', area: 'মিরপুর, ঢাকা', verified: true, phone: '01XXX-XXX651', email: 'demo.tania@example.com', lastDonationDaysAgo: 140, donations: 8, joined: 'মার্চ ২০২৫', hue: 340, about: 'মিরপুর এলাকার রক্তদাতা।' },
  { id: 'u11', name: 'ডেমো আরিফ', bloodGroup: 'A+', area: 'রামপুরা, ঢাকা', verified: false, phone: '01XXX-XXX293', email: 'demo.arif@example.com', lastDonationDaysAgo: 100, donations: 2, joined: 'সেপ্টেম্বর ২০২৫', hue: 230, about: 'রক্তদাতা।' },
]

export function donationStatus(p: Person): { eligible: boolean; text: string; daysLeft: number } {
  if (p.lastDonationDaysAgo === null || p.lastDonationDaysAgo >= DONATION_INTERVAL_DAYS) {
    return { eligible: true, text: 'এখন রক্ত দিতে পারবেন', daysLeft: 0 }
  }
  const left = DONATION_INTERVAL_DAYS - p.lastDonationDaysAgo
  return { eligible: false, text: `আবার দিতে পারবেন ${bn(left)} দিন পর`, daysLeft: left }
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']
export function bn(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)])
}

export type Relation = 'friend' | 'incoming' | 'outgoing' | 'suggestion' | 'none' | 'removed'

export const initialRelations: Record<string, Relation> = {
  u1: 'friend',
  u3: 'friend',
  u4: 'friend',
  u10: 'friend',
  u2: 'incoming',
  u6: 'incoming',
  u9: 'incoming',
  u5: 'suggestion',
  u7: 'suggestion',
  u8: 'suggestion',
  u11: 'outgoing',
}

export const mutualFriends: Record<string, number> = { u1: 5, u2: 3, u3: 8, u4: 2, u5: 1, u6: 4, u7: 0, u8: 2, u9: 6, u10: 7, u11: 3 }

export interface Contact {
  id: string
  name: string
  phone: string
  joinedUserId: string | null
}
export const contacts: Contact[] = [
  { id: 'c1', name: 'ডেমো রাকিব', phone: '01XXX-XXX214', joinedUserId: 'u1' },
  { id: 'c2', name: 'ডেমো তানিয়া', phone: '01XXX-XXX651', joinedUserId: 'u10' },
  { id: 'c3', name: 'ডেমো কাকা', phone: '01XXX-XXX777', joinedUserId: null },
  { id: 'c4', name: 'ডেমো নাফিসা', phone: '01XXX-XXX742', joinedUserId: 'u4' },
  { id: 'c5', name: 'ডেমো ভাই', phone: '01XXX-XXX410', joinedUserId: null },
]

export type PageKind = 'hospital' | 'organization'
export interface OrgPage {
  id: string
  kind: PageKind
  name: string
  area: string
  verified: boolean
  followers: number
  hue: number
}
export const orgPages: OrgPage[] = [
  { id: 'h1', kind: 'hospital', name: 'ডেমো মেডিকেল কলেজ হাসপাতাল', area: 'শাহবাগ, ঢাকা', verified: true, followers: 1240, hue: 200 },
  { id: 'h2', kind: 'hospital', name: 'ডেমো জেনারেল হাসপাতাল', area: 'মিরপুর, ঢাকা', verified: true, followers: 860, hue: 180 },
  { id: 'h3', kind: 'hospital', name: 'ডেমো সিটি হাসপাতাল', area: 'ধানমন্ডি, ঢাকা', verified: false, followers: 120, hue: 220 },
  { id: 'o1', kind: 'organization', name: 'ডেমো রক্তদান ক্লাব', area: 'ঢাকা', verified: true, followers: 2100, hue: 0 },
  { id: 'o2', kind: 'organization', name: 'ডেমো ভলান্টিয়ার সংগঠন', area: 'সাভার, ঢাকা', verified: true, followers: 640, hue: 30 },
]
export const initialFollowing: string[] = ['h1', 'o1']

export interface Campaign {
  id: string
  title: string
  organizer: string
  date: string
  area: string
}
export const campaigns: Campaign[] = [
  { id: 'cp1', title: 'শীতকালীন রক্তদান ক্যাম্প', organizer: 'ডেমো রক্তদান ক্লাব', date: '২৭ ডিসেম্বর ২০২৬', area: 'মিরপুর, ঢাকা' },
  { id: 'cp2', title: 'বিশ্ববিদ্যালয় রক্তদান সপ্তাহ', organizer: 'ডেমো ভলান্টিয়ার সংগঠন', date: '৩ জানুয়ারি ২০২৭', area: 'সাভার, ঢাকা' },
  { id: 'cp3', title: 'জরুরি O− রক্ত সংগ্রহ অভিযান', organizer: 'ডেমো মেডিকেল কলেজ হাসপাতাল', date: '৫ জানুয়ারি ২০২৭', area: 'শাহবাগ, ঢাকা' },
  { id: 'cp4', title: 'বর্ষবরণ রক্তদান ক্যাম্প', organizer: 'ডেমো রক্তদান ক্লাব', date: '১০ জানুয়ারি ২০২৭', area: 'ধানমন্ডি, ঢাকা' },
]

export interface Comment {
  id: string
  authorId: string
  text: string
  time: string
  likes?: number
  liked?: boolean
  edited?: boolean
  replies?: Comment[]
  myReaction?: ReactionKey | null
}

export type ReactionKey = 'like' | 'love' | 'care' | 'wow' | 'sad'

export interface RequestInfo {
  code: string
  bloodGroup: BloodGroup
  units: number
  hospital: string
  area: string
  neededBy: string
  urgency: 'জরুরি' | 'সাধারণ'
  patientNote: string
  contact: string
}
export interface DonationInfo {
  hospital: string
  date: string
  bloodGroup: BloodGroup
  verifiedByHospital: boolean
  requestCode?: string
}

export type PostKind = 'request' | 'donation'
export interface Post {
  id: string
  kind: PostKind
  authorType: 'person' | 'page'
  authorId: string
  time: string
  text: string
  audience: 'Public' | 'Friends'
  request?: RequestInfo
  donation?: DonationInfo
  sharedFromId?: string
  sharedById?: string
  /** share করার সময় নিজের লেখা কথা */
  shareText?: string
  reactions: number
  reacted: boolean
  comments: Comment[]
  shares: number
  hidden?: boolean
  saved?: boolean
  edited?: boolean
  willingDonorIds: string[]
  myReaction?: ReactionKey | null
}

export const initialPosts: Post[] = [
  {
    id: 'p1', kind: 'request', authorType: 'page', authorId: 'h1', time: '২০ মিনিট আগে', audience: 'Public',
    text: 'জরুরি রক্তের প্রয়োজন। আগ্রহী রক্তদাতারা "রক্ত দিতে চাই" চাপুন।',
    request: { code: 'REQ-DMCH-2026-1042', bloodGroup: 'O−', units: 2, hospital: 'ডেমো মেডিকেল কলেজ হাসপাতাল', area: 'শাহবাগ, ঢাকা', neededBy: 'আজ রাত ১০টার মধ্যে', urgency: 'জরুরি', patientNote: 'অপারেশনের জন্য', contact: '01XXX-XXX900' },
    reactions: 24, reacted: false, comments: [{ id: 'cm1', authorId: 'u3', text: 'আমি যেতে পারব, ইনশাআল্লাহ।', time: '১০ মিনিট আগে' }], shares: 9, willingDonorIds: [],
  },
  {
    id: 'p2', kind: 'donation', authorType: 'person', authorId: 'u1', time: '১ ঘণ্টা আগে', audience: 'Friends',
    text: 'আজ রক্ত দিলাম। আপনিও সুযোগ পেলে রক্ত দিন।',
    donation: { hospital: 'ডেমো জেনারেল হাসপাতাল', date: '২৩ ডিসেম্বর ২০২৬', bloodGroup: 'A+', verifiedByHospital: true },
    reactions: 38, reacted: false, comments: [{ id: 'cm2', authorId: 'u4', text: 'মাশাআল্লাহ, অভিনন্দন!', time: '৪৫ মিনিট আগে' }], shares: 3, willingDonorIds: [],
  },
  {
    id: 'p3', kind: 'request', authorType: 'person', authorId: 'u4', time: '৩ ঘণ্টা আগে', audience: 'Public',
    text: 'একজন রোগীর জন্য B+ রক্ত দরকার। পরিচিত কেউ থাকলে জানান।',
    request: { code: 'REQ-DMCH-2026-1039', bloodGroup: 'B+', units: 1, hospital: 'ডেমো সিটি হাসপাতাল', area: 'ধানমন্ডি, ঢাকা', neededBy: 'কাল সকাল', urgency: 'সাধারণ', patientNote: 'থ্যালাসেমিয়া রোগীর নিয়মিত রক্ত', contact: '01XXX-XXX742' },
    reactions: 12, reacted: false, comments: [], shares: 5, willingDonorIds: [],
  },
  {
    id: 'p4', kind: 'donation', authorType: 'person', authorId: 'u3', time: 'গতকাল', audience: 'Public',
    text: 'O− রক্ত দিয়ে একজন রোগীকে সাহায্য করতে পেরে ভালো লাগছে।',
    donation: { hospital: 'ডেমো মেডিকেল কলেজ হাসপাতাল', date: '২২ ডিসেম্বর ২০২৬', bloodGroup: 'O−', verifiedByHospital: true, requestCode: 'REQ-DMCH-2026-1031' },
    reactions: 51, reacted: false, comments: [{ id: 'cm3', authorId: 'u1', text: 'অসাধারণ!', time: 'গতকাল' }], shares: 6, willingDonorIds: [],
  },
  {
    id: 'p5', kind: 'request', authorType: 'page', authorId: 'h2', time: '৫ ঘণ্টা আগে', audience: 'Public',
    text: 'A+ রক্তের প্রয়োজন।',
    request: { code: 'REQ-DMCH-2026-1040', bloodGroup: 'A+', units: 3, hospital: 'ডেমো জেনারেল হাসপাতাল', area: 'মিরপুর, ঢাকা', neededBy: '২৫ ডিসেম্বর', urgency: 'সাধারণ', patientNote: 'অস্ত্রোপচার', contact: '01XXX-XXX811' },
    reactions: 8, reacted: false, comments: [], shares: 2, willingDonorIds: [],
  },
  {
    id: 'p6', kind: 'request', authorType: 'person', authorId: ME, time: '২ দিন আগে', audience: 'Public',
    text: 'আমার এক আত্মীয়ের জন্য O+ রক্ত লাগবে।',
    request: { code: 'REQ-DMCH-2026-1028', bloodGroup: 'O+', units: 1, hospital: 'ডেমো জেনারেল হাসপাতাল', area: 'মিরপুর, ঢাকা', neededBy: '২৪ ডিসেম্বর', urgency: 'সাধারণ', patientNote: 'রক্তস্বল্পতা', contact: '01XXX-XXX678' },
    reactions: 6, reacted: false, comments: [], shares: 1, willingDonorIds: ['u10'],
  },
  {
    id: 'p7', kind: 'donation', authorType: 'person', authorId: ME, time: '৪৫ দিন আগে', audience: 'Friends',
    text: 'আজ আমার ৪র্থ বারের মতো রক্ত দিলাম।',
    donation: { hospital: 'ডেমো মেডিকেল কলেজ হাসপাতাল', date: '৮ নভেম্বর ২০২৬', bloodGroup: 'O+', verifiedByHospital: true },
    reactions: 30, reacted: false, comments: [], shares: 2, willingDonorIds: [],
  },
]

export interface Story {
  id: string
  authorId: string
  authorType: 'person' | 'page'
  kind: PostKind
  title: string
  subtitle: string
  bloodGroup: BloodGroup
  postId?: string
  time: string
  seen: boolean
}
export const initialStories: Story[] = [
  { id: 's1', authorId: 'h1', authorType: 'page', kind: 'request', title: 'জরুরি O− রক্ত দরকার', subtitle: 'ডেমো মেডিকেল কলেজ হাসপাতাল', bloodGroup: 'O−', postId: 'p1', time: '২০ মিনিট আগে', seen: false },
  { id: 's2', authorId: 'u1', authorType: 'person', kind: 'donation', title: 'রক্ত দিয়েছেন', subtitle: 'ডেমো জেনারেল হাসপাতাল', bloodGroup: 'A+', postId: 'p2', time: '১ ঘণ্টা আগে', seen: false },
  { id: 's3', authorId: 'u4', authorType: 'person', kind: 'request', title: 'B+ রক্ত দরকার', subtitle: 'ডেমো সিটি হাসপাতাল', bloodGroup: 'B+', postId: 'p3', time: '৩ ঘণ্টা আগে', seen: false },
  { id: 's4', authorId: 'u3', authorType: 'person', kind: 'donation', title: 'O− রক্ত দিয়েছেন', subtitle: 'ডেমো মেডিকেল কলেজ হাসপাতাল', bloodGroup: 'O−', postId: 'p4', time: 'গতকাল', seen: true },
  { id: 's5', authorId: 'h2', authorType: 'page', kind: 'request', title: 'A+ রক্ত দরকার', subtitle: 'ডেমো জেনারেল হাসপাতাল', bloodGroup: 'A+', postId: 'p5', time: '৫ ঘণ্টা আগে', seen: true },
]

/** সফল donation-এর পর নিজের profile-এ অপেক্ষমাণ draft — donor নিজে post করবেন */
export interface DonationDraft {
  id: string
  hospital: string
  date: string
  bloodGroup: BloodGroup
  requestCode: string
}
export const initialDrafts: DonationDraft[] = [
  { id: 'd1', hospital: 'ডেমো জেনারেল হাসপাতাল', date: '২২ ডিসেম্বর ২০২৬', bloodGroup: 'O+', requestCode: 'REQ-DMCH-2026-1033' },
]

export type ChatKind = 'request' | 'page' | 'normal'
export interface ChatMessage {
  id: string
  fromMe: boolean
  text: string
  time: string
  /** ছবি (data URL, শুধু memory-তে) */
  image?: string
  reaction?: string
  replyTo?: { text: string; mine: boolean }
  unsent?: boolean
  /** নিজের পাঠানো message অন্য পক্ষ দেখেছে কি না (DEMO) */
  seen?: boolean
  storyReply?: boolean
}
export interface Chat {
  archived?: boolean
  id: string
  kind: ChatKind
  withType: 'person' | 'page'
  withId: string
  requestCode?: string
  requestPostId?: string
  messageRequest: boolean
  muted: boolean
  unread: number
  messages: ChatMessage[]
  blocked?: boolean
}
export const initialChats: Chat[] = [
  { id: 'ch1', kind: 'request', withType: 'page', withId: 'h1', requestCode: 'REQ-DMCH-2026-1042', requestPostId: 'p1', messageRequest: false, muted: false, unread: 1,
    messages: [
      { id: 'm1', fromMe: true, text: 'REQ-DMCH-2026-1042 request-এ আমি রক্ত দিতে চাই।', time: '১৫ মিনিট আগে' },
      { id: 'm2', fromMe: false, text: 'ধন্যবাদ! আগামীকাল সকাল ১০টায় blood bank-এ আসতে পারবেন?', time: '১২ মিনিট আগে' },
    ] },
  { id: 'ch2', kind: 'request', withType: 'person', withId: 'u4', requestCode: 'REQ-DMCH-2026-1039', requestPostId: 'p3', messageRequest: false, muted: false, unread: 0,
    messages: [
      { id: 'm3', fromMe: false, text: 'B+ রক্তের request-টা দেখেছেন? কেউ দিতে পারলে জানাবেন।', time: '২ ঘণ্টা আগে' },
      { id: 'm4', fromMe: true, text: 'আমার পরিচিত একজনকে জানিয়েছি।', time: '১ ঘণ্টা আগে' },
    ] },
  { id: 'ch3', kind: 'normal', withType: 'person', withId: 'u1', messageRequest: false, muted: false, unread: 0,
    messages: [
      { id: 'm5', fromMe: false, text: 'ক্যাম্পে যাবেন নাকি ২৭ তারিখ?', time: 'গতকাল' },
      { id: 'm6', fromMe: true, text: 'হ্যাঁ, যেতে পারি।', time: 'গতকাল' },
    ] },
  { id: 'ch4', kind: 'page', withType: 'page', withId: 'o1', messageRequest: false, muted: false, unread: 2,
    messages: [
      { id: 'm7', fromMe: false, text: 'শীতকালীন রক্তদান ক্যাম্পে আপনাকে আমন্ত্রণ জানাচ্ছি।', time: '৩ ঘণ্টা আগে' },
    ] },
  { id: 'ch5', kind: 'page', withType: 'page', withId: 'h2', messageRequest: false, muted: false, unread: 0,
    messages: [
      { id: 'm8', fromMe: true, text: 'রক্তদানের সময়সূচি জানতে চাই।', time: '৪ দিন আগে' },
      { id: 'm9', fromMe: false, text: 'প্রতিদিন সকাল ৯টা থেকে বিকাল ৪টা পর্যন্ত।', time: '৪ দিন আগে' },
    ] },
  { id: 'ch6', kind: 'normal', withType: 'person', withId: 'u5', messageRequest: true, muted: false, unread: 1,
    messages: [
      { id: 'm10', fromMe: false, text: 'আসসালামু আলাইকুম, আপনি কি রক্তদাতা?', time: '৫ ঘণ্টা আগে' },
    ] },
  { id: 'ch7', kind: 'request', withType: 'person', withId: 'u9', requestCode: 'REQ-DMCH-2026-1028', requestPostId: 'p6', messageRequest: true, muted: false, unread: 1,
    messages: [
      { id: 'm11', fromMe: false, text: 'আপনার request-এ রক্ত দিতে চাই।', time: '১ দিন আগে' },
    ] },
]

export type NotifKind = 'request' | 'social'
export interface Notification {
  id: string
  kind: NotifKind
  text: string
  time: string
  read: boolean
  link?: string
}
export const initialNotifications: Notification[] = [
  { id: 'n1', kind: 'request', text: 'আপনার এলাকায় জরুরি O− রক্তের request এসেছে (REQ-DMCH-2026-1042)।', time: '২০ মিনিট আগে', read: false, link: '/social-preview/public#post-p1' },
  { id: 'n2', kind: 'social', text: 'ডেমো সাদিয়া আপনাকে friend request পাঠিয়েছেন।', time: '১ ঘণ্টা আগে', read: false, link: '/social-preview/public/friends?section=requests' },
  { id: 'n3', kind: 'social', text: 'ডেমো রাকিব আপনার donation post-এ react করেছেন।', time: '২ ঘণ্টা আগে', read: false, link: '/social-preview/public/profile' },
  { id: 'n4', kind: 'request', text: 'আপনার রক্তদান হাসপাতাল confirm করেছে। Donation post-এর draft প্রস্তুত।', time: 'গতকাল', read: true, link: '/social-preview/public/profile' },
  { id: 'n5', kind: 'social', text: 'ডেমো তানভীর আপনার post-এ comment করেছেন।', time: 'গতকাল', read: true },
  { id: 'n6', kind: 'request', text: 'ডেমো নাফিসা আপনার request REQ-DMCH-2026-1028 share করেছেন।', time: '২ দিন আগে', read: true },
  { id: 'n7', kind: 'social', text: 'ডেমো রক্তদান ক্লাব নতুন ক্যাম্পের খবর দিয়েছে।', time: '৩ দিন আগে', read: true },
]

export const badges = [
  { id: 'b1', label: 'নিয়মিত রক্তদাতা', detail: '৩+ বার রক্তদান' },
  { id: 'b2', label: 'যাচাইকৃত পরিচয়', detail: 'NID যাচাই সম্পন্ন' },
  { id: 'b3', label: 'জরুরি সাড়াদাতা', detail: 'জরুরি request-এ রক্তদান' },
]
