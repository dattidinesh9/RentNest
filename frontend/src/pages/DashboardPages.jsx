import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight, Bath, BedDouble, Building2, Check, ChevronLeft, ChevronRight,
  CircleX, Clock3, Eye, Filter, Heart, Home, Mail, MapPin, MessageSquare,
  Pencil, Plus, Search, ShieldCheck, SlidersHorizontal, Sparkles, Users, X
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import { useAuth } from '../context/AuthContext.jsx';
import api, { errorMessage, imageUrl } from '../services/api.js';

const money = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(amount) || 0);
const dateLabel = (date) => date ? new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

function useResource(url, refreshKey = 0) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    setLoading(true); setError('');
    try { const response = await api.get(url); setData(response.data); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setLoading(false); }
  }, [url]);
  useEffect(() => { refresh(); }, [refresh, refreshKey]);
  return { data, loading, error, refresh, setData };
}

function PageTitle({ eyebrow, title, description, action }) {
  return <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
    <div><p className="mb-1.5 text-[11px] font-bold uppercase tracking-[.17em] text-sky">{eyebrow}</p><h1 className="heading-font text-2xl font-extrabold tracking-tight text-navy sm:text-[30px]">{title}</h1>{description && <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{description}</p>}</div>
    {action}
  </div>;
}

function LoadingBox({ rows = 3 }) {
  return <div className="space-y-3">{Array.from({ length: rows }, (_, index) => <div key={index} className="skeleton h-16 w-full" />)}</div>;
}

function ErrorBox({ message, retry }) {
  if (!message) return null;
  return <div role="alert" className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"><span>{message}</span>{retry && <button onClick={retry} className="font-bold underline">Try again</button>}</div>;
}

