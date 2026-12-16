import { useEffect, useState } from 'react';
import { Activity, BadgeCheck, Leaf, Utensils } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api from '../services/api.js';
import { Loading, PageHeader, StatCard } from '../components/UI.jsx';

const COLORS = ['#14885b', '#a8cf4e', '#e7aa56', '#71bba0', '#6c8cc2'];
export default function Impact() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/dashboard/impact').then((r) => setData(r.data)).catch((e) => setError(e.message)); }, []);
  if (!data && !error) return <Loading label="Gathering community impact" />;
  if (error) return <div className="error-panel"><h3>Impact is taking a moment</h3><p>{error}</p><button className="button button-secondary" onClick={() => location.reload()}>Try again</button></div>;
  const chartData = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.now() - (6 - index) * 86400000);
    const key = date.toISOString().slice(0, 10);
    return { day: date.toLocaleDateString([], { weekday: 'short' }), meals: data.activity.find((item) => item._id === key)?.meals || 0 };
  });
  return <><PageHeader eyebrow="OUR SHARED DIFFERENCE" title="Good things add up." description="Every rescued meal is a small step toward a more thoughtful food system." />
    <div className="stats-grid impact-stats"><StatCard icon={Utensils} label="Meals rescued" value={data.mealsRescued.toLocaleString()} note="Meals collected by the community" tint="green" /><StatCard icon={BadgeCheck} label="Successful pickups" value={data.successfulPickups.toLocaleString()} note="Good food, safely handed over" tint="blue" /><StatCard icon={Activity} label="Active listings" value={data.activeListings.toLocaleString()} note="Surplus ready to find a home" tint="amber" /><StatCard icon={Leaf} label="Community donors" value={data.totalDonors.toLocaleString()} note="Local donors making a difference" tint="lime" /></div>
    <div className="impact-chart-grid"><section className="content-card chart-card"><div className="card-heading"><div><h2>Meals rescued this week</h2><p>Confirmed pickups from the last seven days</p></div><span className="chart-period">LAST 7 DAYS</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}><CartesianGrid stroke="#edf0eb" vertical={false} /><XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#8b928c', fontSize: 12 }} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{ fill: '#8b928c', fontSize: 11 }} allowDecimals={false} /><Tooltip cursor={{ fill: '#f5f8f3' }} contentStyle={{ border: '1px solid #e8ece5', borderRadius: 12, boxShadow: '0 8px 24px #172c1712' }} /><Bar dataKey="meals" fill="#14885b" radius={[6, 6, 2, 2]} maxBarSize={38} /></BarChart></ResponsiveContainer></div></section>
    <section className="content-card chart-card donors-chart-card"><div className="card-heading"><div><h2>Community leaders</h2><p>Top donors by collected meals</p></div></div>{data.topDonors.length ? <div className="donor-chart-layout"><div className="donor-pie"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data.topDonors} dataKey="meals" nameKey="name" innerRadius={45} outerRadius={68} paddingAngle={4}>{data.topDonors.map((entry, index) => <Cell key={entry._id} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e8ece5' }} /></PieChart></ResponsiveContainer><span className="pie-center"><Leaf size={18} /></span></div><div className="donor-legend">{data.topDonors.map((donor, i) => <div key={donor._id}><span style={{ backgroundColor: COLORS[i % COLORS.length] }} /><div><strong>{donor.organization || donor.name}</strong><small>{donor.meals} meals</small></div></div>)}</div></div> : <div className="chart-empty">Confirmed pickups will bring the leaderboard to life.</div>}</section></div>
    <div className="impact-quote"><span>“</span><p>Food is too valuable to waste — and connection is a powerful way to share it.</p><small>THE SECOND SERVE COMMUNITY</small><div className="quote-leaf">✳</div></div>
  </>;
}
