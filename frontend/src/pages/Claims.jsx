import { useEffect, useState } from 'react';
import { BadgeCheck, Clock3, MapPin, PackageCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { Button, EmptyState, Loading, PageHeader } from '../components/UI.jsx';

export default function Claims() {
  const [claims, setClaims] = useState(null);
  async function load() {
    try { const { data } = await api.get('/claims/my-claims'); setClaims(data.claims); } catch (error) { toast.error(error.message); setClaims([]); }
  }
  useEffect(() => { load(); }, []);
  if (claims === null) return <Loading label="Loading your reservations" />;
  const active = claims.filter((claim) => claim.status === 'reserved');
  const history = claims.filter((claim) => claim.status !== 'reserved');
  return <><PageHeader eyebrow="YOUR FOOD RESCUE JOURNEY" title="My reservations" description="Your pickup details and the difference you’re making." /><div className="claims-summary"><div><span>ACTIVE PICKUPS</span><strong>{active.length}</strong></div><div><span>MEALS COLLECTED</span><strong>{history.filter((c) => c.status === 'collected').reduce((n, c) => n + c.quantity, 0)}</strong></div><div><span>ALL RESERVATIONS</span><strong>{claims.length}</strong></div></div>
    <section className="claims-section"><div className="section-subheading"><div><h2>Ready for pickup</h2><p>Show your code to the donor when you arrive.</p></div></div>
      {active.length ? <div className="claims-list">{active.map((claim) => <ClaimCard key={claim._id} claim={claim} />)}</div> : <EmptyState title="No pickups waiting" text="When you reserve a meal, the pickup details will show up here." />}
    </section>
    <section className="claims-section history-section"><div className="section-subheading"><div><h2>Reservation history</h2><p>A little good, added up over time.</p></div></div>
      {history.length ? <div className="claims-list">{history.map((claim) => <ClaimCard key={claim._id} claim={claim} past />)}</div> : <div className="history-empty">Your collected meals will appear here. <span>🍃</span></div>}
    </section>
  </>;
}
function ClaimCard({ claim, past }) {
  const listing = claim.listingId || {};
  const donor = claim.donorId || {};
  return <article className={`claim-card ${past ? 'past-claim' : ''}`}><div className="claim-food-icon">🥘</div><div className="claim-info"><div className="claim-heading"><h3>{listing.foodName || 'Food listing'}</h3><span className={`status-pill ${claim.status}`}>{claim.status === 'collected' ? <><BadgeCheck size={13} /> Collected</> : claim.status}</span></div><p>{claim.quantity} portions · from {donor.organization || donor.name || 'your local donor'}</p><div className="claim-location"><MapPin size={14} />{listing.location || 'Pickup location'} {!past && listing.expiry && <><span>·</span><Clock3 size={14} />{new Date(listing.expiry).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</>}</div></div>
    {!past && <div className="pickup-code-box"><span>PICKUP CODE</span><strong>{claim.pickupCode || '------'}</strong></div>}
    {past && <div className="collected-note"><PackageCheck size={16} /> Thanks for rescuing food</div>}
  </article>;
}