function EmptyState({ title, body, action }) {
  return <div className="panel flex min-h-48 flex-col items-center justify-center px-5 py-10 text-center"><div className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-[#edf4ff] text-sky"><Home size={20} /></div><h3 className="font-bold text-navy">{title}</h3><p className="mt-1 max-w-sm text-sm text-slate-500">{body}</p>{action && <div className="mt-4">{action}</div>}</div>;
}

function Status({ value }) {
  return <span className={`status-pill status-${value || 'pending'}`}>{value || 'pending'}</span>;
}

function MetricCard({ label, value, icon: Icon, tone = 'blue', note }) {
  const tones = { blue: 'bg-[#edf4ff] text-sky', green: 'bg-[#eaf7ef] text-emerald-600', amber: 'bg-[#fff5df] text-amber-600', violet: 'bg-[#f3efff] text-violet-600', rose: 'bg-[#fff0ef] text-rose-600' };
  return <div className="panel animate-rise p-5 transition hover:-translate-y-0.5 hover:shadow-card">
    <div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-[12px] font-semibold text-slate-500">{label}</p><p className="heading-font mt-2 text-[26px] font-extrabold leading-none text-navy">{value ?? '—'}</p></div><div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon size={19} /></div></div>
    {note && <p className="mt-4 text-[11px] text-slate-400">{note}</p>}
  </div>;
}

function ChartPanel({ title, subtitle, children, className = '' }) {
  return <section className={`panel min-w-0 p-5 ${className}`}><div className="mb-4"><h2 className="font-bold text-navy">{title}</h2><p className="mt-1 text-xs text-slate-400">{subtitle}</p></div><div className="h-[250px] w-full">{children}</div></section>;
}

const chartTooltip = { contentStyle: { borderRadius: 12, border: '1px solid #eef1f5', boxShadow: '0 8px 20px #12233f14', fontSize: 12 }, cursor: { fill: '#f4f7fb' } };
const chartColors = ['#4389e8', '#41b88a', '#f0b547', '#8e72dd'];

function PropertyTile({ property, onOpen, isFavourite, toggleFavourite, compact = false }) {
  const photo = imageUrl(property.images?.[0]);
  return <article className="group overflow-hidden rounded-2xl border border-slate-100 bg-white transition hover:-translate-y-1 hover:shadow-card">
    <div className="relative h-44 overflow-hidden bg-[#e8eef5]">
      <button type="button" aria-label={`View ${property.title}`} onClick={() => onOpen(property)} className="absolute inset-0 h-full w-full">
        {photo ? <img src={photo} alt={property.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <span className="grid h-full place-items-center text-slate-300"><Building2 size={42} /></span>}
      </button>
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold capitalize text-navy">{property.type}</span>
      {toggleFavourite && <button type="button" aria-label={isFavourite ? 'Remove from favourites' : 'Add to favourites'} onClick={() => toggleFavourite(property)} className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full shadow-sm transition ${isFavourite ? 'bg-rose-500 text-white' : 'bg-white/95 text-slate-500 hover:text-rose-500'}`}><Heart size={16} fill={isFavourite ? 'currentColor' : 'none'} /></button>}
    </div>
    <div className="p-4">
      <div className="flex items-start justify-between gap-2"><h3 className="line-clamp-1 font-bold text-navy">{property.title}</h3><div className="shrink-0 text-[13px] font-extrabold text-sky">{money(property.rent)}<span className="font-normal text-slate-400">/mo</span></div></div>
      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500"><MapPin size={13} />{property.city}{property.state ? `, ${property.state}` : ''}</p>
    <p className="mt-2 line-clamp-2 min-h-9 text-xs leading-5 text-slate-500">{property.description}</p>
    <div className="mt-3 flex items-center justify-between text-[11px]"><span className="text-slate-500">Deposit {money(property.deposit)}</span><span className={`font-semibold ${property.available ? 'text-emerald-700' : 'text-slate-400'}`}>{property.available ? 'Available' : 'Unavailable'}</span></div>
      {!compact && <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500"><span className="flex items-center gap-1"><BedDouble size={14} />{property.bedrooms} beds</span><span className="flex items-center gap-1"><Bath size={14} />{property.bathrooms} baths</span><span className="ml-auto">{property.area} sq ft</span></div>}
      {property.verificationStatus && <div className="mt-3 flex items-center justify-between"><Status value={property.verificationStatus} />{property.owner?.name && <span className="max-w-32 truncate text-[11px] text-slate-400">by {property.owner.name}</span>}</div>}
      <button onClick={() => onOpen(property)} className="mt-4 w-full rounded-xl border border-slate-200 py-2 text-xs font-bold text-navy transition hover:border-sky hover:text-sky">View details</button>
    </div>
  </article>;
}

function PropertyDialog({ property, onClose, onEnquire, onReport, role }) {
  if (!property) return null;
  const [firstImage] = property.images || [];
  return <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-navy/45 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-label={property.title} className="my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
      <div className="relative h-64 bg-mist">{firstImage && <img src={imageUrl(firstImage)} alt={property.title} className="h-full w-full object-cover" />}<button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 rounded-full bg-white p-2 text-slate-600"><X size={18} /></button></div>
      <div className="p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="heading-font text-2xl font-extrabold text-navy">{property.title}</h2><p className="mt-2 flex items-center gap-1 text-sm text-slate-500"><MapPin size={15} />{property.address}, {property.city}{property.state ? `, ${property.state}` : ''} {property.pincode}</p></div><div className="text-right text-lg font-extrabold text-sky">{money(property.rent)}<span className="text-xs font-medium text-slate-400"> / month</span></div></div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{[['Bedrooms', property.bedrooms], ['Bathrooms', property.bathrooms], ['Area', `${property.area} sq ft`], ['Deposit', money(property.deposit)]].map(([label, value]) => <div key={label} className="rounded-xl bg-mist p-3"><p className="text-[11px] text-slate-400">{label}</p><p className="mt-1 text-sm font-bold text-navy">{value}</p></div>)}</div>
        <p className="mt-5 whitespace-pre-wrap text-sm leading-6 text-slate-600">{property.description}</p>
        {property.amenities?.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{property.amenities.map((item) => <span key={item} className="rounded-full bg-[#edf4ff] px-3 py-1 text-xs font-medium text-sky">{item}</span>)}</div>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><p className="text-xs text-slate-500">Listed by <span className="font-bold text-navy">{property.owner?.name || 'Property owner'}</span>{property.owner?.phone && ` · ${property.owner.phone}`}</p><div className="flex gap-2">{role === 'tenant' && <><button onClick={() => onReport(property)} className="btn-secondary text-xs">Report</button><button onClick={() => onEnquire(property)} className="btn-primary text-xs"><Mail size={15} />Contact owner</button></>}</div></div>
      </div>
    </div>
  </div>;
}

function EnquiryDialog({ property, onClose, onSent }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    try { await api.post('/enquiries', { propertyId: property._id, message }); onSent(); onClose(); }
    catch (requestError) { setError(errorMessage(requestError)); }
    finally { setBusy(false); }
  }
  return <div className="fixed inset-0 z-[60] grid place-items-center bg-navy/45 p-4"><form onSubmit={submit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"><div className="flex justify-between"><h2 className="heading-font text-xl font-extrabold text-navy">Ask about this home</h2><button type="button" onClick={onClose} aria-label="Close"><X size={19} /></button></div><p className="mt-1 text-sm text-slate-500">{property.title} · {property.city}</p>{error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}<label className="mt-5 block text-sm font-semibold">Your message<textarea required minLength={5} rows={5} value={message} onChange={(event) => setMessage(event.target.value)} className="field mt-1.5 resize-y" placeholder="Introduce yourself and let the owner know when you’d like to move…" /></label><div className="mt-5 flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button disabled={busy} className="btn-primary disabled:opacity-60">{busy ? 'Sending…' : 'Send enquiry'}</button></div></form></div>;
}

export function DashboardHome() {
  const { user } = useAuth();
  const { data, loading, error, refresh } = useResource('/analytics/dashboard');
  const activity = useResource(user.role === 'admin' ? '/admin/activity' : '/enquiries');
  const messages = useResource('/messages');
  const [properties, setProperties] = useState([]);
  const [propertiesLoading, setPropertiesLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [enquireProperty, setEnquireProperty] = useState(null);
  const [dashboardNotice, setDashboardNotice] = useState('');
  const [favourites, setFavourites] = useState([]);
  useEffect(() => {
    const url = user.role === 'owner' ? '/properties/mine?limit=4' : user.role === 'admin' ? '/properties/manage?limit=5&sort=newest' : '/properties?limit=4';
    let active = true;
    const loadProperties = () => {
      setPropertiesLoading(true);
      api.get(url)
        .then(({ data: response }) => { if (active) setProperties(response.items); })
        .catch((requestError) => { if (active) setDashboardNotice(errorMessage(requestError)); })
        .finally(() => { if (active) setPropertiesLoading(false); });
    };
    loadProperties();
    if (user.role === 'tenant') window.addEventListener('focus', loadProperties);
    return () => {
      active = false;
      if (user.role === 'tenant') window.removeEventListener('focus', loadProperties);
    };
  }, [user.role]);
  useEffect(() => {
    if (user.role === 'tenant') api.get('/favourites').then(({ data: response }) => setFavourites(response.items.map((item) => item.property?._id).filter(Boolean))).catch((requestError) => setDashboardNotice(errorMessage(requestError)));
  }, [user.role]);
  async function openProperty(property) {
    try { const { data: response } = await api.get(`/properties/${property._id}`); setSelected(response.property); }
    catch (requestError) { setDashboardNotice(errorMessage(requestError)); }
  }
  async function toggleFavourite(property) {
    const saved = favourites.includes(property._id);
    try {
      if (saved) await api.delete(`/favourites/${property._id}`);
      else await api.post(`/favourites/${property._id}`);
      setFavourites((current) => saved ? current.filter((id) => id !== property._id) : [...current, property._id]);
    } catch (requestError) { setDashboardNotice(errorMessage(requestError)); }
  }
  const cards = data?.cards || {};

  const specs = user.role === 'admin'
    ? [['Registered users', cards.users, Users, 'blue'], ['Property owners', cards.owners, Building2, 'violet'], ['Total properties', cards.properties, Home, 'green'], ['Pending review', cards.pending, Clock3, 'amber'], ['Approved listings', cards.approved, ShieldCheck, 'green'], ['Rejected listings', cards.rejected, CircleX, 'rose']]
    : user.role === 'owner'
      ? [['Total properties', cards.total, Home, 'blue'], ['Approved', cards.approved, ShieldCheck, 'green'], ['Pending verification', cards.pending, Clock3, 'amber'], ['Rejected', cards.rejected, CircleX, 'rose'], ['Rented', cards.rented, Building2, 'violet'], ['Rental enquiries', cards.enquiries, Mail, 'blue']]
      : [['Favourite homes', cards.favourites, Heart, 'rose'], ['Rental enquiries', cards.enquiries, Mail, 'blue'], ['Awaiting response', cards.pending, Clock3, 'amber'], ['Recently viewed', cards.recentlyViewed, Home, 'green']];

  return <div className="animate-rise">
    <PageTitle eyebrow={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}`} title={`Welcome, ${user.name.split(' ')[0]}`} description={user.role === 'tenant' ? 'Your next place could be just around the corner.' : user.role === 'owner' ? 'Here’s what’s happening with your properties today.' : 'Here’s the latest activity across the RentNest community.'} action={user.role === 'owner' ? <Link to="/owner/properties/new" className="btn-primary"><Plus size={17} />Add a property</Link> : user.role === 'tenant' ? <Link to="/tenant/properties" className="btn-primary"><Search size={16} />Explore homes</Link> : <Link to="/admin/pending" className="btn-primary"><ShieldCheck size={16} />Review listings</Link>} />
    <ErrorBox message={error} retry={refresh} />
    {dashboardNotice && <div role="alert" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{dashboardNotice}</div>}
    <div className={`mb-7 grid gap-4 sm:grid-cols-2 ${specs.length > 4 ? 'xl:grid-cols-3 2xl:grid-cols-6' : 'xl:grid-cols-4'}`}>{specs.map(([label, value, icon, tone]) => <MetricCard key={label} label={label} value={loading ? '…' : value ?? 0} icon={icon} tone={tone} />)}</div>
    {user.role === 'admin' && data && <div className="mb-7 grid gap-5 xl:grid-cols-2">
      <ChartPanel title="Platform growth" subtitle="Monthly registrations and property listings"><ResponsiveContainer><LineChart data={data.monthly}><CartesianGrid stroke="#edf1f6" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip {...chartTooltip} /><Line type="monotone" dataKey="registrations" name="New users" stroke="#4389e8" strokeWidth={2.5} dot={false} /><Line type="monotone" dataKey="properties" name="New properties" stroke="#42b88a" strokeWidth={2.5} dot={false} /></LineChart></ResponsiveContainer></ChartPanel>
      <ChartPanel title="Property availability" subtitle="Current available and rented listings"><div className="flex h-full flex-wrap items-center justify-center gap-2"><ResponsiveContainer width="58%" height="100%"><PieChart><Pie data={data.availability} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4}>{data.availability.map((_, i) => <Cell key={i} fill={chartColors[i]} />)}</Pie><Tooltip {...chartTooltip} /></PieChart></ResponsiveContainer><div className="space-y-3">{data.availability.map((entry, i) => <div key={entry.name} className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: chartColors[i] }} />{entry.name}<b className="ml-auto pl-2 text-navy">{entry.value}</b></div>)}</div></div></ChartPanel>
      <ChartPanel title="Property verification" subtitle="Listings by review status"><div className="flex h-full flex-wrap items-center justify-center gap-2"><ResponsiveContainer width="58%" height="100%"><PieChart><Pie data={data.verification} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4}>{data.verification.map((_, i) => <Cell key={i} fill={chartColors[i]} />)}</Pie><Tooltip {...chartTooltip} /></PieChart></ResponsiveContainer><div className="space-y-3">{data.verification.map((entry, i) => <div key={entry.name} className="flex items-center gap-2 text-xs text-slate-500"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: chartColors[i] }} />{entry.name}<b className="ml-auto pl-2 text-navy">{entry.value}</b></div>)}</div></div></ChartPanel>
      <ChartPanel title="Rental enquiries" subtitle="Enquiries received over the last six months" className="xl:col-span-2"><ResponsiveContainer><BarChart data={data.enquiryMonths}><CartesianGrid stroke="#edf1f6" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip {...chartTooltip} /><Bar dataKey="enquiries" name="Enquiries" fill="#4389e8" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></ChartPanel>
    </div>}
    {user.role === 'owner' && data && <div className="mb-7 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
      <ChartPanel title="Property registrations" subtitle="Your submitted listings over the last 12 months"><ResponsiveContainer><AreaChart data={data.monthly}><defs><linearGradient id="ownerChartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#4389e8" stopOpacity={.2} /><stop offset="95%" stopColor="#4389e8" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#edf1f6" vertical={false} /><XAxis dataKey="month" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><YAxis allowDecimals={false} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} /><Tooltip {...chartTooltip} /><Area type="monotone" dataKey="properties" stroke="#4389e8" fill="url(#ownerChartFill)" strokeWidth={2.5} /></AreaChart></ResponsiveContainer></ChartPanel>
      <div className="panel p-5"><div className="mb-4"><h2 className="font-bold text-navy">Enquiry status</h2><p className="mt-1 text-xs text-slate-400">How tenants are responding</p></div><div className="space-y-4">{['pending', 'accepted', 'rejected'].map((status) => {
        const count = data.enquiryStatus[status] || 0;
        const total = Object.values(data.enquiryStatus).reduce((sum, value) => sum + value, 0);
        return <div key={status} className="flex items-center gap-3"><Status value={status} /><div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-sky" style={{ width: `${total ? count / total * 100 : 0}%` }} /></div><span className="w-5 text-right text-xs font-bold text-navy">{count}</span></div>;
      })}</div><Link to="/owner/enquiries" className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-sky">View all enquiries <ArrowUpRight size={14} /></Link></div>
    </div>}
    <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
      <section><div className="mb-4 flex items-center justify-between"><div><h2 className="heading-font text-lg font-extrabold text-navy">{user.role === 'tenant' ? 'Homes you might love' : user.role === 'owner' ? 'Your latest listings' : 'Recently submitted properties'}</h2><p className="mt-1 text-xs text-slate-400">{user.role === 'tenant' ? 'A few places worth a closer look.' : 'Your latest updates at a glance.'}</p></div><Link to={user.role === 'tenant' ? '/tenant/properties' : user.role === 'owner' ? '/owner/properties' : '/admin/properties'} className="text-xs font-bold text-sky">View all</Link></div>
        {propertiesLoading ? <LoadingBox rows={2} /> : properties.length ? <div className="grid gap-4 sm:grid-cols-2">{properties.slice(0, 4).map((property) => <PropertyTile key={property._id} property={property} onOpen={openProperty} compact={user.role === 'tenant'} isFavourite={favourites.includes(property._id)} toggleFavourite={user.role === 'tenant' ? toggleFavourite : undefined} />)}</div> : <EmptyState title="Nothing to show just yet" body={user.role === 'owner' ? 'Add your first property to get started.' : 'New activity will appear here as it comes in.'} action={user.role === 'owner' && <Link className="btn-primary" to="/owner/properties/new"><Plus size={16} />Add property</Link>} />}
      </section>
      <section className="panel p-5"><div className="flex items-center justify-between"><div><h2 className="font-bold text-navy">{user.role === 'admin' ? 'Recent platform activity' : user.role === 'owner' ? 'Recent enquiries' : 'Your recent enquiries'}</h2><p className="mt-1 text-xs text-slate-400">A quick look at the latest updates.</p></div><Clock3 size={18} className="text-slate-300" /></div>
        <div className="mt-4 divide-y divide-slate-100">
          {(user.role === 'admin' ? activity.data?.items : activity.data?.items)?.slice(0, 5).map((item) => {
            const text = user.role === 'admin' ? item.text : `${item.property?.title || 'Property'} · ${item.tenant?.name || item.owner?.name || 'Rental enquiry'}`;
            return <div key={item._id || item.id} className="flex items-start gap-3 py-3"><div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#edf4ff] text-sky">{user.role === 'admin' ? <Sparkles size={15} /> : <MessageSquare size={15} />}</div><div className="min-w-0 flex-1"><p className="line-clamp-2 text-xs font-semibold leading-5 text-slate-700">{text}</p><p className="mt-1 text-[10px] text-slate-400">{dateLabel(item.createdAt || item.date)}</p></div>{item.status && <Status value={item.status} />}</div>;
          })}
          {activity.loading && <LoadingBox rows={3} />}
          {!activity.loading && !activity.error && !activity.data?.items?.length && <p className="py-8 text-center text-sm text-slate-400">No recent activity to show.</p>}
          {activity.error && <p role="alert" className="py-5 text-sm text-red-600">{activity.error}</p>}
        </div>
        {user.role !== 'admin' && <Link to={`/${user.role}/enquiries`} className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-sky">Open enquiries <ArrowUpRight size={14} /></Link>}
      </section>
    </div>
    {user.role === 'tenant' && <section className="panel mt-5 p-5"><div className="flex items-center justify-between"><div><h2 className="font-bold text-navy">Latest owner messages</h2><p className="mt-1 text-xs text-slate-400">The latest replies from property owners.</p></div><Link to="/tenant/messages" className="text-xs font-bold text-sky">Open inbox</Link></div>{messages.loading ? <div className="mt-4"><LoadingBox rows={2} /></div> : (() => {
      const received = (messages.data?.items || []).filter((item) => item.recipient?._id === user._id).slice(-3).reverse();
      return received.length ? <div className="mt-3 divide-y divide-slate-100">{received.map((item) => <div key={item._id} className="flex items-start gap-3 py-3"><div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#edf4ff] text-xs font-bold text-sky">{item.sender?.name?.[0]?.toUpperCase() || 'O'}</div><div className="min-w-0 flex-1"><p className="text-xs font-bold text-navy">{item.sender?.name || 'Property owner'}</p><p className="mt-1 line-clamp-2 text-xs text-slate-500">{item.body}</p></div><span className="shrink-0 text-[10px] text-slate-400">{dateLabel(item.createdAt)}</span></div>)}</div> : <p className="py-5 text-center text-sm text-slate-400">Owner replies will show here.</p>;
    })()}</section>}
    {selected && <PropertyDialog property={selected} role={user.role} onClose={() => setSelected(null)} onEnquire={(property) => { setSelected(null); setEnquireProperty(property); }} onReport={async (property) => {
      const reason = window.prompt('Tell us why you are reporting this listing:');
      if (!reason?.trim()) return;
      try { await api.post(`/properties/${property._id}/report`, { reason }); setDashboardNotice('Your report has been sent to our team.'); setSelected(null); }
      catch (requestError) { setDashboardNotice(errorMessage(requestError)); }
    }} />}
    {enquireProperty && <EnquiryDialog property={enquireProperty} onClose={() => setEnquireProperty(null)} onSent={() => setDashboardNotice('Enquiry sent to the property owner.')} />}
  </div>;
}

export function PropertiesPage({ mine = false, managed = false, status: fixedStatus, recentlyViewed = false, availabilityOnly = false }) {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [city, setCity] = useState('');
  const [type, setType] = useState('');
  const [minRent, setMinRent] = useState('');
  const [maxRent, setMaxRent] = useState('');
  const [minDeposit, setMinDeposit] = useState('');
  const [maxDeposit, setMaxDeposit] = useState('');
  const [sort, setSort] = useState('newest');
  const [status, setStatus] = useState(fixedStatus || 'all');
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const [enquireProperty, setEnquireProperty] = useState(null);
  const [favourites, setFavourites] = useState([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!location.state?.notice) return;
    setToast(location.state.notice);
    navigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [location, navigate]);

  useEffect(() => { setSearch(searchParams.get('search') || ''); }, [searchParams]);
  useEffect(() => {
    if (user.role !== 'tenant') return;
    api.get('/favourites').then(({ data }) => setFavourites(data.items.map((item) => item.property?._id).filter(Boolean))).catch((requestError) => setToast(errorMessage(requestError)));
  }, [user.role, refreshKey]);

  const query = useMemo(() => {
    const params = new URLSearchParams({ page: String(page), limit: '9' });
    if (search.trim()) params.set('search', search.trim());
    if (city.trim()) params.set('city', city.trim());
    if (type) params.set('type', type);
    if (minRent) params.set('minRent', minRent);
    if (maxRent) params.set('maxRent', maxRent);
    if (minDeposit) params.set('minDeposit', minDeposit);
    if (maxDeposit) params.set('maxDeposit', maxDeposit);
    params.set('sort', sort);
    if ((managed || mine) && status !== 'all') params.set('status', status);
    return params.toString();
  }, [search, city, type, minRent, maxRent, minDeposit, maxDeposit, sort, managed, mine, status, page]);
  const endpoint = managed ? `/properties/manage?${query}` : mine ? `/properties/mine?${query}` : recentlyViewed ? '/properties/recently-viewed' : `/properties?${query}`;
  const { data, loading, error, refresh } = useResource(endpoint, refreshKey);
  useEffect(() => {
    if (user.role !== 'tenant' || recentlyViewed) return undefined;
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [user.role, recentlyViewed, refresh]);
  const items = data?.items || [];
  const pagination = data?.pagination;

  async function toggleFavourite(property) {
    const existing = favourites.includes(property._id);
    try {
      if (existing) await api.delete(`/favourites/${property._id}`);
      else await api.post(`/favourites/${property._id}`);
      setFavourites((current) => existing ? current.filter((id) => id !== property._id) : [...current, property._id]);
      setToast(existing ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
    } catch (requestError) { setToast(errorMessage(requestError)); }
  }

  async function changeStatus(property, verificationStatus) {
    let rejectionReason = '';
    if (verificationStatus === 'rejected') {
      rejectionReason = window.prompt('Please provide a reason for rejecting this listing:') || '';
      if (!rejectionReason.trim()) return;
    }
    try {
      await api.patch(`/properties/${property._id}`, { verificationStatus, rejectionReason });
      setToast(`Listing ${verificationStatus}.`);
      setRefreshKey((key) => key + 1);
    } catch (requestError) { setToast(errorMessage(requestError)); }
  }

  async function requestCorrections(property) {
    const message = window.prompt('What changes should the owner make?') || '';
    if (!message.trim()) return;
    try {
      await api.post(`/admin/notify-owner/${property._id}`, { message });
      setToast('Correction request sent to the owner.');
      setRefreshKey((key) => key + 1);
    } catch (requestError) { setToast(errorMessage(requestError)); }
  }

  async function removeProperty(property) {
    if (!window.confirm(`Delete “${property.title}”? This action cannot be undone.`)) return;
    try {
      await api.delete(`/properties/${property._id}`);
      setToast('Property deleted.');
      setRefreshKey((key) => key + 1);
    } catch (requestError) { setToast(errorMessage(requestError)); }
  }

  async function toggleAvailable(property) {
    try {
      await api.patch(`/properties/${property._id}`, { available: !property.available });
      setToast(`Property marked ${property.available ? 'rented' : 'available'}.`);
      setRefreshKey((key) => key + 1);
    } catch (requestError) { setToast(errorMessage(requestError)); }
  }

  async function openProperty(property) {
    try { const { data: response } = await api.get(`/properties/${property._id}`); setSelected(response.property); }
    catch (requestError) { setToast(errorMessage(requestError)); }
  }

  function applySearch(event) {
    event.preventDefault();
    setPage(1);
    setSearchParams(search ? { search } : {});
  }

  const title = managed ? fixedStatus ? `${fixedStatus[0].toUpperCase()}${fixedStatus.slice(1)} properties` : 'All properties' :
    mine ? availabilityOnly ? 'Property availability' : 'My properties' : recentlyViewed ? 'Recently viewed homes' : 'Find your next home';

  return <div className="animate-rise">
    <PageTitle eyebrow={managed ? 'Platform listings' : mine ? 'Your portfolio' : 'Discover'} title={title}
      description={managed ? 'Review listing details, verification status, and owner information.' : mine ? 'Keep track of your rental listings and verification progress.' : 'Explore verified homes, tailored to the way you want to live.'}
      action={mine && !availabilityOnly ? <Link to="/owner/properties/new" className="btn-primary"><Plus size={17} />Add property</Link> : null} />
    {toast && <div role="status" className="mb-4 flex items-center justify-between rounded-xl bg-[#eaf7ef] px-4 py-3 text-sm text-emerald-800">{toast}<button aria-label="Dismiss" onClick={() => setToast('')}><X size={15} /></button></div>}
    <ErrorBox message={error} retry={refresh} />
    {!recentlyViewed && <form onSubmit={applySearch} className="panel mb-6 grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
      <label className="block text-xs font-bold text-slate-600"><span className="mb-1.5 flex items-center gap-1"><Search size={13} />Search</span><input value={search} onChange={(event) => setSearch(event.target.value)} className="field" placeholder="Neighborhood, city, keyword" /></label>
      <label className="block text-xs font-bold text-slate-600"><span className="mb-1.5 flex items-center gap-1"><MapPin size={13} />Location</span><input value={city} onChange={(event) => setCity(event.target.value)} className="field" placeholder="City" /></label>
      <label className="block text-xs font-bold text-slate-600"><span className="mb-1.5 flex items-center gap-1"><SlidersHorizontal size={13} />Property type</span><select value={type} onChange={(event) => setType(event.target.value)} className="field"><option value="">All types</option>{['apartment', 'house', 'studio', 'villa', 'room'].map((value) => <option value={value} key={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</select></label>
      <label className="block text-xs font-bold text-slate-600">Minimum rent<input type="number" min="0" value={minRent} onChange={(event) => setMinRent(event.target.value)} className="field mt-1.5" placeholder="₹ min" /></label>
      <label className="block text-xs font-bold text-slate-600">Maximum rent<input type="number" min="0" value={maxRent} onChange={(event) => setMaxRent(event.target.value)} className="field mt-1.5" placeholder="₹ max" /></label>
      <label className="block text-xs font-bold text-slate-600">Minimum deposit<input type="number" min="0" value={minDeposit} onChange={(event) => setMinDeposit(event.target.value)} className="field mt-1.5" placeholder="₹ min" /></label>
      <label className="block text-xs font-bold text-slate-600">Maximum deposit<input type="number" min="0" value={maxDeposit} onChange={(event) => setMaxDeposit(event.target.value)} className="field mt-1.5" placeholder="₹ max" /></label>
      {!managed && <label className="block text-xs font-bold text-slate-600">Sort by<select value={sort} onChange={(event) => setSort(event.target.value)} className="field mt-1.5"><option value="newest">Recently added</option><option value="oldest">Oldest first</option><option value="rent-low">Rent: low to high</option><option value="rent-high">Rent: high to low</option></select></label>}
      {(managed || mine) && <label className="block text-xs font-bold text-slate-600">Verification<select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="field mt-1.5"><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label>}
      {managed && <label className="block text-xs font-bold text-slate-600">Sort by<select value={sort} onChange={(event) => setSort(event.target.value)} className="field mt-1.5"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label>}
      <button className="btn-primary self-end !py-[11px]"><Filter size={15} />Apply filters</button>
    </form>}
    {loading ? <LoadingBox rows={5} /> : items.length === 0 ? <EmptyState title={mine ? 'No properties listed yet' : recentlyViewed ? 'No recently viewed homes' : 'No properties match those filters'} body={mine ? 'Add your first rental property and start building your portfolio.' : 'Try a different search or check back as new homes are listed.'} action={mine && <Link to="/owner/properties/new" className="btn-primary"><Plus size={16} />Add your first property</Link>} /> :
      mine || managed ? <div className="panel overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-[#f8fafd] text-[10px] uppercase tracking-[.12em] text-slate-400"><tr><th className="px-5 py-4">Property</th><th className="px-4 py-4">Location</th><th className="px-4 py-4">Rent / deposit</th>{managed && <th className="px-4 py-4">Owner</th>}<th className="px-4 py-4">Availability</th><th className="px-4 py-4">Verification</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{items.map((property) => <tr key={property._id} className="transition hover:bg-slate-50/60">
            <td className="px-5 py-4"><div className="flex items-center gap-3"><div className="h-12 w-14 shrink-0 overflow-hidden rounded-lg bg-mist">{property.images?.[0] && <img src={imageUrl(property.images[0])} alt="" className="h-full w-full object-cover" />}</div><div className="max-w-48"><p className="truncate font-bold text-navy">{property.title}</p><p className="mt-1 text-[11px] capitalize text-slate-400">{property.type} · {property.bedrooms} beds</p></div></div></td>
            <td className="px-4 py-4 text-xs text-slate-600">{property.city}<p className="mt-1 max-w-36 truncate text-[10px] text-slate-400">{property.address}</p></td>
            <td className="px-4 py-4 text-xs font-bold text-navy">{money(property.rent)}<p className="mt-1 text-[10px] font-normal text-slate-400">Deposit {money(property.deposit)}</p></td>
            {managed && <td className="px-4 py-4 text-xs text-slate-600">{property.owner?.name}<p className="mt-1 text-[10px] text-slate-400">{property.owner?.email}</p></td>}
            <td className="px-4 py-4">{property.available ? <span className="text-xs font-semibold text-emerald-700">Available</span> : <span className="text-xs font-semibold text-slate-400">Rented</span>}</td>
            <td className="px-4 py-4"><Status value={property.verificationStatus} />{property.rejectionReason && <p className="mt-1 max-w-36 text-[10px] text-rose-500">{property.rejectionReason}</p>}</td>
            <td className="px-5 py-4"><div className="flex justify-end gap-1.5">
              <button onClick={() => openProperty(property)} title="View" className="rounded-lg p-2 text-slate-500 hover:bg-[#edf4ff] hover:text-sky"><Eye size={16} /></button>
              {mine && <><Link to={`/owner/properties/${property._id}/edit`} title="Edit" className="rounded-lg p-2 text-slate-500 hover:bg-[#edf4ff] hover:text-sky"><Pencil size={16} /></Link><button title={property.available ? 'Mark rented' : 'Mark available'} onClick={() => toggleAvailable(property)} className="rounded-lg p-2 text-slate-500 hover:bg-[#edf4ff] hover:text-sky"><Check size={16} /></button><button title="Delete" onClick={() => removeProperty(property)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><X size={16} /></button></>}
              {managed && property.verificationStatus !== 'approved' && <button title="Approve" onClick={() => changeStatus(property, 'approved')} className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"><Check size={16} /></button>}
              {managed && property.verificationStatus !== 'rejected' && <button title="Reject" onClick={() => changeStatus(property, 'rejected')} className="rounded-lg p-2 text-rose-500 hover:bg-rose-50"><X size={16} /></button>}
              {managed && <button title="Request corrections" onClick={() => requestCorrections(property)} className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"><MessageSquare size={16} /></button>}
              {managed && <button title="Remove listing" onClick={() => removeProperty(property)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><X size={16} /></button>}
            </div></td>
          </tr>)}</tbody>
        </table></div>
        {pagination && pagination.pages > 1 && <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500"><span>Page {pagination.page} of {pagination.pages} · {pagination.total} listings</span><div className="flex gap-2"><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="btn-secondary !p-2 disabled:opacity-40"><ChevronLeft size={15} /></button><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)} className="btn-secondary !p-2 disabled:opacity-40"><ChevronRight size={15} /></button></div></div>}
      </div> : <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((property) => <PropertyTile key={property._id} property={property} onOpen={openProperty} isFavourite={favourites.includes(property._id)} toggleFavourite={user.role === 'tenant' ? toggleFavourite : undefined} />)}</div>}
    {!mine && !managed && pagination?.pages > 1 && <div className="mt-5 flex items-center justify-center gap-4"><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="btn-secondary disabled:opacity-40"><ChevronLeft size={16} />Previous</button><span className="text-xs text-slate-500">{page} / {pagination.pages}</span><button disabled={page >= pagination.pages} onClick={() => setPage((value) => value + 1)} className="btn-secondary disabled:opacity-40">Next<ChevronRight size={16} /></button></div>}
    {selected && <PropertyDialog property={selected} role={user.role} onClose={() => setSelected(null)} onEnquire={(property) => { setSelected(null); setEnquireProperty(property); }} onReport={async (property) => {
      const reason = window.prompt('Tell us why you are reporting this listing:');
      if (!reason?.trim()) return;
      try { await api.post(`/properties/${property._id}/report`, { reason }); setToast('Thank you. Your report has been sent to our team.'); setSelected(null); }
      catch (requestError) { setToast(errorMessage(requestError)); }
    }} />}
    {enquireProperty && <EnquiryDialog property={enquireProperty} onClose={() => setEnquireProperty(null)} onSent={() => setToast('Enquiry sent to the property owner.')} />}
  </div>;
}

const initialProperty = { title: '', description: '', type: 'apartment', address: '', city: '', state: '', pincode: '', bedrooms: '1', bathrooms: '1', area: '', rent: '', deposit: '', amenities: '', available: true };

export function PropertyFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [values, setValues] = useState(initialProperty);
  const [files, setFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/properties/${id}`).then(({ data }) => {
      const property = data.property;
      setValues({ ...initialProperty, ...property, amenities: property.amenities?.join(', ') || '' });
      setExistingImages(property.images || []);
    }).catch((requestError) => setError(errorMessage(requestError))).finally(() => setLoading(false));
  }, [id]);

  function update(field, value) { setValues((current) => ({ ...current, [field]: value })); }
  async function submit(event) {
    event.preventDefault(); setSaving(true); setError('');
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.append(key, value));
    files.forEach((file) => formData.append('images', file));
    try {
      if (id) await api.patch(`/properties/${id}`, formData);
      else await api.post('/properties', formData);
      navigate('/owner/properties', {
        replace: true,
        state: { notice: id
          ? 'Your changes were saved. The listing is pending review and will appear in tenant search after approval.'
          : 'Your property was submitted successfully. It will appear in tenant search after admin approval.' }
      });
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setSaving(false); }
  }

  if (loading) return <LoadingBox rows={6} />;
  return <div className="animate-rise">
    <PageTitle eyebrow="Property management" title={id ? 'Edit your property' : 'Add a property'} description="Share the details renters need to find their next home. New and updated listings are reviewed before appearing in search." />
    <ErrorBox message={error} />
    <form onSubmit={submit} className="panel mx-auto max-w-4xl p-5 sm:p-8">
      <div className="mb-6 border-b border-slate-100 pb-4"><h2 className="font-bold text-navy">The essentials</h2><p className="mt-1 text-xs text-slate-400">Add accurate details so the right tenants can find you.</p></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-bold text-slate-600 sm:col-span-2">Listing title<input required maxLength={120} className="field mt-1.5" value={values.title} onChange={(event) => update('title', event.target.value)} placeholder="Bright 2-bedroom apartment near the park" /></label>
        <label className="text-xs font-bold text-slate-600 sm:col-span-2">Description<textarea required maxLength={5000} rows={4} className="field mt-1.5 resize-y" value={values.description} onChange={(event) => update('description', event.target.value)} placeholder="Tell tenants what makes your property special…" /></label>
        <label className="text-xs font-bold text-slate-600">Property type<select className="field mt-1.5" value={values.type} onChange={(event) => update('type', event.target.value)}>{['apartment', 'house', 'studio', 'villa', 'room'].map((type) => <option value={type} key={type}>{type[0].toUpperCase() + type.slice(1)}</option>)}</select></label>
        <label className="text-xs font-bold text-slate-600">Street address<input required className="field mt-1.5" value={values.address} onChange={(event) => update('address', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">City<input required className="field mt-1.5" value={values.city} onChange={(event) => update('city', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">State<input className="field mt-1.5" value={values.state} onChange={(event) => update('state', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">PIN / ZIP code<input className="field mt-1.5" value={values.pincode} onChange={(event) => update('pincode', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">Bedrooms<input required min="0" type="number" className="field mt-1.5" value={values.bedrooms} onChange={(event) => update('bedrooms', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">Bathrooms<input required min="0" type="number" className="field mt-1.5" value={values.bathrooms} onChange={(event) => update('bathrooms', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">Area (sq ft)<input required min="1" type="number" className="field mt-1.5" value={values.area} onChange={(event) => update('area', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">Monthly Rent (₹)<input required min="5000" max="50000" type="number" className="field mt-1.5" value={values.rent} onChange={(event) => update('rent', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600">Security Deposit (₹)<input required min="5000" max="50000" type="number" className="field mt-1.5" value={values.deposit} onChange={(event) => update('deposit', event.target.value)} /></label>
        <label className="text-xs font-bold text-slate-600 sm:col-span-2">Amenities <span className="font-normal text-slate-400">(comma-separated)</span><input className="field mt-1.5" value={values.amenities} onChange={(event) => update('amenities', event.target.value)} placeholder="Parking, balcony, water supply" /></label>
        <label className="text-xs font-bold text-slate-600 sm:col-span-2">Property photos <span className="font-normal text-slate-400">(up to 8, JPG / PNG / WebP, max 5 MB each)</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple className="field mt-1.5 file:mr-3 file:border-0 file:bg-transparent file:text-xs file:font-bold" onChange={(event) => setFiles(Array.from(event.target.files || []).slice(0, 8))} /></label>
        {(existingImages.length > 0 || files.length > 0) && <div className="flex flex-wrap gap-2 sm:col-span-2">{existingImages.map((src) => <img key={src} src={imageUrl(src)} alt="Existing listing" className="h-16 w-20 rounded-lg object-cover" />)}{files.map((file) => <span key={file.name} className="max-w-40 truncate rounded-lg bg-mist px-3 py-5 text-[10px] text-slate-500">{file.name}</span>)}</div>}
      </div>
      {id && <p className="mt-5 rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">Saving your changes sends this listing back for verification.</p>}
      <div className="mt-7 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-5"><button type="button" className="btn-secondary" onClick={() => navigate('/owner/properties')}>Cancel</button><button disabled={saving} className="btn-primary disabled:opacity-50">{saving ? 'Saving…' : id ? 'Save changes' : 'Submit for verification'}</button></div>
    </form>
  </div>;
}

export function FavouritesPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const { data, loading, error, refresh } = useResource('/favourites', refreshKey);
  const [selected, setSelected] = useState(null);
  const [enquire, setEnquire] = useState(null);
  const [toast, setToast] = useState('');
  const items = (data?.items || []).map((item) => item.property).filter(Boolean);
  async function openProperty(property) {
    try { const { data: response } = await api.get(`/properties/${property._id}`); setSelected(response.property); }
    catch (requestError) { setToast(errorMessage(requestError)); }
  }
  async function reportProperty(property) {
    const reason = window.prompt('Tell us why you are reporting this listing:');
    if (!reason?.trim()) return;
    try { await api.post(`/properties/${property._id}/report`, { reason }); setToast('Your report has been sent to our team.'); setSelected(null); }
    catch (requestError) { setToast(errorMessage(requestError)); }
  }
  async function remove(property) {
    try { await api.delete(`/favourites/${property._id}`); setToast('Removed from your wishlist.'); setRefreshKey((key) => key + 1); }
    catch (requestError) { setToast(errorMessage(requestError)); }
  }
  return <div className="animate-rise"><PageTitle eyebrow="Saved homes" title="My wishlist" description="Every home you’ve bookmarked, all in one place." />
    {toast && <div role="status" className="mb-4 rounded-xl bg-[#eaf7ef] px-4 py-3 text-sm text-emerald-800">{toast}</div>}<ErrorBox message={error} retry={refresh} />
    {loading ? <LoadingBox /> : items.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map((property) => <PropertyTile key={property._id} property={property} onOpen={openProperty} isFavourite toggleFavourite={remove} />)}</div> : <EmptyState title="Your wishlist is waiting" body="Save a few homes that catch your eye, and they’ll show up here." action={<Link to="/tenant/properties" className="btn-primary"><Search size={16} />Explore homes</Link>} />}
    {selected && <PropertyDialog property={selected} role="tenant" onClose={() => setSelected(null)} onEnquire={(property) => { setSelected(null); setEnquire(property); }} onReport={reportProperty} />}
    {enquire && <EnquiryDialog property={enquire} onClose={() => setEnquire(null)} onSent={() => setToast('Enquiry sent to the property owner.')} />}
  </div>;
}

export function EnquiriesPage() {
  const { user } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState('');
  const { data, loading, error, refresh } = useResource('/enquiries', refreshKey);
  const items = data?.items || [];
  async function update(enquiry, status) {
    let ownerResponse = enquiry.ownerResponse || '';
    if (status === 'rejected') ownerResponse = window.prompt('Optional message to the tenant:', ownerResponse) ?? ownerResponse;
    if (status === 'accepted') ownerResponse = window.prompt('Add a message for the tenant:', ownerResponse) ?? ownerResponse;
    try { await api.patch(`/enquiries/${enquiry._id}`, { status, ownerResponse }); setToast(`Enquiry ${status}.`); setRefreshKey((key) => key + 1); }
    catch (requestError) { setToast(errorMessage(requestError)); }
  }
  return <div className="animate-rise"><PageTitle eyebrow="Rental enquiries" title={user.role === 'owner' ? 'Tenant enquiries' : 'My enquiries'} description={user.role === 'owner' ? 'Respond to prospective tenants and keep each conversation moving.' : 'Follow up on the homes you’ve reached out about.'} />
    {toast && <div role="status" className="mb-4 flex justify-between rounded-xl bg-[#eaf7ef] px-4 py-3 text-sm text-emerald-800">{toast}<button onClick={() => setToast('')}><X size={15} /></button></div>}<ErrorBox message={error} retry={refresh} />
    {loading ? <LoadingBox rows={4} /> : items.length ? <div className="space-y-3">{items.map((enquiry) => {
      const person = user.role === 'owner' ? enquiry.tenant : enquiry.owner;
      return <article className="panel flex flex-col gap-4 p-5 md:flex-row md:items-center" key={enquiry._id}>
        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-mist">{enquiry.property?.images?.[0] && <img src={imageUrl(enquiry.property.images[0])} alt="" className="h-full w-full object-cover" />}</div>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-navy">{enquiry.property?.title || 'Property'}</h2><Status value={enquiry.status} /></div><p className="mt-1 text-xs text-slate-500">{enquiry.property?.city} · {money(enquiry.property?.rent)} / month</p><p className="mt-3 text-sm leading-5 text-slate-600">{enquiry.message}</p>{enquiry.ownerResponse && <p className="mt-2 rounded-lg bg-[#edf4ff] px-3 py-2 text-xs text-navy"><b>Owner response:</b> {enquiry.ownerResponse}</p>}</div>
        <div className="min-w-44 border-t border-slate-100 pt-3 text-xs md:border-l md:border-t-0 md:pl-4 md:pt-0"><p className="text-slate-400">{user.role === 'owner' ? 'Tenant' : 'Property owner'}</p><p className="mt-1 font-bold text-navy">{person?.name || 'RentNest member'}</p><p className="mt-1 text-slate-500">{person?.email}</p><p className="mt-2 text-[10px] text-slate-400">{dateLabel(enquiry.createdAt)}</p>
          <div className="mt-3 flex flex-wrap gap-2">{user.role === 'owner' && enquiry.status === 'pending' && <><button onClick={() => update(enquiry, 'accepted')} className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700">Accept</button><button onClick={() => update(enquiry, 'rejected')} className="rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-600">Decline</button></>}{user.role === 'owner' && <Link to={`/owner/messages?recipient=${person?._id}&property=${enquiry.property?._id}`} className="rounded-lg bg-[#edf4ff] px-2.5 py-1.5 text-[11px] font-bold text-sky">Message</Link>}</div>
        </div>
      </article>;
    })}</div> : <EmptyState title="No enquiries yet" body={user.role === 'owner' ? 'When a tenant is interested in one of your homes, their message will land here.' : 'Your rental enquiries and owner responses will show up here.'} action={user.role === 'tenant' && <Link to="/tenant/properties" className="btn-primary"><Search size={15} />Browse properties</Link>} />}
  </div>;
}

export function MessagesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedId, setSelectedId] = useState(searchParams.get('recipient') || '');
  const [propertyId, setPropertyId] = useState(searchParams.get('property') || '');
  const [body, setBody] = useState('');
  const [toast, setToast] = useState('');
  const messages = useResource('/messages', refreshKey);
  const enquiries = useResource('/enquiries');
  const properties = useResource(user.role === 'owner' ? '/properties/mine' : '/properties?limit=50');
  const contacts = useMemo(() => {
    const map = new Map();
    (enquiries.data?.items || []).forEach((item) => {
      const person = user.role === 'owner' ? item.tenant : item.owner;
      if (person?._id) map.set(person._id, person);
    });
    (messages.data?.items || []).forEach((item) => {
      const person = item.sender?._id === user._id ? item.recipient : item.sender;
      if (person?._id) map.set(person._id, person);
    });
    return Array.from(map.values());
  }, [enquiries.data, messages.data, user.role, user._id]);
  const selectedContact = contacts.find((person) => person._id === selectedId);
  const thread = (messages.data?.items || []).filter((item) => [item.sender?._id, item.recipient?._id].includes(selectedId) && [item.sender?._id, item.recipient?._id].includes(user._id));
  const relatedPropertyIds = (enquiries.data?.items || [])
    .filter((item) => (user.role === 'owner' ? item.tenant?._id : item.owner?._id) === selectedId)
    .map((item) => item.property?._id).filter(Boolean);
  const propertyChoices = (properties.data?.items || []).filter((item) => relatedPropertyIds.includes(item._id) || item._id === propertyId);

  useEffect(() => {
    if (selectedId) api.patch('/messages/read', { senderId: selectedId }).catch((requestError) => setToast(errorMessage(requestError)));
  }, [selectedId]);

  async function send(event) {
    event.preventDefault();
    if (!selectedId) { setToast('Choose a contact before sending a message.'); return; }
    try {
      await api.post('/messages', { recipientId: selectedId, propertyId: propertyId || undefined, body });
      setBody(''); setToast('Message sent.'); setRefreshKey((key) => key + 1);
    } catch (requestError) { setToast(errorMessage(requestError)); }
  }

  return <div className="animate-rise"><PageTitle eyebrow="Inbox" title="Messages" description="Keep property conversations in one place." />
    {toast && <div role="status" className="mb-4 rounded-xl bg-[#eaf7ef] px-4 py-3 text-sm text-emerald-800">{toast}</div>}
    <div className="panel grid min-h-[560px] overflow-hidden md:grid-cols-[270px_1fr]">
      <aside className="border-b border-slate-100 p-4 md:border-b-0 md:border-r"><h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">Conversations</h2>{contacts.length ? contacts.map((contact) => <button key={contact._id} onClick={() => setSelectedId(contact._id)} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left ${selectedId === contact._id ? 'bg-[#edf4ff]' : 'hover:bg-slate-50'}`}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#e8f1ff] text-sm font-bold text-sky">{contact.name?.[0]?.toUpperCase()}</span><span className="min-w-0"><span className="block truncate text-sm font-bold text-navy">{contact.name}</span><span className="block truncate text-[10px] capitalize text-slate-400">{contact.role}</span></span></button>) : <p className="py-5 text-xs leading-5 text-slate-400">{enquiries.loading ? 'Loading contacts…' : 'Contacts appear here after an enquiry or first message.'}</p>}</aside>
      <section className="flex min-h-[540px] flex-col">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#e8f1ff] text-sm font-bold text-sky">{selectedContact?.name?.[0]?.toUpperCase() || <MessageSquare size={16} />}</div><div><h2 className="text-sm font-bold text-navy">{selectedContact?.name || 'Choose a conversation'}</h2><p className="text-[11px] text-slate-400">{selectedContact?.email || 'Select a contact to read and reply'}</p></div></div>
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#fbfcfe] p-5">{messages.loading ? <LoadingBox rows={3} /> : thread.map((item) => {
          const own = item.sender?._id === user._id;
          return <div key={item._id} className={`flex ${own ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${own ? 'rounded-br-sm bg-navy text-white' : 'rounded-bl-sm bg-white text-slate-700 shadow-sm'}`}><p className="whitespace-pre-wrap">{item.body}</p><p className={`mt-1.5 text-[9px] ${own ? 'text-blue-100/60' : 'text-slate-400'}`}>{dateLabel(item.createdAt)}</p></div></div>;
        })}{!messages.loading && selectedId && !thread.length && <p className="py-12 text-center text-sm text-slate-400">Start a conversation with {selectedContact?.name || 'this contact'}.</p>}</div>
        <form onSubmit={send} className="border-t border-slate-100 bg-white p-4">
          {!contacts.length && <p className="mb-2 text-xs text-slate-400">Open an enquiry to create a conversation.</p>}
          <div className="mb-3 grid gap-2 sm:grid-cols-2"><label className="text-[10px] font-bold text-slate-500">Contact<select required value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className="field mt-1 !py-2 text-xs"><option value="">Select contact</option>{contacts.map((contact) => <option key={contact._id} value={contact._id}>{contact.name} · {contact.role}</option>)}</select></label><label className="text-[10px] font-bold text-slate-500">Related property<select value={propertyId} onChange={(event) => setPropertyId(event.target.value)} className="field mt-1 !py-2 text-xs"><option value="">No property selected</option>{propertyChoices.map((property) => <option key={property._id} value={property._id}>{property.title}</option>)}</select></label></div>
          <div className="flex gap-2"><input required minLength={1} value={body} onChange={(event) => setBody(event.target.value)} className="field !rounded-xl" placeholder="Write a message…" /><button disabled={!selectedId} className="btn-primary shrink-0 disabled:opacity-50"><MessageSquare size={16} /><span className="hidden sm:inline">Send</span></button></div>
        </form>
      </section>
    </div>
  </div>;
}

export function ProfilePage() {
  const { user, setUser } = useAuth();
  const [values, setValues] = useState({ name: user.name || '', phone: user.phone || '', currentPassword: '', newPassword: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const avatarPreview = useMemo(() => avatarFile ? URL.createObjectURL(avatarFile) : null, [avatarFile]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => () => { if (avatarPreview) URL.revokeObjectURL(avatarPreview); }, [avatarPreview]);
  async function submit(event) {
    event.preventDefault(); setMessage(''); setError(''); setSaving(true);
    const payload = new FormData();
    payload.append('name', values.name);
    payload.append('phone', values.phone);
    if (avatarFile) payload.append('avatar', avatarFile);
    if (values.newPassword) { payload.append('currentPassword', values.currentPassword); payload.append('newPassword', values.newPassword); }
    try {
      const { data } = await api.patch('/users/me', payload);
      setUser(data.user); setAvatarFile(null); setValues((current) => ({ ...current, currentPassword: '', newPassword: '' })); setMessage(data.message || 'Your profile has been updated.');
    } catch (requestError) { setError(errorMessage(requestError)); }
    finally { setSaving(false); }
  }
  return <div className="animate-rise"><PageTitle eyebrow="Account" title={user.role === 'admin' ? 'Settings' : 'My profile'} description="Keep your contact details up to date and manage your account security." />
    <form onSubmit={submit} className="panel max-w-2xl p-6 sm:p-8">
      <div className="mb-7 flex items-center gap-4">{avatarPreview || user.avatar ? <img src={avatarPreview || imageUrl(user.avatar)} alt="Profile" className="h-16 w-16 rounded-full object-cover" /> : <div className="grid h-16 w-16 place-items-center rounded-full bg-[#e8f1ff] text-2xl font-bold text-sky">{user.name?.[0]?.toUpperCase()}</div>}<div><h2 className="font-bold text-navy">{user.name}</h2><p className="mt-1 text-sm capitalize text-slate-500">{user.role} account · {user.email}</p></div></div>
      {error && <ErrorBox message={error} />}{message && <p role="status" className="mb-4 rounded-xl bg-[#eaf7ef] px-4 py-3 text-sm text-emerald-800">{message}</p>}
      <div className="space-y-4"><label className="block text-xs font-bold text-slate-600">Full name<input required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} className="field mt-1.5" /></label><label className="block text-xs font-bold text-slate-600">Email address<input disabled value={user.email} className="field mt-1.5 bg-slate-50 text-slate-400" /></label><label className="block text-xs font-bold text-slate-600">Phone number<input type="tel" value={values.phone} onChange={(event) => setValues({ ...values, phone: event.target.value })} className="field mt-1.5" placeholder="+91 98765 43210" /></label><label className="block text-xs font-bold text-slate-600">Profile photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setAvatarFile(event.target.files?.[0] || null)} className="field mt-1.5 file:mr-3 file:border-0 file:bg-transparent file:text-xs file:font-bold" /><span className="mt-1 block font-normal text-slate-400">JPG, PNG, or WebP; maximum 5 MB.</span></label></div>
      <div className="mb-4 mt-8 border-b border-slate-100 pb-3"><h2 className="font-bold text-navy">Change password</h2><p className="mt-1 text-xs text-slate-400">Leave blank if you don’t want to change it.</p></div>
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-bold text-slate-600">Current password<input type="password" autoComplete="current-password" value={values.currentPassword} onChange={(event) => setValues({ ...values, currentPassword: event.target.value })} className="field mt-1.5" /></label><label className="text-xs font-bold text-slate-600">New password<input type="password" autoComplete="new-password" minLength={8} value={values.newPassword} onChange={(event) => setValues({ ...values, newPassword: event.target.value })} className="field mt-1.5" /></label></div>
      <div className="mt-7 flex justify-end border-t border-slate-100 pt-5"><button disabled={saving} className="btn-primary disabled:opacity-50">{saving ? 'Saving…' : 'Save changes'}</button></div>
    </form>
  </div>;
}

export function UsersPage({ ownersOnly = false }) {
  const [role, setRole] = useState(ownersOnly ? 'owner' : 'all');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState('');
  const endpoint = `/users?role=${role}&search=${encodeURIComponent(query)}`;
  const { data, loading, error, refresh } = useResource(endpoint, refreshKey);
  async function toggle(user) {
    try { await api.patch(`/users/${user._id}/status`, { active: !user.active }); setToast(`${user.name}’s account ${user.active ? 'suspended' : 'reactivated'}.`); setRefreshKey((key) => key + 1); }
    catch (requestError) { setToast(errorMessage(requestError)); }
  }
  return <div className="animate-rise"><PageTitle eyebrow="Platform accounts" title={ownersOnly ? 'Manage owners' : 'Manage users'} description="Review member accounts and manage platform access." />
    {toast && <div role="status" className="mb-4 rounded-xl bg-[#edf4ff] px-4 py-3 text-sm text-navy">{toast}</div>}<ErrorBox message={error} retry={refresh} />
    <div className="panel mb-5 flex flex-wrap gap-3 p-4"><form onSubmit={(event) => { event.preventDefault(); setQuery(search); }} className="flex min-w-[240px] flex-1 gap-2"><div className="relative flex-1"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="field !pl-9" placeholder="Search by name or email" /></div><button className="btn-primary">Search</button></form>{!ownersOnly && <select value={role} onChange={(event) => setRole(event.target.value)} className="field w-auto min-w-36"><option value="all">All roles</option><option value="tenant">Tenants</option><option value="owner">Owners</option><option value="admin">Admins</option></select>}</div>
    {loading ? <LoadingBox rows={5} /> : <div className="panel overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-[#f8fafd] text-[10px] uppercase tracking-wider text-slate-400"><tr><th className="px-5 py-4">Member</th><th className="px-4 py-4">Role</th><th className="px-4 py-4">Joined</th><th className="px-4 py-4">Account status</th><th className="px-5 py-4 text-right">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{(data?.items || []).map((person) => <tr key={person._id}><td className="px-5 py-4"><p className="font-bold text-navy">{person.name}</p><p className="mt-1 text-xs text-slate-400">{person.email}</p>{person.phone && <p className="mt-1 text-[11px] text-slate-500">{person.phone}</p>}</td><td className="px-4 py-4 capitalize text-slate-600">{person.role}</td><td className="px-4 py-4 text-xs text-slate-500">{dateLabel(person.createdAt)}</td><td className="px-4 py-4"><span className={`status-pill ${person.active ? 'status-approved' : 'status-rejected'}`}>{person.active ? 'Active' : 'Suspended'}</span></td><td className="px-5 py-4 text-right"><button onClick={() => toggle(person)} className={person.active ? 'btn-danger' : 'btn-secondary'}>{person.active ? 'Suspend' : 'Reactivate'}</button></td></tr>)}</tbody></table></div>{!data?.items?.length && <p className="p-8 text-center text-sm text-slate-400">No users found.</p>}</div>}
  </div>;
}

export function ReportsPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [toast, setToast] = useState('');
  const { data, loading, error, refresh } = useResource('/admin/reports', refreshKey);
  async function update(report, status) {
    try { await api.patch(`/admin/reports/${report._id}`, { status, adminNote: report.adminNote || '' }); setToast(`Report ${status}.`); setRefreshKey((key) => key + 1); }
    catch (requestError) { setToast(errorMessage(requestError)); }
  }
  const items = data?.items || [];
  return <div className="animate-rise"><PageTitle eyebrow="Trust & safety" title="Reported properties" description="Review community reports and record the resolution." />
    {toast && <p role="status" className="mb-4 rounded-xl bg-[#edf4ff] px-4 py-3 text-sm text-navy">{toast}</p>}<ErrorBox message={error} retry={refresh} />
    {loading ? <LoadingBox rows={4} /> : items.length ? <div className="space-y-3">{items.map((report) => <article key={report._id} className="panel flex flex-col gap-4 p-5 md:flex-row"><div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-mist">{report.property?.images?.[0] && <img src={imageUrl(report.property.images[0])} alt="" className="h-full w-full object-cover" />}</div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h2 className="font-bold text-navy">{report.property?.title || 'Listing unavailable'}</h2><Status value={report.status} /></div><p className="mt-1 text-xs text-slate-400">{report.property?.city} · Reported by {report.reporter?.name} · {dateLabel(report.createdAt)}</p><p className="mt-3 text-sm text-slate-600"><b>Reason:</b> {report.reason}</p>{report.adminNote && <p className="mt-1 text-xs text-slate-500"><b>Note:</b> {report.adminNote}</p>}</div><div className="flex shrink-0 flex-wrap items-center gap-2"><button onClick={() => update(report, 'resolved')} className="btn-secondary text-xs">Resolve</button><button onClick={() => update(report, 'dismissed')} className="btn-secondary text-xs">Dismiss</button>{report.property && <button onClick={async () => { if (!window.confirm(`Remove "${report.property.title}" from listings?`)) return; try { await api.delete(`/properties/${report.property._id}`); setToast('Reported listing removed.'); setRefreshKey((key) => key + 1); } catch (requestError) { setToast(errorMessage(requestError)); } }} className="btn-danger text-xs">Remove listing</button>}</div></article>)}</div> : <EmptyState title="No property reports" body="Reports submitted by members will appear here for review." />}
  </div>;
}

export function ActivityPage() {
  const { data, loading, error, refresh } = useResource('/admin/activity');
  return <div className="animate-rise"><PageTitle eyebrow="Platform overview" title="Recent activity" description="The latest member registrations, listing submissions, and reports." /><ErrorBox message={error} retry={refresh} />
    <div className="panel divide-y divide-slate-100 p-5">{loading ? <LoadingBox rows={6} /> : data?.items?.length ? data.items.map((item) => <div key={item.id} className="flex items-start gap-3 py-4 first:pt-1"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#edf4ff] text-sky">{item.type === 'user' ? <Users size={16} /> : item.type === 'report' ? <ShieldCheck size={16} /> : <Building2 size={16} />}</div><div className="flex-1"><p className="text-sm font-semibold text-navy">{item.text}</p><p className="mt-1 text-xs text-slate-400">{dateLabel(item.date)}</p></div><span className="rounded-full bg-mist px-2.5 py-1 text-[10px] font-bold capitalize text-slate-500">{item.type}</span></div>) : <p className="py-12 text-center text-sm text-slate-400">No activity yet.</p>}</div>
  </div>;
}
