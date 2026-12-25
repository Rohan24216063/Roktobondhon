import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  Droplets,
  Edit3,
  Flag,
  MessageCircle,
  Plus,
  Send,
  Share2,
  ShieldCheck,
  Users,
  XCircle,
} from 'lucide-react'
import { BloodBadge, Card, Modal, btnPrimary, cn, inputCls } from '../ui'
import { useSocial } from '../store'

const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50'

type RequestStatus =
  | 'DRAFT'
  | 'PENDING_HOSPITAL'
  | 'MORE_INFO_NEEDED'
  | 'HOSPITAL_APPROVED'
  | 'NOT_APPROVED'
  | 'SEARCHING_DONOR'
  | 'DONOR_RESPONDED'
  | 'BLOOD_RECEIVED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'EXPIRED'

type Urgency = 'URGENT' | 'CRITICAL' | 'SCHEDULED'

interface BloodRequestItem {
  id: string
  bloodGroup: string
  component: string
  unitsNeeded: number
  unitsReceivedByHospital: number
  neededDateTime: string
  urgency: Urgency
  hospital: string
  hospitalArea: string
  extraNote: string
  relation: string
  contactPref: string
  status: RequestStatus
  requestCode?: string
  submittedAt: string
  approvedAt?: string
  updatedAt: string
  hospitalMessage?: string
  auditCount: number
  cancelReason?: string
  requesterConfirmedFulfilled?: boolean
  donorStats: {
    notified: number
    responded: number
    likelyComing: number
    cannotCome: number
    coordination: string
  }
  chat: Array<{ id: string; sender: string; text: string; time: string }>
}

const BLOOD_GROUPS = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−']
const COMPONENTS = ['Whole Blood', 'PRBC', 'Platelet', 'Plasma']
const HOSPITALS = [
  { name: 'ঢাকা মেডিকেল কলেজ হাসপাতাল', area: 'বকশীবাজার, ঢাকা' },
  { name: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU)', area: 'শাহবাগ, ঢাকা' },
  { name: 'সোহরাওয়ার্দী মেডিকেল কলেজ হাসপাতাল', area: 'শেরেবাংলা নগর, ঢাকা' },
  { name: 'জাতীয় হৃদরোগ ইনস্টিটিউট (NICVD)', area: 'শেরেবাংলা নগর, ঢাকা' },
  { name: 'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল', area: 'পাঁচলাইশ, চট্টগ্রাম' },
]
const CANCEL_REASONS = [
  'অন্যভাবে রক্ত পাওয়া গেছে',
  'চিকিৎসাগত প্রয়োজন পরিবর্তন হয়েছে',
  'ভুল করে request করা হয়েছে',
  'অন্য কারণ',
]

