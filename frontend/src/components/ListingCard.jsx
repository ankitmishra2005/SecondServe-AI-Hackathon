import { MapPin, Clock3, Leaf, ArrowUpRight } from 'lucide-react';
import { Button } from './UI.jsx';

const cover = {
  vegetarian: 'cover-green', vegan: 'cover-lime', 'non-vegetarian': 'cover-amber',
};
const emoji = { prepared: '🍛', produce: '🥑', bakery: '🥐', dairy: '🧀', packaged: '🥡', other: '🍽️' };
export function ListingCard({ listing, onClaim, busy = false }) {
  const donor = listing.donorId;
  const hours = Math.max(0, Math.ceil((new Date(listing.expiry) - Date.now()) / 3600000));
  return <article className="listing-card">
    <div className={`listing-cover ${cover[listing.foodType] || 'cover-green'}`}><span className="food-emoji">{emoji[listing.category] || '🍽️'}</span><span className="cover-tag">{listing.category}</span><button className="save-button" aria-label="View listing"><ArrowUpRight size={17} /></button></div>
    <div className="listing-body">
      <div className="listing-title-line"><h3>{listing.foodName}</h3><span className={`food-badge ${listing.foodType}`}>{listing.foodType}</span></div>
      <p className="listing-description">{listing.description}</p>
      <div className="listing-meta"><span><MapPin size={14} />{listing.location}</span><span><Clock3 size={14} />{hours < 1 ? 'Less than 1 hr' : `${hours}h left`}</span></div>
      {listing.allergens?.length > 0 && <div className="allergen-line"><span>Contains</span>{listing.allergens.map((allergen) => <span className="allergen-pill" key={allergen}>{allergen}</span>)}</div>}
      <div className="listing-footer"><div><strong>{listing.availableQuantity}</strong> <span>portions left</span><small>{donor?.organization || donor?.name || 'Community donor'}</small></div>{onClaim && <Button onClick={() => onClaim(listing)} loading={busy} className="claim-button"><Leaf size={15} /> Reserve</Button>}</div>
    </div>
  </article>;
}
