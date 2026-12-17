import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Home, Search, Heart, Mail, MessageSquare, Clock3, UserRound, LogOut,
  Plus, Building2, ClipboardList, CalendarCheck, Users, ShieldCheck, CircleCheck,
  CircleX, Flag, Settings, Menu, X, Bell, ChevronDown, Compass
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errorMessage, imageUrl } from '../services/api.js';

const navigation = {
  tenant: [
    { label: 'Dashboard', to: '/tenant', icon: Home, end: true },
    { label: 'Search properties', to: '/tenant/properties', icon: Search },
    { label: 'My wishlist', to: '/tenant/wishlist', icon: Heart },
    { label: 'My enquiries', to: '/tenant/enquiries', icon: Mail },
    { label: 'Messages', to: '/tenant/messages', icon: MessageSquare },
    { label: 'Recently viewed', to: '/tenant/recent', icon: Clock3 },
    { label: 'My profile', to: '/tenant/profile', icon: UserRound }
  ],
  owner: [
    { label: 'Dashboard', to: '/owner', icon: Home, end: true },
    { label: 'Add new property', to: '/owner/properties/new', icon: Plus },
    { label: 'My properties', to: '/owner/properties', icon: Building2 },
    { label: 'Manage listings', to: '/owner/properties', icon: ClipboardList },
    { label: 'Rental enquiries', to: '/owner/enquiries', icon: Mail },
    { label: 'Messages', to: '/owner/messages', icon: MessageSquare },
    { label: 'Property availability', to: '/owner/availability', icon: CalendarCheck },
    { label: 'My profile', to: '/owner/profile', icon: UserRound }
  ],
  admin: [
    { label: 'Dashboard', to: '/admin', icon: Home, end: true },
    { label: 'Manage users', to: '/admin/users', icon: Users },
    { label: 'Manage owners', to: '/admin/owners', icon: Building2 },
    { label: 'All properties', to: '/admin/properties', icon: ClipboardList },
    { label: 'Pending verification', to: '/admin/pending', icon: ShieldCheck },
    { label: 'Approved properties', to: '/admin/approved', icon: CircleCheck },
    { label: 'Rejected properties', to: '/admin/rejected', icon: CircleX },
    { label: 'Reported properties', to: '/admin/reported', icon: Flag },
    { label: 'Recent activity', to: '/admin/activity', icon: Clock3 },
    { label: 'Settings', to: '/admin/settings', icon: Settings }
  ]
};