const STATUS_META: Record<RequestStatus, { label: string; cls: string; stepIndex: number }> = {
  DRAFT: { label: 'Draft', cls: 'bg-slate-100 text-slate-700', stepIndex: 0 },
  PENDING_HOSPITAL: { label: 'হাসপাতালের যাচাইয়ের অপেক্ষায়', cls: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200', stepIndex: 1 },
  MORE_INFO_NEEDED: { label: 'আরও তথ্য প্রয়োজন', cls: 'bg-orange-50 text-orange-800 ring-1 ring-orange-200', stepIndex: 1 },
  HOSPITAL_APPROVED: { label: 'হাসপাতাল অনুমোদন করেছে', cls: 'bg-sky-50 text-sky-800 ring-1 ring-sky-200', stepIndex: 2 },
  NOT_APPROVED: { label: 'অনুমোদিত হয়নি', cls: 'bg-rose-50 text-rose-800 ring-1 ring-rose-200', stepIndex: 1 },
  SEARCHING_DONOR: { label: 'ডোনার খোঁজা চলছে', cls: 'bg-indigo-50 text-indigo-800 ring-1 ring-indigo-200', stepIndex: 3 },
  DONOR_RESPONDED: { label: 'ডোনার সাড়া দিয়েছেন', cls: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200', stepIndex: 4 },
  BLOOD_RECEIVED: { label: 'হাসপাতালে রক্ত পৌঁছেছে', cls: 'bg-teal-50 text-teal-800 ring-1 ring-teal-200', stepIndex: 5 },
  COMPLETED: { label: 'সম্পন্ন', cls: 'bg-emerald-600 text-white', stepIndex: 6 },
  CANCELLED: { label: 'বাতিল', cls: 'bg-slate-200 text-slate-700', stepIndex: 0 },
  EXPIRED: { label: 'মেয়াদ শেষ', cls: 'bg-slate-200 text-slate-600', stepIndex: 0 },
}

const TIMELINE_STEPS = [
  'অনুরোধ জমা',
  'হাসপাতাল যাচাই',
  'অনুমোদিত',
  'ডোনার খোঁজা',
  'ডোনারের সাড়া',
  'হাসপাতালের গ্রহণ নিশ্চিত',
  'সম্পন্ন',
]

const INITIAL_REQUESTS: BloodRequestItem[] = [
  {
    id: 'req-1',
    bloodGroup: 'O−',
    component: 'Whole Blood',
    unitsNeeded: 3,
    unitsReceivedByHospital: 2,
    neededDateTime: '2026-12-25T20:00',
    urgency: 'CRITICAL',
    hospital: 'ঢাকা মেডিকেল কলেজ হাসপাতাল',
    hospitalArea: 'বকশীবাজার, ঢাকা',
    extraNote: 'ব্লাড ব্যাংক কাউন্টার ২-এ যোগাযোগ করতে হবে।',
    relation: 'ভাই',
    contactPref: 'অ্যাপ নোটিফিকেশন ও সিস্টেম চ্যাট',
    status: 'DONOR_RESPONDED',
    requestCode: 'REQ-DMCH-2026-0412',
    submittedAt: 'আজ, সকাল ৯:১০',
    approvedAt: 'আজ, সকাল ৯:২৫',
    updatedAt: '১০ মিনিট আগে',
    auditCount: 1,
    donorStats: {
      notified: 18,
      responded: 6,
      likelyComing: 3,
      cannotCome: 3,
      coordination: '২ ব্যাগ হাসপাতাল গ্রহণ করেছে; আরও ১ ব্যাগের জন্য ১ জন ডোনার পথে আছেন।',
    },
    chat: [
      { id: 'c1', sender: 'DMCH ব্লাড ব্যাংক', text: '[REQ-DMCH-2026-0412] ২ ব্যাগ রক্ত সফলভাবে গ্রহণ ও যাচাই করা হয়েছে।', time: 'সকাল ১০:৪০' },
      { id: 'c2', sender: 'ডোনার (স্বেচ্ছাসেবক #৩)', text: '[REQ-DMCH-2026-0412] আমি ৩০ মিনিটের মধ্যে ব্লাড ব্যাংকে পৌঁছাচ্ছি।', time: 'সকাল ১০:৫৫' },
    ],
  },
  {
    id: 'req-2',
    bloodGroup: 'B+',
    component: 'Platelet',
    unitsNeeded: 2,
    unitsReceivedByHospital: 0,
    neededDateTime: '2026-12-26T10:00',
    urgency: 'URGENT',
    hospital: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU)',
    hospitalArea: 'শাহবাগ, ঢাকা',
    extraNote: 'সকাল ১০টার মধ্যে প্রয়োজন।',
    relation: 'বাবা',
    contactPref: 'অ্যাপ নোটিফিকেশন',
    status: 'MORE_INFO_NEEDED',
    submittedAt: 'আজ, সকাল ৮:৩০',
    updatedAt: '৩০ মিনিট আগে',
    hospitalMessage: 'দয়া করে ওয়ার্ড নম্বর ও ব্লাড ব্যাংকের রেজিস্ট্রেশন স্লিপ নম্বর অতিরিক্ত তথ্যে যুক্ত করে আবার পাঠান।',
    auditCount: 1,
    donorStats: { notified: 0, responded: 0, likelyComing: 0, cannotCome: 0, coordination: 'হাসপাতালের অনুমোদনের পর ডোনার খোঁজা শুরু হবে।' },
    chat: [],
  },
  {
    id: 'req-3',
    bloodGroup: 'A+',
    component: 'PRBC',
    unitsNeeded: 1,
    unitsReceivedByHospital: 0,
    neededDateTime: '2026-12-27T14:00',
    urgency: 'SCHEDULED',
    hospital: 'সোহরাওয়ার্দী মেডিকেল কলেজ হাসপাতাল',
    hospitalArea: 'শেরেবাংলা নগর, ঢাকা',
    extraNote: '',
    relation: 'বন্ধু',
    contactPref: 'সিস্টেম চ্যাট',
    status: 'PENDING_HOSPITAL',
    submittedAt: 'আজ, সকাল ১০:০০',
    updatedAt: '১৫ মিনিট আগে',
    auditCount: 1,
    donorStats: { notified: 0, responded: 0, likelyComing: 0, cannotCome: 0, coordination: 'হাসপাতালের যাচাইয়ের অপেক্ষায়।' },
    chat: [],
  },
]

const INITIAL_NOTIFS = [
  { id: 'n1', text: 'হাসপাতাল রক্ত গ্রহণ করেছে (REQ-DMCH-2026-0412) — আংশিক পূরণ (২/৩ ব্যাগ)।', time: '১০ মি. আগে' },
  { id: 'n2', text: 'BSMMU আপনার অনুরোধের জন্য আরও তথ্য চেয়েছে।', time: '৩০ মি. আগে' },
  { id: 'n3', text: 'Request Code তৈরি হয়েছে: REQ-DMCH-2026-0412।', time: '১ ঘণ্টা আগে' },
]

function urgencyLabel(u: Urgency) {
  if (u === 'CRITICAL') return <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold text-white">অতি জরুরি</span>
  if (u === 'URGENT') return <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">জরুরি</span>
  return <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">নির্ধারিত</span>
}

export function BloodRequestPage() {
  const { toast } = useSocial()
  const [tab, setTab] = useState<'new' | 'mine' | 'details'>('mine')
  const [requests, setRequests] = useState<BloodRequestItem[]>(INITIAL_REQUESTS)
  const [selectedId, setSelectedId] = useState<string>(INITIAL_REQUESTS[0].id)
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'SEARCHING' | 'RESPONDED' | 'COMPLETED' | 'CANCELLED'>('ALL')

  // Notifications
  const [showNotifs, setShowNotifs] = useState(false)
  const [importantNotifsOnly, setImportantNotifsOnly] = useState(true)

  // New / Edit Request Form
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [confirmModalOpen, setConfirmModalOpen] = useState(false)
  const [hospitalQuery, setHospitalQuery] = useState('')
  const [form, setForm] = useState({
    bloodGroup: '',
    component: 'Whole Blood',
    unitsNeeded: 1,
    neededDateTime: '',
    urgency: 'URGENT' as Urgency,
    hospital: '',
    extraNote: '',
    relation: 'পরিবারের সদস্য',
    contactPref: 'অ্যাপ নোটিফিকেশন ও সিস্টেম চ্যাট',
  })

  // Detail interactive states
  const [chatText, setChatText] = useState('')
  const [cancelModalOpen, setCancelModalOpen] = useState(false)
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0])

  const selected = useMemo(
    () => requests.find((r) => r.id === selectedId) ?? requests[0] ?? null,
    [requests, selectedId],
  )

  const filteredHospitals = useMemo(
    () => HOSPITALS.filter((h) => h.name.toLowerCase().includes(hospitalQuery.toLowerCase())),
    [hospitalQuery],
  )

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (filter === 'ALL') return true
      if (filter === 'PENDING') return r.status === 'PENDING_HOSPITAL' || r.status === 'MORE_INFO_NEEDED' || r.status === 'DRAFT'
      if (filter === 'SEARCHING') return r.status === 'SEARCHING_DONOR' || r.status === 'HOSPITAL_APPROVED'
      if (filter === 'RESPONDED') return r.status === 'DONOR_RESPONDED' || r.status === 'BLOOD_RECEIVED'
      if (filter === 'COMPLETED') return r.status === 'COMPLETED'
      if (filter === 'CANCELLED') return r.status === 'CANCELLED' || r.status === 'EXPIRED' || r.status === 'NOT_APPROVED'
      return true
    })
  }, [requests, filter])

  function validateForm(): string | null {
    if (!form.bloodGroup) return 'রক্তের গ্রুপ নির্বাচন করতে হবে।'
    if (!form.unitsNeeded || Number(form.unitsNeeded) <= 0) return 'রক্তের পরিমাণ শূন্যের বেশি হতে হবে।'
    if (!form.neededDateTime) return 'প্রয়োজনের তারিখ ও সময় দিতে হবে।'
    if (!form.hospital) return 'হাসপাতাল নির্বাচন করতে হবে।'
    return null
  }

  function resetForm() {
    setEditingId(null)
    setFormError(null)
    setHospitalQuery('')
    setForm({
      bloodGroup: '',
      component: 'Whole Blood',
      unitsNeeded: 1,
      neededDateTime: '',
      urgency: 'URGENT',
      hospital: '',
      extraNote: '',
      relation: 'পরিবারের সদস্য',
      contactPref: 'অ্যাপ নোটিফিকেশন ও সিস্টেম চ্যাট',
    })
  }

  function saveRequest(asDraft: boolean) {
    const hospObj = HOSPITALS.find((h) => h.name === form.hospital)
    const nowLabel = 'এইমাত্র'
    if (editingId) {
      setRequests((prev) =>
        prev.map((r) =>
          r.id === editingId
            ? {
                ...r,
                bloodGroup: form.bloodGroup,
                component: form.component,
                unitsNeeded: Number(form.unitsNeeded),
                neededDateTime: form.neededDateTime,
                urgency: form.urgency,
                hospital: form.hospital,
                hospitalArea: hospObj?.area ?? r.hospitalArea,
                extraNote: form.extraNote.trim(),
                relation: form.relation,
                contactPref: form.contactPref,
                status: asDraft ? 'DRAFT' : 'PENDING_HOSPITAL',
                updatedAt: nowLabel,
                auditCount: r.auditCount + 1,
                hospitalMessage: asDraft ? r.hospitalMessage : undefined,
              }
            : r,
        ),
      )
      setSelectedId(editingId)
      toast(asDraft ? 'Draft হালনাগাদ হয়েছে' : 'সংশোধিত অনুরোধ হাসপাতালে পুনরায় পাঠানো হয়েছে (Audit সংরক্ষিত)')
    } else {
      const newReq: BloodRequestItem = {
        id: 'req-' + Date.now(),
        bloodGroup: form.bloodGroup || 'O+',
        component: form.component,
        unitsNeeded: Number(form.unitsNeeded) || 1,
        unitsReceivedByHospital: 0,
        neededDateTime: form.neededDateTime || '2026-12-26T12:00',
        urgency: form.urgency,
        hospital: form.hospital || HOSPITALS[0].name,
        hospitalArea: hospObj?.area ?? 'ঢাকা',
        extraNote: form.extraNote.trim(),
        relation: form.relation,
        contactPref: form.contactPref,
        status: asDraft ? 'DRAFT' : 'PENDING_HOSPITAL',
        submittedAt: nowLabel,
        updatedAt: nowLabel,
        auditCount: 1,
        donorStats: {
          notified: 0,
          responded: 0,
          likelyComing: 0,
          cannotCome: 0,
          coordination: asDraft ? 'Draft হিসেবে সংরক্ষিত।' : 'হাসপাতালের যাচাইয়ের অপেক্ষায়।',
        },
        chat: [],
      }
      setRequests((prev) => [newReq, ...prev])
      setSelectedId(newReq.id)
      toast(asDraft ? 'Draft হিসেবে সংরক্ষিত হয়েছে (DEMO)' : 'হাসপাতালে যাচাইয়ের জন্য পাঠানো হয়েছে (DEMO — কোনো ব্যাকএন্ড নেই)!')
    }
    setConfirmModalOpen(false)
    resetForm()
    setTab('details')
  }

  function startEdit(req: BloodRequestItem) {
    setEditingId(req.id)
    setForm({
      bloodGroup: req.bloodGroup,
      component: req.component,
      unitsNeeded: req.unitsNeeded,
      neededDateTime: req.neededDateTime,
      urgency: req.urgency,
      hospital: req.hospital,
      extraNote: req.extraNote,
      relation: req.relation,
      contactPref: req.contactPref,
    })
    setFormError(null)
    setTab('new')
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault()
    if (!selected || !chatText.trim()) return
    const prefix = selected.requestCode ? `[${selected.requestCode}] ` : ''
    const msg = { id: 'c-' + Date.now(), sender: 'আপনি (অনুরোধকারী)', text: `${prefix}${chatText.trim()}`, time: 'এইমাত্র' }
    setRequests((prev) => prev.map((r) => (r.id === selected.id ? { ...r, chat: [...r.chat, msg] } : r)))
    setChatText('')
  }

  function handleCancelConfirm() {
    if (!selected) return
    setRequests((prev) =>
      prev.map((r) =>
        r.id === selected.id
          ? { ...r, status: 'CANCELLED', cancelReason, updatedAt: 'এইমাত্র' }
          : r,
      ),
    )
    setCancelModalOpen(false)
    toast('অনুরোধ বাতিল করা হয়েছে এবং সংশ্লিষ্ট হাসপাতাল ও ডোনারদের আপডেট পাঠানো হয়েছে।')
  }

  function handleRequesterFulfilled() {
    if (!selected) return
    const allReceived = selected.unitsReceivedByHospital >= selected.unitsNeeded
    setRequests((prev) =>
      prev.map((r) =>
        r.id === selected.id
          ? {
              ...r,
              requesterConfirmedFulfilled: true,
              status: allReceived ? 'COMPLETED' : r.status,
              updatedAt: 'এইমাত্র',
            }
          : r,
      ),
    )
    toast(
      allReceived
        ? 'ধন্যবাদ! হাসপাতাল গ্রহণ ও আপনার নিশ্চিতকরণে অনুরোধ সম্পন্ন হয়েছে।'
        : 'আপনার নিশ্চিতকরণ সংরক্ষিত হয়েছে। হাসপাতাল সব ব্যাগ গ্রহণ নিশ্চিত করলে অনুরোধ সম্পন্ন হবে।',
    )
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-4">
      {/* Header & Top 3 Tabs */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <Droplets className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Blood Request</h1>
              <p className="text-xs text-slate-500">অনুরোধ তৈরি, হাসপাতালের যাচাই, ডোনারের সাড়া ও সম্পন্ন করার ধাপ</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setShowNotifs((v) => !v)} className={btnSecondary}>
              <Bell className="h-4 w-4 text-red-600" />
              <span className="hidden sm:inline">Notification</span>
              <span className="rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{INITIAL_NOTIFS.length}</span>
            </button>
            <button
              type="button"
              onClick={() => { resetForm(); setTab('new') }}
              className={btnPrimary}
            >
              <Plus className="h-4 w-4" /> নতুন অনুরোধ
            </button>
          </div>
        </div>

        {/* Notifications Panel */}
        {showNotifs && (
          <div className="mt-4 rounded-xl border border-rose-100 bg-rose-50/40 p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-800">Request-সংক্রান্ত গুরুত্বপূর্ণ Update</p>
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <input
                  type="checkbox"
                  checked={importantNotifsOnly}
                  onChange={(e) => setImportantNotifsOnly(e.target.checked)}
                  className="accent-red-600"
                />
                শুধু গুরুত্বপূর্ণ আপডেট
              </label>
            </div>
            <ul className="space-y-1.5">
              {INITIAL_NOTIFS.map((n) => (
                <li key={n.id} className="flex items-start justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs shadow-2xs">
                  <span className="font-medium text-slate-800">{n.text}</span>
                  <span className="shrink-0 text-[11px] text-slate-400">{n.time}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 3 Main Tabs */}
        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3" role="tablist">
          {([
            { key: 'new', label: '১. নতুন অনুরোধ' },
            { key: 'mine', label: `২. আমার অনুরোধ (${requests.length})` },
            { key: 'details', label: '৩. অনুরোধের বিস্তারিত' },
          ] as const).map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm',
                tab === t.key ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </Card>

      {/* ==================== TAB 1: নতুন অনুরোধ ==================== */}
      {tab === 'new' && (
        <Card className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? 'অনুরোধ সম্পাদনা ও পুনরায় জমা' : 'নতুন Blood Request তৈরি করুন'}
            </h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs font-semibold text-red-600 hover:underline">
                নতুন ফর্ম শুরু করুন
              </button>
            )}
          </div>

          <p className="mt-1 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
            <strong>নিরাপত্তা নিয়ম:</strong> Request জমা হলেই verified হবে না। হাসপাতাল তথ্য যাচাই ও অনুমোদন করলে ইউনিক <strong>Request Code</strong> তৈরি হবে। প্রকাশ্য request-এ রোগীর নাম, ফোন নম্বর বা রোগের বিবরণ দেখানো হবে না।
          </p>

          {formError && (
            <div role="alert" className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {formError}
            </div>
          )}

          <div className="mt-4 space-y-5">
            {/* Section A: রোগীর প্রয়োজন */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800">রোগীর প্রয়োজন</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-semibold text-slate-700">
                  রক্তের গ্রুপ *
                  <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className={cn(inputCls, 'mt-1')}>
                    <option value="">নির্বাচন করুন</option>
                    {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  রক্তের উপাদান *
                  <select value={form.component} onChange={(e) => setForm({ ...form, component: e.target.value })} className={cn(inputCls, 'mt-1')}>
                    {COMPONENTS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  কত ব্যাগ বা ইউনিট প্রয়োজন *
                  <input type="number" min={1} max={10} value={form.unitsNeeded} onChange={(e) => setForm({ ...form, unitsNeeded: Number(e.target.value) })} className={cn(inputCls, 'mt-1')} />
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  কখনের মধ্যে প্রয়োজন (তারিখ ও সময়) *
                  <input type="datetime-local" value={form.neededDateTime} onChange={(e) => setForm({ ...form, neededDateTime: e.target.value })} className={cn(inputCls, 'mt-1')} />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  জরুরিতার মাত্রা *
                  <select value={form.urgency} onChange={(e) => setForm({ ...form, urgency: e.target.value as Urgency })} className={cn(inputCls, 'mt-1')}>
                    <option value="URGENT">জরুরি</option>
                    <option value="CRITICAL">অতি জরুরি</option>
                    <option value="SCHEDULED">নির্ধারিত</option>
                  </select>
                </label>
              </div>

              {/* Hospital Search & Select */}
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  হাসপাতাল নির্বাচন * (নাম দিয়ে খুঁজুন বা তালিকা থেকে বেছে নিন)
                  <input
                    value={hospitalQuery}
                    onChange={(e) => setHospitalQuery(e.target.value)}
                    placeholder="হাসপাতালের নাম লিখে খুঁজুন..."
                    className={cn(inputCls, 'mt-1')}
                  />
                </label>
                <select value={form.hospital} onChange={(e) => setForm({ ...form, hospital: e.target.value })} className={inputCls}>
                  <option value="">— হাসপাতাল নির্বাচন করুন —</option>
                  {filteredHospitals.map((h) => (
                    <option key={h.name} value={h.name}>{h.name} ({h.area})</option>
                  ))}
                </select>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                প্রয়োজনীয় অতিরিক্ত তথ্য (ঐচ্ছিক, সর্বোচ্চ ২৪০ অক্ষর — রোগীর নাম/ফোন নম্বর লিখবেন না)
                <textarea
                  rows={2}
                  maxLength={240}
                  value={form.extraNote}
                  onChange={(e) => setForm({ ...form, extraNote: e.target.value })}
                  placeholder="যেমন: ব্লাড ব্যাংক কাউন্টার বা সময়-সংক্রান্ত নির্দেশনা"
                  className={cn(inputCls, 'mt-1')}
                />
              </label>
            </div>

            {/* Section B: অনুরোধকারীর তথ্য */}
            <div className="space-y-3 border-t border-slate-100 pt-4">
              <h3 className="text-sm font-bold text-slate-800">অনুরোধকারীর তথ্য</h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-semibold text-slate-700">
                  রোগীর সঙ্গে সম্পর্ক
                  <input value={form.relation} onChange={(e) => setForm({ ...form, relation: e.target.value })} className={cn(inputCls, 'mt-1')} />
                </label>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
                  <p className="text-slate-500">Verified যোগাযোগ (Account থেকে)</p>
                  <p className="mt-0.5 font-bold text-emerald-700">✓ যাচাইকৃত (নম্বর প্রকাশ করা হয় না)</p>
                </div>
                <label className="text-xs font-semibold text-slate-700">
                  যোগাযোগের পছন্দ
                  <select value={form.contactPref} onChange={(e) => setForm({ ...form, contactPref: e.target.value })} className={cn(inputCls, 'mt-1')}>
                    <option value="অ্যাপ নোটিফিকেশন ও সিস্টেম চ্যাট">অ্যাপ নোটিফিকেশন ও সিস্টেম চ্যাট</option>
                    <option value="শুধু সিস্টেম চ্যাট">শুধু সিস্টেম চ্যাট</option>
                    <option value="হাসপাতাল-সমন্বিত যোগাযোগ">হাসপাতাল-সমন্বিত যোগাযোগ</option>
                  </select>
                </label>
              </div>
              <p className="text-[11px] text-slate-500">অনুরোধকারীর ফোন নম্বর অন্য Public User বা ডোনারদের দেখানো হবে না।</p>
            </div>

            {/* Form Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
              <button type="button" onClick={() => { resetForm(); setTab('mine') }} className={btnSecondary}>
                বাতিল
              </button>
              <button type="button" onClick={() => saveRequest(true)} className={btnSecondary}>
                Draft হিসেবে সংরক্ষণ
              </button>
              <button
                type="button"
                onClick={() => {
                  const err = validateForm()
                  if (err) {
                    setFormError(err)
                    return
                  }
                  setFormError(null)
                  setConfirmModalOpen(true)
                }}
                className={btnPrimary}
              >
                হাসপাতালে যাচাইয়ের জন্য পাঠান
              </button>
            </div>
          </div>
        </Card>
      )}

      {/* ==================== TAB 2: আমার অনুরোধ ==================== */}
      {tab === 'mine' && (
        <div className="space-y-3">
          {/* Filters */}
          <div className="flex flex-wrap gap-1.5">
            {([
              { k: 'ALL', l: 'সব' },
              { k: 'PENDING', l: 'যাচাইয়ের অপেক্ষায়' },
              { k: 'SEARCHING', l: 'ডোনার খোঁজা চলছে' },
              { k: 'RESPONDED', l: 'ডোনার সাড়া দিয়েছেন' },
              { k: 'COMPLETED', l: 'সম্পন্ন' },
              { k: 'CANCELLED', l: 'বাতিল' },
            ] as const).map((f) => (
              <button
                key={f.k}
                type="button"
                onClick={() => setFilter(f.k)}
                className={cn(
                  'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                  filter === f.k ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50',
                )}
              >
                {f.l}
              </button>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredRequests.map((req) => {
              const meta = STATUS_META[req.status]
              return (
                <Card key={req.id} className="flex flex-col justify-between p-4 transition hover:border-red-200 hover:shadow-md">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <BloodBadge group={req.bloodGroup} />
                        <div>
                          <p className="text-sm font-bold text-slate-900">{req.component} · {req.unitsNeeded} ব্যাগ</p>
                          <p className="text-xs font-semibold text-slate-500">
                            {req.requestCode ? `Code: ${req.requestCode}` : 'Request Code অনুমোদনের পর তৈরি হবে'}
                          </p>
                        </div>
                      </div>
                      {urgencyLabel(req.urgency)}
                    </div>

                    <div className="mt-3 space-y-1 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5 font-medium text-slate-800"><Building2 className="h-3.5 w-3.5 text-sky-600" /> {req.hospital}</p>
                      <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-amber-600" /> প্রয়োজনের সময়: {req.neededDateTime.replace('T', ' ')}</p>
                      <p className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-emerald-600" /> ডোনারের সাড়া: {req.donorStats.responded} জন · সর্বশেষ আপডেট: {req.updatedAt}</p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className={cn('rounded-full px-2.5 py-0.5 text-[11px] font-bold', meta.cls)}>{meta.label}</span>
                      {req.unitsReceivedByHospital > 0 && req.unitsReceivedByHospital < req.unitsNeeded && (
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                          আংশিক পূরণ ({req.unitsReceivedByHospital}/{req.unitsNeeded})
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => { setSelectedId(req.id); setTab('details') }}
                      className={cn(btnPrimary, 'flex-1 py-1.5 text-xs')}
                    >
                      বিস্তারিত দেখুন
                    </button>
                    {(req.status === 'DRAFT' || req.status === 'PENDING_HOSPITAL' || req.status === 'MORE_INFO_NEEDED') && (
                      <button type="button" onClick={() => startEdit(req)} className={cn(btnSecondary, 'py-1.5 text-xs')}>
                        <Edit3 className="h-3.5 w-3.5" /> সম্পাদনা
                      </button>
                    )}
                  </div>
                </Card>
              )
            })}
            {filteredRequests.length === 0 && (
              <Card className="col-span-full p-8 text-center text-sm text-slate-500">এই ফিল্টারে কোনো অনুরোধ নেই।</Card>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: অনুরোধের বিস্তারিত ==================== */}
      {tab === 'details' && selected && (
        <div className="space-y-4">
          {/* Request Summary */}
          <Card className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <BloodBadge group={selected.bloodGroup} />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900">{selected.component} · {selected.unitsNeeded} ব্যাগ</h2>
                    {urgencyLabel(selected.urgency)}
                    <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', STATUS_META[selected.status].cls)}>
                      {STATUS_META[selected.status].label}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    {selected.hospital} ({selected.hospitalArea}) · জমা: {selected.submittedAt}
                    {selected.approvedAt && ` · অনুমোদন: ${selected.approvedAt}`}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {selected.requestCode && (
                  <button
                    type="button"
                    onClick={() => { navigator.clipboard?.writeText(selected.requestCode!); toast(`Request Code কপি হয়েছে: ${selected.requestCode}`) }}
                    className={btnSecondary}
                  >
                    <Copy className="h-3.5 w-3.5" /> {selected.requestCode}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toast('অনুরোধের নিরাপদ অবস্থা শেয়ার লিংক কপি হয়েছে (রোগীর তথ্য ছাড়া)')}
                  className={btnSecondary}
                >
                  <Share2 className="h-3.5 w-3.5" /> Share
                </button>
              </div>
            </div>

            {/* Hospital More Info Needed Alert */}
            {selected.status === 'MORE_INFO_NEEDED' && selected.hospitalMessage && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-200 bg-orange-50 p-3.5 text-xs text-orange-950">
                <div>
                  <p className="font-bold">হাসপাতাল আরও তথ্য চেয়েছে (Submission Audit: #{selected.auditCount})</p>
                  <p className="mt-0.5">{selected.hospitalMessage}</p>
                </div>
                <button type="button" onClick={() => startEdit(selected)} className={btnPrimary}>
                  তথ্য সম্পাদনা করে আবার পাঠান
                </button>
              </div>
            )}

            {/* 7-Step Progress Timeline */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <p className="mb-2.5 text-xs font-bold text-slate-700">অগ্রগতির ধাপ</p>
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-7">
                {TIMELINE_STEPS.map((label, idx) => {
                  const done = idx <= STATUS_META[selected.status].stepIndex && selected.status !== 'CANCELLED' && selected.status !== 'EXPIRED'
                  return (
                    <div
                      key={label}
                      className={cn(
                        'rounded-xl px-2 py-2 text-center text-[11px] font-semibold',
                        done ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200' : 'bg-slate-50 text-slate-400',
                      )}
                    >
                      {idx + 1}. {label}
                    </div>
                  )
                })}
              </div>
            </div>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            {/* Partial / Full Completion & Donor Stats */}
            <div className="space-y-4">
              <Card className="p-4">
                <h3 className="text-sm font-bold text-slate-900">রক্ত পাওয়া ও সম্পন্ন করার অবস্থা</h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-xl bg-slate-50 p-2.5">
                    <p className="text-slate-500">প্রয়োজন</p>
                    <p className="mt-0.5 text-lg font-bold text-slate-900">{selected.unitsNeeded}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2.5">
                    <p className="text-emerald-700">হাসপাতাল গ্রহণ করেছে</p>
                    <p className="mt-0.5 text-lg font-bold text-emerald-700">{selected.unitsReceivedByHospital}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-2.5">
                    <p className="text-amber-700">বাকি</p>
                    <p className="mt-0.5 text-lg font-bold text-amber-800">{Math.max(0, selected.unitsNeeded - selected.unitsReceivedByHospital)}</p>
                  </div>
                </div>
                <p className="mt-2.5 text-[11px] text-slate-500">
                  Donation Success রেকর্ড হাসপাতালের রক্ত গ্রহণ নিশ্চিতকরণ ছাড়া তৈরি হয় না।
                </p>
                {selected.status !== 'COMPLETED' && selected.status !== 'CANCELLED' && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={handleRequesterFulfilled} className={cn(btnPrimary, 'text-xs')}>
                      <CheckCircle2 className="h-4 w-4" /> প্রয়োজন মিটেছে নিশ্চিত করুন
                    </button>
                    <button type="button" onClick={() => setCancelModalOpen(true)} className={cn(btnSecondary, 'text-xs text-rose-700')}>
                      <XCircle className="h-4 w-4" /> Request বাতিল করুন
                    </button>
                  </div>
                )}
              </Card>

              <Card className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-900">ডোনার খোঁজা ও ডোনারের সাড়া</h3>
                  <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">DEMO · Radius Escalation</span>
                </div>
                {/* 5km -> 10km -> Full District */}
                <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center text-[11px]">
                  <div className="rounded-lg bg-emerald-50 px-2 py-1.5 font-semibold text-emerald-800 ring-1 ring-emerald-200">
                    ১. ৫ কিমি ✓
                  </div>
                  <div className="rounded-lg bg-emerald-50 px-2 py-1.5 font-semibold text-emerald-800 ring-1 ring-emerald-200">
                    ২. ১০ কিমি (চলমান)
                  </div>
                  <div className="rounded-lg bg-slate-50 px-2 py-1.5 font-semibold text-slate-400">
                    ৩. পুরো জেলা
                  </div>
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                  <div className="rounded-lg bg-slate-50 p-2"><p className="text-slate-500">জানানো হয়েছে</p><p className="font-bold">{selected.donorStats.notified} জন</p></div>
                  <div className="rounded-lg bg-slate-50 p-2"><p className="text-slate-500">সাড়া দিয়েছেন</p><p className="font-bold">{selected.donorStats.responded} জন</p></div>
                  <div className="rounded-lg bg-emerald-50 p-2"><p className="text-emerald-700">আসতে পারবেন</p><p className="font-bold text-emerald-800">{selected.donorStats.likelyComing} জন</p></div>
                  <div className="rounded-lg bg-slate-50 p-2"><p className="text-slate-500">পারবেন না</p><p className="font-bold">{selected.donorStats.cannotCome} জন</p></div>
                </div>
                <p className="mt-2.5 text-xs text-slate-600">{selected.donorStats.coordination}</p>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> ডোনারের ব্যক্তিগত ফোন নম্বর বা exact address প্রকাশ করা হয় না।
                </p>
              </Card>
            </div>

            {/* Request Code-linked In-system Chat */}
            <Card className="flex flex-col justify-between p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    <MessageCircle className="h-4 w-4 text-red-600" /> Request Code-যুক্ত যোগাযোগ
                  </h3>
                  <button
                    type="button"
                    onClick={() => toast('সন্দেহজনক অর্থ দাবির রিপোর্ট জমা দেওয়া হয়েছে')}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-red-700 hover:bg-rose-100"
                  >
                    <Flag className="h-3 w-3" /> Report
                  </button>
                </div>

                <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
                  সতর্কবার্তা: “রক্তের জন্য কখনো টাকা দেবেন না।” ফোন নম্বর প্রকাশ করা নিষেধ।
                </p>

                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                  {selected.chat.length === 0 ? (
                    <p className="py-6 text-center text-xs text-slate-400">এখনো কোনো বার্তা নেই।</p>
                  ) : (
                    selected.chat.map((c) => (
                      <div key={c.id} className="rounded-xl bg-slate-50 p-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-800">{c.sender}</span>
                          <span className="text-[10px] text-slate-400">{c.time}</span>
                        </div>
                        <p className="mt-1 text-slate-700">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <form onSubmit={handleSendChat} className="mt-3 flex gap-2 border-t border-slate-100 pt-3">
                <input
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder="বার্তা লিখুন (Request Code স্বয়ংক্রিয়ভাবে যুক্ত হবে)..."
                  className={cn(inputCls, 'flex-1 text-xs')}
                />
                <button type="submit" className={btnPrimary} aria-label="পাঠান">
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </Card>
          </div>
        </div>
      )}

      {/* Confirmation Summary Modal before sending to Hospital */}
      {confirmModalOpen && (
        <Modal title="হাসপাতালে পাঠানোর আগে তথ্যের সারাংশ" onClose={() => setConfirmModalOpen(false)}>
          <div className="space-y-3 text-xs text-slate-700">
            <ul className="space-y-1.5 rounded-xl bg-slate-50 p-3.5">
              <li>• রক্তের গ্রুপ ও উপাদান: <strong>{form.bloodGroup} ({form.component})</strong></li>
              <li>• পরিমাণ: <strong>{form.unitsNeeded} ব্যাগ</strong></li>
              <li>• প্রয়োজনের সময়: <strong>{form.neededDateTime.replace('T', ' ')}</strong></li>
              <li>• হাসপাতাল: <strong>{form.hospital}</strong></li>
              <li>• সম্পর্ক: <strong>{form.relation}</strong></li>
            </ul>
            <p className="text-[11px] text-slate-500">
              হাসপাতাল যাচাই ও অনুমোদন করলে Request Code তৈরি হবে এবং ডোনার খোঁজার ধাপ শুরু হবে।
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setConfirmModalOpen(false)} className={btnSecondary}>ফিরে যান</button>
              <button type="button" onClick={() => saveRequest(false)} className={btnPrimary}>নিশ্চিত করে পাঠান</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Cancel Request Modal */}
      {cancelModalOpen && (
        <Modal title="Request বাতিল করুন" onClose={() => setCancelModalOpen(false)}>
          <div className="space-y-3 text-xs">
            <p className="text-slate-600">বাতিল করার কারণ নির্বাচন করুন (অনুমোদিত অনুরোধ হলে হাসপাতাল ও সাড়া দেওয়া ডোনারদের আপডেট পাঠানো হবে):</p>
            <div className="space-y-1.5">
              {CANCEL_REASONS.map((reason) => (
                <label key={reason} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 font-medium text-slate-800">
                  <input type="radio" name="cancelReason" checked={cancelReason === reason} onChange={() => setCancelReason(reason)} className="accent-red-600" />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setCancelModalOpen(false)} className={btnSecondary}>ফিরে যান</button>
              <button type="button" onClick={handleCancelConfirm} className={btnPrimary}>বাতিল নিশ্চিত করুন</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
