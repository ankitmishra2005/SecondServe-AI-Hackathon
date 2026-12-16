import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { ListingCard } from '../components/ListingCard.jsx';
import { Button, EmptyState, Loading, PageHeader } from '../components/UI.jsx';

export default function Feed() {
  const [listings, setListings] = useState([]);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [allergen, setAllergen] = useState('');
  const [sort, setSort] = useState('expiry');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  async function load() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (type) params.set('foodType', type);
      if (allergen) params.set('allergen', allergen);
      if (sort) params.set('sort', sort);
      const { data } = await api.get(`/listings?${params}`);
      setListings(data.listings);
      setError('');
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [type, allergen, sort]);
  const shown = useMemo(() => listings.filter((item) => `${item.foodName} ${item.location} ${item.donorId?.organization || ''}`.toLowerCase().includes(query.toLowerCase())), [listings, query]);
  async function claim(listing) {
    setBusy(listing._id);
    try {
      const { data } = await api.post('/claims', { listingId: listing._id, quantity: 1 });
      toast.success(`Reserved! Your pickup code is ${data.claim.pickupCode}`, { duration: 7000 });
      await load();
    } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  }
  return <><PageHeader eyebrow="FRESH FROM YOUR NEIGHBORHOOD" title="Good food is close by." description="Find something delicious that’s ready for a second chance." />
    <div className="feed-toolbar"><label className="search-field"><Search size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search food or neighborhood" /><button className="search-clear" onClick={() => setQuery('')} aria-label="Clear search">{query && <X size={15} />}</button></label>
      <div className="filter-control"><SlidersHorizontal size={15} /><select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by food type"><option value="">All food</option><option value="vegetarian">Vegetarian</option><option value="non-vegetarian">Non-vegetarian</option><option value="vegan">Vegan</option></select></div>
      <select className="filter-select" value={allergen} onChange={(e) => setAllergen(e.target.value)} aria-label="Exclude allergen"><option value="">All allergens</option>{['dairy', 'gluten', 'peanuts', 'nuts', 'egg', 'soy', 'sesame', 'fish', 'shellfish'].map((a) => <option value={a} key={a}>No {a}</option>)}</select>
      <select className="filter-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort listings"><option value="expiry">Expiring soon</option><option value="newest">Recently added</option></select>
    </div>
    <div className="feed-results"><span>{shown.length} {shown.length === 1 ? 'good find' : 'good finds'} nearby</span><span>Every reservation helps reduce food waste <span className="feed-heart">♥</span></span></div>
    {loading ? <Loading label="Finding food nearby" /> : error ? <div className="error-panel"><h3>Couldn’t load food listings</h3><p>{error}</p><Button onClick={load}>Try again</Button></div> : shown.length ? <div className="food-grid">{shown.map((listing) => <ListingCard key={listing._id} listing={listing} onClaim={claim} busy={busy === listing._id} />)}</div> : <EmptyState title="Nothing on the table just yet" text={query ? 'Try another food or neighborhood search.' : 'Check back soon — fresh listings are added throughout the day.'} action={(query || type || allergen) && <Button variant="secondary" onClick={() => { setQuery(''); setType(''); setAllergen(''); }}>Clear filters</Button>} />}
  </>;
}
