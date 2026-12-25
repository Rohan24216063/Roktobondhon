import { useMemo, useState } from 'react'
import { Building2, Clock, Flag, History, ShieldCheck } from 'lucide-react'
import { BloodBadge, Card, Modal, btnPrimary, cn, inputCls } from '../ui'
import { useSocial } from '../store'

const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50'

type DonationHistoryStatus = 'COMPLETED' | 'AWAITING_CONFIRMATION' | 'CANCELLED'

interface DonationHistoryRecord {
  id: string
  status: DonationHistoryStatus
  bloodGroup: string
  component: string
  donationDate: string
  donationDateLabel: string
  hospital: string
  area: string
  units: number
  maskedRequestCode: string
  source: 'HOSPITAL_CONFIRMED' | 'NOT_CONFIRMED_YET'
  receivedAt?: string
  hospitalVerifierStatus: string
  auditTrail: Array<{ date: string; note: string }>
}

const INITIAL_DONATION_HISTORY: DonationHistoryRecord[] = [
  {
    id: 'dh-1',
    status: 'COMPLETED',
    bloodGroup: 'O+',
    component: 'Whole Blood',
    donationDate: '2026-08-10',
    donationDateLabel: '১০ আগস্ট ২০২৬',
    hospital: 'ঢাকা মেডিকেল কলেজ হাসপাতাল',
    area: 'বকশীবাজার, ঢাকা',
    units: 1,
    maskedRequestCode: 'REQ-DMCH-***412',
    source: 'HOSPITAL_CONFIRMED',
    receivedAt: '১০ আগস্ট ২০২৬, বিকাল ৪:১৫',
    hospitalVerifierStatus: 'DMCH ব্লাড ব্যাংক কর্তৃক যাচাই ও নিশ্চিতকৃত',
    auditTrail: [
      { date: '১০ আগস্ট ২০২৬, বিকাল ৪:১৫', note: 'হাসপাতাল ব্যাগ কোড ও Request Code মিলিয়ে গ্রহণ নিশ্চিত করেছে।' },
    ],
  },
  {
    id: 'dh-2',
    status: 'COMPLETED',
    bloodGroup: 'O+',
    component: 'Platelet',
    donationDate: '2026-04-02',
    donationDateLabel: '০২ এপ্রিল ২০২৬',
    hospital: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU)',
    area: 'শাহবাগ, ঢাকা',
    units: 1,
    maskedRequestCode: 'REQ-BSMMU-***389',
    source: 'HOSPITAL_CONFIRMED',
    receivedAt: '০২ এপ্রিল ২০২৬, সকাল ১১:৩০',
    hospitalVerifierStatus: 'BSMMU ট্রান্সফিউশন মেডিসিন কর্তৃক নিশ্চিতকৃত',
    auditTrail: [
      { date: '০২ এপ্রিল ২০২৬, সকাল ১১:৩০', note: 'হাসপাতাল রক্ত গ্রহণ নিশ্চিত করেছে।' },
      { date: '০৩ এপ্রিল ২০২৬, সকাল ১০:০০', note: 'ব্যাগের উপাদান Whole Blood থেকে Platelet সংশোধন করা হয়েছে (পুরনো রেকর্ড সংরক্ষিত)।' },
    ],
  },
  {
    id: 'dh-3',
    status: 'AWAITING_CONFIRMATION',
    bloodGroup: 'O+',
    component: 'Whole Blood',
    donationDate: '2026-12-24',
    donationDateLabel: '২৪ ডিসেম্বর ২০২৬',
    hospital: 'সোহরাওয়ার্দী মেডিকেল কলেজ হাসপাতাল',
    area: 'শেরেবাংলা নগর, ঢাকা',
    units: 1,
    maskedRequestCode: 'REQ-ShSMCH-***198',
    source: 'NOT_CONFIRMED_YET',
    hospitalVerifierStatus: 'হাসপাতালের ব্যাগ গ্রহণ নিশ্চিতকরণের অপেক্ষায়',
    auditTrail: [
      { date: '২৪ ডিসেম্বর ২০২৬, দুপুর ২:০০', note: 'ডোনার অনুরোধে সাড়া দিয়েছেন এবং হাসপাতালে উপস্থিত হয়েছেন।' },
    ],
  },
  {
    id: 'dh-4',
    status: 'CANCELLED',
    bloodGroup: 'O+',
    component: 'PRBC',
    donationDate: '2026-01-15',
    donationDateLabel: '১৫ জানুয়ারি ২০২৬',
    hospital: 'জাতীয় হৃদরোগ ইনস্টিটিউট (NICVD)',
    area: 'শেরেবাংলা নগর, ঢাকা',
    units: 1,
    maskedRequestCode: 'REQ-NICVD-***074',
    source: 'NOT_CONFIRMED_YET',
    hospitalVerifierStatus: 'ডোনেশন সম্পন্ন হয়নি (অনুরোধ বাতিল)',
    auditTrail: [
      { date: '১৫ জানুয়ারি ২০২৬, সন্ধ্যা ৬:০০', note: 'অন্যভাবে রক্ত পাওয়া যাওয়ায় অনুরোধ বাতিল হয়েছে।' },
    ],
  },
]

