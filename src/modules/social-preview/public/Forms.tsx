import { useEffect, useState, type FormEvent } from 'react'
import { Droplets, Heart } from 'lucide-react'
import type { BloodGroup, Story } from '../demoData'
import { useSocial } from '../store'
import { AntiBrokerNote, Modal, PersonAvatar, btnPrimary, btnSoft, cn, inputCls } from '../ui'
import { ME } from '../demoData'
import { StoryFooter } from '../interactions'
import { OwnStoryFooter, StoryShell } from '../smallBits'

export const GROUPS: BloodGroup[] = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−']

function GroupPicker({ value, onChange }: { value: BloodGroup; onChange: (g: BloodGroup) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {GROUPS.map((g) => (
        <button key={g} type="button" onClick={() => onChange(g)} className={cn('min-w-11 rounded-lg border px-2.5 py-1.5 text-sm font-bold', value === g ? 'border-red-600 bg-red-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-red-200')}>
          {g}
        </button>
      ))}
    </div>
  )
}

export function BloodRequestModal({ onClose }: { onClose: () => void }) {
  const { createRequest, person } = useSocial()
  const me = person(ME)
  const [group, setGroup] = useState<BloodGroup>(me.bloodGroup)
  const [units, setUnits] = useState(1)
  const [hospital, setHospital] = useState('')
  const [area, setArea] = useState(me.area)
  const [neededBy, setNeededBy] = useState('')
  const [urgency, setUrgency] = useState<'জরুরি' | 'সাধারণ'>('জরুরি')
  const [note, setNote] = useState('')
  const [text, setText] = useState('')

  function submit(e: FormEvent) {
    e.preventDefault()
    createRequest({ bloodGroup: group, units, hospital: hospital.trim() || 'ডেমো হাসপাতাল', area: area.trim() || me.area, neededBy: neededBy.trim() || 'যত দ্রুত সম্ভব', urgency, patientNote: note.trim() || '—' }, text.trim())
    onClose()
  }

  return (
    <Modal title={<><Droplets className="h-5 w-5 text-red-600" /> Blood Request দিন</>} onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <div className="flex items-center gap-2">
          <PersonAvatar id={ME} size={40} />
          <div>
            <p className="text-sm font-bold">{me.name}</p>
            <p className="text-xs text-slate-500">Public · Blood Request post</p>
          </div>
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="কেন রক্ত দরকার, সংক্ষেপে লিখুন..." className={inputCls} />
        <div>
          <p className="mb-1 text-xs font-semibold text-slate-600">রক্তের গ্রুপ *</p>
          <GroupPicker value={group} onChange={setGroup} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-slate-600">ব্যাগের সংখ্যা
            <input type="number" min={1} max={10} value={units} onChange={(e) => setUnits(Math.max(1, Number(e.target.value) || 1))} className={cn(inputCls, 'mt-1')} />
          </label>
          <label className="text-xs font-semibold text-slate-600">ধরন
            <select value={urgency} onChange={(e) => setUrgency(e.target.value as 'জরুরি' | 'সাধারণ')} className={cn(inputCls, 'mt-1')}>
              <option value="জরুরি">জরুরি</option>
              <option value="সাধারণ">সাধারণ</option>
            </select>
          </label>
        </div>
        <label className="block text-xs font-semibold text-slate-600">হাসপাতাল *
          <input required value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="হাসপাতালের নাম" className={cn(inputCls, 'mt-1')} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs font-semibold text-slate-600">এলাকা
            <input value={area} onChange={(e) => setArea(e.target.value)} className={cn(inputCls, 'mt-1')} />
          </label>
          <label className="text-xs font-semibold text-slate-600">কখন দরকার
            <input value={neededBy} onChange={(e) => setNeededBy(e.target.value)} placeholder="যেমন: আজ রাতের মধ্যে" className={cn(inputCls, 'mt-1')} />
          </label>
        </div>
        <label className="block text-xs font-semibold text-slate-600">রোগীর প্রয়োজন (রোগীর নাম নয়)
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="যেমন: অপারেশনের জন্য" className={cn(inputCls, 'mt-1')} />
        </label>
        <p className="text-xs text-slate-500">যোগাযোগের নম্বর সবসময় ঢাকা থাকবে: {me.phone}</p>
        <AntiBrokerNote />
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className={btnSoft}>বাতিল</button>
          <button type="submit" className={btnPrimary}>Post করুন</button>
        </div>
      </form>
    </Modal>
  )
}

