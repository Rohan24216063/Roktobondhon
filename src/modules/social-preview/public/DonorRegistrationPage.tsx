import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Edit3,
  FileUp,
  Flag,
  HeartHandshake,
  Info,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react'
import { BloodBadge, Card, btnPrimary, cn, inputCls } from '../ui'
import { useSocial } from '../store'
import { PUB } from './PublicLayout'
import { BD_LOCATIONS } from '@/utils/bdLocations'

const DRAFT_KEY = 'roktobondhon-donor-reg-draft-v1'
const SAVED_KEY = 'roktobondhon-donor-reg-saved-v1'

const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50'

const STEPS = [
  { num: 1, title: 'পরিচয়' },
  { num: 2, title: 'রক্তের তথ্য' },
  { num: 3, title: 'এলাকা' },
  { num: 4, title: 'Availability' },
  { num: 5, title: 'যাচাই ও সম্মতি' },
]

const BLOOD_GROUPS = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−', 'জানি না']
const GROUP_SOURCES = [
  'হাসপাতাল বা ল্যাব রিপোর্ট',
  'আগে রক্ত দিয়েছেন',
  'নিজে জানি, কিন্তু প্রমাণ নেই',
  'নিশ্চিত নই',
]
const COMPONENTS = ['Whole blood', 'Platelet', 'জানি না']
const DAYS = ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র']

interface DonorRegForm {
  // Step 1
  fullName: string
  dob: string
  phone: string
  otpVerified: boolean
  email: string
  photoName: string
  // Step 2
  bloodGroup: string
  groupSource: string
  reportFileName: string
  donatedBefore: 'yes' | 'no' | ''
  lastDonationDate: string
  prevConfirmedByHospital: 'yes' | 'no' | 'unsure' | ''
  componentPref: string
  // Step 3
  division: string
  district: string
  upazila: string
  areaOrPostcode: string
  preferredAreas: string
  maxDistance: '5' | '10' | '15' | 'custom'
  customDistance: string
  useCurrentLocation: boolean
  travelNote: string
  // Step 4
  availableNow: boolean
  emergencyConsent: boolean
  availableDays: string[]
  bestContactTime: string
  notifyApp: boolean
  notifySms: boolean
  notifyCall: boolean
  notifyLang: 'bn' | 'en'
  pauseUntil: string
  // Step 5
  acceptTerms: boolean
  acceptPrivacy: boolean
  consentReceiveRequests: boolean
  consentMatchingUse: boolean
}

const DEFAULT_FORM: DonorRegForm = {
  fullName: '',
  dob: '',
  phone: '',
  otpVerified: false,
  email: '',
  photoName: '',
  bloodGroup: '',
  groupSource: GROUP_SOURCES[0],
  reportFileName: '',
  donatedBefore: '',
  lastDonationDate: '',
  prevConfirmedByHospital: '',
  componentPref: 'Whole blood',
  division: '',
  district: '',
  upazila: '',
  areaOrPostcode: '',
  preferredAreas: '',
  maxDistance: '10',
  customDistance: '',
  useCurrentLocation: false,
  travelNote: '',
  availableNow: true,
  emergencyConsent: false,
  availableDays: [],
  bestContactTime: 'যেকোনো সময়',
  notifyApp: true,
  notifySms: false,
  notifyCall: false,
  notifyLang: 'bn',
  pauseUntil: '',
  acceptTerms: false,
  acceptPrivacy: false,
  consentReceiveRequests: false,
  consentMatchingUse: false,
}

const DEMO_HISTORY = [
  { id: 'dh-1', date: '১০ আগস্ট ২০২৬', hospital: 'ঢাকা মেডিকেল কলেজ হাসপাতাল', code: 'REQ-DMCH-***412', status: 'হাসপাতাল নিশ্চিত করেছে', confirmed: true },
  { id: 'dh-2', date: '০২ এপ্রিল ২০২৬', hospital: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয়', code: 'REQ-BSMMU-***389', status: 'হাসপাতাল নিশ্চিত করেছে', confirmed: true },
  { id: 'dh-3', date: '১৫ ডিসেম্বর ২০২৬', hospital: 'সোহরাওয়ার্দী মেডিকেল কলেজ হাসপাতাল', code: 'REQ-ShSMCH-***198', status: 'সাড়া দিয়েছেন', confirmed: false },
]

function calcAge(dob: string): number | null {
  if (!dob) return null
  const d = new Date(dob)
  if (Number.isNaN(d.getTime())) return null
  const diff = Date.now() - d.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
}

function daysSince(dateStr: string): number | null {
  if (!dateStr) return null
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return null
  return Math.max(0, Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)))
}

function isValidBdPhone(phone: string): boolean {
  return /^01[3-9]\d{8}$/.test(phone.trim())
}