function Brand({ to, onClick }) {
  return <NavLink to={to} onClick={onClick} aria-label="RentNest dashboard" title="Go to dashboard" className="flex items-center gap-3 px-1 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky">
    <div className="grid h-10 w-10 place-items-center rounded-xl bg-sky text-white"><Home size={21} strokeWidth={2.5} /></div>
    <div><div className="heading-font text-[18px] font-extrabold tracking-tight text-navy">RentNest</div><div className="text-[10px] font-semibold uppercase tracking-[.16em] text-slate-400">Find your place</div></div>
  </NavLink>;
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/users/me/notifications').then(({ data }) => { setNotifications(data.items); setUnread(data.unread); }).catch((error) => setNotice(errorMessage(error)));
  }, []);

  async function markNotificationsRead() {
    try {
      await api.patch('/users/me/notifications/read');
      setUnread(0);
      setNotifications((items) => items.map((item) => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
    } catch (error) { setNotice(errorMessage(error)); }
  }

  function signOut() {
    logout();
    navigate('/login', { replace: true });
  }

  const menu = navigation[user.role] || [];
  return (
    <div className="min-h-screen bg-mist">
      {sidebarOpen && <button aria-label="Close menu" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-30 bg-navy/35 lg:hidden" />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-100 bg-white px-5 pb-5 pt-4 transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between"><Brand to={`/${user.role}`} onClick={() => setSidebarOpen(false)} /><button aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 text-slate-500 lg:hidden"><X size={20} /></button></div>
        <div className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">Workspace</div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {menu.map(({ label, to, icon: Icon, end }) => <NavLink key={label} to={to} end={end} onClick={() => setSidebarOpen(false)} className={({ isActive }) => `sidebar-link flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold ${isActive ? 'bg-[#edf4ff] text-sky' : 'text-slate-500 hover:bg-slate-50 hover:text-navy'}`}>
            <Icon size={18} strokeWidth={1.9} />{label}
          </NavLink>)}
        </nav>
        <div className="mt-4 rounded-2xl bg-navy px-4 py-4 text-white">
          <div className="mb-2 grid h-8 w-8 place-items-center rounded-lg bg-white/10"><Compass size={17} /></div>
          <p className="text-sm font-bold">A place to call home.</p>
          <p className="mt-1 text-[11px] leading-relaxed text-blue-100/70">A simpler way to find and manage rentals.</p>
        </div>
        <button onClick={signOut} className="mt-4 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600"><LogOut size={18} />Sign out</button>
      </aside>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-100 bg-white/95 px-4 backdrop-blur md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button aria-label="Open menu" onClick={() => setSidebarOpen(true)} className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 lg:hidden"><Menu size={21} /></button>
            <div className="hidden min-w-[250px] items-center gap-2 rounded-xl bg-mist px-3 py-2.5 md:flex"><Search size={16} className="text-slate-400" /><input className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400" placeholder="Search anything..." onKeyDown={(event) => {
              if (event.key === 'Enter') navigate(`/${user.role}/properties?search=${encodeURIComponent(event.currentTarget.value)}`);
            }} /></div>
          </div>
          <div className="relative flex items-center gap-3">
            <button aria-label="Notifications" onClick={() => { setShowNotifications((shown) => !shown); markNotificationsRead(); }} className="relative rounded-xl p-2.5 text-slate-500 hover:bg-mist"><Bell size={19} />{unread > 0 && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />}</button>
            {showNotifications && <div className="absolute right-0 top-12 z-30 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-slate-100 bg-white p-3 shadow-xl">
              <div className="flex items-center justify-between px-2 py-1"><span className="font-bold text-navy">Notifications</span><button onClick={() => setShowNotifications(false)} className="text-xs text-slate-400">Close</button></div>
              <div className="mt-2 max-h-80 overflow-y-auto">{notifications.length ? notifications.map((item) => <button key={item._id} onClick={() => { setShowNotifications(false); if (item.link) navigate(item.link); }} className="block w-full border-t border-slate-50 px-2 py-3 text-left hover:bg-slate-50"><p className="text-sm font-semibold text-ink">{item.title}</p><p className="mt-1 text-xs leading-relaxed text-slate-500">{item.body}</p></button>) : <p className="px-2 py-5 text-sm text-slate-400">You’re all caught up.</p>}</div>
            </div>}
            <div className="h-8 w-px bg-slate-100" />
            <button type="button" onClick={() => navigate(`/${user.role}`)} aria-label={`Open ${user.role} dashboard`} className="flex items-center gap-2.5 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky">
              {user.avatar ? <img src={imageUrl(user.avatar)} alt="" className="h-9 w-9 rounded-full object-cover" /> : <div className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f1ff] text-sm font-bold text-sky">{user.name?.slice(0, 1).toUpperCase()}</div>}
              <div className="hidden sm:block"><div className="max-w-36 truncate text-[13px] font-bold text-navy">{user.name}</div><div className="text-[11px] capitalize text-slate-400">{user.role}</div></div>
              <ChevronDown size={15} className="hidden text-slate-400 sm:block" />
            </button>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] px-4 py-7 md:px-8 md:py-9">
          {notice && <div role="alert" className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{notice}<button className="ml-3 font-semibold" onClick={() => setNotice('')}>Dismiss</button></div>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
