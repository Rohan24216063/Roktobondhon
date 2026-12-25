import { useMemo, useState } from 'react'
import {
  Award,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Droplets,
  HeartHandshake,
  Lock,
  MapPin,
  ShieldCheck,
  ToggleRight,
  UserCheck,
  UserRound,
  Users,
} from 'lucide-react'
import { BloodBadge, Card, Modal, btnPrimary, cn, inputCls } from '../ui'
import { useSocial } from '../store'

const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50'

type DonorTab = 'overview' | 'profile' | 'availability' | 'eligibility' | 'membership'

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']
const TIME_SLOTS = ['যেকোনো সময় (২৪/৭)', 'সকাল (৮:০০ – ১২:০০)', 'দুপুর (১২:০০ – ৫:০০)', 'সন্ধ্যা/রাত (৫:০০ – ১০:০০)']

interface DonorProfileData {
  fullName: string
  bloodGroup: string
  age: number
  weightKg: number
  district: string
  area: string
  neverDonated: boolean
  lastDonationDate: string // YYYY-MM-DD
  preferredTime: string
}

function daysSince(dateStr: string): number {
  if (!dateStr) return 999
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return 999
  const diff = Date.now() - d.getTime()
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)))
}

function nextEligibleDateLabel(neverDonated: boolean, lastDonationDate: string): string {
  if (neverDonated || !lastDonationDate) return 'আজ থেকেই রক্তদান করতে পারবেন'
  const d = new Date(lastDonationDate)
  if (Number.isNaN(d.getTime())) return 'আজ থেকেই রক্তদান করতে পারবেন'
  const next = new Date(d.getTime() + 120 * 24 * 60 * 60 * 1000)
  if (next.getTime() <= Date.now()) return 'আজ থেকেই রক্তদান করতে পারবেন'
  return next.toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })
}