export function DonorRegistrationPage() {
  const { toast } = useSocial()

  const [savedProfile, setSavedProfile] = useState<DonorRegForm | null>(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY)
      return raw ? (JSON.parse(raw) as DonorRegForm) : null
    } catch {
      return null
    }
  })

  const [form, setForm] = useState<DonorRegForm>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      return raw ? { ...DEFAULT_FORM, ...(JSON.parse(raw) as Partial<DonorRegForm>) } : DEFAULT_FORM
    } catch {
      return DEFAULT_FORM
    }
  })

  const [mode, setMode] = useState<'form' | 'confirmation' | 'profile'>(() =>
    savedProfile ? 'profile' : 'form',
  )
  const [step, setStep] = useState(1)
  const [error, setError] = useState<string | null>(null)
  const [otpSent, setOtpSent] = useState(false)
  const [otpCode, setOtpCode] = useState('')

  // Auto-save draft
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form))
    } catch {
      // ignore storage quota errors
    }
  }, [form])

  const divisions = Object.keys(BD_LOCATIONS)
  const districts = form.division ? Object.keys(BD_LOCATIONS[form.division] || {}) : []
  const upazilas = form.division && form.district ? BD_LOCATIONS[form.division]?.[form.district] || [] : []

  const age = useMemo(() => calcAge(form.dob), [form.dob])
  const lastDonationDays = useMemo(() => daysSince(form.lastDonationDate), [form.lastDonationDate])

  const distanceSummary =
    form.maxDistance === 'custom'
      ? `${form.customDistance || '—'} কিমি`
      : `${form.maxDistance} কিমি`

  const bloodGroupVerifyStatus =
    form.bloodGroup === 'জানি না' || !form.bloodGroup
      ? 'নিশ্চিত নয়'
      : form.reportFileName
        ? 'রিপোর্ট সংযুক্ত (যাচাইয়ের অপেক্ষায়)'
        : 'ডোনারের দেওয়া'

  function handleSendOtp() {
    setError(null)
    if (!isValidBdPhone(form.phone)) {
      setError('সঠিক মোবাইল নম্বর দিন।')
      return
    }
    setOtpSent(true)
    toast('OTP পাঠানো হয়েছে (ডেমো কোড: 123456)')
  }

  function handleVerifyOtp() {
    setError(null)
    if (otpCode.trim().length < 4) {
      setError('OTP যাচাই করুন।')
      return
    }
    setForm((f) => ({ ...f, otpVerified: true }))
    toast('মোবাইল নম্বর সফলভাবে যাচাই হয়েছে!')
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>, field: 'photoName' | 'reportFileName') {
    setError(null)
    const file = e.target.files?.[0]
    if (!file) return
    const allowed =
      field === 'photoName'
        ? ['image/jpeg', 'image/png', 'image/webp']
        : ['application/pdf', 'image/jpeg', 'image/png']
    if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError('ফাইলটি গ্রহণযোগ্য নয়। অনুমোদিত format ব্যবহার করুন।')
      return
    }
    setForm((f) => ({ ...f, [field]: file.name }))
    toast('ফাইল সংযুক্ত হয়েছে')
  }

  function validateStep(s: number): string | null {
    if (s === 1) {
      if (!form.fullName.trim()) return 'আপনার পূর্ণ নাম লিখুন।'
      if (!form.dob) return 'জন্মতারিখ নির্বাচন করুন।'
      if (!isValidBdPhone(form.phone)) return 'সঠিক মোবাইল নম্বর দিন।'
      if (!form.otpVerified) return 'OTP যাচাই করুন।'
    }
    if (s === 2) {
      if (!form.bloodGroup) return 'রক্তের গ্রুপ নির্বাচন করুন অথবা ‘জানি না’ বেছে নিন।'
      if (!form.donatedBefore) return 'শেষ রক্তদানের তারিখ দিন, অথবা আগে রক্ত দেননি নির্বাচন করুন।'
      if (form.donatedBefore === 'yes' && !form.lastDonationDate) {
        return 'শেষ রক্তদানের তারিখ দিন, অথবা আগে রক্ত দেননি নির্বাচন করুন।'
      }
    }
    if (s === 3) {
      if (!form.division || !form.district) return 'বিভাগ ও জেলা নির্বাচন করুন।'
    }
    if (s === 5) {
      if (!form.acceptTerms || !form.acceptPrivacy || !form.consentReceiveRequests || !form.consentMatchingUse) {
        return 'ডোনার নিবন্ধন সম্পন্ন করতে শর্তাবলিতে সম্মতি দিন।'
      }
    }
    return null
  }

  function handleNext() {
    const err = validateStep(step)
    if (err) {
      setError(err)
      return
    }
    setError(null)
    setStep((s) => Math.min(5, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleSubmit() {
    const err = validateStep(5)
    if (err) {
      setError(err)
      return
    }
    setError(null)
    setSavedProfile(form)
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(form))
    } catch {
      // ignore
    }
    setMode('confirmation')
    toast('আপনার ডোনার নিবন্ধন সফলভাবে জমা হয়েছে!')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function toggleAvailability(nextVal: boolean) {
    setForm((f) => ({ ...f, availableNow: nextVal }))
    setSavedProfile((p) => {
      if (!p) return p
      const updated = { ...p, availableNow: nextVal }
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(updated))
      } catch {
        // ignore
      }
      return updated
    })
    toast(nextVal ? 'Availability চালু করা হয়েছে' : 'Availability বন্ধ করা হয়েছে')
  }

  // ==================== CONFIRMATION SCREEN ====================
  if (mode === 'confirmation' && savedProfile) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-3 py-5 sm:px-4">
        <Card className="p-6 text-center sm:p-8">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">ডোনার নিবন্ধন জমা হয়েছে</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
            আপনার ডোনার নিবন্ধন জমা হয়েছে। কিছু তথ্য যাচাইয়ের অপেক্ষায় থাকতে পারে। যাচাই বা প্রয়োজনীয় পরবর্তী ধাপের update notification-এ জানানো হবে।
          </p>

          {/* Status Card */}
          <div className="mt-6 grid gap-2.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-left text-xs sm:grid-cols-2">
            <div className="rounded-xl bg-white p-3">
              <p className="text-slate-500">নিবন্ধন</p>
              <p className="mt-0.5 font-bold text-emerald-700">✓ সম্পন্ন</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="text-slate-500">মোবাইল</p>
              <p className="mt-0.5 font-bold text-emerald-700">{savedProfile.otpVerified ? '✓ যাচাই হয়েছে' : 'বাকি'}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="text-slate-500">রক্তের গ্রুপ ({savedProfile.bloodGroup})</p>
              <p className="mt-0.5 font-bold text-slate-900">{bloodGroupVerifyStatus}</p>
            </div>
            <div className="rounded-xl bg-white p-3">
              <p className="text-slate-500">Availability</p>
              <p className="mt-0.5 font-bold text-slate-900">{savedProfile.availableNow ? 'অন (সক্রিয়)' : 'অফ (বন্ধ)'}</p>
            </div>
            <div className="rounded-xl bg-white p-3 sm:col-span-2">
              <p className="text-slate-500">ডোনার matching</p>
              <p className="mt-0.5 font-bold text-slate-900">
                {savedProfile.availableNow && savedProfile.bloodGroup !== 'জানি না'
                  ? 'সক্রিয় (AI Matching শর্টলিস্টে যুক্ত)'
                  : 'তথ্য বা যাচাই বাকি'}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <button type="button" onClick={() => setMode('profile')} className={btnPrimary}>
              <UserCheck className="h-4 w-4" /> আমার Donor Profile দেখুন
            </button>
            <button type="button" onClick={() => { setStep(1); setMode('form') }} className={btnSecondary}>
              <Edit3 className="h-4 w-4" /> তথ্য সম্পাদনা করুন
            </button>
            <button
              type="button"
              onClick={() => toggleAvailability(!savedProfile.availableNow)}
              className={btnSecondary}
            >
              {savedProfile.availableNow ? 'Availability বন্ধ করুন' : 'Availability চালু করুন'}
            </button>
            <Link to={`${PUB}/blood-request`} className={btnSecondary}>
              <Droplets className="h-4 w-4 text-red-600" /> Blood Request দেখুন
            </Link>
          </div>
        </Card>
      </div>
    )
  }

  // ==================== DONOR PROFILE VIEW (POST-REGISTRATION) ====================
  if (mode === 'profile' && savedProfile) {
    const confirmedCount = DEMO_HISTORY.filter((h) => h.confirmed).length
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-4">
        {/* Summary Card */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600 text-xl font-bold text-white shadow-sm">
                {savedProfile.fullName[0] || 'ড'}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-slate-900">{savedProfile.fullName}</h1>
                  <BloodBadge group={savedProfile.bloodGroup || 'জানি না'} />
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
                    {bloodGroupVerifyStatus}
                  </span>
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {savedProfile.areaOrPostcode || savedProfile.upazila}, {savedProfile.district}</span>
                  <span>·</span>
                  <span className={savedProfile.availableNow ? 'font-semibold text-emerald-700' : 'font-semibold text-slate-500'}>
                    Availability: {savedProfile.availableNow ? 'অন' : 'অফ'}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => { setStep(1); setMode('form') }} className={btnPrimary}>
                <Edit3 className="h-4 w-4" /> তথ্য সম্পাদনা করুন
              </button>
              <button type="button" onClick={() => toggleAvailability(!savedProfile.availableNow)} className={btnSecondary}>
                {savedProfile.availableNow ? 'Availability বন্ধ করুন' : 'Availability চালু করুন'}
              </button>
            </div>
          </div>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {/* Personal & Blood Info */}
            <Card className="grid gap-4 p-5 sm:grid-cols-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">ব্যক্তিগত তথ্য</h2>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  <li>• নাম: <strong>{savedProfile.fullName}</strong></li>
                  <li>• জন্মতারিখ: <strong>{savedProfile.dob}</strong> {age !== null && `(${age} বছর)`}</li>
                  <li>• মোবাইল: <strong>{savedProfile.phone.slice(0, 3)}XX-XXX{savedProfile.phone.slice(-3)}</strong> (গোপন ও যাচাইকৃত)</li>
                  {savedProfile.email && <li>• ইমেইল: <strong>{savedProfile.email}</strong></li>}
                </ul>
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">রক্তের তথ্য</h2>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  <li>• রক্তের গ্রুপ: <strong>{savedProfile.bloodGroup}</strong> ({bloodGroupVerifyStatus})</li>
                  <li>• উৎস: <strong>{savedProfile.groupSource}</strong></li>
                  <li>• উপাদান: <strong>{savedProfile.componentPref}</strong></li>
                  <li>• শেষ রক্তদান: <strong>{savedProfile.donatedBefore === 'yes' ? savedProfile.lastDonationDate : 'আগে রক্ত দেননি'}</strong></li>
                </ul>
              </div>
            </Card>

            {/* Area & Availability */}
            <Card className="grid gap-4 p-5 sm:grid-cols-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">এলাকা ও যাতায়াত</h2>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  <li>• এলাকা: <strong>{savedProfile.upazila ? `${savedProfile.upazila}, ` : ''}{savedProfile.district}, {savedProfile.division}</strong></li>
                  <li>• সর্বোচ্চ দূরত্ব: <strong>{distanceSummary}</strong></li>
                  {savedProfile.preferredAreas && <li>• পছন্দের এলাকা: <strong>{savedProfile.preferredAreas}</strong></li>}
                </ul>
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Availability ও Notification</h2>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  <li>• অনুরোধ পাওয়া: <strong>{savedProfile.availableNow ? 'চালু' : 'বন্ধ'}</strong></li>
                  <li>• জরুরি অনুরোধ: <strong>{savedProfile.emergencyConsent ? 'সম্মত' : 'বন্ধ'}</strong></li>
                  <li>• পছন্দের সময়: <strong>{savedProfile.bestContactTime}</strong></li>
                  <li>• ভাষা: <strong>{savedProfile.notifyLang === 'bn' ? 'বাংলা' : 'English'}</strong></li>
                </ul>
              </div>
            </Card>

            {/* Donation History */}
            <Card className="p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">Donation History</h2>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  সফল (হাসপাতাল নিশ্চিত): {confirmedCount} বার
                </span>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">শুধু হাসপাতাল নিশ্চিত করা donation-কে সফল donation হিসেবে গণনা করা হয়।</p>
              <ul className="mt-3 space-y-2">
                {DEMO_HISTORY.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900">{h.hospital}</p>
                      <p className="text-slate-500">{h.date} · Code: <code>{h.code}</code></p>
                    </div>
                    <span className={cn('rounded-full px-2.5 py-0.5 font-semibold', h.confirmed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700')}>
                      {h.status}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          {/* Right Column: AI Matching & Privacy */}
          <div className="space-y-4">
            <Card className="p-4">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-red-600" /> AI Matching-এ আপনার তথ্য
              </h2>
              <p className="mt-1.5 text-xs text-slate-600">রক্তের অনুরোধে আপনাকে প্রস্তাব করার সময় সিস্টেম যে কারণগুলো দেখাবে:</p>
              <ul className="mt-2 space-y-1 text-xs text-slate-700">
                <li>• “রক্তের গ্রুপ অনুরোধের সঙ্গে মিলে”</li>
                <li>• “হাসপাতাল আপনার নির্বাচিত এলাকার মধ্যে”</li>
                <li>• “আপনি বর্তমানে request পেতে সম্মতি দিয়েছেন”</li>
              </ul>
              <p className="mt-2.5 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900">
                AI-এর পরামর্শ চিকিৎসাগত যোগ্যতা ঘোষণা করে না; চূড়ান্ত যাচাই হাসপাতাল করবে।
              </p>
            </Card>

            <Card className="space-y-2 p-4">
              <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                <Lock className="h-4 w-4 text-emerald-600" /> Privacy ও Consent
              </h2>
              <p className="text-xs text-slate-600">আপনার ফোন নম্বর ও Exact address অন্য Public User দেখতে পারবেন না।</p>
              <button
                type="button"
                onClick={() => toast('সন্দেহজনক অর্থ দাবির রিপোর্ট করার ফর্ম খোলা হয়েছে')}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-rose-100"
              >
                <Flag className="h-3.5 w-3.5" /> অর্থ দাবি করলে রিপোর্ট করুন
              </button>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  // ==================== 5-STEP REGISTRATION FORM ====================
  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 pb-24 sm:px-4 lg:pb-8">
      {/* Intro / Purpose Card */}
      <Card className="border-rose-100 bg-gradient-to-r from-rose-50/70 via-white to-slate-50 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <HeartHandshake className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Donor Registration (ডোনার নিবন্ধন)</h1>
              <p className="mt-0.5 text-xs text-slate-600">
                নিবন্ধন করতে কোনো টাকা লাগে না · ফোন নম্বর ও সংবেদনশীল তথ্য অন্য Public User দেখতে পাবেন না · চূড়ান্ত স্বাস্থ্যগত যোগ্যতা হাসপাতাল যাচাই করবে।
              </p>
            </div>
          </div>
          <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-red-700 ring-1 ring-rose-200">
            ধাপ {step} / ৫
          </span>
        </div>

        {/* Progress Indicator */}
        <div className="mt-4 grid grid-cols-5 gap-1.5">
          {STEPS.map((s) => (
            <button
              key={s.num}
              type="button"
              onClick={() => {
                if (s.num < step) {
                  setError(null)
                  setStep(s.num)
                }
              }}
              className={cn(
                'rounded-xl px-2 py-2 text-center text-[11px] font-semibold transition sm:text-xs',
                s.num === step
                  ? 'bg-red-600 text-white shadow-xs'
                  : s.num < step
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                    : 'bg-slate-100 text-slate-400',
              )}
            >
              <span className="hidden sm:inline">{s.num}. </span>{s.title}
            </button>
          ))}
        </div>
      </Card>

      {/* Desktop 2-Column Layout */}
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        {/* Main Form Column */}
        <Card className="p-4 sm:p-6">
          {error && (
            <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: পরিচয় ও যোগাযোগ */}
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">ধাপ ১ — পরিচয় ও যোগাযোগ</h2>

              <label className="block text-xs font-semibold text-slate-700">
                পূর্ণ নাম *
                <input
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="আপনার পূর্ণ নাম লিখুন"
                  className={cn(inputCls, 'mt-1')}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block text-xs font-semibold text-slate-700">
                  জন্মতারিখ *
                  <input
                    type="date"
                    value={form.dob}
                    onChange={(e) => setForm({ ...form, dob: e.target.value })}
                    className={cn(inputCls, 'mt-1')}
                  />
                </label>
                <label className="block text-xs font-semibold text-slate-700">
                  ইমেইল (ঐচ্ছিক)
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="example@gmail.com"
                    className={cn(inputCls, 'mt-1')}
                  />
                </label>
              </div>

              {age !== null && (
                <p className={cn('rounded-xl p-2.5 text-xs', age >= 18 && age <= 60 ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-900')}>
                  আপনার বয়স: <strong>{age} বছর</strong>। সাধারণত ১৮–৬০ বছর বয়সীরা রক্তদান করতে পারেন; চূড়ান্ত donation eligibility হাসপাতাল নিশ্চিত করবে।
                </p>
              )}

              {/* Mobile + OTP */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">মোবাইল নম্বর * (OTP যাচাই বাধ্যতামূলক)</span>
                  {form.otpVerified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      <CheckCircle2 className="h-3.5 w-3.5" /> যাচাই হয়েছে
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value, otpVerified: false })}
                    placeholder="017XXXXXXXX"
                    className={cn(inputCls, 'flex-1')}
                  />
                  <button type="button" onClick={handleSendOtp} className={btnSecondary}>
                    <Phone className="h-3.5 w-3.5 text-red-600" /> {otpSent ? 'আবার OTP পাঠান' : 'OTP পাঠান'}
                  </button>
                </div>

                {otpSent && !form.otpVerified && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <input
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="OTP কোড লিখুন (যেমন: 123456)"
                      className={cn(inputCls, 'flex-1')}
                    />
                    <button type="button" onClick={handleVerifyOtp} className={btnPrimary}>
                      OTP যাচাই করুন
                    </button>
                  </div>
                )}

                <p className="text-[11px] text-slate-500">
                  আপনার ফোন নম্বর অন্য Public User-দের দেখানো হবে না। এটি যাচাই ও প্রয়োজনীয় যোগাযোগের জন্য ব্যবহার হবে।
                </p>
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                প্রোফাইল ছবি (ঐচ্ছিক — JPG/PNG/WebP, সর্বোচ্চ ৫ MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileChange(e, 'photoName')}
                  className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-1.5 file:font-semibold file:text-red-700"
                />
                {form.photoName && <span className="mt-1 block text-[11px] text-emerald-700">সংযুক্ত: {form.photoName}</span>}
              </label>
            </div>
          )}

          {/* STEP 2: রক্ত ও Donation-এর তথ্য */}
          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">ধাপ ২ — রক্ত ও Donation-এর তথ্য</h2>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-700">রক্তের গ্রুপ *</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {BLOOD_GROUPS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setForm({ ...form, bloodGroup: g })}
                      className={cn(
                        'rounded-xl border py-2 text-xs font-bold transition',
                        form.bloodGroup === g
                          ? 'border-red-600 bg-red-600 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
                {form.bloodGroup === 'জানি না' && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
                    “জানি না” নির্বাচন করলে রক্তের গ্রুপ যাচাই না হওয়া পর্যন্ত matching-এ সেটি অনিশ্চিত হিসেবে দেখাবে।
                  </p>
                )}
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                রক্তের গ্রুপ কীভাবে জানা হয়েছে?
                <select value={form.groupSource} onChange={(e) => setForm({ ...form, groupSource: e.target.value })} className={cn(inputCls, 'mt-1')}>
                  {GROUP_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                <span className="inline-flex items-center gap-1"><FileUp className="h-3.5 w-3.5 text-red-600" /> রক্তের গ্রুপের রিপোর্ট upload (ঐচ্ছিক — PDF/JPG/PNG, সর্বোচ্চ ৫ MB)</span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  onChange={(e) => handleFileChange(e, 'reportFileName')}
                  className="mt-1 block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-1.5 file:font-semibold file:text-red-700"
                />
                {form.reportFileName && <span className="mt-1 block text-[11px] text-emerald-700">সংযুক্ত: {form.reportFileName}</span>}
              </label>

              <div className="space-y-2 rounded-xl border border-slate-200 p-3.5">
                <p className="text-xs font-semibold text-slate-700">আগে রক্ত দিয়েছেন? *</p>
                <div className="flex gap-2">
                  {(['yes', 'no'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setForm({ ...form, donatedBefore: v, lastDonationDate: v === 'no' ? '' : form.lastDonationDate })}
                      className={cn(
                        'rounded-lg border px-4 py-1.5 text-xs font-semibold',
                        form.donatedBefore === v ? 'border-red-600 bg-rose-50 text-red-700' : 'border-slate-200 bg-white text-slate-700',
                      )}
                    >
                      {v === 'yes' ? 'হ্যাঁ' : 'না'}
                    </button>
                  ))}
                </div>

                {form.donatedBefore === 'yes' && (
                  <div className="grid gap-3 pt-2 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-slate-700">
                      শেষ কবে রক্ত দিয়েছেন? *
                      <input
                        type="date"
                        value={form.lastDonationDate}
                        onChange={(e) => setForm({ ...form, lastDonationDate: e.target.value })}
                        className={cn(inputCls, 'mt-1')}
                      />
                    </label>
                    <label className="text-xs font-semibold text-slate-700">
                      আগের donation হাসপাতাল নিশ্চিত করেছিল?
                      <select
                        value={form.prevConfirmedByHospital}
                        onChange={(e) => setForm({ ...form, prevConfirmedByHospital: e.target.value as DonorRegForm['prevConfirmedByHospital'] })}
                        className={cn(inputCls, 'mt-1')}
                      >
                        <option value="">নির্বাচন করুন</option>
                        <option value="yes">হ্যাঁ</option>
                        <option value="no">না</option>
                        <option value="unsure">মনে নেই</option>
                      </select>
                    </label>
                  </div>
                )}

                {form.donatedBefore === 'yes' && lastDonationDays !== null && lastDonationDays < 120 && (
                  <p className="mt-2 rounded-lg bg-amber-50 p-2.5 text-xs text-amber-900">
                    আপনার দেওয়া শেষ donation-এর তারিখ অনুযায়ী কিছু request আপনার জন্য উপযুক্ত নাও হতে পারে। চূড়ান্ত যোগ্যতা হাসপাতাল যাচাই করবে।
                  </p>
                )}
              </div>

              <label className="block text-xs font-semibold text-slate-700">
                রক্তের উপাদান দিতে আগ্রহী?
                <select value={form.componentPref} onChange={(e) => setForm({ ...form, componentPref: e.target.value })} className={cn(inputCls, 'mt-1')}>
                  {COMPONENTS.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
            </div>
          )}

          {/* STEP 3: এলাকা ও যাতায়াত */}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">ধাপ ৩ — এলাকা ও যাতায়াত</h2>

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="text-xs font-semibold text-slate-700">
                  বিভাগ *
                  <select
                    value={form.division}
                    onChange={(e) => setForm({ ...form, division: e.target.value, district: '', upazila: '' })}
                    className={cn(inputCls, 'mt-1')}
                  >
                    <option value="">নির্বাচন করুন</option>
                    {divisions.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  জেলা *
                  <select
                    value={form.district}
                    disabled={!form.division}
                    onChange={(e) => setForm({ ...form, district: e.target.value, upazila: '' })}
                    className={cn(inputCls, 'mt-1')}
                  >
                    <option value="">নির্বাচন করুন</option>
                    {districts.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  থানা বা উপজেলা
                  <select
                    value={form.upazila}
                    disabled={!form.district}
                    onChange={(e) => setForm({ ...form, upazila: e.target.value })}
                    className={cn(inputCls, 'mt-1')}
                  >
                    <option value="">নির্বাচন করুন</option>
                    {upazilas.map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  এলাকা বা Postcode
                  <input value={form.areaOrPostcode} onChange={(e) => setForm({ ...form, areaOrPostcode: e.target.value })} placeholder="যেমন: ধানমন্ডি / 1209" className={cn(inputCls, 'mt-1')} />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  কোন এলাকায় রক্ত দিতে পারবেন?
                  <input value={form.preferredAreas} onChange={(e) => setForm({ ...form, preferredAreas: e.target.value })} placeholder="যেমন: শাহবাগ, ধানমন্ডি, মিরপুর" className={cn(inputCls, 'mt-1')} />
                </label>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-700">সর্বোচ্চ কত দূর যেতে পারবেন?</p>
                <div className="flex flex-wrap gap-2">
                  {([
                    { k: '5', l: '৫ কিমি' },
                    { k: '10', l: '১০ কিমি' },
                    { k: '15', l: '১৫ কিমি' },
                    { k: 'custom', l: 'নিজের দূরত্ব নির্বাচন' },
                  ] as const).map((opt) => (
                    <button
                      key={opt.k}
                      type="button"
                      onClick={() => setForm({ ...form, maxDistance: opt.k })}
                      className={cn(
                        'rounded-lg border px-3 py-1.5 text-xs font-semibold',
                        form.maxDistance === opt.k ? 'border-red-600 bg-rose-50 text-red-700' : 'border-slate-200 bg-white text-slate-700',
                      )}
                    >
                      {opt.l}
                    </button>
                  ))}
                </div>
                {form.maxDistance === 'custom' && (
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={form.customDistance}
                    onChange={(e) => setForm({ ...form, customDistance: e.target.value })}
                    placeholder="দূরত্ব লিখুন (কিমি)"
                    className={cn(inputCls, 'mt-2 max-w-[200px]')}
                  />
                )}
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.useCurrentLocation}
                  onChange={(e) => setForm({ ...form, useCurrentLocation: e.target.checked })}
                  className="h-4 w-4 accent-red-600"
                />
                বর্তমান অবস্থান ব্যবহার করুন (ঐচ্ছিক — শুধু আনুমানিক দূরত্ব হিসাবের জন্য)
              </label>

              <label className="block text-xs font-semibold text-slate-700">
                যাতায়াতের কোনো সীমাবদ্ধতা আছে? (ঐচ্ছিক)
                <input value={form.travelNote} onChange={(e) => setForm({ ...form, travelNote: e.target.value })} placeholder="যেমন: রাত ১০টার পর যাতায়াত কঠিন" className={cn(inputCls, 'mt-1')} />
              </label>

              <p className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-500">
                আপনার অবস্থান রক্তের অনুরোধের কাছাকাছি ডোনার খুঁজতে ব্যবহার হবে। Exact address অন্য ব্যবহারকারীদের দেখানো হবে না।
              </p>
            </div>
          )}

          {/* STEP 4: Availability ও যোগাযোগের পছন্দ */}
          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">ধাপ ৪ — Availability ও যোগাযোগের পছন্দ</h2>

              <div className="space-y-2.5">
                <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 text-sm font-semibold text-slate-800">
                  <span>আমি এখন রক্তদানের অনুরোধ পেতে চাই</span>
                  <input type="checkbox" checked={form.availableNow} onChange={(e) => setForm({ ...form, availableNow: e.target.checked })} className="h-4 w-4 accent-red-600" />
                </label>
                <label className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/40 p-3.5 text-sm font-semibold text-slate-800">
                  <span>জরুরি অনুরোধ পেতে রাজি (আলাদা সম্মতি)</span>
                  <input type="checkbox" checked={form.emergencyConsent} onChange={(e) => setForm({ ...form, emergencyConsent: e.target.checked })} className="h-4 w-4 accent-red-600" />
                </label>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-slate-700">সাধারণত কোন দিন পাওয়া যায়? (ঐচ্ছিক)</p>
                <div className="flex flex-wrap gap-1.5">
                  {DAYS.map((d) => {
                    const active = form.availableDays.includes(d)
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            availableDays: active ? form.availableDays.filter((x) => x !== d) : [...form.availableDays, d],
                          })
                        }
                        className={cn('rounded-lg border px-3 py-1 text-xs font-semibold', active ? 'border-red-600 bg-red-600 text-white' : 'border-slate-200 bg-white text-slate-700')}
                      >
                        {d}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="text-xs font-semibold text-slate-700">
                  কোন সময়ে যোগাযোগ করা ভালো? (ঐচ্ছিক)
                  <input value={form.bestContactTime} onChange={(e) => setForm({ ...form, bestContactTime: e.target.value })} className={cn(inputCls, 'mt-1')} />
                </label>
                <label className="text-xs font-semibold text-slate-700">
                  কোন ভাষায় notification চান?
                  <select value={form.notifyLang} onChange={(e) => setForm({ ...form, notifyLang: e.target.value as 'bn' | 'en' })} className={cn(inputCls, 'mt-1')}>
                    <option value="bn">বাংলা</option>
                    <option value="en">English</option>
                  </select>
                </label>
              </div>

              <div className="rounded-xl border border-slate-200 p-3.5 text-xs">
                <p className="mb-2 font-semibold text-slate-700">কোন মাধ্যমে notification চান?</p>
                <div className="flex flex-wrap gap-4">
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.notifyApp} onChange={(e) => setForm({ ...form, notifyApp: e.target.checked })} className="accent-red-600" /> App notification</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.notifySms} onChange={(e) => setForm({ ...form, notifySms: e.target.checked })} className="accent-red-600" /> SMS (সেবা চালু থাকলে)</label>
                  <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.notifyCall} onChange={(e) => setForm({ ...form, notifyCall: e.target.checked })} className="accent-red-600" /> ফোনকল (প্রয়োজন হলে)</label>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">
                  অনুরোধের দূরত্ব: <strong>{distanceSummary}</strong>। সাধারণত সপ্তাহে সর্বোচ্চ ২–৩টি প্রাসঙ্গিক অনুরোধ পাঠানো হয়; Availability বন্ধ থাকলে কোনো matching notification পাঠানো হবে না।
                </p>
              </div>

              <label className="block max-w-xs text-xs font-semibold text-slate-700">
                সাময়িকভাবে অনুপলভ্য (নির্দিষ্ট তারিখ পর্যন্ত pause)
                <input type="date" value={form.pauseUntil} onChange={(e) => setForm({ ...form, pauseUntil: e.target.value })} className={cn(inputCls, 'mt-1')} />
              </label>
            </div>
          )}

          {/* STEP 5: যাচাই, গোপনীয়তা ও সম্মতি */}
          {step === 5 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-slate-900">ধাপ ৫ — যাচাই, গোপনীয়তা ও সম্মতি</h2>

              {/* Verification Statuses */}
              <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-slate-500">মোবাইল যাচাই</p>
                  <p className="mt-0.5 font-bold text-emerald-700">{form.otpVerified ? '✓ যাচাই হয়েছে' : 'বাকি'}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-slate-500">রক্তের গ্রুপ</p>
                  <p className="mt-0.5 font-bold text-slate-900">{bloodGroupVerifyStatus}</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-slate-500">পরিচয় যাচাই</p>
                  <p className="mt-0.5 font-bold text-slate-700">প্রযোজ্য হলে পরে</p>
                </div>
              </div>

              {/* Review Summary */}
              <div className="rounded-xl border border-rose-100 bg-rose-50/40 p-4 text-xs">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-900">জমা দেওয়ার আগে আপনার তথ্যের সারসংক্ষেপ</p>
                  <button type="button" onClick={() => setStep(1)} className="font-semibold text-red-600 hover:underline">
                    তথ্য সম্পাদনা করুন
                  </button>
                </div>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2 text-slate-700">
                  <li>• নাম: <strong>{form.fullName}</strong></li>
                  <li>• রক্তের গ্রুপ: <strong>{form.bloodGroup}</strong> ({bloodGroupVerifyStatus})</li>
                  <li>• এলাকা: <strong>{form.upazila ? `${form.upazila}, ` : ''}{form.district}</strong> ({distanceSummary})</li>
                  <li>• শেষ donation: <strong>{form.donatedBefore === 'yes' ? form.lastDonationDate : 'আগে রক্ত দেননি'}</strong></li>
                  <li>• Availability: <strong>{form.availableNow ? 'চালু' : 'বন্ধ'}</strong></li>
                  <li>• Notification: <strong>{form.notifyLang === 'bn' ? 'বাংলা' : 'English'}</strong></li>
                </ul>
              </div>

              {/* Consent Checkboxes */}
              <div className="space-y-2 text-xs text-slate-700">
                <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3">
                  <input type="checkbox" checked={form.acceptTerms} onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })} className="mt-0.5 h-4 w-4 accent-red-600" />
                  <span>আমি Terms and Conditions পড়েছি এবং সম্মতি দিচ্ছি।</span>
                </label>
                <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3">
                  <input type="checkbox" checked={form.acceptPrivacy} onChange={(e) => setForm({ ...form, acceptPrivacy: e.target.checked })} className="mt-0.5 h-4 w-4 accent-red-600" />
                  <span>আমি Privacy Policy পড়েছি এবং সম্মতি দিচ্ছি।</span>
                </label>
                <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3">
                  <input type="checkbox" checked={form.consentReceiveRequests} onChange={(e) => setForm({ ...form, consentReceiveRequests: e.target.checked })} className="mt-0.5 h-4 w-4 accent-red-600" />
                  <span>ডোনার হিসেবে প্রাসঙ্গিক রক্তের অনুরোধ পাওয়ার সম্মতি দিচ্ছি।</span>
                </label>
                <label className="flex items-start gap-2 rounded-lg border border-slate-200 p-3">
                  <input type="checkbox" checked={form.consentMatchingUse} onChange={(e) => setForm({ ...form, consentMatchingUse: e.target.checked })} className="mt-0.5 h-4 w-4 accent-red-600" />
                  <span>প্রয়োজনীয় তথ্য AI matching-এর জন্য নিরাপদভাবে ব্যবহারের সম্মতি দিচ্ছি।</span>
                </label>
              </div>
            </div>
          )}

          {/* Desktop Action Bar */}
          <div className="mt-6 hidden items-center justify-between border-t border-slate-100 pt-4 sm:flex">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => { setError(null); setStep((s) => Math.max(1, s - 1)) }}
              className={cn(btnSecondary, step === 1 && 'opacity-40')}
            >
              <ArrowLeft className="h-4 w-4" /> আগের ধাপে যান
            </button>
            {step < 5 ? (
              <button type="button" onClick={handleNext} className={btnPrimary}>
                পরবর্তী ধাপ <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="button" onClick={handleSubmit} className={btnPrimary}>
                <ClipboardCheck className="h-4 w-4" /> ডোনার হিসেবে নিবন্ধন সম্পন্ন করুন
              </button>
            )}
          </div>
        </Card>

        {/* Right Helpful Info Card (Desktop) */}
        <aside className="space-y-3">
          <Card className="p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <Info className="h-4 w-4 text-red-600" /> কেন এই তথ্য চাওয়া হচ্ছে?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              সঠিক রক্তের গ্রুপ, এলাকা, দূরত্ব ও প্রাপ্যতা জানা থাকলে জরুরি মুহূর্তে সিস্টেম দ্রুত উপযুক্ত ডোনারের শর্টলিস্ট তৈরি করতে পারে।
            </p>
          </Card>

          <Card className="p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" /> Privacy Summary
            </h3>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
              <li>• ফোন নম্বর public profile বা search-এ দেখাবে না।</li>
              <li>• Exact address ও live location গোপন থাকবে।</li>
              <li>• যেকোনো সময় availability বন্ধ বা সম্মতি প্রত্যাহার করা যাবে।</li>
            </ul>
          </Card>

          <Card className="border-amber-200 bg-amber-50/70 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
              <AlertTriangle className="h-4 w-4 text-amber-700" /> রক্তের জন্য কখনো টাকা দেবেন না
            </h3>
            <p className="mt-1 text-xs text-amber-900/90">
              রক্তদান সম্পূর্ণ স্বেচ্ছাসেবী। কেউ টাকা দাবি করলে সাথে সাথে রিপোর্ট করুন।
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => toast('সন্দেহজনক অর্থ দাবির রিপোর্ট জমা দেওয়ার অপশন চালু হয়েছে')}
                className="rounded-lg bg-amber-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-amber-950"
              >
                রিপোর্ট করুন
              </button>
              <Link to={`${PUB}/blood-request`} className="rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-amber-900 hover:bg-amber-50">
                জরুরি সহায়তা ও হাসপাতাল
              </Link>
            </div>
          </Card>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-14 z-30 flex items-center justify-between gap-2 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-xs sm:hidden">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => { setError(null); setStep((s) => Math.max(1, s - 1)) }}
          className={cn(btnSecondary, 'flex-1 text-xs', step === 1 && 'opacity-40')}
        >
          আগে যান
        </button>
        {step < 5 ? (
          <button type="button" onClick={handleNext} className={cn(btnPrimary, 'flex-1 text-xs')}>
            সংরক্ষণ ও পরের ধাপ
          </button>
        ) : (
          <button type="button" onClick={handleSubmit} className={cn(btnPrimary, 'flex-1 text-xs')}>
            নিবন্ধন সম্পন্ন করুন
          </button>
        )}
      </div>
    </div>
  )
}
