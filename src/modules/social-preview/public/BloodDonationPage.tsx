import { useState } from 'react'
import { Building2, CheckCircle2, Clock, Droplets, HeartHandshake, ShieldCheck } from 'lucide-react'
import { BloodBadge, Card, DemoBadge, btnPrimary, cn } from '../ui'
import { useSocial } from '../store'

const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50'

type ResponseState = 'PENDING' | 'ACCEPT' | 'MAYBE' | 'DECLINE'
type ArrivalState = 'NOT_STARTED' | 'ON_THE_WAY' | 'ARRIVED' | 'CANNOT_GO'

interface DonationResponseItem {
  id: string
  requestCode: string
  bloodGroup: string
  component: string
  units: number
  hospital: string
  area: string
  neededAt: string
  response: ResponseState
  arrival: ArrivalState
  hospitalConfirm: 'AWAITING' | 'CONFIRMED' | 'CANCELLED'
}

const INITIAL_ITEMS: DonationResponseItem[] = [
  {
    id: 'bd-1',
    requestCode: 'REQ-DMCH-2026-0412',
    bloodGroup: 'O−',
    component: 'Whole Blood',
    units: 1,
    hospital: 'ঢাকা মেডিকেল কলেজ হাসপাতাল',
    area: 'বকশীবাজার, ঢাকা',
    neededAt: 'আজ, রাত ৮:০০',
    response: 'ACCEPT',
    arrival: 'ON_THE_WAY',
    hospitalConfirm: 'AWAITING',
  },
  {
    id: 'bd-2',
    requestCode: 'REQ-BSMMU-2026-0389',
    bloodGroup: 'B+',
    component: 'Platelet',
    units: 1,
    hospital: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU)',
    area: 'শাহবাগ, ঢাকা',
    neededAt: 'আগামীকাল, সকাল ১০:০০',
    response: 'PENDING',
    arrival: 'NOT_STARTED',
    hospitalConfirm: 'AWAITING',
  },
]

export function BloodDonationPage() {
  const { toast } = useSocial()
  const [items, setItems] = useState<DonationResponseItem[]>(INITIAL_ITEMS)

  function updateResponse(id: string, response: ResponseState) {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, response } : x)))
    toast(
      response === 'ACCEPT'
        ? 'আপনি "Accept (রক্ত দিতে চাই)" জানিয়েছেন'
        : response === 'MAYBE'
          ? 'আপনি "Maybe (পরে জানাব)" জানিয়েছেন'
          : 'আপনি "Decline (পারব না)" জানিয়েছেন',
    )
  }

  function updateArrival(id: string, arrival: ArrivalState) {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, arrival } : x)))
    toast('হাসপাতালে যাওয়ার আপডেট পাঠানো হয়েছে')
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-4">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-600 text-white shadow-sm">
              <HeartHandshake className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Blood Donation (ডোনার সাড়া ও অগ্রগতি)</h1>
                <DemoBadge />
              </div>
              <p className="text-xs text-slate-500">
                ডোনার নিজে donation complete ঘোষণা করতে পারবেন না — হাসপাতাল রক্ত গ্রহণ ও ব্যাগ কোড নিশ্চিত করলে তা সম্পন্ন হবে।
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="space-y-3">
        {items.map((it) => (
          <Card key={it.id} className="space-y-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <BloodBadge group={it.bloodGroup} />
                <div>
                  <p className="text-xs font-bold text-slate-500">Request Code: <code>{it.requestCode}</code></p>
                  <p className="text-sm font-bold text-slate-900">{it.component} · {it.units} ব্যাগ</p>
                  <p className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Building2 className="h-3.5 w-3.5 text-sky-600" /> {it.hospital} ({it.area}) · <Clock className="h-3.5 w-3.5 text-amber-600" /> {it.neededAt}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800 ring-1 ring-amber-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                {it.hospitalConfirm === 'CONFIRMED' ? 'হাসপাতাল নিশ্চিত করেছে' : 'Hospital Confirmation অপেক্ষায়'}
              </span>
            </div>

            {/* Accept / Maybe / Decline */}
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
              <span className="text-xs font-semibold text-slate-500">আপনার সাড়া:</span>
              <button
                type="button"
                onClick={() => updateResponse(it.id, 'ACCEPT')}
                className={it.response === 'ACCEPT' ? btnPrimary : btnSecondary}
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Accept (রক্ত দিতে চাই)
              </button>
              <button
                type="button"
                onClick={() => updateResponse(it.id, 'MAYBE')}
                className={cn(btnSecondary, it.response === 'MAYBE' && 'border-amber-300 bg-amber-50 text-amber-900')}
              >
                Maybe (পরে জানাব)
              </button>
              <button
                type="button"
                onClick={() => updateResponse(it.id, 'DECLINE')}
                className={cn(btnSecondary, it.response === 'DECLINE' && 'border-slate-400 bg-slate-200')}
              >
                Decline (পারব না)
              </button>
            </div>

            {/* Hospital Arrival Update */}
            {it.response === 'ACCEPT' && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs">
                <span className="font-semibold text-slate-700">হাসপাতালে যাওয়ার আপডেট:</span>
                {([
                  { k: 'ON_THE_WAY', l: 'পথে আছি' },
                  { k: 'ARRIVED', l: 'হাসপাতালে পৌঁছেছি' },
                  { k: 'CANNOT_GO', l: 'যেতে পারছি না' },
                ] as const).map((st) => (
                  <button
                    key={st.k}
                    type="button"
                    onClick={() => updateArrival(it.id, st.k)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 font-semibold transition',
                      it.arrival === st.k ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100',
                    )}
                  >
                    {st.l}
                  </button>
                ))}
              </div>
            )}

            <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
              <Droplets className="h-3.5 w-3.5 text-red-600" /> রক্তদানের পর হাসপাতাল ব্যাগ কোড ও Request Code যাচাই করলে এটি আপনার Donation History-তে যুক্ত হবে।
            </p>
          </Card>
        ))}
      </div>
    </div>
  )
}
