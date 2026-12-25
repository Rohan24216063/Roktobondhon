import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bookmark, Bell, CalendarDays, Droplets, Home, LayoutDashboard, LogIn, MessageCircle, Settings, Trophy, UserRound, Users,
} from 'lucide-react'
import { useState } from 'react'
import { AccountMenu, BottomNav, NotifMenu, SettingsDialog } from '../smallBits'
import { SocialPreviewProvider, useSocial } from '../store'
import { PreviewTopBar } from '../PreviewShell'
import { AuthorAvatar, DemoBadge, Modal, PersonAvatar, ToastHost, cn, inputCls } from '../ui'
import { MessengerDropdown, NotificationDropdown, SearchTypeahead, type SuggestItem } from '../navWidgets'
import { isContactQuery } from './OtherPages'
import { ME } from '../demoData'

export const PUB = '/social-preview/public'

const MIDDLE = [
  { to: PUB, label: 'Newsfeed', icon: Home, end: true },
  { to: `${PUB}/friends`, label: 'Friend', icon: Users },
  { to: `${PUB}/dashboard`, label: 'Dashboard', icon: LayoutDashboard },
  { to: `${PUB}/leaderboard`, label: 'Donation Leaderboard', icon: Trophy },
  { to: `${PUB}/blood-request`, label: 'Blood Request', icon: Droplets },
]

function ProfileIcon({ size = 40 }: { size?: number }) {
  const s = useSocial()
  const me = s.person(ME)
  const [settings, setSettings] = useState(false)
  return (
    <AccountMenu
      avatar={<PersonAvatar id={ME} size={size} />}
      name={me.name}
      profileTo={PUB + '/profile'}
      profileLabel="আপনার profile দেখুন"
      items={[
        { key: 'saved', label: 'Saved', hint: 'Save করা post', icon: Bookmark, to: PUB + '/saved' },
        { key: 'notif', label: 'Notifications', icon: Bell, to: PUB + '/notifications' },
        { key: 'settings', label: 'Settings', hint: 'Notification ও preview settings', icon: Settings, onClick: () => setSettings(true) },
        { key: 'login', label: 'Login-এ ফিরুন', icon: LogIn, to: '/auth/signin' },
      ]}
      settings={settings ? (
        <SettingsDialog
          title="Settings & Privacy (নমুনা)"
          note="Edit Profile & Privacy পাতার নকশা এখনো চূড়ান্ত হয়নি; এটি ছোট নমুনা dialog।"
          rows={[
            { key: 'request', label: 'Blood Request notification', value: s.notifPrefs.request ?? true, onChange: (v) => s.setNotifPref('request', v) },
            { key: 'social', label: 'Social notification (comment, reaction, friend)', value: s.notifPrefs.social ?? true, onChange: (v) => s.setNotifPref('social', v) },
            { key: 'camp', label: 'Campaign / Camp notification', value: s.notifPrefs.camp ?? true, onChange: (v) => s.setNotifPref('camp', v) },
            { key: 'sound', label: 'Notification sound', value: s.notifPrefs.sound ?? true, onChange: (v) => s.setNotifPref('sound', v) },
          ]}
          onClose={() => setSettings(false)}
        />
      ) : undefined}
    />
  )
}

function useSuggestItems(): SuggestItem[] {
  const s = useSocial()
  return [
    ...s.people.filter((p) => !s.blocked.includes(p.id)).map((p) => ({ key: 'p' + p.id, group: 'মানুষ' as const, title: p.name, subtitle: `${p.bloodGroup} · ${p.area}`, to: p.id === ME ? `${PUB}/profile` : `${PUB}/profile/${p.id}`, avatar: <PersonAvatar id={p.id} size={36} /> })),
    ...s.pages.map((p) => ({ key: p.id, group: p.kind === 'hospital' ? 'Hospital' as const : 'Organization' as const, title: p.name, subtitle: `${p.area} · Page`, to: `${PUB}/pages/${p.id}`, avatar: <AuthorAvatar type="page" id={p.id} size={36} /> })),
  ]
}

