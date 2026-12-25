import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  Flag,
  Megaphone,
  ScrollText,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { Card, DemoBadge, cn } from '../ui'

const A = '/social-preview/admin'

export function AdminDashboardPage() {
  const stats = [
    { label: 'খোলা Reports', value: '৭', tone: 'text-red-600', to: `${A}/reports` },
    { label: 'গুরুতর / অর্থসংক্রান্ত Report', value: '২', tone: 'text-rose-700', to: `${A}/reports` },
    { label: 'AI Flags (Advisory)', value: '৪', tone: 'text-amber-600', to: `${A}/reports` },
    { label: 'Hospital Verification Pending', value: '৩', tone: 'text-sky-700', to: `${A}/verification` },
    { label: 'Organization Verification Pending', value: '৫', tone: 'text-emerald-700', to: `${A}/verification` },
    { label: 'Public Identity Verification', value: '১১', tone: 'text-slate-900', to: `${A}/verification` },
    { label: 'Camp Approval Pending', value: '২', tone: 'text-indigo-700', to: `${A}/verification` },
  ]

  const quickLinks = [
    { to: `${A}/reports`, label: 'Reports ও AI Flags', icon: Flag, desc: 'অর্থ দাবি, ভুয়া request ও AI flag পর্যালোচনা' },
    { to: `${A}/verification`, label: 'Verification ও Camp Approval', icon: ShieldCheck, desc: 'Hospital, Organization, Public ID ও Camp অনুমোদন' },
    { to: `${A}/accounts`, label: 'Accounts ও Pages', icon: Users, desc: 'নাম দিয়ে account/Page খোঁজা ও badge পরিচালনা' },
    { to: `${A}/official`, label: 'Official Notices', icon: Megaphone, desc: 'নিরাপত্তা ঘোষণা ও জরুরি বার্তা প্রকাশ' },
    { to: `${A}/audit`, label: 'Audit Log', icon: ScrollText, desc: 'সব গুরুত্বপূর্ণ moderation ও যাচাইয়ের অপরিবর্তনীয় রেকর্ড' },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-3 py-4 sm:px-4">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Admin Dashboard</h1>
                <DemoBadge />
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
                  AI Advisory Only
                </span>
              </div>
              <p className="text-xs text-slate-500">
                নিরাপত্তা, Verification, Reports, Camp Approval ও Audit Log — চূড়ান্ত সিদ্ধান্ত সর্বদা Admin নেবেন
              </p>
            </div>
          </div>
          <Link
            to={A}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Newsfeed-এ ফিরুন
          </Link>
        </div>
      </Card>

      {/* Policy Reminder */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          <strong>নিরাপত্তা নীতি:</strong> Admin ব্যক্তিগত chat ব্রাউজ করবেন না; কেবল report করা অংশ নীতিমালা অনুযায়ী দেখা যাবে। AI শুধু পরামর্শ (flag) দেয় — চূড়ান্ত সিদ্ধান্ত মানুষ নেবেন এবং সব কাজ Audit Log-এ সংরক্ষিত থাকবে।
        </span>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} to={s.to}>
            <Card className="p-4 transition hover:border-red-200 hover:shadow-md">
              <p className="text-xs font-medium text-slate-500">{s.label}</p>
              <p className={cn('mt-1 text-2xl font-bold', s.tone)}>{s.value}</p>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {quickLinks.map((q) => (
          <Link key={q.to} to={q.to}>
            <Card className="flex h-full items-start gap-3 p-4 transition hover:border-slate-300 hover:shadow-md">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800">
                <q.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">{q.label}</p>
                <p className="mt-0.5 text-xs text-slate-600">{q.desc}</p>
              </div>
            </Card>
          </Link>
        ))}
        <Card className="flex items-start gap-3 border-dashed border-slate-300 bg-slate-50/60 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">ভবিষ্যৎ ও পরিকল্পিত ফিচার</p>
            <p className="mt-0.5 text-xs text-slate-600">
              বাস্তব IoT সেন্সর সংযোগ, লাইভ Hospital পাইলট ও চূড়ান্ত AI রিস্ক মডেল — <span className="font-semibold text-amber-800">পরিকল্পিত</span>।
            </p>
          </div>
        </Card>
      </div>

      {/* Recent Moderation Activity */}
      <Card className="p-4">
        <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
          <CalendarDays className="h-4 w-4 text-red-600" /> সাম্প্রতিক Moderation Activity
        </h2>
        <ul className="mt-2.5 space-y-1.5 text-xs text-slate-700">
          <li className="rounded-lg bg-slate-50 px-3 py-2">• <strong>DMCH Verified Badge</strong> পুনর্নবীকরণ অনুমোদিত — ১০ মি. আগে</li>
          <li className="rounded-lg bg-slate-50 px-3 py-2">• <strong>শীতকালীন রক্তদান ক্যাম্প (সন্ধানী)</strong> অনুমোদিত — ১ ঘণ্টা আগে</li>
          <li className="rounded-lg bg-slate-50 px-3 py-2">• <strong>অর্থ দাবির রিপোর্ট #R-204</strong> পর্যালোচনায় নেওয়া হয়েছে — ২ ঘণ্টা আগে</li>
        </ul>
      </Card>
    </div>
  )
}
