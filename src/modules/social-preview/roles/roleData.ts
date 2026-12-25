// Hospital / Organization / Admin preview — DEMO data only. No backend, no database, no API calls.
// সব নাম কাল্পনিক (demo)। Phone নম্বর সবসময় masked: 01XXX-XXX678
import type { BloodGroup } from '../demoData'

export type RoleKey = 'hospital' | 'organization' | 'admin'

export interface RPerson { id: string; name: string; bloodGroup: BloodGroup; area: string; phone: string; verified: boolean; hue: number; lastDonationDaysAgo: number | null }
export const rpeople: RPerson[] = [
  { id: 'me', name: 'ডেমো ইউজার (আপনি)', bloodGroup: 'O+', area: 'মিরপুর, ঢাকা', phone: '01XXX-XXX678', verified: true, hue: 0, lastDonationDaysAgo: 45 },
  { id: 'u1', name: 'ডেমো রাকিব', bloodGroup: 'A+', area: 'ধানমন্ডি, ঢাকা', phone: '01XXX-XXX214', verified: true, hue: 210, lastDonationDaysAgo: 130 },
  { id: 'u2', name: 'ডেমো সাদিয়া', bloodGroup: 'B+', area: 'উত্তরা, ঢাকা', phone: '01XXX-XXX905', verified: false, hue: 320, lastDonationDaysAgo: null },
  { id: 'u3', name: 'ডেমো তানভীর', bloodGroup: 'O−', area: 'মোহাম্মদপুর, ঢাকা', phone: '01XXX-XXX331', verified: true, hue: 150, lastDonationDaysAgo: 150 },
  { id: 'u4', name: 'ডেমো নাফিসা', bloodGroup: 'AB+', area: 'বাড্ডা, ঢাকা', phone: '01XXX-XXX742', verified: true, hue: 40, lastDonationDaysAgo: 90 },
  { id: 'u5', name: 'ডেমো ইমরান', bloodGroup: 'O+', area: 'সাভার, ঢাকা', phone: '01XXX-XXX118', verified: false, hue: 260, lastDonationDaysAgo: 200 },
  { id: 'u6', name: 'ডেমো মিম', bloodGroup: 'B−', area: 'খিলগাঁও, ঢাকা', phone: '01XXX-XXX560', verified: true, hue: 190, lastDonationDaysAgo: 60 },
  { id: 'u7', name: 'ডেমো শুভ', bloodGroup: 'A−', area: 'যাত্রাবাড়ী, ঢাকা', phone: '01XXX-XXX427', verified: false, hue: 20, lastDonationDaysAgo: 125 },
  { id: 'u9', name: 'ডেমো জয়', bloodGroup: 'B+', area: 'বনানী, ঢাকা', phone: '01XXX-XXX036', verified: false, hue: 100, lastDonationDaysAgo: 170 },
  { id: 'u10', name: 'ডেমো তানিয়া', bloodGroup: 'O+', area: 'মিরপুর, ঢাকা', phone: '01XXX-XXX651', verified: true, hue: 340, lastDonationDaysAgo: 140 },
]

export interface RPage { id: string; kind: 'hospital' | 'organization'; name: string; area: string; verified: boolean }
export const rpages: RPage[] = [
  { id: 'h1', kind: 'hospital', name: 'ডেমো মেডিকেল কলেজ হাসপাতাল', area: 'শাহবাগ, ঢাকা', verified: true },
  { id: 'h2', kind: 'hospital', name: 'ডেমো জেনারেল হাসপাতাল', area: 'মিরপুর, ঢাকা', verified: true },
  { id: 'h3', kind: 'hospital', name: 'ডেমো সিটি হাসপাতাল', area: 'ধানমন্ডি, ঢাকা', verified: false },
  { id: 'h4', kind: 'hospital', name: 'ডেমো পপুলার হাসপাতাল', area: 'উত্তরা, ঢাকা', verified: true },
  { id: 'o1', kind: 'organization', name: 'ডেমো রক্তদান ক্লাব', area: 'ঢাকা', verified: true },
  { id: 'o2', kind: 'organization', name: 'ডেমো ভলান্টিয়ার সংগঠন', area: 'সাভার, ঢাকা', verified: true },
  { id: 'o3', kind: 'organization', name: 'ডেমো বিশ্ববিদ্যালয় রক্তদান গ্রুপ', area: 'ঢাকা', verified: true },
  { id: 'o4', kind: 'organization', name: 'ডেমো তরুণ স্বেচ্ছাসেবী দল', area: 'গাজীপুর', verified: false },
]
export const HOSPITAL_SELF = 'h1'
export const ORG_SELF = 'o1'
export const ADMIN_NAME = 'রক্তবন্ধন Official'

