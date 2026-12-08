import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { api, Eyebrow } from '../components/common.jsx';

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const registering = location.pathname === '/register';
  const [form, setForm] = useState({ name: '', identifier: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await api(registering ? '/auth/register' : '/auth/login', {
        method: 'POST',
        body: JSON.stringify(registering
          ? { name: form.name, email: form.email, password: form.password }
          : { identifier: form.identifier, password: form.password })
      });
      localStorage.setItem('ah-token', result.token);
      navigate(result.user.role === 'admin' ? '/admin' : '/account', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return <div className="login-page">
    <Link to="/" className="login-back"><ArrowLeft size={16}/> Back to the website</Link>
    <div className="login-card">
      <Link className="brand" to="/"><span className="brand-symbol">ah<span>.</span></span><span className="brand-copy">TECHVISION<small>Digital studio</small></span></Link>
      <Eyebrow>{registering ? 'Create your account' : 'Welcome to the studio'}</Eyebrow>
      <h1>{registering ? <>A good place<br/>to begin.</> : <>Good to see<br/>you again.</>}</h1>
      <p>{registering ? 'Create an account to keep your project details close.' : 'Sign in with your account email or the studio admin username.'}</p>
      <div className="auth-tabs">
        <Link className={!registering ? 'selected' : ''} to="/login">Sign in</Link>
        <Link className={registering ? 'selected' : ''} to="/register">Create account</Link>
      </div>
      <form onSubmit={submit}>
        {registering ? <>
          <label>Your name<input required minLength="2" maxLength="100" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name"/></label>
          <label>Email address<input required type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com"/></label>
        </> : <label>Email or admin username<input required autoComplete="username" value={form.identifier} onChange={e => setForm({ ...form, identifier: e.target.value })} placeholder="Email or Abdul Hadi"/></label>}
        <label>Password<input required type="password" minLength={registering ? 8 : 1} maxLength="72" autoComplete={registering ? 'new-password' : 'current-password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder={registering ? 'At least 8 characters' : 'Your password'}/></label>
        {error && <div className="admin-error">{error}</div>}
        <button className="button button-lime" disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}<ArrowUpRight size={16}/></button>
      </form>
      <span className="login-foot">Your account details are stored securely.</span>
    </div>
  </div>;
}

export function AccountPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const token = localStorage.getItem('ah-token');
  useEffect(() => {
    if (!token) { navigate('/login', { replace: true }); return; }
    api('/auth/me', { token }).then(profile => {
      if (profile.role === 'admin') navigate('/admin', { replace: true });
      else setUser(profile);
    }).catch(message => { setError(message.message); localStorage.removeItem('ah-token'); });
  }, []);
  function signOut() { localStorage.removeItem('ah-token'); navigate('/login', { replace: true }); }
  return <div className="login-page"><div className="login-card account-card">
    <Link className="brand" to="/"><span className="brand-symbol">ah<span>.</span></span><span className="brand-copy">TECHVISION<small>Your account</small></span></Link>
    <Eyebrow>Client space</Eyebrow><h1>{user ? 'Hello, ' + user.name.split(' ')[0] + '.' : 'Your space.'}</h1>
    {error ? <p className="admin-error">{error}</p> : user ? <><p>You’re signed in with {user.email}.</p><div className="account-note"><CheckCircle2 size={17}/> You’re all set. Get in touch whenever you’re ready to discuss a project.</div><Link className="button button-lime" to="/#contact">Start a project<ArrowUpRight size={16}/></Link></> : <p>Loading your account…</p>}
    <button className="account-signout" onClick={signOut}>Sign out</button>
  </div></div>;
}
