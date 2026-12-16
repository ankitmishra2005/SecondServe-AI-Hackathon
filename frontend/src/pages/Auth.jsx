import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, UtensilsCrossed } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { Button } from '../components/UI.jsx';

export default function Auth({ mode }) {
  const registering = mode === 'register';
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', role: 'claimer', organization: '', location: '' });
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const change = (event) => setValues((state) => ({ ...state, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    if (registering && values.password.length < 8) return toast.error('Use a password with at least 8 characters');
    setBusy(true);
    try {
      const user = registering ? await register(values) : await login({ email: values.email, password: values.password });
      toast.success(registering ? 'Welcome to SecondServe!' : 'Welcome back!');
      navigate(user.role === 'donor' ? '/donor/dashboard' : '/claimer/feed');
    } catch (error) { toast.error(error.message); } finally { setBusy(false); }
  }
  return (<div className="auth-page"><div className="auth-left"><Link className="auth-back" to="/"><ArrowLeft size={16} /> Back to home</Link><div className="auth-illustration"><img src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1000&q=85" alt="Fresh ingredients ready to make a nourishing meal" /><div className="auth-image-overlay" /><div className="auth-image-copy"><span><Leaf size={14} /> A LITTLE GOOD GOES A LONG WAY</span><h2>Good food is<br />better shared.</h2><p>Join a community turning what’s extra into something meaningful.</p></div><div className="auth-image-brand"><span className="brand-mark"><UtensilsCrossed size={18} /></span>second<span>serve</span></div></div><div className="auth-left-foot">Good food deserves a second chance.</div></div>
    <div className="auth-right"><div className="auth-form-wrap"><div className="auth-mobile-brand"><span className="brand-mark"><UtensilsCrossed size={18} /></span>second<span>serve</span></div><div className="auth-heading"><span className="eyebrow">{registering ? 'START SOMETHING GOOD' : 'WELCOME BACK'}</span><h1>{registering ? 'Join the movement.' : 'Good to see you.'}</h1><p>{registering ? 'Create your free account and find your place in the food rescue community.' : 'Sign in to pick up where you left off.'}</p></div>
      <form className="auth-form" onSubmit={submit}>
        {registering && <><label>Your name<input name="name" value={values.name} onChange={change} placeholder="e.g. Alex Morgan" autoComplete="name" required maxLength={80} /></label><label>I’m here as<select name="role" value={values.role} onChange={change}><option value="claimer">A neighbor or community group</option><option value="donor">A food donor or business</option></select></label><div className="form-two-col"><label>Organization <span className="optional">Optional</span><input name="organization" value={values.organization} onChange={change} placeholder="Your organization" maxLength={120} /></label><label>Your area <span className="optional">Optional</span><input name="location" value={values.location} onChange={change} placeholder="Neighborhood / city" maxLength={160} /></label></div></>}
        <label>Email address<input name="email" type="email" value={values.email} onChange={change} placeholder="you@example.com" autoComplete="email" required maxLength={254} /></label>
        <label>Password<div className="password-wrap"><input name="password" type={showPassword ? 'text' : 'password'} value={values.password} onChange={change} placeholder={registering ? 'At least 8 characters' : 'Your password'} autoComplete={registering ? 'new-password' : 'current-password'} required minLength={registering ? 8 : 1} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
        <Button type="submit" className="auth-submit" loading={busy}>{registering ? 'Create my account' : 'Sign in'} <ArrowRight size={17} /></Button>
      </form><div className="auth-switch">{registering ? 'Already part of the community?' : 'New to SecondServe?'} <Link to={registering ? '/login' : '/register'}>{registering ? 'Sign in' : 'Create an account'}</Link></div></div></div></div>
  );
}