/* ---------------- Posts ---------------- */
export type RPostKind = 'verified_request' | 'request' | 'donation' | 'normal' | 'camp' | 'awareness' | 'announcement' | 'emergency'
export interface RComment { id: string; author: string; text: string; time: string; mine?: boolean; likes?: number; liked?: boolean; edited?: boolean; replies?: RComment[]; myReaction?: ReactionKey | null }
export interface RResponder { personId: string; status: 'waiting' | 'confirmed' | 'declined'; time: string }
export interface RRequest { code: string; bloodGroup: BloodGroup; units: number; neededBy: string; urgency: 'জরুরি' | 'সাধারণ'; hospitalId: string; status: 'open' | 'fulfilled' }
export interface RPost {
  id: string
  kind: RPostKind
  authorType: 'person' | 'page' | 'admin'
  authorId: string
  time: string
  text: string
  request?: RRequest
  donation?: { hospital: string; bloodGroup: BloodGroup; date: string }
  camp?: { title: string; date: string; area: string }
  boostedFromId?: string
  boostedBy?: string
  /** Hospital/Admin share: শেয়ারকারীর নিজের লেখা */
  sharedBy?: string
  sharedFromId?: string
  shareText?: string
  reactions: number
  comments: RComment[]
  shares: number
  responders?: RResponder[]
  removed?: boolean
  audience?: string
  myReaction?: ReactionKey | null
  saved?: boolean
  hidden?: boolean
  edited?: boolean
}

export type ReactionKey = 'like' | 'love' | 'care' | 'wow' | 'sad'

export const initialRolePosts: RPost[] = [
  { id: 'rp1', kind: 'verified_request', authorType: 'page', authorId: 'h1', time: '২০ মিনিট আগে', text: 'জরুরি রক্তের প্রয়োজন। আগ্রহী রক্তদাতারা "রক্ত দিতে চাই" চাপুন।',
    request: { code: 'REQ-DMCH-2026-1042', bloodGroup: 'O−', units: 2, neededBy: 'আজ রাত ১০টার মধ্যে', urgency: 'জরুরি', hospitalId: 'h1', status: 'open' },
    reactions: 24, comments: [{ id: 'rc1', author: 'ডেমো তানভীর', text: 'আমি যেতে পারব, ইনশাআল্লাহ।', time: '১০ মিনিট আগে' }], shares: 9,
    responders: [{ personId: 'u3', status: 'waiting', time: '১৫ মিনিট আগে' }, { personId: 'me', status: 'waiting', time: '১২ মিনিট আগে' }] },
  { id: 'rp2', kind: 'donation', authorType: 'person', authorId: 'u1', time: '১ ঘণ্টা আগে', text: 'আজ রক্ত দিলাম। আপনিও সুযোগ পেলে রক্ত দিন।',
    donation: { hospital: 'ডেমো জেনারেল হাসপাতাল', bloodGroup: 'A+', date: '২৩ ডিসেম্বর ২০২৬' }, reactions: 38, comments: [], shares: 3 },
  { id: 'rp3', kind: 'request', authorType: 'person', authorId: 'u4', time: '৩ ঘণ্টা আগে', text: 'একজন রোগীর জন্য B+ রক্ত দরকার। পরিচিত কেউ থাকলে জানান।',
    request: { code: 'REQ-DMCH-2026-1039', bloodGroup: 'B+', units: 1, neededBy: 'কাল সকাল', urgency: 'সাধারণ', hospitalId: 'h3', status: 'open' }, reactions: 12, comments: [], shares: 5, responders: [] },
  { id: 'rp4', kind: 'camp', authorType: 'page', authorId: 'o1', time: '৪ ঘণ্টা আগে', text: 'শীতকালীন রক্তদান ক্যাম্পে সবাইকে আমন্ত্রণ।',
    camp: { title: 'শীতকালীন রক্তদান ক্যাম্প', date: '২৭ ডিসেম্বর ২০২৬', area: 'মিরপুর, ঢাকা' }, reactions: 45, comments: [], shares: 11 },
  { id: 'rp5', kind: 'verified_request', authorType: 'page', authorId: 'h2', time: '৫ ঘণ্টা আগে', text: 'A+ রক্তের প্রয়োজন।',
    request: { code: 'REQ-DMCH-2026-1040', bloodGroup: 'A+', units: 3, neededBy: '২৫ ডিসেম্বর', urgency: 'সাধারণ', hospitalId: 'h2', status: 'open' }, reactions: 8, comments: [], shares: 2, responders: [{ personId: 'u1', status: 'waiting', time: '৪ ঘণ্টা আগে' }] },
  { id: 'rp6', kind: 'awareness', authorType: 'page', authorId: 'o1', time: 'গতকাল', text: 'রক্তদানের আগে পর্যাপ্ত ঘুম ও পানি পান করুন। রক্তদান নিরাপদ ও বিনামূল্যে।', reactions: 60, comments: [], shares: 14 },
  { id: 'rp7', kind: 'donation', authorType: 'person', authorId: 'u3', time: 'গতকাল', text: 'O− রক্ত দিয়ে একজন রোগীকে সাহায্য করতে পেরে ভালো লাগছে।',
    donation: { hospital: 'ডেমো মেডিকেল কলেজ হাসপাতাল', bloodGroup: 'O−', date: '২২ ডিসেম্বর ২০২৬' }, reactions: 51, comments: [], shares: 6 },
  { id: 'rp8', kind: 'normal', authorType: 'page', authorId: 'h1', time: '২ দিন আগে', text: 'আমাদের blood bank এখন প্রতিদিন সকাল ৮টা থেকে রাত ৮টা পর্যন্ত খোলা থাকে। রক্ত দেওয়ার আগে অনুগ্রহ করে হাসপাতালের নির্ধারিত নিয়ম মেনে চলুন: পর্যাপ্ত ঘুম ও পানি পান করুন, খালি পেটে আসবেন না, এবং সাথে একটি পরিচয়পত্র রাখুন। রক্তদানের পর কিছুক্ষণ বিশ্রাম নিন। কোনো প্রশ্ন থাকলে আমাদের Page-এ message করতে পারেন। রক্তদান সম্পূর্ণ বিনামূল্যে। (DEMO post — See more দেখানোর জন্য লম্বা লেখা)', reactions: 19, comments: [], shares: 1 },
  { id: 'rp9', kind: 'announcement', authorType: 'admin', authorId: 'admin', time: '৩ দিন আগে', text: 'সতর্কতা: রক্তের বিনিময়ে কেউ টাকা চাইলে সাথে সাথে Report করুন। রক্তদান সম্পূর্ণ বিনামূল্যে।', reactions: 120, comments: [], shares: 40 },
  { id: 'rp10', kind: 'request', authorType: 'person', authorId: 'u5', time: '৩ দিন আগে', text: 'O+ রক্ত লাগবে, যোগাযোগ করলে খরচ দেওয়া হবে — টাকার ব্যবস্থা আছে।',
    request: { code: 'REQ-DMCH-2026-1025', bloodGroup: 'O+', units: 1, neededBy: 'যত দ্রুত সম্ভব', urgency: 'সাধারণ', hospitalId: 'h2', status: 'open' }, reactions: 2, comments: [], shares: 0, responders: [] },
]