export function PublicNavbar() {
  const s = useSocial()
  const { chats, notifications, person } = s
  const navigate = useNavigate()
  const items = useSuggestItems()
  const search = (compact?: boolean) => (
    <SearchTypeahead base={PUB} compact={compact} items={items} recent={s.recentSearches} addRecent={s.addRecentSearch} removeRecent={s.removeRecentSearch} isBlockedQuery={isContactQuery} />
  )
  const [newMsg, setNewMsg] = useState(false)
  const visibleNotifs = notifications.filter((n) => !s.mutedNotifKinds.includes(n.kind) && (s.notifPrefs[n.kind] ?? true))
  const chatRows = chats.filter((c) => !c.messageRequest && !c.archived).slice(0, 6).map((c) => {
    const last = c.messages[c.messages.length - 1]
    return { id: c.id, name: s.authorName(c.withType, c.withId), avatar: <AuthorAvatar type={c.withType} id={c.withId} size={48} />, preview: last ? `${last.fromMe ? 'আপনি: ' : ''}${last.unsent ? 'message সরিয়েছেন' : last.image && !last.text ? '📷 ছবি' : last.text}` : 'নতুন chat', time: last?.time ?? '', unread: c.unread > 0 }
  })
  const unreadChats = chats.filter((c) => c.unread > 0 && !c.archived).length
  const unreadNotifs = visibleNotifs.filter((n) => !n.read).length
  const messenger = <MessengerDropdown to={`${PUB}/messenger`} rows={chatRows} count={unreadChats} onOpenChat={(id) => navigate(`${PUB}/messenger?chat=${id}`)} onNewMessage={() => setNewMsg(true)} />
  const bell = (
    <NotificationDropdown
      to={`${PUB}/notifications`}
      rows={visibleNotifs.slice(0, 7)}
      count={unreadNotifs}
      onMarkAll={s.markAllNotificationsRead}
      onOpen={(n) => { s.markNotificationRead(n.id); navigate(n.link ?? `${PUB}/notifications`) }}
      renderMenu={(n) => <NotifMenu read={n.read} onToggleRead={() => s.toggleNotificationRead(n.id)} onRemove={() => s.removeNotification(n.id)} onTurnOff={() => { const full = notifications.find((x) => x.id === n.id); if (full) s.muteNotifKind(full.kind); s.toast('এমন notification বন্ধ করা হয়েছে') }} />}
    />
  )
  const me = person(ME)
  return (
    <header className="sticky top-[64px] z-40 border-b border-slate-200 bg-white shadow-sm sm:top-[36px]" data-testid="public-navbar">
      {/* Desktop: 20% + 60% + 20% */}
      <div className="mx-auto hidden h-14 max-w-[1600px] grid-cols-[20%_60%_20%] items-center lg:grid">
        <div className="flex min-w-0 items-center gap-2 px-3">
          <Link to={PUB} className="flex shrink-0 items-center gap-2" aria-label="রক্তবন্ধন Newsfeed">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-white shadow-sm"><Droplets className="h-5 w-5" /></span>
            <span className="hidden text-lg font-bold text-red-600 xl:inline">রক্তবন্ধন</span>
          </Link>
          {search()}
        </div>
        <nav className="flex h-full items-stretch justify-center gap-1 px-2" aria-label="মূল মেনু">
          {MIDDLE.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              className={({ isActive }) => cn('relative flex min-w-0 flex-1 max-w-[190px] flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-xs font-semibold transition xl:flex-row xl:gap-2 xl:text-sm', isActive ? 'text-red-600' : 'text-slate-600 hover:bg-slate-100')}
            >
              {({ isActive }) => (
                <>
                  <m.icon className="h-5 w-5 shrink-0 xl:h-[22px] xl:w-[22px]" />
                  <span className="max-w-full text-center leading-tight">{m.label}</span>
                  {isActive && <span className="absolute inset-x-2 bottom-0 h-[3px] rounded-t bg-red-600" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center justify-end gap-2 px-3">
          <DemoBadge className="mr-1 hidden xl:inline-flex" />
          {messenger}
          {bell}
          <ProfileIcon />
        </div>
      </div>

      {/* Mobile / tablet */}
      <div className="lg:hidden">
        <div className="flex items-center gap-2 px-3 py-2">
          <Link to={PUB} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-white" aria-label="রক্তবন্ধন"><Droplets className="h-5 w-5" /></Link>
          {search(true)}
          <DemoBadge />
          {messenger}
          {bell}
          <ProfileIcon size={36} />
        </div>
      </div>
    </header>
  )
}

function PublicLayout() {
  const s = useSocial()
  const [newMsg, setNewMsg] = useState(false)
  const unreadChats = s.chats.filter((c) => c.unread > 0 && !c.archived).length
  const unreadNotifs = s.notifications.filter((n) => !n.read && !s.mutedNotifKinds.includes(n.kind) && (s.notifPrefs[n.kind] ?? true)).length
  const location = useLocation()
  const isMessenger = location.pathname.startsWith(`${PUB}/messenger`)
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <PreviewTopBar current="public" />
      <PublicNavbar />
      <main className={cn('mx-auto w-full max-w-[1600px] pb-16 lg:pb-0', isMessenger ? '' : 'lg:pb-10')}>
        <Outlet />
      </main>
      <BottomNav
        items={[
          { to: PUB, label: 'Newsfeed', icon: Home, end: true },
          { to: PUB + '/friends', label: 'Friend', icon: Users },
          { to: PUB + '/messenger', label: 'Messenger', icon: MessageCircle, badge: unreadChats },
          { to: PUB + '/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
        ]}
        more={[
          { to: PUB + '/profile', label: 'Profile', icon: UserRound },
          { to: PUB + '/saved', label: 'Saved', icon: Bookmark },
          { to: PUB + '/campaigns', label: 'Campaign ও Blood Camp', icon: CalendarDays },
          { to: PUB + '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { to: PUB + '/leaderboard', label: 'Donation Leaderboard', icon: Trophy },
          { to: PUB + '/blood-request', label: 'Blood Request', icon: Droplets },
        ]}
      />
      {newMsg && <NewMessageDialog onClose={() => setNewMsg(false)} />}
      <ToastHost />
    </div>
  )
}

export function PublicPreviewLayout() {
  return (
    <SocialPreviewProvider>
      <PublicLayout />
    </SocialPreviewProvider>
  )
}

export { UserRound }

export function NewMessageDialog({ onClose }: { onClose: () => void }) {
  const s = useSocial()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const people = s.people.filter((p) => p.id !== ME && !s.blocked.includes(p.id) && p.name.includes(q.trim()))
  const pages = s.pages.filter((p) => p.name.includes(q.trim()))
  const open = (type: 'person' | 'page', id: string) => { const c = s.openChatWith(type, id); onClose(); navigate(PUB + '/messenger?chat=' + c) }
  return (
    <Modal title="New message" onClose={onClose}>
      <div data-testid="new-message-dialog">
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="নাম দিয়ে খুঁজুন" aria-label="নতুন message-এর জন্য নাম খুঁজুন" className={inputCls} />
        <ul className="mt-2 max-h-[55vh] space-y-0.5 overflow-y-auto">
          {people.map((p) => (
            <li key={p.id}><button type="button" onClick={() => open('person', p.id)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-slate-100"><PersonAvatar id={p.id} size={38} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block text-xs text-slate-500">{p.bloodGroup} · {p.area}</span></span></button></li>
          ))}
          {pages.map((p) => (
            <li key={p.id}><button type="button" onClick={() => open('page', p.id)} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-slate-100"><AuthorAvatar type="page" id={p.id} size={38} /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block text-xs text-slate-500">{p.kind === 'hospital' ? 'Hospital' : 'Organization'} Page</span></span></button></li>
          ))}
          {people.length + pages.length === 0 && <li className="py-4 text-center text-sm text-slate-500">কাউকে পাওয়া যায়নি।</li>}
        </ul>
      </div>
    </Modal>
  )
}
