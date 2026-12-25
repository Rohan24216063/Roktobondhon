import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, Clock, MapPin, Phone, Search, ShieldCheck } from 'lucide-react'
import { Card, DemoBadge, cn } from '../ui'
import { PUB } from './PublicLayout'

const HOSPITALS = [
  {
    id: 'h1',
    name: 'ঢাকা মেডিকেল কলেজ হাসপাতাল (DMCH)',
    area: 'বকশীবাজার, ঢাকা',
    hotline: '02-55165088',
    hours: '২৪ ঘণ্টা খোলা',
    stock: 'পর্যাপ্ত' as const,
    lowGroups: ['O−', 'AB−'],
  },
  {
    id: 'h2',
    name: 'বঙ্গবন্ধু শেখ মুজিব মেডিকেল বিশ্ববিদ্যালয় (BSMMU)',
    area: 'শাহবাগ, ঢাকা',
    hotline: '02-55165760',
    hours: '২৪ ঘণ্টা খোলা',
    stock: 'কম' as const,
    lowGroups: ['B−', 'O−'],
  },
  {
    id: 'h3',
    name: 'জাতীয় হৃদরোগ ইনস্টিটিউট (NICVD)',
    area: 'শেরেবাংলা নগর, ঢাকা',
    hotline: '02-9122560',
    hours: '২৪ ঘণ্টা খোলা',
    stock: 'জরুরি' as const,
    lowGroups: ['A−', 'O−', 'AB−'],
  },
  {
    id: 'h4',
    name: 'চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল',
    area: 'পাঁচলাইশ, চট্টগ্রাম',
    hotline: '031-619400',
    hours: '২৪ ঘণ্টা খোলা',
    stock: 'পর্যাপ্ত' as const,
    lowGroups: ['AB−'],
  },
]

export function HospitalsDirectoryPage() {
  const [q, setQ] = useState('')
  const filtered = HOSPITALS.filter((h) =>
    `${h.name} ${h.area}`.toLowerCase().includes(q.trim().toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-3 py-4 sm:px-4">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-sm">
              <Building2 className="h-6 w-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-slate-900">Hospitals Directory</h1>
                <DemoBadge />
              </div>
              <p className="text-xs text-slate-500">
                যাচাইকৃত Hospital ও Blood Bank খুঁজুন — প্রতিটি ব্যাগের ব্যক্তিগত inventory নয়, শুধু সাধারণ stock summary দেখানো হয়।
              </p>
            </div>
          </div>
          <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="হাসপাতাল বা এলাকা খুঁজুন..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-red-300 focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </Card>

      <div className="grid gap-3.5 md:grid-cols-2">
        {filtered.map((h) => (
          <Card key={h.id} className="flex flex-col justify-between p-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900">
                    {h.name} <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" /> {h.area}
                  </p>
                </div>
                <span
                  className={cn(
                    'rounded-full px-2.5 py-0.5 text-[11px] font-bold',
                    h.stock === 'পর্যাপ্ত'
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                      : h.stock === 'কম'
                        ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200'
                        : 'bg-red-600 text-white',
                  )}
                >
                  Stock: {h.stock}
                </span>
              </div>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-sky-600" /> Hotline: <strong>{h.hotline}</strong></p>
                <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-amber-600" /> সময়: {h.hours}</p>
                <p className="text-[11px] text-slate-500">কম মজুত গ্রুপ: <strong>{h.lowGroups.join(', ')}</strong></p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <Link to={`${PUB}/pages/${h.id}`} className="text-xs font-semibold text-red-600 hover:underline">
                Hospital Page দেখুন →
              </Link>
              <Link to={`${PUB}/blood-request`} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-rose-100">
                অনুরোধ পাঠান
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