export interface RStory { id: string; authorType: 'person' | 'page' | 'admin'; authorId: string; kind: RPostKind; title: string; bloodGroup?: BloodGroup; time: string }
export const initialRoleStories: RStory[] = [
  { id: 'rs1', authorType: 'page', authorId: 'h1', kind: 'verified_request', title: 'জরুরি O− রক্ত দরকার', bloodGroup: 'O−', time: '২০ মিনিট আগে' },
  { id: 'rs2', authorType: 'person', authorId: 'u1', kind: 'donation', title: 'রক্ত দিয়েছেন', bloodGroup: 'A+', time: '১ ঘণ্টা আগে' },
  { id: 'rs3', authorType: 'page', authorId: 'o1', kind: 'camp', title: 'শীতকালীন রক্তদান ক্যাম্প', time: '৪ ঘণ্টা আগে' },
  { id: 'rs4', authorType: 'page', authorId: 'h2', kind: 'verified_request', title: 'A+ রক্ত দরকার', bloodGroup: 'A+', time: '৫ ঘণ্টা আগে' },
  { id: 'rs5', authorType: 'person', authorId: 'u3', kind: 'donation', title: 'O− রক্ত দিয়েছেন', bloodGroup: 'O−', time: 'গতকাল' },
]

/* ---------------- Hospital ---------------- */
export type StockLevel = 'পর্যাপ্ত' | 'কম' | 'জরুরি'
export const initialStock: { group: BloodGroup; level: StockLevel }[] = [
  { group: 'A+', level: 'পর্যাপ্ত' }, { group: 'A−', level: 'কম' }, { group: 'B+', level: 'পর্যাপ্ত' }, { group: 'B−', level: 'কম' },
  { group: 'AB+', level: 'পর্যাপ্ত' }, { group: 'AB−', level: 'জরুরি' }, { group: 'O+', level: 'কম' }, { group: 'O−', level: 'জরুরি' },
]
export interface Follower { id: string; type: 'person' | 'page'; refId: string; since: string }
export const hospitalFollowers: Follower[] = [
  { id: 'f1', type: 'person', refId: 'u1', since: '২ দিন আগে' },
  { id: 'f2', type: 'person', refId: 'u3', since: '৫ দিন আগে' },
  { id: 'f4', type: 'person', refId: 'u10', since: '২ সপ্তাহ আগে' },
  { id: 'f5', type: 'person', refId: 'u4', since: '৩ সপ্তাহ আগে' },
  { id: 'f6', type: 'page', refId: 'o1', since: '১ মাস আগে' },
  { id: 'f7', type: 'person', refId: 'u6', since: '১ মাস আগে' },
]
export interface Partner { id: string; pageId: string; status: 'partner' | 'pending_in' | 'pending_out' }
export const hospitalPartners: Partner[] = [
  { id: 'hp1', pageId: 'o1', status: 'partner' },
  { id: 'hp2', pageId: 'o2', status: 'partner' },
  { id: 'hp3', pageId: 'o3', status: 'pending_in' },
]
export const orgPartners: Partner[] = [
  { id: 'op1', pageId: 'h1', status: 'partner' },
  { id: 'op2', pageId: 'h2', status: 'partner' },
  { id: 'op3', pageId: 'h4', status: 'pending_out' },
]
export interface FamilyDraft { id: string; fromId: string; bloodGroup: BloodGroup; note: string; time: string; status: 'pending' | 'approved' | 'rejected' }
export const initialFamilyDrafts: FamilyDraft[] = [
  { id: 'fd1', fromId: 'u2', bloodGroup: 'B+', note: 'পরিবারের পক্ষ থেকে রক্তের অনুরোধের draft পাঠানো হয়েছে।', time: '৪০ মিনিট আগে', status: 'pending' },
  { id: 'fd2', fromId: 'u7', bloodGroup: 'A−', note: 'রোগীর স্বজন Verified Request-এর draft পাঠিয়েছেন।', time: '৩ ঘণ্টা আগে', status: 'pending' },
]
export interface RCamp { id: string; title: string; date: string; area: string; organizerId: string; partnerHospitalId: string; status: 'pending_admin' | 'published' | 'rejected'; rsvps: string[] }
export const initialCamps: RCamp[] = [
  { id: 'cp1', title: 'শীতকালীন রক্তদান ক্যাম্প', date: '২৭ ডিসেম্বর ২০২৬', area: 'মিরপুর, ঢাকা', organizerId: 'o1', partnerHospitalId: 'h1', status: 'published', rsvps: ['u1', 'u3', 'me', 'u10'] },
  { id: 'cp2', title: 'বিশ্ববিদ্যালয় রক্তদান সপ্তাহ', date: '৩ জানুয়ারি ২০২৭', area: 'সাভার, ঢাকা', organizerId: 'o2', partnerHospitalId: 'h2', status: 'published', rsvps: ['u5'] },
  { id: 'cp3', title: 'জরুরি O− রক্ত সংগ্রহ অভিযান', date: '৫ জানুয়ারি ২০২৭', area: 'শাহবাগ, ঢাকা', organizerId: 'h1', partnerHospitalId: 'h1', status: 'published', rsvps: ['u3'] },
  { id: 'cp4', title: 'বর্ষবরণ রক্তদান ক্যাম্প', date: '১০ জানুয়ারি ২০২৭', area: 'ধানমন্ডি, ঢাকা', organizerId: 'o1', partnerHospitalId: 'h1', status: 'pending_admin', rsvps: [] },
]

