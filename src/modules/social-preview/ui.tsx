import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BadgeCheck, Building2, Droplets, ShieldAlert, Users, X } from 'lucide-react'
import { ANTI_BROKER, bn, type BloodGroup } from './demoData'
import { useSocial } from './store'

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export function DemoBadge({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span
      data-testid="demo-badge"
      className={cn(
        'inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
        dark ? 'border-amber-300/60 bg-amber-400/20 text-amber-100' : 'border-amber-300 bg-amber-50 text-amber-700',
        className,
      )}
    >
      DEMO
    </span>
  )
}

export function Avatar({ name, hue = 0, size = 40, kind = 'person', className, src }: { name: string; hue?: number; size?: number; kind?: 'person' | 'hospital' | 'organization'; className?: string; src?: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden
        data-testid="custom-avatar"
        className={cn('inline-block shrink-0 object-cover shadow-sm', kind === 'person' ? 'rounded-full' : 'rounded-xl', className)}
        style={{ width: size, height: size }}
      />
    )
  }
  const letter = name.replace(/^ডেমো\s*/, '').trim().charAt(0) || 'ড'
  const bg = kind === 'person'
    ? `linear-gradient(135deg, hsl(${hue} 70% 55%), hsl(${(hue + 30) % 360} 70% 40%))`
    : kind === 'hospital'
      ? 'linear-gradient(135deg, #0ea5e9, #1d4ed8)'
      : 'linear-gradient(135deg, #f59e0b, #dc2626)'
  return (
    <span
      aria-hidden
      className={cn('inline-flex shrink-0 items-center justify-center font-bold text-white shadow-sm', kind === 'person' ? 'rounded-full' : 'rounded-xl', className)}
      style={{ width: size, height: size, background: bg, fontSize: Math.round(size * 0.42) }}
    >
      {kind === 'hospital' ? <Building2 style={{ width: size * 0.5, height: size * 0.5 }} /> : kind === 'organization' ? <Users style={{ width: size * 0.5, height: size * 0.5 }} /> : letter}
    </span>
  )
}

export function PersonAvatar({ id, size = 40, className }: { id: string; size?: number; className?: string }) {
  const { person, photos } = useSocial()
  const p = person(id)
  return <Avatar name={p.name} hue={p.hue} size={size} className={className} src={id === 'me' ? photos.avatar : undefined} />
}

export function AuthorAvatar({ type, id, size = 40, className }: { type: 'person' | 'page'; id: string; size?: number; className?: string }) {
  const { person, page, photos } = useSocial()
  if (type === 'page') {
    const p = page(id)
    return <Avatar name={p.name} kind={p.kind} size={size} className={className} />
  }
  const p = person(id)
  return <Avatar name={p.name} hue={p.hue} size={size} className={className} src={id === 'me' ? photos.avatar : undefined} />
}

export function BloodBadge({ group, size = 'md', className }: { group: BloodGroup | string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const s = size === 'sm' ? 'h-6 min-w-6 px-1.5 text-xs' : size === 'lg' ? 'h-10 min-w-10 px-2.5 text-lg' : 'h-8 min-w-8 px-2 text-sm'
  return (
    <span className={cn('inline-flex items-center justify-center gap-1 rounded-full bg-red-600 font-bold text-white shadow-sm', s, className)}>
      <Droplets className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {group}
    </span>
  )
}

export function VerifiedMark({ className }: { className?: string }) {
  return <BadgeCheck aria-label="যাচাইকৃত" className={cn('inline h-4 w-4 shrink-0 fill-sky-500 text-white', className)} />
}

export function AntiBrokerNote({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <p className={cn('flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 font-semibold text-red-700', compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-2 text-xs', className)}>
      <ShieldAlert className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} />
      <span>{ANTI_BROKER}</span>
    </p>
  )
}

export function Card({ children, className, ...rest }: { children: ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white shadow-sm', className)} {...rest}>
      {children}
    </div>
  )
}

export function ViewMore({ to, label = 'View more', onClick }: { to?: string; label?: string; onClick?: () => void }) {
  const cls = 'mt-1 block w-full rounded-lg px-2 py-1.5 text-center text-sm font-semibold text-red-600 hover:bg-rose-50'
  if (to) return <Link to={to} className={cls}>{label}</Link>
  return <button type="button" onClick={onClick} className={cls}>{label}</button>
}

export function Modal({ title, onClose, children, wide }: { title: ReactNode; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className={cn('max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl', wide ? 'sm:max-w-2xl' : 'sm:max-w-lg')} onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">{title}</div>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  )
}

export function Count({ n }: { n: number }) {
  return <>{bn(n)}</>
}

export function ToastHost() {
  const { toasts } = useSocial()
  if (toasts.length === 0) return null
  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[80] flex w-[92%] max-w-md -translate-x-1/2 flex-col gap-2 lg:bottom-6">
      {toasts.map((t) => (
        <div key={t.id} className="rounded-xl bg-slate-900/95 px-4 py-2.5 text-center text-sm font-medium text-white shadow-lg">{t.text}</div>
      ))}
    </div>
  )
}

export const inputCls = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100'
export const btnPrimary = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60'
export const btnSoft = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-200'
export const btnRose = 'inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-rose-100'
