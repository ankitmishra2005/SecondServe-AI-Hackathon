import { LoaderCircle, PackageOpen } from 'lucide-react';

export function Button({ children, variant = 'primary', className = '', loading = false, ...props }) {
  return <button className={`button button-${variant} ${className}`} disabled={loading || props.disabled} {...props}>
    {loading && <LoaderCircle size={16} className="spin" />}{children}
  </button>;
}
export function PageHeader({ eyebrow, title, description, action }) {
  return <div className="page-header"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}
export function Loading({ label = 'Loading' }) {
  return <div className="loading"><LoaderCircle className="spin" size={24} /><span>{label}…</span></div>;
}
export function EmptyState({ title, text, action }) {
  return <div className="empty-state"><div className="empty-icon"><PackageOpen size={23} /></div><h3>{title}</h3><p>{text}</p>{action}</div>;
}
export function StatCard({ icon: Icon, label, value, note, tint = 'green' }) {
  return <div className="stat-card"><div className={`stat-icon ${tint}`}><Icon size={20} /></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{note}</small></div></div>;
}
