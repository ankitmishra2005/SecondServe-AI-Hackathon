import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, CirclePlus, Clock3, Leaf, Package, Utensils } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Button, EmptyState, Loading, PageHeader, StatCard } from '../components/UI.jsx';

export default function DonorDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();
  useEffect(() => { api.get('/dashboard/donor').then((r) => setData(r.data)).catch((e) => setError(e.message)); }, []);
  if (error) return <div className="error-panel"><h3>Couldn’t load your dashboard</h3><p>{error}</p><Button onClick={() => location.reload()}>Try again</Button></div>;
  if (!data) return <Loading label="Loading your dashboard" />;
  return <><PageHeader eyebrow="YOUR DONOR SPACE" title={`Good day, ${user?.name?.split(' ')[0] || 'food hero'} 👋`} description="Here’s how your generosity is making a difference." action={<Button onClick={() => navigate('/donor/create-listing')}><CirclePlus size={16} /> Share surplus food</Button>} />
    <div className="stats-grid">
      <StatCard icon={Package} label="Total listings" value={data.totalListings} note="Food shared by you" />
      <StatCard icon={Utensils} label="Portions reserved" value={data.portionsReserved} note="On their way to a table" tint="amber" />
      <StatCard icon={Leaf} label="Meals rescued" value={data.mealsRescued} note="Across all your listings" tint="lime" />
      <StatCard icon={BadgeCheck} label="Successful pickups" value={data.successfulPickups} note="Food handoffs confirmed" tint="blue" />
    </div>
    <section className="content-card listing-table-card"><div className="card-heading"><div><h2>Your recent listings</h2><p>Keep an eye on food you’ve shared with the community.</p></div><button className="quiet-link" onClick={() => navigate('/donor/create-listing')}>Create listing <ArrowRight size={15} /></button></div>
      {data.recentListings?.length ? <div className="table-scroll"><table><thead><tr><th>FOOD</th><th>PORTIONS</th><th>BEST BEFORE</th><th>STATUS</th></tr></thead><tbody>{data.recentListings.map((item) => <tr key={item._id}><td><div className="food-table-name"><span className="mini-food">🥗</span><div><strong>{item.foodName}</strong><small>{item.location}</small></div></div></td><td>{item.availableQuantity} / {item.quantity}</td><td><Clock3 size={14} className="inline-icon" />{new Date(item.expiry).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</td><td><span className={`status-pill ${item.status}`}>{item.status}</span></td></tr>)}</tbody></table></div> : <EmptyState title="Your first listing starts here" text="Share surplus food with people in your neighborhood." action={<Button onClick={() => navigate('/donor/create-listing')}>Create a listing</Button>} />}
    </section>
    <div className="tip-banner"><span className="tip-icon"><Leaf size={18} /></span><div><strong>A small tip for a smoother pickup</strong><p>Share a clear pickup location and set an expiry time with enough room for someone to collect.</p></div></div>
  </>;
}
