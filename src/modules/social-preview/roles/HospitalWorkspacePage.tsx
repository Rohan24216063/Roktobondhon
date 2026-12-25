import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRightLeft,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Droplets,
  Package,
  Plus,
  QrCode,
  ShieldCheck,
  Thermometer,
  Users,
} from 'lucide-react'
import { BloodBadge, Card, DemoBadge, btnPrimary, cn, inputCls } from '../ui'
import { useRole } from './roleStore'

type HospTab =
  | 'dashboard'
  | 'requests'
  | 'donors'
  | 'inventory'
  | 'fridge'
  | 'confirmation'
  | 'transfer'
  | 'profile'
  | 'staff'

const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50'

export function HospitalWorkspacePage({ initialTab = 'dashboard' }: { initialTab?: HospTab }) {
  const { toast } = useRole()
  const [tab, setTab] = useState<HospTab>(initialTab)

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  // Requests state
  const [reqFilter, setReqFilter] = useState('ALL')
  const [radiusStep, setRadiusStep] = useState<1 | 2 | 3>(2) // 1: 5km, 2: 10km, 3: পুরো জেলা
  const [newHospReqOpen, setNewHospReqOpen] = useState(false)
  const [newHospReq, setNewHospReq] = useState({ bloodGroup: 'O−', component: 'Whole Blood', units: 2, ward: 'Ward 4B', neededAt: 'আজ, রাত ৯:০০' })
  const [shortlist, setShortlist] = useState([
    { id: 'ds-1', name: 'তানভীর আহমেদ', group: 'O−', score: 94, dist: '২.৪ কিমি (৫ কিমি)', verifiedGroup: true, verifiedMobile: true, reason: 'রক্তের গ্রুপ মিলে · ৫ কিমি এলাকার মধ্যে · অনুরোধ পেতে আগ্রহী', notified: true, response: 'Accept' },
    { id: 'ds-2', name: 'সাদিয়া ইসলাম', group: 'O−', score: 86, dist: '৬.৮ কিমি (১০ কিমি)', verifiedGroup: false, verifiedMobile: true, reason: '১০ কিমি এলাকার মধ্যে · শেষ রক্তদান ১৪৫ দিন আগে (গ্রুপ: ডোনারের দেওয়া)', notified: true, response: 'Maybe' },
    { id: 'ds-3', name: 'মাহমুদুল হাসান', group: 'O−', score: 78, dist: '১২.৫ কিমি (পুরো জেলা)', verifiedGroup: true, verifiedMobile: true, reason: 'Verified ডোনার · জরুরি সম্মতি আছে', notified: false, response: 'Pending' },
  ])
  const [transfers, setTransfers] = useState([
    {
      id: 'tr-1',
      bagId: 'BAG-2026-901',
      group: 'O−',
      component: 'Whole Blood',
      expiry: '২ দিন বাকি (FEFO)',
      toHospital: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU)',
      aiReason: 'মেয়াদ ২ দিন বাকি এবং BSMMU-তে O− মজুত কম — অপচয় রোধে transfer পরামর্শ (AI Advisory)',
      status: 'PENDING_RECEIVER' as 'SUGGESTED' | 'PENDING_RECEIVER' | 'APPROVED' | 'RECEIVED',
    },
    {
      id: 'tr-2',
      bagId: 'BAG-2026-845',
      group: 'B+',
      component: 'Platelet',
      expiry: '৩ দিন বাকি (FEFO)',
      toHospital: 'জাতীয় হৃদরোগ ইনস্টিটিউট (NICVD)',
      aiReason: 'NICVD-তে B+ Platelet-এর জরুরি চাহিদা রয়েছে (AI Advisory)',
      status: 'SUGGESTED' as 'SUGGESTED' | 'PENDING_RECEIVER' | 'APPROVED' | 'RECEIVED',
    },
  ])
  const [requests, setRequests] = useState([
    {
      id: 'hr-1',
      status: 'PENDING',
      bloodGroup: 'O−',
      component: 'Whole Blood',
      units: 2,
      found: 0,
      neededAt: 'আজ, রাত ৮:০০',
      source: 'Public User Draft',
      code: '',
      duplicateWarn: false,
    },
    {
      id: 'hr-2',
      status: 'APPROVED',
      bloodGroup: 'B+',
      component: 'Platelet',
      units: 3,
      found: 2,
      neededAt: 'আগামীকাল, সকাল ১০:০০',
      source: 'Hospital Internal (Ward 4B)',
      code: 'REQ-DMCH-2026-0412',
      duplicateWarn: false,
    },
    {
      id: 'hr-3',
      status: 'PENDING',
      bloodGroup: 'A+',
      component: 'PRBC',
      units: 1,
      found: 0,
      neededAt: 'আজ, সন্ধ্যা ৬:৩০',
      source: 'Public User Draft',
      code: '',
      duplicateWarn: true,
    },
  ])

  // Inventory state (FEFO sorted)
  const [bags, setBags] = useState([
    { id: 'BAG-2026-901', group: 'O−', component: 'Whole Blood', expiry: '২৭ ডিসেম্বর ২০২৬ (২ দিন বাকি)', expired: false, quarantine: false, fridge: 'Fridge-A1', status: 'মজুতে', fefo: true },
    { id: 'BAG-2026-845', group: 'B+', component: 'Platelet', expiry: '২৮ ডিসেম্বর ২০২৬ (৩ দিন বাকি)', expired: false, quarantine: false, fridge: 'Fridge-P2', status: 'Reserve', fefo: true },
    { id: 'BAG-2026-712', group: 'A+', component: 'PRBC', expiry: '১৫ জানুয়ারি ২০২৭', expired: false, quarantine: false, fridge: 'Fridge-A2', status: 'মজুতে', fefo: false },
    { id: 'BAG-2026-600', group: 'B+', component: 'Platelet', expiry: '২০ ডিসেম্বর ২০২৬ (মেয়াদোত্তীর্ণ)', expired: true, quarantine: true, fridge: 'Quarantine-Q1', status: 'Quarantine', fefo: false },
  ])

  // Fridge Simulated IoT
  const [fridges, setFridges] = useState([
    { id: 'FRIDGE-A1', loc: 'Main Blood Bank', temp: '4.2°C', range: '2°C – 6°C', alert: false, ackBy: '' },
    { id: 'FRIDGE-P2', loc: 'Platelet Agitator', temp: '24.8°C', range: '20°C – 24°C', alert: true, ackBy: '' },
  ])

  // Donation confirmation & Audit log
  const [scanCode, setScanCode] = useState('REQ-DMCH-2026-0412')
  const [bagScan, setBagScan] = useState('BAG-2026-845')
  const [confirmError, setConfirmError] = useState<string | null>(null)
  const [auditLogs, setAuditLogs] = useState<Array<{ time: string; staff: string; action: string }>>([
    { time: 'সকাল ১০:১৫', staff: 'Blood Bank Officer', action: 'REQ-DMCH-2026-0412 অনুমোদন ও Request Code তৈরি (DEMO)' },
  ])

  const navItems: Array<{ key: HospTab; label: string; icon: typeof Building2 }> = [
    { key: 'dashboard', label: 'Dashboard', icon: Activity },
    { key: 'requests', label: 'Blood Requests', icon: Droplets },
    { key: 'donors', label: 'Donors', icon: Users },
    { key: 'inventory', label: 'Blood Inventory', icon: Package },
    { key: 'fridge', label: 'Fridge & IoT', icon: Thermometer },
    { key: 'confirmation', label: 'Donation Confirm', icon: ClipboardCheck },
    { key: 'transfer', label: 'Transfer', icon: ArrowRightLeft },
    { key: 'profile', label: 'Hospital Profile', icon: Building2 },
    { key: 'staff', label: 'Staff & Access', icon: ShieldCheck },
  ]

  function approveRequest(id: string) {
    const code = `REQ-DMCH-2026-${Math.floor(1000 + Math.random() * 9000)}`
    setRequests((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'APPROVED', code } : r)),
    )
    toast(`অনুমোদিত হয়েছে! Request Code তৈরি হয়েছে: ${code}`)
  }

  const currentMeta = navItems.find((n) => n.key === tab) ?? navItems[0]

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:px-4">
      {/* Standalone Page Header */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <currentMeta.icon className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Hospital — {currentMeta.label}</h1>
                <DemoBadge />
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                  ✓ Verified Hospital
                </span>
              </div>
              <p className="text-xs text-slate-500">ঢাকা মেডিকেল কলেজ হাসপাতাল (DMCH)</p>
            </div>
          </div>
          <Link to="/social-preview/hospital" className={btnSecondary}>
            <ArrowLeft className="h-3.5 w-3.5" /> Newsfeed-এ ফিরুন
          </Link>
        </div>
      </Card>

      {/* 1. Hospital Dashboard */}
      {tab === 'dashboard' && (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <Card className="p-4">
              <p className="text-xs text-slate-500">যাচাইয়ের অপেক্ষায় Request</p>
              <p className="mt-1 text-2xl font-bold text-amber-600">{requests.filter((r) => r.status === 'PENDING').length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">চলমান ও জরুরি Request</p>
              <p className="mt-1 text-2xl font-bold text-red-600">{requests.filter((r) => r.status === 'APPROVED').length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">মেয়াদ ঘনিয়ে আসা ব্যাগ (FEFO)</p>
              <p className="mt-1 text-2xl font-bold text-orange-600">{bags.filter((b) => b.fefo).length}</p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-slate-500">তাপমাত্রা সতর্কতা (Simulated IoT)</p>
              <p className="mt-1 text-2xl font-bold text-rose-600">{fridges.filter((f) => f.alert && !f.ackBy).length}</p>
            </Card>
          </div>

          <Card className="p-4">
            <h2 className="text-sm font-bold text-slate-900">দ্রুত কাজের Shortcut</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={() => setTab('requests')} className={btnPrimary}>Pending Request যাচাই করুন</button>
              <button type="button" onClick={() => setTab('confirmation')} className={btnSecondary}>Donation Confirm করুন</button>
              <button type="button" onClick={() => setTab('inventory')} className={btnSecondary}>Blood Inventory (FEFO)</button>
              <button type="button" onClick={() => setTab('fridge')} className={btnSecondary}>Fridge Alert দেখুন</button>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              গোপনীয়তা: রোগীর নাম dashboard summary card-এ দেখানো হয় না। কেবল অনুমোদিত staff access-controlled অংশে দেখতে পারবেন।
            </p>
          </Card>
        </div>
      )}

      {/* 2. Blood Requests */}
      {tab === 'requests' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {['ALL', 'PENDING', 'APPROVED'].map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setReqFilter(f)}
                  className={cn('rounded-full px-3 py-1 text-xs font-semibold', reqFilter === f ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200')}
                >
                  {f === 'ALL' ? 'সব Request' : f === 'PENDING' ? 'যাচাইয়ের অপেক্ষায়' : 'অনুমোদিত'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setNewHospReqOpen((v) => !v)}
              className={btnPrimary}
            >
              <Plus className="h-4 w-4" /> নতুন Hospital Request
            </button>
          </div>

          {/* Hospital Internal Request Form */}
          {newHospReqOpen && (
            <Card className="border-sky-200 bg-sky-50/40 p-4">
              <p className="text-sm font-bold text-slate-900">নতুন Hospital Internal Request তৈরি (DEMO)</p>
              <p className="mt-0.5 text-[11px] text-slate-600">প্রকাশ্য অংশে রোগীর নাম বা রোগের বিবরণ দেখানো হবে না; অভ্যন্তরীণ Ward reference শুধু অনুমোদিত staff দেখবেন।</p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-5">
                <select value={newHospReq.bloodGroup} onChange={(e) => setNewHospReq({ ...newHospReq, bloodGroup: e.target.value })} className={inputCls}>
                  {['A+', 'A−', 'B+', 'B−', 'O+', 'O−', 'AB+', 'AB−'].map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
                <select value={newHospReq.component} onChange={(e) => setNewHospReq({ ...newHospReq, component: e.target.value })} className={inputCls}>
                  {['Whole Blood', 'PRBC', 'Platelet', 'Plasma'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="number" min={1} max={10} value={newHospReq.units} onChange={(e) => setNewHospReq({ ...newHospReq, units: Number(e.target.value) })} className={inputCls} />
                <input value={newHospReq.ward} onChange={(e) => setNewHospReq({ ...newHospReq, ward: e.target.value })} placeholder="Ward Reference" className={inputCls} />
                <button
                  type="button"
                  onClick={() => {
                    const code = `REQ-DMCH-2026-${Math.floor(1000 + Math.random() * 9000)}`
                    setRequests((prev) => [
                      {
                        id: 'hr-' + Date.now(),
                        status: 'APPROVED',
                        bloodGroup: newHospReq.bloodGroup,
                        component: newHospReq.component,
                        units: newHospReq.units,
                        found: 0,
                        neededAt: newHospReq.neededAt,
                        source: `Hospital Internal (${newHospReq.ward})`,
                        code,
                        duplicateWarn: false,
                      },
                      ...prev,
                    ])
                    setNewHospReqOpen(false)
                    toast(`Hospital Request তৈরি ও অনুমোদিত হয়েছে (DEMO): ${code}`)
                  }}
                  className={btnPrimary}
                >
                  তৈরি করুন
                </button>
              </div>
            </Card>
          )}

          {requests
            .filter((r) => reqFilter === 'ALL' || r.status === reqFilter)
            .map((r) => (
              <Card key={r.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <BloodBadge group={r.bloodGroup} />
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {r.component} · {r.units} ব্যাগ {r.code && <span className="ml-1 text-xs text-emerald-700">({r.code})</span>}
                      </p>
                      <p className="text-xs text-slate-500">{r.source} · প্রয়োজন: {r.neededAt}</p>
                      {r.duplicateWarn && (
                        <p className="mt-1 inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          <AlertTriangle className="h-3 w-3" /> সতর্কতা: একই রকম request আগে থাকতে পারে
                        </p>
                      )}
                    </div>
                  </div>
                  <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-bold', r.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800')}>
                    {r.status === 'APPROVED' ? `অনুমোদিত (${r.found}/${r.units})` : 'যাচাইয়ের অপেক্ষায়'}
                  </span>
                </div>

                {r.status === 'PENDING' && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                    <button type="button" onClick={() => approveRequest(r.id)} className={btnPrimary}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> অনুমোদন করুন ও Request Code তৈরি করুন
                    </button>
                    <button type="button" onClick={() => toast('আরও তথ্যের অনুরোধ পাঠানো হয়েছে (DEMO)')} className={btnSecondary}>আরও তথ্য চান</button>
                    <button type="button" onClick={() => toast('কারণসহ বাতিল করা হয়েছে (DEMO)')} className={btnSecondary}>বাতিল করুন</button>
                    <button type="button" onClick={() => toast('সন্দেহজনক হিসেবে রিপোর্ট করা হয়েছে (DEMO)')} className={cn(btnSecondary, 'text-rose-700')}>রিপোর্ট করুন</button>
                  </div>
                )}

                {/* Approved Request: Radius Escalation + AI Donor Shortlist */}
                {r.status === 'APPROVED' && r.id === 'hr-2' && (
                  <div className="mt-4 space-y-3 border-t border-slate-100 pt-3">
                    {/* 5km -> 10km -> Full District Escalation */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-800">ধাপে ধাপে Donor Search (Radius Escalation · DEMO)</p>
                        <div className="flex gap-1.5">
                          {([
                            { k: 1 as const, l: '৫ কিমি' },
                            { k: 2 as const, l: '১০ কিমি' },
                            { k: 3 as const, l: 'পুরো জেলা' },
                          ]).map((st) => (
                            <button
                              key={st.k}
                              type="button"
                              onClick={() => { setRadiusStep(st.k); toast(`Donor search পরিসীমা: ${st.l} (DEMO)`) }}
                              className={cn(
                                'rounded-lg px-2.5 py-1 text-[11px] font-bold transition',
                                radiusStep === st.k ? 'bg-red-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100',
                              )}
                            >
                              {st.l}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-600">
                        বর্তমান ধাপ: <strong>{radiusStep === 1 ? '৫ কিমি (৪ জন পাওয়া, ৪ জনকে জানানো, ১ জন সাড়া)' : radiusStep === 2 ? '১০ কিমি (১২ জন পাওয়া, ১০ জনকে জানানো, ৩ জন সাড়া — ৫ কিমিতে পর্যাপ্ত সাড়া না পাওয়ায় বাড়ানো হয়েছে)' : 'পুরো জেলা (২৮ জন পাওয়া, ১৮ জনকে জানানো, ৬ জন সাড়া)'}</strong>
                      </p>
                    </div>

                    {/* AI Donor Shortlist (Advisory Only) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-800">AI Donor Shortlist (শুধু পরামর্শ — চূড়ান্ত সিদ্ধান্ত Hospital নেবে)</p>
                        <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">AI Advisory</span>
                      </div>
                      {shortlist.map((d) => (
                        <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-xs">
                          <div>
                            <p className="font-bold text-slate-900">
                              {d.name} · <span className="text-emerald-700">Match Score: {d.score}%</span> · {d.dist}
                            </p>
                            <p className="text-[11px] text-slate-600">কারণ: {d.reason}</p>
                            <p className="text-[10px] text-slate-500">
                              মোবাইল: {d.verifiedMobile ? '✓ যাচাইকৃত' : 'বাকি'} · রক্তের গ্রুপ: {d.verifiedGroup ? '✓ হাসপাতাল যাচাইকৃত' : 'ডোনারের দেওয়া (যাচাই বাকি)'} · সাড়া: <strong>{d.response}</strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setShortlist((prev) => prev.map((x) => (x.id === d.id ? { ...x, notified: true } : x)))
                              toast(`${d.name}-কে নিরাপদ In-App Notification পাঠানো হয়েছে (DEMO)`)
                            }}
                            className={d.notified ? btnSecondary : btnPrimary}
                          >
                            {d.notified ? '✓ জানানো হয়েছে' : 'Notification পাঠান'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            ))}
        </div>
      )}

      {/* 3. Donors */}
      {tab === 'donors' && (
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Hospital Donor Directory & AI Matching</h2>
            <button type="button" onClick={() => toast('সম্মতি-ভিত্তিক নতুন ডোনার নিবন্ধন ফর্ম')} className={btnPrimary}>
              <Plus className="h-4 w-4" /> ডোনার নিবন্ধন করুন
            </button>
          </div>
          <p className="text-xs text-slate-600">
            AI matching শুধু পরামর্শ দেয় (“রক্তের গ্রুপ মিলে”, “নির্বাচিত এলাকার মধ্যে”); চূড়ান্ত স্বাস্থ্যগত screening হাসপাতাল করবে। ফোন নম্বর ও exact address সাধারণ তালিকায় দেখানো হয় না।
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 text-xs">
            {[
              { name: 'তানভীর আহমেদ', group: 'O−', area: 'ধানমন্ডি (~২.৫ কিমি)', last: '১৩৫ দিন আগে', reason: 'রক্তের গ্রুপ মিলে · অনুরোধ পেতে আগ্রহী' },
              { name: 'সাদিয়া ইসলাম', group: 'B+', area: 'শাহবাগ (~১.২ কিমি)', last: '১৬০ দিন আগে', reason: 'নির্বাচিত এলাকার মধ্যে · Verified' },
            ].map((d) => (
              <div key={d.name} className="rounded-xl border border-slate-200 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{d.name}</span>
                  <BloodBadge group={d.group} />
                </div>
                <p className="mt-1 text-slate-600">{d.area} · শেষ রক্তদান: {d.last}</p>
                <p className="mt-1 text-[11px] font-semibold text-emerald-700">AI কারণ: {d.reason}</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 4. Blood Inventory (FEFO) */}
      {tab === 'inventory' && (
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">Blood Inventory (FEFO — First Expired, First Out)</h2>
              <p className="text-xs text-slate-500">যে ব্যাগের মেয়াদ আগে শেষ হবে, সেটি আগে ব্যবহারের জন্য চিহ্নিত।</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setBags((prev) => [
                  { id: `BAG-2026-${Math.floor(100 + Math.random() * 899)}`, group: 'O+', component: 'Whole Blood', expiry: '২৫ জানুয়ারি ২০২৭', expired: false, quarantine: false, fridge: 'Fridge-A1', status: 'মজুতে', fefo: false },
                  ...prev,
                ])
                toast('নতুন Blood Bag এন্ট্রি সম্পন্ন হয়েছে (DEMO)')
              }}
              className={btnPrimary}
            >
              <QrCode className="h-4 w-4" /> নতুন Bag Entry / Scan
            </button>
          </div>
          <div className="space-y-2">
            {bags.map((b) => (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs">
                <div className="flex items-center gap-3">
                  <BloodBadge group={b.group} />
                  <div>
                    <p className="font-bold text-slate-900">{b.id} · {b.component} {b.fefo && <span className="ml-1 rounded bg-orange-100 px-1.5 py-0.5 text-[10px] text-orange-800">FEFO Priority</span>}</p>
                    <p className="text-slate-500">অবস্থান: {b.fridge} · মেয়াদ: {b.expiry}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">{b.status}</span>
                  <button type="button" onClick={() => { setBags((p) => p.map((x) => (x.id === b.id ? { ...x, status: 'Reserve' } : x))); toast(`${b.id} Reserve করা হয়েছে (DEMO)`) }} className={btnSecondary}>Reserve</button>
                  <button type="button" onClick={() => { setBags((p) => p.map((x) => (x.id === b.id ? { ...x, status: 'Issued' } : x))); toast(`${b.id} Issue করা হয়েছে (DEMO)`) }} className={btnSecondary}>Issue</button>
                  <button type="button" onClick={() => { setBags((p) => p.map((x) => (x.id === b.id ? { ...x, status: 'Quarantine', quarantine: true } : x))); toast(`${b.id} Quarantine করা হয়েছে (DEMO)`) }} className={cn(btnSecondary, 'text-amber-800')}>Quarantine</button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 5. Blood Fridge & Simulated IoT */}
      {tab === 'fridge' && (
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Blood Fridge & Temperature Monitoring</h2>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
              Simulated IoT · Demo Data
            </span>
          </div>
          <p className="text-xs text-slate-500">প্রকৃত সেন্সর যুক্ত না থাকায় এখানে Simulated IoT ডেটা দেখানো হচ্ছে।</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {fridges.map((f) => (
              <div key={f.id} className={cn('rounded-xl border p-4 text-xs', f.alert && !f.ackBy ? 'border-rose-300 bg-rose-50/50' : 'border-slate-200 bg-white')}>
                <div className="flex items-center justify-between">
                  <p className="font-bold text-slate-900">{f.id} ({f.loc})</p>
                  <span className={cn('text-lg font-bold', f.alert ? 'text-red-600' : 'text-emerald-700')}>{f.temp}</span>
                </div>
                <p className="mt-1 text-slate-500">নির্ধারিত সীমা: {f.range}</p>
                {f.alert && (
                  <div className="mt-3">
                    {f.ackBy ? (
                      <p className="font-semibold text-emerald-700">✓ Acknowledged by {f.ackBy}</p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setFridges((prev) => prev.map((x) => (x.id === f.id ? { ...x, ackBy: 'Blood Bank Officer' } : x)))
                          toast(`${f.id} Alert Acknowledged ও Audit Log-এ সংরক্ষিত`)
                        }}
                        className={btnPrimary}
                      >
                        Alert Acknowledge করুন
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 6. Donation Confirmation */}
      {tab === 'confirmation' && (
        <Card className="space-y-4 p-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">Donation Confirmation (হাসপাতাল গ্রহণ ও Bag যাচাই)</h2>
            <p className="text-xs text-slate-600">
              Hospital confirmation ছাড়া কোনো donation সফল হিসেবে গণনা হয় না। Bag-এর গ্রুপ, উপাদান, মেয়াদ, Quarantine ও ডুপ্লিকেট ব্যবহার স্বয়ংক্রিয়ভাবে যাচাই করা হয়।
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-700">
              Request Code Scan / Select
              <select value={scanCode} onChange={(e) => { setScanCode(e.target.value); setConfirmError(null) }} className={cn(inputCls, 'mt-1')}>
                {requests.filter((r) => r.code).map((r) => (
                  <option key={r.id} value={r.code}>{r.code} ({r.bloodGroup} · {r.component})</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Blood Bag ID Scan / Select
              <select value={bagScan} onChange={(e) => { setBagScan(e.target.value); setConfirmError(null) }} className={cn(inputCls, 'mt-1')}>
                {bags.map((b) => (
                  <option key={b.id} value={b.id}>{b.id} ({b.group} · {b.component} · {b.status})</option>
                ))}
              </select>
            </label>
          </div>

          {confirmError && (
            <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" /> {confirmError}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const req = requests.find((r) => r.code === scanCode)
              const bag = bags.find((b) => b.id === bagScan)
              if (!req || !bag) {
                setConfirmError('সঠিক Request Code এবং Bag ID নির্বাচন করুন।')
                return
              }
              if (bag.expired || bag.quarantine) {
                setConfirmError(`এই ব্যাগটি (${bag.id}) মেয়াদোত্তীর্ণ বা Quarantine-এ আছে — গ্রহণ/ইস্যু করা যাবে না।`)
                return
              }
              if (bag.status === 'Confirmed / Issued') {
                setConfirmError(`এই ব্যাগটি (${bag.id}) ইতিমধ্যেই confirm ও issue করা হয়েছে — দ্বিতীয়বার ব্যবহার করা যাবে না।`)
                return
              }
              if (bag.group !== req.bloodGroup || bag.component !== req.component) {
                setConfirmError(`অমিল! Request-এর প্রয়োজন ${req.bloodGroup} (${req.component}), কিন্তু ব্যাগটি ${bag.group} (${bag.component})।`)
                return
              }
              setConfirmError(null)
              setBags((prev) => prev.map((b) => (b.id === bag.id ? { ...b, status: 'Confirmed / Issued' } : b)))
              setRequests((prev) => prev.map((r) => (r.id === req.id ? { ...r, found: Math.min(r.units, r.found + 1) } : r)))
              setAuditLogs((prev) => [
                { time: 'এইমাত্র', staff: 'Donation Confirmation Staff', action: `${req.code}-এর বিপরীতে ${bag.id} নিশ্চিত ও Inventory আপডেট (DEMO)` },
                ...prev,
              ])
              toast(`Donation নিশ্চিত হয়েছে (DEMO)! ${bag.id} স্ট্যাটাস "Confirmed / Issued" হয়েছে।`)
            }}
            className={btnPrimary}
          >
            <CheckCircle2 className="h-4 w-4" /> যাচাই করে রক্ত গ্রহণ নিশ্চিত করুন
          </button>

          {/* Audit Trail */}
          <div className="border-t border-slate-100 pt-3">
            <p className="mb-1.5 text-xs font-bold text-slate-700">সাম্প্রতিক Staff Audit Trail (DEMO)</p>
            <ul className="space-y-1 text-xs text-slate-600">
              {auditLogs.map((a, i) => (
                <li key={i} className="rounded-lg bg-slate-50 px-3 py-1.5">• <strong>{a.time}</strong> ({a.staff}): {a.action}</li>
              ))}
            </ul>
          </div>
        </Card>
      )}

      {/* 7. Hospital-to-Hospital Transfer (AI FEFO Suggestions) */}
      {tab === 'transfer' && (
        <div className="space-y-3">
          <Card className="p-4">
            <h2 className="text-base font-bold text-slate-900">Hospital-to-Hospital Transfer ও AI পরামর্শ</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              মেয়াদ ঘনিয়ে আসা বা অতিরিক্ত রক্ত অপচয় রোধে AI শুধু transfer-এর পরামর্শ দেয়; চূড়ান্ত অনুমোদন ও গ্রহণ দুই হাসপাতাল নিশ্চিত করবে।
            </p>
          </Card>

          {transfers.map((tr) => (
            <Card key={tr.id} className="space-y-2.5 p-4 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <BloodBadge group={tr.group} />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{tr.bagId} · {tr.component} ({tr.expiry})</p>
                    <p className="text-slate-600">গন্তব্য হাসপাতাল: <strong>{tr.toHospital}</strong></p>
                  </div>
                </div>
                <span className="rounded-full bg-sky-50 px-2.5 py-0.5 font-bold text-sky-800">
                  {tr.status === 'SUGGESTED' ? 'AI পরামর্শ' : tr.status === 'PENDING_RECEIVER' ? 'গন্তব্য অনুমোদনের অপেক্ষায়' : tr.status === 'APPROVED' ? 'অনুমোদিত (পথে)' : 'গৃহীত (সম্পন্ন)'}
                </span>
              </div>
              <p className="rounded-lg bg-amber-50 px-3 py-1.5 text-amber-900">{tr.aiReason}</p>
              <div className="flex flex-wrap gap-2">
                {tr.status === 'SUGGESTED' && (
                  <button
                    type="button"
                    onClick={() => {
                      setTransfers((p) => p.map((x) => (x.id === tr.id ? { ...x, status: 'PENDING_RECEIVER' } : x)))
                      toast(`${tr.bagId} Transfer প্রস্তাব ${tr.toHospital}-এ পাঠানো হয়েছে (DEMO)`)
                    }}
                    className={btnPrimary}
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" /> Transfer প্রস্তাব পাঠান
                  </button>
                )}
                {tr.status === 'PENDING_RECEIVER' && (
                  <button
                    type="button"
                    onClick={() => {
                      setTransfers((p) => p.map((x) => (x.id === tr.id ? { ...x, status: 'RECEIVED' } : x)))
                      toast(`${tr.bagId} গন্তব্য হাসপাতালে গৃহীত ও Audit Log-এ সংরক্ষিত (DEMO)`)
                    }}
                    className={btnSecondary}
                  >
                    গন্তব্য গ্রহণ নিশ্চিত (DEMO)
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 8. Hospital Profile */}
      {tab === 'profile' && (
        <Card className="space-y-2 p-5 text-xs text-slate-700">
          <h2 className="text-base font-bold text-slate-900">Hospital Profile</h2>
          <p>• <strong>নাম:</strong> ঢাকা মেডিকেল কলেজ হাসপাতাল (DMCH)</p>
          <p>• <strong>ঠিকানা:</strong> বকশীবাজার, ঢাকা-১০০০</p>
          <p>• <strong>Blood Bank সময়:</strong> ২৪ ঘণ্টা খোলা</p>
          <p>• <strong>Verification Status:</strong> <span className="font-bold text-emerald-700">Verified Hospital</span></p>
        </Card>
      )}

      {/* 9. Staff & Access */}
      {tab === 'staff' && (
        <Card className="space-y-2.5 p-5 text-xs">
          <h2 className="text-base font-bold text-slate-900">Hospital Staff & Role-Based Access</h2>
          <p className="text-slate-600">প্রতিটি staff কেবল নিজের দায়িত্ব অনুযায়ী তথ্য দেখবেন এবং সব কাজ Audit Log-এ সংরক্ষিত থাকবে।</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {['Request Verifier', 'Blood Bank / Inventory Staff', 'Donation Confirmation Staff', 'Hospital Administrator'].map((role) => (
              <li key={role} className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-bold text-slate-800">{role}</li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  )
}
