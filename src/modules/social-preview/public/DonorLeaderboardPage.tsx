import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Award,
  CheckCircle2,
  EyeOff,
  HeartHandshake,
  Lock,
  MapPin,
  Settings,
  ShieldCheck,
  Trophy,
  UserRound,
} from 'lucide-react'
import { BloodBadge, Card, DemoBadge, cn } from '../ui'
import { useSocial } from '../store'
import { PUB } from './PublicLayout'

type TimeRange = 'ALL_TIME' | 'THIS_YEAR' | 'THIS_MONTH'

interface LeaderboardDonor {
  id: string
  profileId?: string
  name: string
  bloodGroup: string
  district: string
  donations: Record<TimeRange, number>
  showName: boolean
  showAvatar: boolean
  showBloodGroup: boolean
  showArea: boolean
  allowProfileLink: boolean
  isMe?: boolean
}

const MY_DISTRICT = 'ঢাকা'
const MY_BLOOD_GROUP = 'O+'

const INITIAL_DONORS: LeaderboardDonor[] = [
  {
    id: 'ld-1',
    profileId: 'p2',
    name: 'তানভীর আহমেদ',
    bloodGroup: 'O+',
    district: 'ঢাকা',
    donations: { ALL_TIME: 14, THIS_YEAR: 3, THIS_MONTH: 1 },
    showName: true,
    showAvatar: true,
    showBloodGroup: true,
    showArea: true,
    allowProfileLink: true,
  },
  {
    id: 'ld-2',
    profileId: 'p3',
    name: 'সাদিয়া ইসলাম',
    bloodGroup: 'B+',
    district: 'ঢাকা',
    donations: { ALL_TIME: 11, THIS_YEAR: 3, THIS_MONTH: 1 },
    showName: true,
    showAvatar: true,
    showBloodGroup: true,
    showArea: true,
    allowProfileLink: true,
  },
  {
    id: 'ld-3',
    name: 'মাহমুদুল হাসান',
    bloodGroup: 'A+',
    district: 'চট্টগ্রাম',
    donations: { ALL_TIME: 9, THIS_YEAR: 2, THIS_MONTH: 1 },
    showName: false, // privacy: anonymous on leaderboard
    showAvatar: false,
    showBloodGroup: true,
    showArea: true,
    allowProfileLink: false,
  },
  {
    id: 'ld-4',
    profileId: 'p4',
    name: 'নাফিসা করিম',
    bloodGroup: 'O−',
    district: 'সিলেট',
    donations: { ALL_TIME: 8, THIS_YEAR: 2, THIS_MONTH: 0 },
    showName: true,
    showAvatar: true,
    showBloodGroup: false,
    showArea: true,
    allowProfileLink: true,
  },
  {
    id: 'ld-me',
    profileId: 'me',
    name: 'রফিকুল ইসলাম (আপনি)',
    bloodGroup: MY_BLOOD_GROUP,
    district: MY_DISTRICT,
    donations: { ALL_TIME: 5, THIS_YEAR: 2, THIS_MONTH: 0 },
    showName: true,
    showAvatar: true,
    showBloodGroup: true,
    showArea: true,
    allowProfileLink: true,
    isMe: true,
  },
  {
    id: 'ld-6',
    name: 'আরিফুল হক',
    bloodGroup: 'AB+',
    district: 'রাজশাহী',
    donations: { ALL_TIME: 4, THIS_YEAR: 1, THIS_MONTH: 0 },
    showName: true,
    showAvatar: false,
    showBloodGroup: true,
    showArea: false,
    allowProfileLink: false,
  },
]

const RANGE_LABELS: Record<TimeRange, string> = {
  ALL_TIME: 'সর্বকালের',
  THIS_YEAR: 'এই বছর',
  THIS_MONTH: 'এই মাস',
}

