import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ArrowLeft, Building2, Droplets, HeartHandshake, ShieldCheck, UserRound, Users } from 'lucide-react'
import { USER_TYPES, type UserTypeKey } from './demoData'
import { DemoBadge, cn } from './ui'

const ICONS: Record<UserTypeKey, typeof UserRound> = { public: UserRound, hospital: Building2, organization: Users, admin: ShieldCheck }

/** প্রতিটা user type-এর preview-এর উপরে ছোট bar */
export function PreviewTopBar({ current }: { current: UserTypeKey }) {
  const navigate = useNavigate()
  const label = USER_TYPES.find((t) => t.key === current)?.label ?? current

  return (
    <div className="sticky top-0 z-50 border-b border-slate-800 bg-slate-900 text-white" data-testid="preview-topbar">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-1.5 px-3 py-1.5 text-xs sm:px-4">
        <Link to="/social-preview" className="flex items-center gap-1 font-semibold text-slate-200 hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">User type</span>
        </Link>
        <span className="flex items-center gap-1.5">
          <span className="text-slate-400">দেখছেন:</span>
          <span className="font-bold">{label}</span>
          <DemoBadge dark />
        </span>
        <div className="order-3 flex w-full items-center gap-1 overflow-x-auto sm:order-none sm:ml-auto sm:w-auto" role="tablist" aria-label="User type বদলান">
          {USER_TYPES.map((t) => {
            const Icon = ICONS[t.key]
            const active = t.key === current
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => navigate(`/social-preview/${t.key}`)}
                className={cn('inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 font-semibold transition', active ? 'bg-red-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white')}
              >
                <Icon className="h-3.5 w-3.5" /> {t.label}
              </button>
            )
          })}
        </div>
        <Link to="/auth/signin" className="ml-auto inline-flex items-center gap-1 rounded-md border border-slate-600 px-2 py-1 font-semibold text-slate-100 hover:bg-slate-800 sm:ml-2">
          Login-এ ফিরুন
        </Link>
      </div>
    </div>
  )
}

export function ChooserPage() {
  const desc: Record<UserTypeKey, string> = {
    public: 'Newsfeed, Profile, Friend, Messenger, Search, Notifications — donor ও receiver একই account।',
    hospital: 'হাসপাতালের Page, Follower, Verified Request ও Messenger।',
    organization: 'রক্তদান ক্লাব বা স্বেচ্ছাসেবী সংগঠনের Page, Camp ও সদস্য।',
    admin: 'রক্তবন্ধন Official — যাচাই, Report ও moderation।',
  }
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-rose-50/60 via-white to-slate-50">
      <header className="border-b border-rose-100 bg-white/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/auth/signin" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm"><Droplets className="h-5 w-5" /></span>
            <div>
              <p className="text-base font-bold leading-none text-slate-900">রক্তবন্ধন</p>
              <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">AI Powered Blood Management System</p>
            </div>
          </Link>
          <Link to="/auth/signin" className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:text-sm">Login-এ ফিরুন</Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
            <DemoBadge /> Social Media Preview · Login ছাড়াই দেখা যায়
          </div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">কোন user type-এর Social Media দেখবেন?</h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600">একটি user type বেছে নিন। সব তথ্য শুধু DEMO, কোনো backend বা database নেই। Page refresh করলে পরিবর্তনগুলো আগের অবস্থায় ফিরে যাবে।</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {USER_TYPES.map((t) => {
            const Icon = ICONS[t.key]
            const ready = true
            return (
              <Link
                key={t.key}
                to={`/social-preview/${t.key}`}
                className={cn('group flex items-start gap-4 rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md', 'border-red-200 hover:border-red-300')}
              >
                <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl', 'bg-red-600 text-white')}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-bold text-slate-900">{t.label}</span>
                    <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-semibold', 'bg-emerald-50 text-emerald-700')}>
                      {'প্রস্তুত'}
                    </span>
                  </span>
                  <span className="mt-1 block text-sm text-slate-600">{desc[t.key]}</span>
                </span>
              </Link>
            )
          })}
        </div>
        <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-red-700">
          <HeartHandshake className="h-4 w-4" /> রক্তের জন্য কখনো টাকা দেবেন না
        </p>
      </main>
    </div>
  )
}

export function ComingSoonPage({ type }: { type: UserTypeKey }) {
  const label = USER_TYPES.find((t) => t.key === type)?.label ?? type
  const Icon = ICONS[type]
  return (
    <div className="min-h-screen bg-slate-100">
      <PreviewTopBar current={type} />
      <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center">
        <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-red-600"><Icon className="h-8 w-8" /></span>
          <div className="mt-4 flex items-center justify-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900">{label} Social Media</h1>
            <DemoBadge />
          </div>
          <p className="mt-3 text-lg font-semibold text-red-600">শীঘ্রই আসছে</p>
          <p className="mt-1 text-sm text-slate-600">এই user type-এর Social Media এখনো তৈরি হয়নি। উপরের bar থেকে অন্য user type দেখতে পারেন।</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <NavLink to="/social-preview/public" className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Public User দেখুন</NavLink>
            <NavLink to="/social-preview" className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200">User type বেছে নিন</NavLink>
          </div>
        </div>
      </main>
    </div>
  )
}
