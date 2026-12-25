import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowLeft,
  Bell,
  CalendarDays,
  CheckCircle2,
  Droplets,
  HeartHandshake,
  Megaphone,
  Plus,
  Send,
  ShieldAlert,
  Users,
} from 'lucide-react'
import { BloodBadge, Card, DemoBadge, btnPrimary, cn, inputCls } from '../ui'
import { useRole } from './roleStore'

type OrgTab =
  | 'dashboard'
  | 'requests'
  | 'members'
  | 'camps'
  | 'groups'
  | 'notify'
  | 'profile'
  | 'donations'

const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50'

export function OrganizationWorkspacePage({ initialTab = 'dashboard' }: { initialTab?: OrgTab }) {
  const { toast } = useRole()
  const [tab, setTab] = useState<OrgTab>(initialTab)

  useEffect(() => {
    setTab(initialTab)
  }, [initialTab])

  const [verifiedRequests, setVerifiedRequests] = useState([
    { id: 'or-1', code: 'REQ-DMCH-2026-0412', group: 'O−', component: 'Whole Blood', bags: 2, hospital: 'ঢাকা মেডিকেল কলেজ হাসপাতাল', area: 'ঢাকা', notified: 24, shared: true },
    { id: 'or-2', code: 'REQ-BSMMU-2026-0389', group: 'B+', component: 'Platelet', bags: 3, hospital: 'BSMMU', area: 'শাহবাগ, ঢাকা', notified: 12, shared: false },
  ])

  const [applications, setApplications] = useState([
    { id: 'm-1', name: 'সাব্বির হোসেন', area: 'মিরপুর, ঢাকা', group: 'O+', status: 'PENDING' },
    { id: 'm-2', name: 'তাসনিম আক্তার', area: 'উত্তরা, ঢাকা', group: 'A+', status: 'PENDING' },
  ])

  const [camps, setCamps] = useState([
    { id: 'c-1', name: 'শীতকালীন স্বেচ্ছা রক্তদান ক্যাম্প ২০২৬', partner: 'ঢাকা মেডিকেল কলেজ হাসপাতাল', date: '৩০ ডিসেম্বর ২০২৬', status: 'প্রকাশিত', rsvp: 48 },
    { id: 'c-2', name: 'বিশ্ববিদ্যালয় হল রক্তদান ক্যাম্প', partner: 'BSMMU', date: '১০ জানুয়ারি ২০২৭', status: 'Admin approval-এর অপেক্ষায়', rsvp: 0 },
  ])

  const [newCampName, setNewCampName] = useState('')
  const [newCampPartner, setNewCampPartner] = useState('ঢাকা মেডিকেল কলেজ হাসপাতাল')

  const navItems: Array<{ key: OrgTab; label: string; icon: typeof Users }> = [
    { key: 'dashboard', label: 'Dashboard', icon: Activity },
    { key: 'requests', label: 'Blood Requests', icon: Droplets },
    { key: 'members', label: 'Members', icon: Users },
    { key: 'camps', label: 'Camps', icon: CalendarDays },
    { key: 'groups', label: 'Groups', icon: HeartHandshake },
    { key: 'notify', label: 'Request জানানো', icon: Send },
    { key: 'profile', label: 'Org Profile', icon: Megaphone },
    { key: 'donations', label: 'Donation Record', icon: CheckCircle2 },
  ]

  const currentMeta = navItems.find((n) => n.key === tab) ?? navItems[0]

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:px-4">
      {/* Standalone Page Header */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-700 text-white shadow-sm">
              <currentMeta.icon className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Organization — {currentMeta.label}</h1>
                <DemoBadge />
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                  ✓ Verified Organization
                </span>
              </div>
              <p className="text-xs text-slate-500">সন্ধানী (Sandhani) — ঢাকা মেডিকেল ইউনিট</p>
            </div>
          </div>
          <Link to="/social-preview/organization" className={btnSecondary}>
            <ArrowLeft className="h-3.5 w-3.5" /> Newsfeed-এ ফিরুন
          </Link>
        </div>
      </Card>

      {/* Role Boundary Reminder */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          <strong>দায়িত্বের সীমা:</strong> Organization নিজে verified Blood Request তৈরি, অনুমোদন বা Donation সফল ঘোষণা করতে পারে না। শুধু হাসপাতালের verified request সদস্যদের কাছে পৌঁছে দিতে ও Admin অনুমোদিত Blood Camp পরিচালনা করতে পারবে।
        </span>
      </div>

      {/* 1. Organization Dashboard */}
      {tab === 'dashboard' && (
        <div className="grid gap-3 sm:grid-cols-4">
          <Card className="p-4">
            <p className="text-xs text-slate-500">মোট সদস্য ও স্বেচ্ছাসেবী</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">৩৪০</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">নতুন Membership আবেদন</p>
            <p className="mt-1 text-2xl font-bold text-amber-600">{applications.filter((a) => a.status === 'PENDING').length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">সক্রিয় Blood Camp</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">{camps.filter((c) => c.status === 'প্রকাশিত').length}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-slate-500">Verified Request Share</p>
            <p className="mt-1 text-2xl font-bold text-red-600">{verifiedRequests.filter((r) => r.shared).length}</p>
          </Card>
        </div>
      )}

      {/* 2. Blood Requests (Share / Boost Only) */}
      {tab === 'requests' && (
        <div className="space-y-3">
          {verifiedRequests.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <BloodBadge group={r.group} />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{r.component} · {r.bags} ব্যাগ ({r.code})</p>
                    <p className="text-xs text-slate-500">{r.hospital} · {r.area} · জানানো হয়েছে: {r.notified} জন সদস্য</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">Hospital Verified</span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                <select aria-label="টার্গেট গ্রুপ" className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700">
                  <option>ঢাকা বিশ্ববিদ্যালয় ব্লাড ডোনার গ্রুপ</option>
                  <option>মিরপুর জরুরি স্বেচ্ছাসেবক গ্রুপ</option>
                  <option>সব সম্মত সদস্য ({r.area})</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedRequests((prev) => prev.map((x) => (x.id === r.id ? { ...x, shared: !x.shared } : x)))
                    toast(r.shared ? 'Share বন্ধ করা হয়েছে (DEMO)' : 'Verified Request সদস্যদের কাছে Share/Boost করা হয়েছে (DEMO)')
                  }}
                  className={r.shared ? btnSecondary : btnPrimary}
                >
                  {r.shared ? 'Share বন্ধ করুন' : 'Share / Boost করুন'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVerifiedRequests((prev) => prev.map((x) => (x.id === r.id ? { ...x, notified: x.notified + 10 } : x)))
                    toast('উপযুক্ত ও সম্মত সদস্যদের কাছে In-App Notification পাঠানো হয়েছে (DEMO)')
                  }}
                  className={btnSecondary}
                >
                  <Bell className="h-3.5 w-3.5 text-red-600" /> সদস্যদের জানান
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 3. Members */}
      {tab === 'members' && (
        <Card className="space-y-3 p-5">
          <h2 className="text-base font-bold text-slate-900">সদস্য ও নতুন আবেদন</h2>
          <p className="text-xs text-slate-500">শুধু নাম প্রকাশে সম্মত সদস্যদের নাম তালিকায় দেখানো হয়। Phone number গোপন থাকে।</p>
          <div className="space-y-2">
            {applications.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900">{a.name} ({a.group})</p>
                  <p className="text-slate-500">{a.area} · স্ট্যাটাস: <strong>{a.status}</strong></p>
                </div>
                {a.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setApplications((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'গ্রহণকৃত' } : x))); toast('আবেদন গ্রহণ করা হয়েছে') }}
                      className={btnPrimary}
                    >
                      গ্রহণ করুন
                    </button>
                    <button
                      type="button"
                      onClick={() => { setApplications((p) => p.map((x) => (x.id === a.id ? { ...x, status: 'বাতিল' } : x))); toast('আবেদন বাতিল করা হয়েছে') }}
                      className={btnSecondary}
                    >
                      বাতিল করুন
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 4. Camps (Admin Approval Required) */}
      {tab === 'camps' && (
        <div className="space-y-4">
          <Card className="p-5">
            <h2 className="text-base font-bold text-slate-900">নতুন Blood Camp তৈরি (Admin Approval বাধ্যতামূলক)</h2>
            <form
              className="mt-3 grid gap-2.5 sm:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault()
                if (!newCampName.trim()) return
                setCamps((prev) => [
                  { id: 'c-' + Date.now(), name: newCampName.trim(), partner: newCampPartner, date: 'শীঘ্রই', status: 'Admin approval-এর অপেক্ষায়', rsvp: 0 },
                  ...prev,
                ])
                setNewCampName('')
                toast('Camp Admin অনুমোদনের জন্য পাঠানো হয়েছে')
              }}
            >
              <input value={newCampName} onChange={(e) => setNewCampName(e.target.value)} placeholder="Camp-এর নাম লিখুন *" className={inputCls} />
              <input value={newCampPartner} onChange={(e) => setNewCampPartner(e.target.value)} placeholder="Partner Hospital (বাধ্যতামূলক)" className={inputCls} />
              <button type="submit" className={btnPrimary}><Plus className="h-4 w-4" /> Admin অনুমোদনে পাঠান</button>
            </form>
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            {camps.map((c) => (
              <Card key={c.id} className="p-4 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-bold text-slate-900">{c.name}</p>
                  <span className={cn('rounded-full px-2.5 py-0.5 font-bold', c.status === 'প্রকাশিত' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800')}>
                    {c.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">Partner Hospital: <strong>{c.partner}</strong></p>
                <p className="mt-0.5 text-slate-500">তারিখ: {c.date} · RSVP: {c.rsvp} জন</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 5. Groups */}
      {tab === 'groups' && (
        <Card className="space-y-2.5 p-5 text-xs">
          <h2 className="text-base font-bold text-slate-900">Organization Groups</h2>
          <p className="text-slate-600">এলাকা, রক্তের গ্রুপ বা বিশ্ববিদ্যালয়ভিত্তিক গ্রুপ পরিচালনা করুন। গ্রুপ তৈরি করলেই তা সরকারি বা হাসপাতাল-অনুমোদিত হিসেবে দেখানো হয় না।</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {['ঢাকা বিশ্ববিদ্যালয় ব্লাড ডোনার গ্রুপ (১৮০ সদস্য)', 'মিরপুর জরুরি স্বেচ্ছাসেবক গ্রুপ (৯৫ সদস্য)'].map((g) => (
              <div key={g} className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-bold text-slate-800">{g}</div>
            ))}
          </div>
        </Card>
      )}

      {/* 6. Request Notification */}
      {tab === 'notify' && (
        <Card className="space-y-2.5 p-5 text-xs text-slate-700">
          <h2 className="text-base font-bold text-slate-900">সদস্যদের Verified Request জানানো</h2>
          <p>নোটিফিকেশন পাঠানোর আগে সিস্টেম যাচাই করে: Request active ও verified কিনা, রক্তের গ্রুপ মিলে কিনা, সদস্যের notification consent আছে কিনা এবং ১২০ দিনের বিশ্রামের নিয়ম।</p>
          <button type="button" onClick={() => toast('যোগ্য ও সম্মত সদস্যদের কাছে নিরাপদ Notification পাঠানো হয়েছে')} className={btnPrimary}>
            <Send className="h-3.5 w-3.5" /> উপযুক্ত সদস্যদের Notification পাঠান
          </button>
        </Card>
      )}

      {/* 7. Org Profile */}
      {tab === 'profile' && (
        <Card className="space-y-2 p-5 text-xs text-slate-700">
          <h2 className="text-base font-bold text-slate-900">Organization Profile</h2>
          <p>• <strong>সংগঠন:</strong> সন্ধানী (Sandhani) — ঢাকা মেডিকেল ইউনিট</p>
          <p>• <strong>কাজের এলাকা:</strong> ঢাকা মহানগর</p>
          <p>• <strong>Partner Hospital:</strong> ঢাকা মেডিকেল কলেজ হাসপাতাল</p>
          <p>• <strong>Verification Status:</strong> <span className="font-bold text-emerald-700">Verified Organization</span></p>
        </Card>
      )}

      {/* 8. Donation Record */}
      {tab === 'donations' && (
        <Card className="space-y-2 p-5 text-xs text-slate-700">
          <h2 className="text-base font-bold text-slate-900">Organization Donation Record (হাসপাতাল নিশ্চিতকৃত)</h2>
          <p>হাসপাতালের নিশ্চিতকরণ ছাড়া কোনো donation সফল হিসেবে ঘোষণা করা হয় না।</p>
          <div className="rounded-xl bg-emerald-50/70 p-3 font-semibold text-emerald-900">
            সাম্প্রতিক ক্যাম্পে হাসপাতাল-নিশ্চিত সফল রক্তদান: ৪২ ব্যাগ (DMCH কর্তৃক নিশ্চিতকৃত)
          </div>
        </Card>
      )}
    </div>
  )
}