export function DonorPage() {
  const { toast } = useSocial()

  // Public User can register as a donor only once
  const [donor, setDonor] = useState<DonorProfileData | null>(null)
  const [regModalOpen, setRegModalOpen] = useState(false)
  const [tab, setTab] = useState<DonorTab>('overview')

  // Registration form state
  const [regForm, setRegForm] = useState({
    fullName: 'রফিকুল ইসলাম',
    bloodGroup: 'O+',
    age: 24,
    weightKg: 62,
    district: 'ঢাকা',
    area: 'ধানমন্ডি',
    neverDonated: false,
    lastDonationDate: '2026-08-10',
    preferredTime: TIME_SLOTS[0],
    consent: false,
  })

  // Availability, Membership & Privacy states
  const [availability, setAvailability] = useState<'AVAILABLE' | 'EMERGENCY_ONLY' | 'UNAVAILABLE'>('AVAILABLE')
  const [orgs, setOrgs] = useState([
    { id: 'org-1', name: 'সন্ধানী (Sandhani) — ঢাকা মেডিকেল ইউনিট', joined: true, verified: true },
    { id: 'org-2', name: 'বাঁধন (Badhan) — ঢাকা বিশ্ববিদ্যালয় জোন', joined: false, verified: true },
    { id: 'org-3', name: 'কোয়ান্টাম ব্লাড ব্যাংক স্বেচ্ছাসেবক', joined: false, verified: true },
  ])
  const [privacy, setPrivacy] = useState({
    maskPhone: true,
    areaOnly: true,
    emergencyAlerts: true,
    storyNameConsent: false,
  })

  const stats = useMemo(() => {
    if (!donor) return null
    const elapsed = donor.neverDonated ? 999 : daysSince(donor.lastDonationDate)
    const daysLeft = donor.neverDonated ? 0 : Math.max(0, 120 - elapsed)
    const ageOk = donor.age >= 18 && donor.age <= 60
    const weightOk = donor.weightKg >= 50
    const gapOk = daysLeft === 0
    const eligible = ageOk && weightOk && gapOk
    return {
      elapsed,
      daysLeft,
      ageOk,
      weightOk,
      gapOk,
      eligible,
      nextDate: nextEligibleDateLabel(donor.neverDonated, donor.lastDonationDate),
    }
  }, [donor])

  function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!regForm.fullName.trim() || !regForm.district.trim() || !regForm.area.trim()) {
      toast('অনুগ্রহ করে নাম, জেলা ও এলাকা পূরণ করুন')
      return
    }
    if (!regForm.consent) {
      toast('ডোনার হিসেবে নিবন্ধন করতে সম্মতির ঘরে টিক দিন')
      return
    }
    setDonor({
      fullName: regForm.fullName.trim(),
      bloodGroup: regForm.bloodGroup,
      age: Number(regForm.age) || 18,
      weightKg: Number(regForm.weightKg) || 50,
      district: regForm.district.trim(),
      area: regForm.area.trim(),
      neverDonated: regForm.neverDonated,
      lastDonationDate: regForm.neverDonated ? '' : regForm.lastDonationDate,
      preferredTime: regForm.preferredTime,
    })
    setRegModalOpen(false)
    setTab('overview')
    toast('অভিনন্দন! আপনার ডোনার রেজিস্ট্রেশন সম্পন্ন হয়েছে।')
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-4">
      {/* Top Header */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <HeartHandshake className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">ডোনার ড্যাশবোর্ড (Donor Dashboard)</h1>
              <p className="text-xs text-slate-500">
                একজন পাবলিক ইউজার কেবল একবারই নিজের নামে ডোনার রেজিস্ট্রেশন করতে পারবেন
              </p>
            </div>
          </div>

          {!donor ? (
            <button type="button" onClick={() => setRegModalOpen(true)} className={btnPrimary}>
              <UserCheck className="h-4 w-4" /> Become a Donor
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <BloodBadge group={donor.bloodGroup} />
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" /> নিবন্ধিত ডোনার
              </span>
            </div>
          )}
        </div>
      </Card>

      {/* BEFORE REGISTRATION: Welcome & Become a Donor CTA */}
      {!donor && (
        <Card className="overflow-hidden border-rose-200 bg-gradient-to-br from-rose-50/70 via-white to-slate-50 p-6 sm:p-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-600 text-white shadow-md">
              <Droplets className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-2xl font-bold text-slate-900">রক্তদাতা হিসেবে যুক্ত হোন, জীবন বাঁচান</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              এখনো আপনার ডোনার প্রোফাইল তৈরি হয়নি। নিচের <strong>Become a Donor</strong> বাটনে ক্লিক করে আপনার রক্তের গ্রুপ, বয়স, ওজন, এলাকা ও সর্বশেষ রক্তদানের তথ্য দিয়ে একবার নিবন্ধন করুন। এরপর আপনার তথ্য অনুযায়ী পুরো ডোনার ড্যাশবোর্ড চালু হয়ে যাবে।
            </p>

            <div className="mt-5 grid gap-3 text-left sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-bold text-red-600">১. একজনই নিবন্ধন</p>
                <p className="mt-1 text-xs text-slate-600">পাবলিক ইউজার অ্যাকাউন্টে নিজের নামে কেবল একটি ডোনার প্রোফাইল তৈরি করা যায়।</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-bold text-red-600">২. অটো যোগ্যতা হিসাব</p>
                <p className="mt-1 text-xs text-slate-600">আপনার তথ্য অনুযায়ী কবে রক্ত দিতে পারবেন (১২০ দিন নিয়ম) তা স্বয়ংক্রিয়ভাবে দেখাবে।</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-bold text-red-600">৩. নিরাপদ ও নিয়ন্ত্রিত</p>
                <p className="mt-1 text-xs text-slate-600">প্রাপ্যতা, পছন্দের সময় ও ফোন নম্বর গোপন রাখার পূর্ণ নিয়ন্ত্রণ আপনার হাতে।</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRegModalOpen(true)}
              className={cn(btnPrimary, 'mt-6 px-6 py-3 text-sm shadow-md shadow-red-600/20')}
            >
              <HeartHandshake className="h-5 w-5" /> Become a Donor (ডোনার রেজিস্ট্রেশন করুন)
            </button>
          </div>
        </Card>
      )}

      {/* AFTER REGISTRATION: Personalized Donor Dashboard */}
      {donor && stats && (
        <>
          {/* Dynamic Status Banner: When they can donate & what they can do */}
          <Card
            className={cn(
              'p-4 sm:p-5',
              stats.eligible
                ? 'border-emerald-200 bg-emerald-50/50'
                : 'border-amber-200 bg-amber-50/50',
            )}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-base font-bold text-slate-900">
                  <CheckCircle2 className={cn('h-5 w-5', stats.eligible ? 'text-emerald-600' : 'text-amber-600')} />
                  {stats.eligible
                    ? `${donor.fullName}, আপনি এখন রক্তদানের জন্য সম্পূর্ণ যোগ্য!`
                    : `${donor.fullName}, আপনার পরবর্তী রক্তদানের জন্য অপেক্ষা করতে হবে`}
                </p>
                <p className="mt-1 text-xs text-slate-700">
                  <strong>পরবর্তী রক্তদানের সময়:</strong> {stats.nextDate} · <strong>পছন্দের সময়:</strong> {donor.preferredTime}
                </p>
                {!stats.eligible && (
                  <p className="mt-1 text-xs font-medium text-amber-800">
                    {!stats.ageOk && '• বয়স ১৮–৬০ বছরের মধ্যে হতে হবে। '}
                    {!stats.weightOk && '• ওজন কমপক্ষে ৫০ কেজি হতে হবে। '}
                    {!stats.gapOk && `• ১২০ দিনের বিরতি পূর্ণ হতে আরও ${stats.daysLeft} দিন বাকি।`}
                  </p>
                )}
              </div>
              <span
                className={cn(
                  'rounded-full px-3 py-1 text-xs font-bold',
                  availability === 'AVAILABLE'
                    ? 'bg-emerald-600 text-white'
                    : availability === 'EMERGENCY_ONLY'
                      ? 'bg-amber-600 text-white'
                      : 'bg-slate-600 text-white',
                )}
              >
                {availability === 'AVAILABLE' ? 'রক্তদানে প্রস্তুত' : availability === 'EMERGENCY_ONLY' ? 'শুধু জরুরি' : 'অপ্রাপ্য'}
              </span>
            </div>
          </Card>

          {/* Sub-navigation Tabs */}
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {([
              { key: 'overview', label: 'ড্যাশবোর্ড ও করণীয়', icon: HeartHandshake },
              { key: 'profile', label: 'ডোনার প্রোফাইল', icon: UserRound },
              { key: 'availability', label: 'প্রাপ্যতা ও সময়', icon: ToggleRight },
              { key: 'eligibility', label: 'যোগ্যতা ও যাচাই', icon: ClipboardCheck },
              { key: 'membership', label: 'সদস্যপদ ও গোপনীয়তা', icon: Lock },
            ] as const).map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition',
                  tab === t.key ? 'bg-red-600 text-white shadow-xs' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50',
                )}
              >
                <t.icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            ))}
          </div>

          {/* Tab 1: Overview & Capabilities based on Donor Info */}
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-4">
                <Card className="p-4">
                  <p className="text-xs font-semibold text-slate-500">রক্তের গ্রুপ</p>
                  <p className="mt-1 text-2xl font-bold text-red-600">{donor.bloodGroup}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{donor.area}, {donor.district}</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold text-slate-500">বয়স ও ওজন</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">{donor.age} বছর</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">ওজন: {donor.weightKg} কেজি</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold text-slate-500">পরবর্তী রক্তদান</p>
                  <p className={cn('mt-1 text-lg font-bold', stats.eligible ? 'text-emerald-600' : 'text-amber-600')}>
                    {stats.eligible ? 'এখনই যোগ্য' : `${stats.daysLeft} দিন পর`}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">১২০ দিন বিরতি নিয়ম</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs font-semibold text-slate-500">পছন্দের সময়</p>
                  <p className="mt-1 text-sm font-bold text-slate-900">{donor.preferredTime}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">প্রাপ্যতা অনুযায়ী</p>
                </Card>
              </div>

              <Card className="p-5">
                <h2 className="text-sm font-bold text-slate-900">আপনার তথ্য অনুযায়ী আপনি যা করতে পারবেন</h2>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 text-xs text-slate-700">
                  <li className="flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                    <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>
                      <strong>{donor.bloodGroup} রক্তের অনুরোধে সাড়া:</strong>{' '}
                      {stats.eligible
                        ? `${donor.district} এলাকার যাচাইকৃত অনুরোধে সরাসরি "রক্ত দিতে চাই" জানাতে পারবেন।`
                        : `যোগ্যতা পূর্ণ হলে (${stats.nextDate}) রক্তদানে সাড়া দিতে পারবেন।`}
                    </span>
                  </li>
                  <li className="flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>
                      <strong>সময় ও প্রাপ্যতা নিয়ন্ত্রণ:</strong> আপনার নির্ধারিত সময় ({donor.preferredTime}) অনুযায়ী জরুরি ম্যাচিং অ্যালার্ট পাবেন।
                    </span>
                  </li>
                  <li className="flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>
                      <strong>হাসপাতাল যাচাই ও ব্যাজ:</strong> রক্তদানের পর হাসপাতাল থেকে যাচাইকৃত সনদ যুক্ত করে Verified Donor ব্যাজ পাবেন।
                    </span>
                  </li>
                  <li className="flex items-start gap-2 rounded-xl bg-slate-50 p-3">
                    <Users className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                    <span>
                      <strong>সংগঠনের সদস্যপদ:</strong> সম্মতি দিয়ে সন্ধানী, বাঁধন বা অন্য স্বেচ্ছাসেবী সংগঠনে যুক্ত থাকতে পারবেন।
                    </span>
                  </li>
                </ul>
              </Card>
            </div>
          )}

          {/* Tab 2: Donor Profile */}
          {tab === 'profile' && (
            <Card className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-lg font-bold text-red-600">
                    {donor.fullName[0]}
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">{donor.fullName}</h2>
                    <p className="flex items-center gap-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5" /> {donor.area}, {donor.district} · বয়স {donor.age} · ওজন {donor.weightKg} কেজি
                    </p>
                  </div>
                </div>
                <BloodBadge group={donor.bloodGroup} />
              </div>

              <div className="grid gap-2.5 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-slate-500">সর্বশেষ রক্তদান</p>
                  <p className="mt-0.5 font-bold text-slate-900">
                    {donor.neverDonated ? 'আগে কখনো রক্তদান করা হয়নি' : donor.lastDonationDate}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-slate-500">পরবর্তী রক্তদানের তারিখ</p>
                  <p className="mt-0.5 font-bold text-emerald-700">{stats.nextDate}</p>
                </div>
              </div>
            </Card>
          )}

          {/* Tab 3: Availability & Preferred Time */}
          {tab === 'availability' && (
            <Card className="space-y-4 p-5">
              <h2 className="text-base font-bold text-slate-900">ডোনারের প্রাপ্যতা ও পছন্দের সময়</h2>
              <div className="grid gap-2.5 sm:grid-cols-3">
                {([
                  { key: 'AVAILABLE', title: 'রক্তদানে প্রস্তুত', desc: 'সব যাচাইকৃত অনুরোধে ম্যাচিং পাবেন' },
                  { key: 'EMERGENCY_ONLY', title: 'শুধু জরুরি অনুরোধ', desc: 'শুধু অতি জরুরি (Critical) অনুরোধ পাবেন' },
                  { key: 'UNAVAILABLE', title: 'সাময়িকভাবে অপ্রাপ্য', desc: 'কোনো ম্যাচিং অনুরোধ পাঠানো হবে না' },
                ] as const).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => { setAvailability(opt.key); toast(`প্রাপ্যতা: ${opt.title}`) }}
                    className={cn(
                      'rounded-xl border p-3.5 text-left transition',
                      availability === opt.key ? 'border-red-300 bg-rose-50/70 ring-1 ring-red-200' : 'border-slate-200 bg-white hover:bg-slate-50',
                    )}
                  >
                    <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                    <p className="mt-1 text-xs text-slate-600">{opt.desc}</p>
                  </button>
                ))}
              </div>
              <label className="block max-w-sm text-xs font-semibold text-slate-700">
                রক্তদানের পছন্দের সময়
                <select
                  value={donor.preferredTime}
                  onChange={(e) => { setDonor({ ...donor, preferredTime: e.target.value }); toast('পছন্দের সময় আপডেট হয়েছে') }}
                  className={cn(inputCls, 'mt-1')}
                >
                  {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </Card>
          )}

          {/* Tab 4: Eligibility & Verification */}
          {tab === 'eligibility' && (
            <div className="space-y-4">
              <Card className="space-y-3 p-5">
                <h2 className="text-base font-bold text-slate-900">ডোনারের যোগ্যতা (Donor Eligibility)</h2>
                <div className="grid gap-2.5 sm:grid-cols-3 text-xs">
                  <div className={cn('rounded-xl border p-3', stats.ageOk ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/60')}>
                    <p className="font-bold">বয়স: {donor.age} বছর</p>
                    <p className="mt-0.5 text-slate-600">{stats.ageOk ? '✓ ১৮–৬০ বছরের মধ্যে' : '✗ ১৮–৬০ বছর হতে হবে'}</p>
                  </div>
                  <div className={cn('rounded-xl border p-3', stats.weightOk ? 'border-emerald-200 bg-emerald-50/60' : 'border-rose-200 bg-rose-50/60')}>
                    <p className="font-bold">ওজন: {donor.weightKg} কেজি</p>
                    <p className="mt-0.5 text-slate-600">{stats.weightOk ? '✓ কমপক্ষে ৫০ কেজি' : '✗ কমপক্ষে ৫০ কেজি হতে হবে'}</p>
                  </div>
                  <div className={cn('rounded-xl border p-3', stats.gapOk ? 'border-emerald-200 bg-emerald-50/60' : 'border-amber-200 bg-amber-50/60')}>
                    <p className="font-bold">বিরতি: {donor.neverDonated ? 'প্রথমবার' : `${stats.elapsed} দিন`}</p>
                    <p className="mt-0.5 text-slate-600">{stats.gapOk ? '✓ ১২০ দিন পূর্ণ হয়েছে' : `আরও ${stats.daysLeft} দিন বাকি`}</p>
                  </div>
                </div>
              </Card>

              <Card className="space-y-3 p-5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900">ডোনার যাচাই (Donor Verification)</h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                    <Award className="h-3.5 w-3.5" /> ১২০ দিন স্ট্যান্ডার্ড
                  </span>
                </div>
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
                  <strong>নোট:</strong> পুরনো অনেক জায়গায় ৯০ দিনের কথা লেখা থাকলেও নিরাপদ রক্তদানের জন্য ১২০ দিন (৪ মাস) বিরতি অনুসরণ করা হয়।
                </div>
                <button type="button" onClick={() => toast('রক্তদানের সনদ যাচাইয়ের জন্য পাঠানো হয়েছে')} className={btnSecondary}>
                  <Calendar className="h-4 w-4 text-red-600" /> রক্তদানের সনদ যাচাইয়ের অনুরোধ করুন
                </button>
              </Card>
            </div>
          )}

          {/* Tab 5: Membership & Privacy */}
          {tab === 'membership' && (
            <div className="space-y-4">
              <Card className="space-y-3 p-5">
                <h2 className="text-base font-bold text-slate-900">ডোনারের সদস্যপদ (Donor Membership)</h2>
                {orgs.map((o) => (
                  <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{o.name}</p>
                      <p className="text-[11px] text-emerald-700">✓ যাচাইকৃত সংগঠন</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setOrgs((prev) => prev.map((x) => (x.id === o.id ? { ...x, joined: !x.joined } : x)))
                        toast(o.joined ? 'সদস্যপদ বাতিল করা হয়েছে' : 'সদস্য হিসেবে যুক্ত হয়েছেন!')
                      }}
                      className={o.joined ? btnSecondary : btnPrimary}
                    >
                      {o.joined ? 'যুক্ত আছেন (ত্যাগ)' : 'যুক্ত হোন'}
                    </button>
                  </div>
                ))}
              </Card>

              <Card className="space-y-2.5 p-5">
                <h2 className="text-base font-bold text-slate-900">ডোনারের গোপনীয়তা ও সম্মতি</h2>
                {([
                  { key: 'maskPhone', label: 'ফোন নম্বর আংশিক ঢাকা রাখুন (যেমন: 017XX-XXX678)' },
                  { key: 'areaOnly', label: 'পূর্ণ ঠিকানার বদলে শুধু এলাকা ও জেলা দেখান' },
                  { key: 'emergencyAlerts', label: 'জরুরি রক্তের অনুরোধে ম্যাচিং নোটিফিকেশন গ্রহণ করুন' },
                  { key: 'storyNameConsent', label: 'রক্তদানের গল্পে আমার নাম প্রকাশের সম্মতি দিন' },
                ] as const).map((item) => (
                  <label key={item.key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-sm text-slate-800">
                    <span>{item.label}</span>
                    <input
                      type="checkbox"
                      checked={privacy[item.key]}
                      onChange={(e) => {
                        setPrivacy({ ...privacy, [item.key]: e.target.checked })
                        toast('গোপনীয়তা সেটিংস সংরক্ষিত হয়েছে')
                      }}
                      className="h-4 w-4 accent-red-600"
                    />
                  </label>
                ))}
              </Card>
            </div>
          )}
        </>
      )}

      {/* Become a Donor Registration Modal */}
      {regModalOpen && (
        <Modal title="Become a Donor — ডোনার রেজিস্ট্রেশন" onClose={() => setRegModalOpen(false)}>
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-red-800">
              একজন পাবলিক ইউজার কেবল একবারই নিজের নামে ডোনার রেজিস্ট্রেশন করতে পারবেন। আপনার তথ্য অনুযায়ী ড্যাশবোর্ড সাজানো হবে।
            </p>

            <label className="block text-xs font-semibold text-slate-700">
              আপনার পূর্ণ নাম *
              <input value={regForm.fullName} onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })} className={cn(inputCls, 'mt-1')} />
            </label>

            <div className="grid grid-cols-3 gap-2.5">
              <label className="text-xs font-semibold text-slate-700">
                রক্তের গ্রুপ *
                <select value={regForm.bloodGroup} onChange={(e) => setRegForm({ ...regForm, bloodGroup: e.target.value })} className={cn(inputCls, 'mt-1')}>
                  {BLOOD_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-700">
                বয়স (বছর) *
                <input type="number" min={18} max={65} value={regForm.age} onChange={(e) => setRegForm({ ...regForm, age: Number(e.target.value) })} className={cn(inputCls, 'mt-1')} />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                ওজন (কেজি) *
                <input type="number" min={40} max={150} value={regForm.weightKg} onChange={(e) => setRegForm({ ...regForm, weightKg: Number(e.target.value) })} className={cn(inputCls, 'mt-1')} />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="text-xs font-semibold text-slate-700">
                জেলা *
                <input value={regForm.district} onChange={(e) => setRegForm({ ...regForm, district: e.target.value })} className={cn(inputCls, 'mt-1')} />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                এলাকা *
                <input value={regForm.area} onChange={(e) => setRegForm({ ...regForm, area: e.target.value })} className={cn(inputCls, 'mt-1')} />
              </label>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={regForm.neverDonated}
                onChange={(e) => setRegForm({ ...regForm, neverDonated: e.target.checked })}
                className="h-4 w-4 accent-red-600"
              />
              আমি আগে কখনো রক্তদান করিনি (প্রথমবার রক্তদাতা)
            </label>

            {!regForm.neverDonated && (
              <label className="block text-xs font-semibold text-slate-700">
                সর্বশেষ রক্তদানের তারিখ
                <input
                  type="date"
                  value={regForm.lastDonationDate}
                  onChange={(e) => setRegForm({ ...regForm, lastDonationDate: e.target.value })}
                  className={cn(inputCls, 'mt-1')}
                />
              </label>
            )}

            <label className="block text-xs font-semibold text-slate-700">
              রক্তদানের পছন্দের সময়
              <select value={regForm.preferredTime} onChange={(e) => setRegForm({ ...regForm, preferredTime: e.target.value })} className={cn(inputCls, 'mt-1')}>
                {TIME_SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>

            <label className="flex items-start gap-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-700">
              <input type="checkbox" checked={regForm.consent} onChange={(e) => setRegForm({ ...regForm, consent: e.target.checked })} className="mt-0.5 h-4 w-4 accent-red-600" />
              <span>আমি স্বেচ্ছায় রক্তদাতা হিসেবে নিবন্ধন করছি এবং আমার প্রদত্ত তথ্য সঠিক।</span>
            </label>

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setRegModalOpen(false)} className={btnSecondary}>বাতিল</button>
              <button type="submit" className={btnPrimary}>নিবন্ধন সম্পন্ন করুন</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