export function DonorLeaderboardPage() {
  const { toast } = useSocial()
  const [range, setRange] = useState<TimeRange>('ALL_TIME')
  const [onlyMyArea, setOnlyMyArea] = useState(false)
  const [onlyMyGroup, setOnlyMyGroup] = useState(false)
  const [showPrivacyPanel, setShowPrivacyPanel] = useState(false)

  // Current user's Leaderboard Privacy Settings
  const [myPrivacy, setMyPrivacy] = useState({
    participate: true,
    showName: true,
    showAvatar: true,
    showBloodGroup: true,
    showArea: true,
  })

  const rankedList = useMemo(() => {
    return INITIAL_DONORS.map((d) =>
      d.isMe
        ? {
            ...d,
            showName: myPrivacy.showName,
            showAvatar: myPrivacy.showAvatar,
            showBloodGroup: myPrivacy.showBloodGroup,
            showArea: myPrivacy.showArea,
          }
        : d,
    )
      .filter((d) => {
        if (d.isMe && !myPrivacy.participate) return false
        if (d.donations[range] <= 0) return false
        if (onlyMyArea && (!d.showArea || d.district !== MY_DISTRICT)) return false
        if (onlyMyGroup && (!d.showBloodGroup || d.bloodGroup !== MY_BLOOD_GROUP)) return false
        return true
      })
      .sort((a, b) => b.donations[range] - a.donations[range])
  }, [range, onlyMyArea, onlyMyGroup, myPrivacy])

  const topThree = rankedList.slice(0, 3)
  const myIndex = rankedList.findIndex((d) => d.isMe)
  const myDonationsInRange = INITIAL_DONORS.find((d) => d.isMe)?.donations[range] ?? 0

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-4">
      {/* 1. Header & Intro */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <Trophy className="h-6 w-6" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Donor Leaderboard</h1>
                <DemoBadge />
              </div>
              <p className="mt-0.5 text-xs text-slate-600">
                স্বেচ্ছায় রক্তদাতাদের স্বীকৃতি — শুধু <strong>হাসপাতাল-নিশ্চিত (Hospital-confirmed)</strong> donation এখানে গণনা হয়।
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPrivacyPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Settings className="h-4 w-4 text-red-600" /> আমার Privacy সেটিংস
          </button>
        </div>

        {/* Fairness & Safety Note */}
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-950">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <span>
            <strong>সতর্কতা ও ন্যায্যতা:</strong> রক্তদানের সংখ্যা শুধু স্বীকৃতির জন্য; বেশি রক্তদানের কোনো চাপ বা প্রতিযোগিতা নেই। নিরাপদ স্বাস্থ্যগত বিরতি (১২০ দিন) ও হাসপাতালের যোগ্যতার নিয়ম সবসময় অগ্রাধিকার পাবে। ফোন নম্বর কখনোই দেখানো হয় না।
          </span>
        </div>

        {/* Collapsible Privacy Preferences */}
        {showPrivacyPanel && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Lock className="h-3.5 w-3.5 text-red-600" /> ডোনারের গোপনীয়তা ও অংশগ্রহণ
              </p>
              <span className="text-[11px] text-slate-500">অংশ না নিলেও আপনার ব্যক্তিগত Donation History সুরক্ষিত থাকবে</span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
              {([
                { k: 'participate', l: 'Leaderboard-এ অংশ নেব' },
                { k: 'showName', l: 'Leaderboard-এ আমার নাম দেখাব' },
                { k: 'showAvatar', l: 'প্রোফাইল ছবি দেখাব' },
                { k: 'showBloodGroup', l: 'রক্তের গ্রুপ দেখাব' },
                { k: 'showArea', l: 'জেলা / বিভাগ দেখাব' },
              ] as const).map((item) => (
                <label key={item.k} className="flex items-center justify-between rounded-lg bg-white px-3 py-2 font-medium text-slate-800 shadow-2xs">
                  <span>{item.l}</span>
                  <input
                    type="checkbox"
                    checked={myPrivacy[item.k]}
                    onChange={(e) => {
                      setMyPrivacy({ ...myPrivacy, [item.k]: e.target.checked })
                      toast('Leaderboard গোপনীয়তা আপডেট হয়েছে')
                    }}
                    className="h-4 w-4 accent-red-600"
                  />
                </label>
              ))}
            </div>
          </div>
        )}

        {/* 2. Filters */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          {(['ALL_TIME', 'THIS_YEAR', 'THIS_MONTH'] as TimeRange[]).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRange(r)}
              className={cn(
                'rounded-xl px-3.5 py-1.5 text-xs font-bold transition',
                range === r ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
              )}
            >
              {RANGE_LABELS[r]}
            </button>
          ))}
          <span className="mx-1 hidden h-4 w-px bg-slate-200 sm:inline-block" />
          <button
            type="button"
            onClick={() => setOnlyMyArea((v) => !v)}
            className={cn(
              'rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
              onlyMyArea ? 'border-red-300 bg-rose-50 text-red-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
            )}
          >
            আমার এলাকার ({MY_DISTRICT})
          </button>
          <button
            type="button"
            onClick={() => setOnlyMyGroup((v) => !v)}
            className={cn(
              'rounded-xl border px-3 py-1.5 text-xs font-semibold transition',
              onlyMyGroup ? 'border-red-300 bg-rose-50 text-red-700' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50',
            )}
          >
            আমার রক্তের গ্রুপের ({MY_BLOOD_GROUP})
          </button>
        </div>
      </Card>

      {/* My Position Card */}
      <Card className="border-rose-200 bg-gradient-to-r from-rose-50/70 via-white to-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white font-bold">
              {myIndex >= 0 ? `#${myIndex + 1}` : '—'}
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">আমার অবস্থান ({RANGE_LABELS[range]})</p>
              {myDonationsInRange > 0 && myPrivacy.participate ? (
                <p className="text-xs text-slate-600">
                  নিশ্চিত রক্তদান: <strong>{myDonationsInRange} বার</strong> · Privacy: {myPrivacy.showName ? 'নাম দৃশ্যমান' : 'গোপন নাম'}
                </p>
              ) : (
                <p className="text-xs text-slate-600">
                  {!myPrivacy.participate
                    ? 'আপনি Leaderboard-এ অংশগ্রহণ বন্ধ রেখেছেন। আপনার ব্যক্তিগত Donation History সুরক্ষিত আছে।'
                    : 'এই সময়সীমায় আপনার কোনো হাসপাতাল-নিশ্চিত donation নেই। Donation সম্পন্ন হলে আপনার অবস্থান এখানে দেখা যাবে।'}
                </p>
              )}
            </div>
          </div>
          <Link to={`${PUB}/donation-history`} className="rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-rose-50">
            Donation History দেখুন
          </Link>
        </div>
      </Card>

      {/* 3. Top Donors */}
      {topThree.length > 0 && (
        <div className="grid gap-3.5 md:grid-cols-3">
          {topThree.map((d, idx) => (
            <Card key={d.id} className="relative overflow-hidden p-4">
              <div className="flex items-start justify-between gap-2">
                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold',
                    idx === 0
                      ? 'bg-amber-100 text-amber-800'
                      : idx === 1
                        ? 'bg-slate-200 text-slate-800'
                        : 'bg-orange-100 text-orange-800',
                  )}
                >
                  <Award className="h-3.5 w-3.5" /> Rank #{idx + 1}
                </span>
                {d.showBloodGroup ? (
                  <BloodBadge group={d.bloodGroup} />
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">
                    <EyeOff className="h-3 w-3" /> গোপন
                  </span>
                )}
              </div>

              <div className="mt-3 flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-50 font-bold text-red-600">
                  {d.showAvatar && d.showName ? d.name[0] : <UserRound className="h-5 w-5" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {d.showName ? d.name : 'স্বেচ্ছাসেবী ডোনার (গোপন)'}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3" /> {d.showArea ? d.district : 'এলাকা গোপন'}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {d.donations[range]} বার নিশ্চিত
                </span>
                {d.allowProfileLink && d.showName && d.profileId && (
                  <Link
                    to={d.profileId === 'me' ? `${PUB}/profile` : `${PUB}/profile/${d.profileId}`}
                    className="text-xs font-semibold text-red-600 hover:underline"
                  >
                    Profile দেখুন
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* 4. Full Leaderboard Table */}
      <Card className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
            <HeartHandshake className="h-4 w-4 text-red-600" /> পূর্ণ Leaderboard তালিকা ({RANGE_LABELS[range]})
          </h2>
          <span className="text-[11px] text-slate-500">মোট {rankedList.length} জন ডোনার</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-2.5 font-bold">Rank</th>
                <th className="px-4 py-2.5 font-bold">Donor</th>
                <th className="px-4 py-2.5 font-bold">Donation (নিশ্চিত)</th>
                <th className="px-4 py-2.5 font-bold">এলাকা</th>
                <th className="px-4 py-2.5 font-bold">রক্তের গ্রুপ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rankedList.map((d, idx) => (
                <tr key={d.id} className={d.isMe ? 'bg-rose-50/50' : 'bg-white hover:bg-slate-50/70'}>
                  <td className="px-4 py-3 font-bold text-slate-900">#{idx + 1}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {d.showName ? d.name : 'স্বেচ্ছাসেবী ডোনার (গোপন)'}
                  </td>
                  <td className="px-4 py-3 font-bold text-emerald-700">{d.donations[range]} বার</td>
                  <td className="px-4 py-3 text-slate-600">{d.showArea ? d.district : '—'}</td>
                  <td className="px-4 py-3">
                    {d.showBloodGroup ? <BloodBadge group={d.bloodGroup} /> : <span className="text-slate-400">গোপন</span>}
                  </td>
                </tr>
              ))}
              {rankedList.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    এই ফিল্টারে কোনো হাসপাতাল-নিশ্চিত donation রেকর্ড পাওয়া যায়নি।
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