/* ---------------- Organization ---------------- */
export interface Member { id: string; personId: string; role: 'সদস্য' | 'স্বেচ্ছাসেবী'; consented: boolean; joined: string }
export const initialMembers: Member[] = [
  { id: 'mb1', personId: 'u1', role: 'সদস্য', consented: true, joined: 'মার্চ ২০২৫' },
  { id: 'mb2', personId: 'u3', role: 'স্বেচ্ছাসেবী', consented: true, joined: 'এপ্রিল ২০২৫' },
  { id: 'mb3', personId: 'u4', role: 'সদস্য', consented: true, joined: 'জুন ২০২৫' },
  { id: 'mb4', personId: 'u6', role: 'স্বেচ্ছাসেবী', consented: false, joined: 'আগস্ট ২০২৫' },
  { id: 'mb5', personId: 'u10', role: 'সদস্য', consented: true, joined: 'সেপ্টেম্বর ২০২৫' },
  { id: 'mb6', personId: 'me', role: 'সদস্য', consented: true, joined: 'জানুয়ারি ২০২৬' },
]
export interface Application { id: string; personId: string; type: 'সদস্য' | 'স্বেচ্ছাসেবী'; time: string }
export const initialApplications: Application[] = [
  { id: 'ap1', personId: 'u2', type: 'সদস্য', time: '২ ঘণ্টা আগে' },
  { id: 'ap2', personId: 'u9', type: 'স্বেচ্ছাসেবী', time: 'গতকাল' },
]
export const orgFollowers: Follower[] = [
  { id: 'of1', type: 'person', refId: 'u5', since: '১ দিন আগে' },
  { id: 'of2', type: 'person', refId: 'u7', since: '৪ দিন আগে' },
  { id: 'of3', type: 'person', refId: 'u2', since: '১ সপ্তাহ আগে' },
  { id: 'of4', type: 'page', refId: 'h2', since: '২ সপ্তাহ আগে' },
  { id: 'of5', type: 'person', refId: 'u9', since: '১ মাস আগে' },
]
export interface OrgGroup { id: string; name: string; type: 'এলাকা' | 'রক্তের গ্রুপ' | 'বিশ্ববিদ্যালয়'; members: number; pendingMembers: { id: string; personId: string }[]; pendingPosts: { id: string; personId: string; text: string; moneyFlag: boolean }[] }
export const initialGroups: OrgGroup[] = [
  { id: 'g1', name: 'মিরপুর রক্তদাতা গ্রুপ', type: 'এলাকা', members: 86, pendingMembers: [{ id: 'gm1', personId: 'u5' }],
    pendingPosts: [{ id: 'gp1', personId: 'u10', text: 'আগামীকাল মিরপুরে রক্তদানে কেউ যাবেন?', moneyFlag: false }] },
  { id: 'g2', name: 'O− বিরল রক্তদাতা গ্রুপ', type: 'রক্তের গ্রুপ', members: 24, pendingMembers: [{ id: 'gm2', personId: 'u7' }, { id: 'gm3', personId: 'u2' }],
    pendingPosts: [{ id: 'gp2', personId: 'u5', text: 'O− রক্ত দিলে ভালো টাকা দেওয়া হবে।', moneyFlag: true }] },
  { id: 'g3', name: 'ডেমো বিশ্ববিদ্যালয় রক্তদান গ্রুপ', type: 'বিশ্ববিদ্যালয়', members: 140, pendingMembers: [], pendingPosts: [] },
]