export function CreateStoryModal({ onClose }: { onClose: () => void }) {
  const { createStory, person } = useSocial()
  const [kind, setKind] = useState<'request' | 'donation'>('donation')
  const [group, setGroup] = useState<BloodGroup>(person(ME).bloodGroup)
  const [text, setText] = useState('')
  const [hospital, setHospital] = useState('')
  function submit(e: FormEvent) {
    e.preventDefault()
    createStory(kind, group, text.trim(), hospital.trim())
    onClose()
  }
  return (
    <Modal title="Create story" onClose={onClose}>
      <form onSubmit={submit} className="space-y-3">
        <p className="text-xs text-slate-500">Story শুধু দুই ধরনের হয়: Blood Request অথবা Donation। Story দিলে সেটি post হিসেবেও feed-এ যাবে।</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setKind('request')} className={cn('flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold', kind === 'request' ? 'border-red-600 bg-rose-50 text-red-700' : 'border-slate-200')}><Droplets className="h-4 w-4" /> Blood Request</button>
          <button type="button" onClick={() => setKind('donation')} className={cn('flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold', kind === 'donation' ? 'border-red-600 bg-rose-50 text-red-700' : 'border-slate-200')}><Heart className="h-4 w-4" /> Donation</button>
        </div>
        <GroupPicker value={group} onChange={setGroup} />
        <input value={hospital} onChange={(e) => setHospital(e.target.value)} placeholder="হাসপাতালের নাম" className={inputCls} />
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} placeholder="Story-তে যা লিখতে চান" className={inputCls} />
        <AntiBrokerNote compact />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnSoft}>বাতিল</button>
          <button type="submit" className={btnPrimary}>Story দিন</button>
        </div>
      </form>
    </Modal>
  )
}

export function StoryViewer({ story, onClose, onOpenPost }: { story: Story; onClose: () => void; onOpenPost?: (postId: string) => void }) {
  const s = useSocial()
  const { authorName } = s
  const list = s.stories
  const [idx, setIdx] = useState(Math.max(0, list.findIndex((x) => x.id === story.id)))
  const [paused, setPaused] = useState(false)
  const [replying, setReplying] = useState(false)
  const cur = list[Math.min(idx, list.length - 1)]
  useEffect(() => { if (!cur) onClose() }, [cur, onClose])
  if (!cur) return null
  const mine = cur.authorType === 'person' && cur.authorId === ME
  const bg = cur.kind === 'request' ? 'from-red-600 via-rose-600 to-rose-800' : 'from-emerald-600 via-teal-600 to-emerald-800'
  const goPrev = () => setIdx((i) => Math.max(0, i - 1))
  const goNext = () => { if (idx >= list.length - 1) onClose(); else setIdx(idx + 1) }
  const viewers = s.people.filter((p) => p.id !== ME).slice(0, 4).map((p, i) => ({ key: p.id, name: p.name, avatar: <PersonAvatar id={p.id} size={26} />, reaction: i === 1 ? '❤️' : undefined }))
  return (
    <StoryShell index={idx} count={list.length} storyKey={cur.id} paused={paused || replying} onPrev={goPrev} onNext={goNext} onClose={onClose} onPausedChange={setPaused} bg={bg}>
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{authorName(cur.authorType, cur.authorId)}</p>
          <p className="text-xs text-white/80">{cur.time}</p>
        </div>
        <span className="rounded-md bg-amber-300 px-1.5 py-0.5 text-[10px] font-bold text-amber-900">DEMO</span>
        <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="rounded-full bg-white/20 px-2.5 py-1 text-sm">✕</button>
      </div>
      <div className="text-center">
        <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">{cur.kind === 'request' ? 'Blood Request' : 'Donation'}</span>
        <p className="mt-4 text-7xl font-extrabold drop-shadow">{cur.bloodGroup}</p>
        <p className="mt-4 text-xl font-bold">{cur.title}</p>
        <p className="mt-1 text-sm text-white/90">{cur.subtitle}</p>
      </div>
      <div className="space-y-2">
        <p className="text-center text-xs font-semibold text-white/90">রক্তের জন্য কখনো টাকা দেবেন না</p>
        {mine ? (
          <OwnStoryFooter viewers={viewers} onDelete={() => { s.deleteStory(cur.id); s.toast('Story মুছে ফেলা হয়েছে (শুধু এই preview-তে)'); if (list.length <= 1) onClose(); else setIdx(Math.min(idx, list.length - 2)) }} />
        ) : (
          <div onFocus={() => setReplying(true)} onBlur={() => setReplying(false)}>
            <StoryFooter
              mine={false}
              authorName={authorName(cur.authorType, cur.authorId)}
              reaction={s.storyReactions[cur.id]}
              onReact={(e) => { s.reactStory(cur.id, e); if (s.storyReactions[cur.id] !== e) s.toast(`Story-তে ${e} reaction দেওয়া হয়েছে`) }}
              onReply={(text) => {
                const chatId = s.replyToStory(cur, text)
                s.toast(chatId ? `${authorName(cur.authorType, cur.authorId)}-কে reply Messenger-এ পাঠানো হয়েছে` : 'নিজের story-তে reply দেওয়া যায় না')
              }}
            />
          </div>
        )}
        {cur.postId && onOpenPost && (
          <button type="button" onClick={() => onOpenPost(cur.postId!)} className="w-full rounded-lg bg-white/95 px-3 py-2 text-sm font-semibold text-slate-900">Post দেখুন</button>
        )}
      </div>
    </StoryShell>
  )
}
