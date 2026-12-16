import { useEffect, useState } from 'react';
import { BadgeCheck, Check, Clock3, MapPin, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { Button, Loading, PageHeader } from '../components/UI.jsx';

export default function VerifyPickup() {
  const [code, setCode] = useState('');
  const [claims, setClaims] = useState(null);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(null);
  async function load() {
    try { const { data } = await api.get('/claims/donor-claims'); setClaims(data.claims); }
    catch (error) { toast.error(error.message); setClaims([]); }
  }
  useEffect(() => { load(); }, []);
  async function verify(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/claims/verify', { pickupCode: code });
      setVerified(data.claim);
      setCode('');
      toast.success('Pickup confirmed. Thank you for sharing!');
      await load();
    } catch (error) { toast.error(error.message); } finally { setBusy(false); }
  }
  if (!claims) return <Loading label="Loading pickup reservations" />;
  const active = claims.filter((claim) => claim.status === 'reserved');
  return <><PageHeader eyebrow="A GOOD HANDOFF" title="Verify a pickup" description="Confirm a reservation when your neighbor arrives to collect." />
    <div className="verify-layout"><section className="content-card verify-card"><div className="verify-emblem"><ShieldCheck size={24} /></div><h2>Enter pickup code</h2><p>Ask the person collecting to show their six-digit code.</p><form onSubmit={verify} className="verify-form"><label htmlFor="pickup-code">SIX-DIGIT CODE</label><input id="pickup-code" className="code-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="000000" required pattern="\d{6}" /><Button loading={busy} disabled={code.length !== 6}><Check size={16} /> Confirm collection</Button></form>
      {verified && <div className="verification-result"><div className="verification-check"><Check size={20} /></div><div><strong>Pickup confirmed</strong><span>{verified.quantity} portions collected by {verified.claimerId?.name || 'your neighbor'}.</span></div></div>}
      <div className="secure-note"><ShieldCheck size={15} /> Codes are one-time use and linked to your reservations.</div></section>
      <section className="content-card awaiting-card"><div className="card-heading"><div><h2>Awaiting pickup</h2><p>{active.length} active {active.length === 1 ? 'reservation' : 'reservations'}</p></div><span className="await-count">{active.length}</span></div>{active.length ? <div className="await-list">{active.map((claim) => <div className="await-row" key={claim._id}><div className="await-avatar">{claim.claimerId?.name?.slice(0, 1) || 'C'}</div><div><strong>{claim.listingId?.foodName}</strong><span>{claim.quantity} portions · {claim.claimerId?.name || 'Community member'}</span><small><MapPin size={12} />{claim.listingId?.location}</small></div><div className="await-row-code">{claim.pickupCode}</div></div>)}</div> : <div className="await-empty">New reservations will appear here.</div>}</section>
    </div><div className="tip-banner"><span className="tip-icon"><BadgeCheck size={18} /></span><div><strong>Verify once the food is in their hands</strong><p>Marking a pickup complete helps keep the community’s impact stats accurate.</p></div></div>
  </>;
}