/* ---------------- Admin ---------------- */
export type ReportTarget = 'post' | 'profile' | 'message' | 'group'
export interface Report { id: string; target: ReportTarget; targetId?: string; subject: string; reason: string; money: boolean; severity: 1 | 2 | 3; count: number; time: string; excerpt: string; status: 'open' | 'removed' | 'dismissed' | 'restricted' }
export const initialReports: Report[] = [
  { id: 'r1', target: 'post', targetId: 'rp10', subject: 'ডেমো ইমরানের Blood Request post', reason: 'রক্তের বিনিময়ে টাকার প্রস্তাব', money: true, severity: 3, count: 4, time: '৩০ মিনিট আগে', excerpt: 'O+ রক্ত লাগবে, যোগাযোগ করলে খরচ দেওয়া হবে — টাকার ব্যবস্থা আছে।', status: 'open' },
  { id: 'r2', target: 'message', subject: 'একটি chat-এর report করা অংশ', reason: 'টাকা চেয়েছে', money: true, severity: 3, count: 2, time: '১ ঘণ্টা আগে', excerpt: 'Report করা অংশ: "রক্ত দিতে চাইলে ২০০০ টাকা দিতে হবে"', status: 'open' },
  { id: 'r3', target: 'profile', subject: 'ডেমো ভুয়া প্রোফাইল', reason: 'ভুয়া পরিচয় / প্রতারণার সন্দেহ', money: false, severity: 2, count: 3, time: '৩ ঘণ্টা আগে', excerpt: 'একই ছবি ও তথ্য দিয়ে একাধিক account।', status: 'open' },
  { id: 'r4', target: 'group', subject: 'O− বিরল রক্তদাতা গ্রুপের একটি post', reason: 'টাকার বিনিময়ে রক্ত', money: true, severity: 3, count: 1, time: '৫ ঘণ্টা আগে', excerpt: 'O− রক্ত দিলে ভালো টাকা দেওয়া হবে।', status: 'open' },
  { id: 'r5', target: 'post', subject: 'ডেমো সাদিয়ার একটি comment', reason: 'অপ্রাসঙ্গিক / spam', money: false, severity: 1, count: 1, time: 'গতকাল', excerpt: 'বারবার একই লেখা comment।', status: 'open' },
]
export interface AiFlag { id: string; type: 'money' | 'fake' | 'duplicate'; subject: string; detail: string; confidence: 'উচ্চ' | 'মাঝারি'; postId?: string; status: 'open' | 'actioned' | 'dismissed' }
export const initialAiFlags: AiFlag[] = [
  { id: 'ai1', type: 'money', subject: 'ডেমো ইমরানের Blood Request post', detail: 'লেখায় "টাকা" ও "খরচ" শব্দ পাওয়া গেছে।', confidence: 'উচ্চ', postId: 'rp10', status: 'open' },
  { id: 'ai2', type: 'fake', subject: 'ডেমো ভুয়া প্রোফাইল', detail: 'একই তথ্য দিয়ে একাধিক account খোলার লক্ষণ।', confidence: 'মাঝারি', status: 'open' },
  { id: 'ai3', type: 'duplicate', subject: 'B+ রক্তের একই request ৩ বার', detail: 'একই ব্যক্তি অল্প সময়ে একই request বারবার দিয়েছেন।', confidence: 'মাঝারি', status: 'open' },
]
export interface Verification { id: string; type: 'hospital' | 'organization' | 'nid'; name: string; submitted: string; document: string; status: 'pending' | 'approved' | 'rejected'; reason?: string }
export const initialVerifications: Verification[] = [
  { id: 'v1', type: 'hospital', name: 'ডেমো সিটি হাসপাতাল', submitted: '২১ ডিসেম্বর ২০২৬', document: 'হাসপাতাল লাইসেন্স, blood bank অনুমতিপত্র (DEMO)', status: 'pending' },
  { id: 'v2', type: 'organization', name: 'ডেমো তরুণ স্বেচ্ছাসেবী দল', submitted: '২২ ডিসেম্বর ২০২৬', document: 'সংগঠনের নিবন্ধন (DEMO)', status: 'pending' },
  { id: 'v3', type: 'nid', name: 'ডেমো সাদিয়া', submitted: '২২ ডিসেম্বর ২০২৬', document: 'NID ছবি ও OCR মিল (DEMO)', status: 'pending' },
  { id: 'v4', type: 'nid', name: 'ডেমো জয়', submitted: '২৩ ডিসেম্বর ২০২৬', document: 'জন্ম নিবন্ধন ও OCR মিল (DEMO)', status: 'pending' },
  { id: 'v5', type: 'hospital', name: 'ডেমো পপুলার হাসপাতাল', submitted: '২০ ডিসেম্বর ২০২৬', document: 'হাসপাতাল লাইসেন্স (DEMO)', status: 'pending' },
]
export interface Account { id: string; name: string; type: 'Public' | 'Hospital' | 'Organization'; verified: boolean; status: 'active' | 'restricted' }
export const initialAccounts: Account[] = [
  { id: 'ac1', name: 'ডেমো রাকিব', type: 'Public', verified: true, status: 'active' },
  { id: 'ac2', name: 'ডেমো সাদিয়া', type: 'Public', verified: false, status: 'active' },
  { id: 'ac3', name: 'ডেমো ইমরান', type: 'Public', verified: false, status: 'active' },
  { id: 'ac4', name: 'ডেমো ভুয়া প্রোফাইল', type: 'Public', verified: false, status: 'active' },
  { id: 'ac5', name: 'ডেমো মেডিকেল কলেজ হাসপাতাল', type: 'Hospital', verified: true, status: 'active' },
  { id: 'ac6', name: 'ডেমো সিটি হাসপাতাল', type: 'Hospital', verified: false, status: 'active' },
  { id: 'ac7', name: 'ডেমো রক্তদান ক্লাব', type: 'Organization', verified: true, status: 'active' },
  { id: 'ac8', name: 'ডেমো তরুণ স্বেচ্ছাসেবী দল', type: 'Organization', verified: false, status: 'active' },
]
export interface AuditEntry { id: string; actor: string; action: string; target: string; time: string }
export const initialAudit: AuditEntry[] = [
  { id: 'au1', actor: ADMIN_NAME, action: 'Verification অনুমোদন', target: 'ডেমো জেনারেল হাসপাতাল', time: '২০ ডিসেম্বর ২০২৬, ৩:১০ PM' },
  { id: 'au2', actor: ADMIN_NAME, action: 'Post সরানো (টাকার প্রস্তাব)', target: 'একটি পুরনো report', time: '২১ ডিসেম্বর ২০২৬, ১১:৪৫ AM' },
  { id: 'au3', actor: ADMIN_NAME, action: 'Camp অনুমোদন', target: 'শীতকালীন রক্তদান ক্যাম্প', time: '২২ ডিসেম্বর ২০২৬, ৫:২০ PM' },
]
export interface Announcement { id: string; kind: 'announcement' | 'rule' | 'emergency'; text: string; scope: string; time: string }
export const initialAnnouncements: Announcement[] = [
  { id: 'an1', kind: 'announcement', text: 'রক্তের বিনিময়ে কেউ টাকা চাইলে সাথে সাথে Report করুন।', scope: 'সবাই', time: '৩ দিন আগে' },
  { id: 'an2', kind: 'rule', text: 'নিয়ম হালনাগাদ: দুইবার রক্তদানের মাঝে কমপক্ষে ১২০ দিন বিরতি।', scope: 'সবাই', time: '১ সপ্তাহ আগে' },
]

