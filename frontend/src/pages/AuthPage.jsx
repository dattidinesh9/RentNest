import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Home, KeyRound, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { errorMessage } from '../services/api.js';

export default function AuthPage({ mode }) {
  const [registering, setRegistering] = useState(mode === 'register');
  const [values, setValues] = useState({ name: '', email: '', password: '', role: 'tenant' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
async function submit(event) {
  event.preventDefault();
  setError('');
  setSubmitting(true);

  try {
    const user = registering
      ? await register(values)
      : await login({
          email: values.email,
          password: values.password
        });

    const roleHome = {
      admin: '/admin',
      owner: '/owner',
      tenant: '/tenant'
    };

    const home = roleHome[user.role] || '/login';
    const requestedPath = location.state?.from?.pathname;

    const destination =
      requestedPath &&
      (requestedPath === home ||
        requestedPath.startsWith(`${home}/`))
        ? requestedPath
        : home;

    navigate(destination, { replace: true });

  } catch (requestError) {
    setError(errorMessage(requestError));
  } finally {
    setSubmitting(false);
  }
}

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
      <section className="relative hidden overflow-hidden bg-navy px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div className="absolute -right-32 top-20 h-96 w-96 rounded-full border border-white/10" />
        <div className="absolute -right-12 top-40 h-64 w-64 rounded-full border border-white/10" />
        <Link to="/" className="relative flex w-fit items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-sky"><Home size={22} /></div>
          <span className="heading-font text-xl font-extrabold">RentNest</span>
        </Link>
        <div className="relative max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-blue-100"><Sparkles size={14} /> A better way to rent</div>
          <h1 className="heading-font text-5xl font-extrabold leading-[1.15] xl:text-6xl">Find a place<br />that feels like <span className="text-[#82b6ff]">yours.</span></h1>
          <p className="mt-6 max-w-md text-base leading-7 text-blue-100/70">A calmer, clearer way to find the right home — and a smarter way to manage every listing.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            {[['Verified homes', ShieldCheck], ['Made for moving', MapPin], ['Your next chapter', KeyRound]].map(([label, Icon]) => <div key={label} className="flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-2 text-xs font-medium text-blue-100"><Icon size={15} className="text-[#82b6ff]" />{label}</div>)}
          </div>
        </div>
        <div className="relative text-xs text-blue-100/45">© {new Date().getFullYear()} RentNest. Find your place.</div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-[410px]">
          <Link to="/" className="mb-12 flex items-center gap-2.5 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky text-white"><Home size={20} /></span><span className="heading-font text-xl font-extrabold text-navy">RentNest</span></Link>
          <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[.17em] text-sky">{registering ? 'Get started' : 'Welcome back'}</p>
            <h2 className="heading-font text-3xl font-extrabold tracking-tight text-navy">{registering ? 'Create your account' : 'Sign in to RentNest'}</h2>
            <p className="mt-2 text-sm text-slate-500">{registering ? 'Join a simpler way to find or manage a rental.' : 'Your next move starts right here.'}</p>
          </div>
          {error && <div role="alert" className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <form onSubmit={submit} className="space-y-4">
            {registering && <>
              <label className="block text-sm font-semibold text-slate-700">Full name<input required autoComplete="name" className="field mt-1.5" placeholder="How should we call you?" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} /></label>
              <label className="block text-sm font-semibold text-slate-700">I’m joining as<select className="field mt-1.5" value={values.role} onChange={(event) => setValues({ ...values, role: event.target.value })}><option value="tenant">Looking for a home</option><option value="owner">Listing a property</option></select></label>
            </>}
            <label className="block text-sm font-semibold text-slate-700">Email address<input required type="email" autoComplete="email" className="field mt-1.5" placeholder="you@example.com" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} /></label>
            <label className="block text-sm font-semibold text-slate-700">Password<div className="relative mt-1.5"><input required type={showPassword ? 'text' : 'password'} minLength={registering ? 8 : undefined} autoComplete={registering ? 'new-password' : 'current-password'} className="field pr-12" placeholder={registering ? 'At least 8 characters' : 'Enter your password'} value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            <button disabled={submitting} className="btn-primary mt-2 w-full !py-3 disabled:opacity-60">{submitting ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}{!submitting && <ArrowRight size={17} />}</button>
          </form>
          <p className="mt-7 text-center text-sm text-slate-500">{registering ? 'Already have an account?' : 'New to RentNest?'}{' '}<button onClick={() => { setRegistering((value) => !value); setError(''); }} className="font-bold text-sky hover:text-navy">{registering ? 'Sign in' : 'Create an account'}</button></p>
          <p className="mt-7 text-center text-[11px] leading-relaxed text-slate-400">By continuing, you agree to use RentNest responsibly. Account access is protected by secure authentication.</p>
        </div>
      </section>
    </div>
  );
}