export function DonationHistoryPage() {
  const { toast } = useSocial()
  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'CONFIRMED' | 'AWAITING' | 'CANCELLED'>('ALL')
  const [historySort, setHistorySort] = useState<'NEWEST' | 'OLDEST'>('NEWEST')
  const [historySearch, setHistorySearch] = useState('')
  const [selectedHistory, setSelectedHistory] = useState<DonationHistoryRecord | null>(null)
  const [issueNote, setIssueNote] = useState('')
  const [showIssueBox, setShowIssueBox] = useState(false)

  const filteredHistory = useMemo(() => {
    return INITIAL_DONATION_HISTORY.filter((h) => {
      if (historyFilter === 'CONFIRMED' && h.source !== 'HOSPITAL_CONFIRMED') return false
      if (historyFilter === 'AWAITING' && h.status !== 'AWAITING_CONFIRMATION') return false
      if (historyFilter === 'CANCELLED' && h.status !== 'CANCELLED') return false
      if (historySearch.trim() && !h.maskedRequestCode.toLowerCase().includes(historySearch.trim().toLowerCase())) return false
      return true
    }).sort((a, b) =>
      historySort === 'NEWEST'
        ? b.donationDate.localeCompare(a.donationDate)
        : a.donationDate.localeCompare(b.donationDate),
    )
  }, [historyFilter, historySort, historySearch])

  const confirmedCount = INITIAL_DONATION_HISTORY.filter(
    (h) => h.source === 'HOSPITAL_CONFIRMED' && h.status === 'COMPLETED',
  ).length

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-4">
      {/* Header & Filters */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <History className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-slate-900">Donation History</h1>
              <p className="text-xs text-slate-500">
                শুধু হাসপাতাল নিশ্চিত করা donation-কে সফল হিসেবে গণনা করা হয় এবং সেটিই Donor Profile ও Leaderboard-এ যুক্ত হয়।
              </p>
            </div>
          </div>
          <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
            মোট নিশ্চিত রক্তদান: {confirmedCount} বার
          </span>
        </div>

        {/* Filters & Request Code Search */}
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          {([
            { k: 'ALL', l: 'সব donation' },
            { k: 'CONFIRMED', l: 'হাসপাতাল নিশ্চিত করেছে' },
            { k: 'AWAITING', l: 'নিশ্চিতকরণ অপেক্ষায়' },
            { k: 'CANCELLED', l: 'বাতিল বা সম্পন্ন হয়নি' },
          ] as const).map((f) => (
            <button
              key={f.k}
              type="button"
              onClick={() => setHistoryFilter(f.k)}
              className={cn(
                'rounded-full px-3 py-1.5 text-xs font-semibold transition',
                historyFilter === f.k ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200',
              )}
            >
              {f.l}
            </button>
          ))}

          <select
            aria-label="তারিখ অনুযায়ী সাজান"
            value={historySort}
            onChange={(e) => setHistorySort(e.target.value as 'NEWEST' | 'OLDEST')}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700"
          >
            <option value="NEWEST">তারিখ: নতুন আগে</option>
            <option value="OLDEST">তারিখ: পুরনো আগে</option>
          </select>

          <input
            value={historySearch}
            onChange={(e) => setHistorySearch(e.target.value)}
            placeholder="Request Code দিয়ে খুঁজুন..."
            className="min-w-[170px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
          />
        </div>
      </Card>

      {/* Donation History Cards */}
      <div className="grid gap-3 md:grid-cols-2">
        {filteredHistory.map((h) => (
          <Card key={h.id} className="flex flex-col justify-between p-4 transition hover:border-red-200 hover:shadow-md">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <BloodBadge group={h.bloodGroup} />
                  <div>
                    <p className="text-sm font-bold text-slate-900">{h.component} · {h.units} ব্যাগ</p>
                    <p className="text-xs font-semibold text-slate-500">Code: <code>{h.maskedRequestCode}</code></p>
                  </div>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                    h.status === 'COMPLETED'
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : h.status === 'AWAITING_CONFIRMATION'
                        ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                        : 'bg-slate-200 text-slate-700',
                  )}
                >
                  {h.status === 'COMPLETED' ? 'সম্পন্ন' : h.status === 'AWAITING_CONFIRMATION' ? 'নিশ্চিতকরণ অপেক্ষায়' : 'বাতিল'}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p className="flex items-center gap-1.5 font-medium text-slate-800">
                  <Building2 className="h-3.5 w-3.5 text-sky-600" /> {h.hospital} ({h.area})
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-600" /> তারিখ: {h.donationDateLabel}
                </p>
                <p className="flex items-center gap-1.5">
                  <ShieldCheck className={cn('h-3.5 w-3.5', h.source === 'HOSPITAL_CONFIRMED' ? 'text-emerald-600' : 'text-slate-400')} />
                  উৎস: <strong>{h.source === 'HOSPITAL_CONFIRMED' ? 'হাসপাতাল নিশ্চিত করেছে' : 'এখনও নিশ্চিত হয়নি'}</strong>
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => { setSelectedHistory(h); setShowIssueBox(false); setIssueNote('') }}
                className={cn(btnSecondary, 'w-full text-xs')}
              >
                Donation Details দেখুন
              </button>
            </div>
          </Card>
        ))}
        {filteredHistory.length === 0 && (
          <Card className="col-span-full p-8 text-center text-sm text-slate-500">
            এই ফিল্টারে কোনো Donation History পাওয়া যায়নি।
          </Card>
        )}
      </div>

      {/* Donation Details Modal */}
      {selectedHistory && (
        <Modal title={`Donation Details · ${selectedHistory.maskedRequestCode}`} onClose={() => setSelectedHistory(null)}>
          <div className="space-y-3 text-xs text-slate-700">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-3">
              <div className="flex items-center gap-2.5">
                <BloodBadge group={selectedHistory.bloodGroup} />
                <div>
                  <p className="text-sm font-bold text-slate-900">{selectedHistory.component} · {selectedHistory.units} ব্যাগ</p>
                  <p className="text-slate-500">{selectedHistory.hospital} ({selectedHistory.area})</p>
                </div>
              </div>
              <span className="rounded-full bg-white px-2.5 py-1 font-bold text-slate-800 ring-1 ring-slate-200">
                {selectedHistory.status === 'COMPLETED' ? 'সম্পন্ন' : selectedHistory.status === 'AWAITING_CONFIRMATION' ? 'নিশ্চিতকরণ অপেক্ষায়' : 'বাতিল'}
              </span>
            </div>

            <ul className="space-y-1.5 rounded-xl border border-slate-200 p-3">
              <li>• <strong>রক্তদানের তারিখ:</strong> {selectedHistory.donationDateLabel}</li>
              <li>• <strong>হাসপাতাল গ্রহণের সময়:</strong> {selectedHistory.receivedAt ?? 'এখনও নিশ্চিত হয়নি'}</li>
              <li>• <strong>গৃহীত পরিমাণ:</strong> {selectedHistory.units} ব্যাগ</li>
              <li>• <strong>নিশ্চিতকারী হাসপাতালের স্ট্যাটাস:</strong> {selectedHistory.hospitalVerifierStatus}</li>
            </ul>

            <div className="rounded-xl border border-slate-200 p-3">
              <p className="mb-1.5 font-bold text-slate-900">পরিবর্তন বা সংশোধনের রেকর্ড (Audit History)</p>
              <ul className="space-y-1">
                {selectedHistory.auditTrail.map((a, i) => (
                  <li key={i} className="text-slate-600">• <strong>{a.date}:</strong> {a.note}</li>
                ))}
              </ul>
            </div>

            <p className="flex items-center gap-1.5 rounded-lg bg-slate-50 p-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              গোপনীয়তার স্বার্থে রোগীর নাম, রোগের বিবরণ, অনুরোধকারীর ফোন নম্বর বা অন্য ডোনারের ব্যক্তিগত তথ্য এখানে দেখানো হয় না।
            </p>

            {!showIssueBox ? (
              <div className="flex justify-between gap-2 pt-1">
                <button type="button" onClick={() => setShowIssueBox(true)} className={cn(btnSecondary, 'text-rose-700')}>
                  <Flag className="h-3.5 w-3.5" /> ভুল থাকলে সমস্যা জানান
                </button>
                <button type="button" onClick={() => setSelectedHistory(null)} className={btnPrimary}>বন্ধ করুন</button>
              </div>
            ) : (
              <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/40 p-3">
                <textarea
                  rows={2}
                  value={issueNote}
                  onChange={(e) => setIssueNote(e.target.value)}
                  placeholder="কী তথ্য সংশোধন প্রয়োজন তা লিখুন..."
                  className={inputCls}
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowIssueBox(false)} className={btnSecondary}>বাতিল</button>
                  <button
                    type="button"
                    onClick={() => {
                      toast('সংশোধনের অনুরোধ হাসপাতালে পাঠানো হয়েছে (পুরনো রেকর্ড সংরক্ষিত থাকবে)')
                      setShowIssueBox(false)
                      setSelectedHistory(null)
                    }}
                    className={btnPrimary}
                  >
                    সমস্যা পাঠান
                  </button>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