/* ---------------- Messenger / Notifications per role ---------------- */
export interface RMessage { id: string; fromSelf: boolean; text: string; time: string; image?: string; reaction?: string; replyTo?: { text: string; mine: boolean }; unsent?: boolean; seen?: boolean }
export interface RChat { archived?: boolean; id: string; withType: 'person' | 'page' | 'admin'; withId: string; category: 'donor' | 'public' | 'org' | 'hospital' | 'official'; requestCode?: string; unread: number; muted: boolean; reportedOnly?: boolean; messages: RMessage[]; blocked?: boolean }
export const hospitalChats: RChat[] = [
  { id: 'hc1', withType: 'person', withId: 'u3', category: 'donor', requestCode: 'REQ-DMCH-2026-1042', unread: 1, muted: false, messages: [{ id: 'hm1', fromSelf: false, text: 'REQ-DMCH-2026-1042 request-এ আমি রক্ত দিতে চাই।', time: '১৫ মিনিট আগে' }] },
  { id: 'hc2', withType: 'person', withId: 'me', category: 'donor', requestCode: 'REQ-DMCH-2026-1042', unread: 0, muted: false, messages: [{ id: 'hm2', fromSelf: false, text: 'আমি কাল সকালে আসতে পারব।', time: '১২ মিনিট আগে' }, { id: 'hm3', fromSelf: true, text: 'ধন্যবাদ! সকাল ১০টায় blood bank-এ আসুন।', time: '১০ মিনিট আগে' }] },
  { id: 'hc3', withType: 'person', withId: 'u2', category: 'public', unread: 1, muted: false, messages: [{ id: 'hm4', fromSelf: false, text: 'Verified Request-এর draft পাঠিয়েছি, দেখবেন।', time: '৪০ মিনিট আগে' }] },
  { id: 'hc4', withType: 'page', withId: 'o1', category: 'org', unread: 0, muted: false, messages: [{ id: 'hm5', fromSelf: false, text: '২৭ তারিখের ক্যাম্পের জন্য আমাদের স্বেচ্ছাসেবীরা থাকবে।', time: 'গতকাল' }] },
  { id: 'hc5', withType: 'page', withId: 'o2', category: 'org', unread: 0, muted: false, messages: [{ id: 'hm6', fromSelf: true, text: 'O− রক্তের ঘাটতি আছে, সদস্যদের জানাতে পারবেন?', time: '২ দিন আগে' }] },
]
export const orgChats: RChat[] = [
  { id: 'oc1', withType: 'page', withId: 'h1', category: 'hospital', requestCode: 'REQ-DMCH-2026-1042', unread: 1, muted: false, messages: [{ id: 'om1', fromSelf: false, text: 'O− রক্তের ঘাটতি আছে, সদস্যদের জানাতে পারবেন?', time: '১ ঘণ্টা আগে' }] },
  { id: 'oc2', withType: 'person', withId: 'u1', category: 'public', unread: 0, muted: false, messages: [{ id: 'om2', fromSelf: false, text: 'ক্যাম্পে RSVP করেছি।', time: '৩ ঘণ্টা আগে' }] },
  { id: 'oc3', withType: 'person', withId: 'u3', category: 'donor', unread: 0, muted: false, messages: [{ id: 'om3', fromSelf: false, text: 'স্বেচ্ছাসেবী হিসেবে ক্যাম্পে সাহায্য করতে চাই।', time: 'গতকাল' }] },
  { id: 'oc4', withType: 'page', withId: 'o2', category: 'org', unread: 0, muted: false, messages: [{ id: 'om4', fromSelf: false, text: 'একসাথে একটি ক্যাম্প করা যায়?', time: '৩ দিন আগে' }] },
]
export const adminChats: RChat[] = [
  { id: 'dc1', withType: 'page', withId: 'h3', category: 'official', unread: 1, muted: false, messages: [{ id: 'dm1', fromSelf: false, text: 'আমাদের verification কবে শেষ হবে?', time: '২ ঘণ্টা আগে' }] },
  { id: 'dc2', withType: 'person', withId: 'u4', category: 'official', unread: 0, muted: false, messages: [{ id: 'dm2', fromSelf: false, text: 'আমার NID verification-এর অবস্থা জানতে চাই।', time: 'গতকাল' }, { id: 'dm3', fromSelf: true, text: 'আপনার আবেদন পর্যালোচনায় আছে।', time: 'গতকাল' }] },
  { id: 'dc3', withType: 'page', withId: 'o1', category: 'official', unread: 0, muted: false, messages: [{ id: 'dm4', fromSelf: false, text: 'বর্ষবরণ ক্যাম্পের অনুমোদনের জন্য অপেক্ষায় আছি।', time: '২ দিন আগে' }] },
  { id: 'dc4', withType: 'person', withId: 'u5', category: 'official', unread: 0, muted: false, reportedOnly: true, messages: [{ id: 'dm5', fromSelf: false, text: '[Report করা অংশ] "রক্ত দিতে চাইলে ২০০০ টাকা দিতে হবে"', time: '১ ঘণ্টা আগে' }] },
]
export interface RNotification { id: string; text: string; time: string; read: boolean; link?: string }
export const hospitalNotifications: RNotification[] = [
  { id: 'hn1', text: 'ডেমো তানভীর REQ-DMCH-2026-1042 request-এ "রক্ত দিতে চাই" বলেছেন।', time: '১৫ মিনিট আগে', read: false, link: '/social-preview/hospital/blood-request' },
  { id: 'hn2', text: 'ডেমো সাদিয়া রোগীর পরিবারের পক্ষ থেকে একটি request draft পাঠিয়েছেন।', time: '৪০ মিনিট আগে', read: false, link: '/social-preview/hospital/blood-request' },
  { id: 'hn3', text: 'ডেমো রাকিব আপনার Page follow করেছেন।', time: '২ ঘণ্টা আগে', read: false, link: '/social-preview/hospital/followers' },
  { id: 'hn4', text: 'ডেমো নাফিসা আপনাকে একটি নতুন message পাঠিয়েছেন।', time: '৩ ঘণ্টা আগে', read: true, link: '/social-preview/hospital/messenger' },
  { id: 'hn5', text: 'আপনার Verified Request post-এ ৫ জন react করেছেন।', time: 'গতকাল', read: true },
  { id: 'hn6', text: 'ডেমো রক্তদান ক্লাব আপনার request share করেছেন।', time: 'গতকাল', read: true },
]
export const orgNotifications: RNotification[] = [
  { id: 'on1', text: 'ডেমো সাদিয়া সদস্য হওয়ার আবেদন করেছেন।', time: '২ ঘণ্টা আগে', read: false, link: '/social-preview/organization/members' },
  { id: 'on2', text: 'শীতকালীন রক্তদান ক্যাম্পে নতুন RSVP এসেছে।', time: '৩ ঘণ্টা আগে', read: false, link: '/social-preview/organization/camps' },
  { id: 'on3', text: 'Partner হাসপাতাল ডেমো মেডিকেল কলেজ হাসপাতাল O− রক্তের ঘাটতির alert দিয়েছে।', time: '৫ ঘণ্টা আগে', read: false },
  { id: 'on4', text: 'ডেমো রাকিব আপনাকে message পাঠিয়েছেন।', time: 'গতকাল', read: true, link: '/social-preview/organization/messenger' },
]
export const adminNotifications: RNotification[] = [
  { id: 'dn1', text: 'নতুন Report: রক্তের বিনিময়ে টাকার প্রস্তাব (৪ জন report করেছেন)।', time: '৩০ মিনিট আগে', read: false, link: '/social-preview/admin/reports' },
  { id: 'dn2', text: 'AI একটি post-এ টাকার শব্দ চিহ্নিত করেছে।', time: '৩০ মিনিট আগে', read: false, link: '/social-preview/admin/reports?tab=ai' },
  { id: 'dn3', text: 'নতুন verification আবেদন: ডেমো পপুলার হাসপাতাল।', time: '২ ঘণ্টা আগে', read: false, link: '/social-preview/admin/verification' },
  { id: 'dn4', text: 'বর্ষবরণ রক্তদান ক্যাম্প Admin অনুমোদনের অপেক্ষায়।', time: 'গতকাল', read: true, link: '/social-preview/admin/verification?tab=camps' },
]
