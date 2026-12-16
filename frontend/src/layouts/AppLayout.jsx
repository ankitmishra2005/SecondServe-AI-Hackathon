import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { Activity, BadgeCheck, Bell, ChevronDown, CirclePlus, Home, Leaf, LogOut, Menu, PackageCheck, Search, UtensilsCrossed, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const links = user?.role === 'donor' ? [
    { to: '/donor/dashboard', label: 'Overview', icon: Home },
    { to: '/donor/create-listing', label: 'Create a listing', icon: CirclePlus },
    { to: '/donor/verify-pickup', label: 'Pickup verification', icon: BadgeCheck },
  ] : [
    { to: '/claimer/feed', label: 'Explore food', icon: Search },
    { to: '/claimer/claims', label: 'My reservations', icon: PackageCheck },
  ];
  return <div className="app-shell">
    {open && <button className="mobile-backdrop" onClick={() => setOpen(false)} aria-label="Close menu" />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-brand"><div className="brand-mark"><UtensilsCrossed size={19} /></div><span>second<span>serve</span></span><button className="sidebar-close" onClick={() => setOpen(false)}><X size={18} /></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="side-nav">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} onClick={() => setOpen(false)} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><Icon size={18} />{label}</NavLink>)}</nav>
      <div className="workspace-label secondary-label">COMMUNITY</div>
      <nav className="side-nav"><NavLink to="/impact" onClick={() => setOpen(false)} className={({ isActive }) => `side-link ${isActive ? 'active' : ''}`}><Activity size={18} />Impact dashboard</NavLink></nav>
      <div className="sidebar-bottom"><div className="sidebar-note"><div className="note-icon"><Leaf size={16} /></div><strong>Every meal matters</strong><p>Your small act can make a big difference to someone nearby.</p></div><button className="profile-button" onClick={() => { logout(); navigate('/'); }}><div className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</div><div className="profile-text"><strong>{user?.name}</strong><span>{user?.role === 'donor' ? 'Food donor' : 'Community member'}</span></div><LogOut size={16} className="logout-icon" /></button></div>
    </aside>
    <main className="main-panel"><header className="topbar"><button className="menu-toggle" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={21} /></button><div className="breadcrumb"><span>SecondServe</span><span>/</span><strong>{links.find((item) => location.pathname.startsWith(item.to))?.label || 'Impact dashboard'}</strong></div><div className="topbar-right"><button className="icon-button" aria-label="Notifications"><Bell size={18} /></button><div className="top-user"><div className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</div><ChevronDown size={14} /></div></div></header><div className="page-content"><Outlet /></div></main>
  </div>;
}
