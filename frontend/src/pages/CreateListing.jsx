import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Check, Clock3, Leaf, MapPin, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api.js';
import { Button, PageHeader } from '../components/UI.jsx';

const initialForm = { foodName: '', quantity: '', category: 'prepared', foodType: 'vegetarian', location: '', expiry: '', allergens: '', description: '' };
export default function CreateListing() {
  const [text, setText] = useState('');
  const [form, setForm] = useState(initialForm);
  const [parsed, setParsed] = useState(false);
  const [aiPowered, setAiPowered] = useState(false);
  const [busy, setBusy] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const navigate = useNavigate();
  function update(event) { setForm((s) => ({ ...s, [event.target.name]: event.target.value })); }
  async function extract() {
    if (text.trim().length < 8) return toast.error('Add a little more detail about your food first');
    setBusy(true);
    try {
      const { data } = await api.post('/listings/parse', { text });
      setForm({
        ...initialForm,
        ...data,
        quantity: data.quantity || '',
        expiry: data.expiry ? new Date(data.expiry).toISOString().slice(0, 16) : '',
        allergens: data.allergens?.join(', ') || '',
      });
      setAiPowered(data.aiPowered);
      setParsed(true);
      toast.success(data.aiPowered ? 'Details extracted with AI — please review them' : 'Details prepared — please review and fill any gaps');
    } catch (error) { toast.error(error.message); } finally { setBusy(false); }
  }
  async function publish() {
    setPublishBusy(true);
    try {
      await api.post('/listings', {
        ...form, quantity: Number(form.quantity), allergens: form.allergens.split(',').map((x) => x.trim().toLowerCase()).filter(Boolean),
        expiry: new Date(form.expiry).toISOString(),
      });
      toast.success('Your food listing is live. Thank you for sharing!');
      navigate('/donor/dashboard');
    } catch (error) { toast.error(error.message); setConfirm(false); } finally { setPublishBusy(false); }
  }
  const missing = ['foodName', 'quantity', 'foodType', 'location', 'expiry'];
  return <><PageHeader eyebrow="PASS GOOD FOOD ON" title="Create a food listing" description="A few details are all it takes to help a good meal find a good home." />
    <div className="create-layout"><section className="content-card ai-input-card"><div className="ai-card-title"><span className="ai-spark"><Sparkles size={18} /></span><div><h2>Start with a quick note</h2><p>Write naturally — we’ll help fill in the details.</p></div><span className="ai-label">AI ASSISTED</span></div>
      <textarea className="natural-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} placeholder={'Example: 40 vegetarian thalis available at Hall B. Pickup before 4 PM. Contains dairy.'} />
      <div className="ai-input-footer"><span>{text.length}/2,000 characters · You’ll review every detail</span><Button onClick={extract} loading={busy}><Sparkles size={16} /> Extract details</Button></div>
    </section>
    {parsed && <section className="content-card edit-listing-card"><div className="card-heading"><div><div className="edit-title-line"><h2>Review your food details</h2><span className={`ai-source ${aiPowered ? '' : 'rule-source'}`}>{aiPowered ? <><Sparkles size={12} /> AI assisted</> : <><Check size={12} /> Quick draft</>}</span></div><p>Please check each detail — nothing is shared until you confirm.</p></div></div>
      <div className="listing-form-grid">
        <label className="span-two">Food name<input name="foodName" value={form.foodName} onChange={update} placeholder="e.g. Vegetable biryani" maxLength={100} required /></label>
        <label>Available portions<input type="number" min="1" max="10000" name="quantity" value={form.quantity} onChange={update} placeholder="e.g. 25" required /></label>
        <label>Food category<select name="category" value={form.category} onChange={update}><option value="prepared">Prepared meal</option><option value="produce">Fresh produce</option><option value="bakery">Bakery</option><option value="dairy">Dairy</option><option value="packaged">Packaged food</option><option value="other">Other</option></select></label>
        <label>Food type<select name="foodType" value={form.foodType} onChange={update}><option value="vegetarian">Vegetarian</option><option value="non-vegetarian">Non-vegetarian</option><option value="vegan">Vegan</option></select></label>
        <label>Pickup location<input name="location" value={form.location} onChange={update} placeholder="Building, neighborhood or address" maxLength={200} required /></label>
        <label>Best before<input type="datetime-local" name="expiry" value={form.expiry} min={new Date(Date.now() + 60000).toISOString().slice(0, 16)} onChange={update} required /></label>
        <label className="span-two">Allergens <span className="optional">Separate with commas</span><input name="allergens" value={form.allergens} onChange={update} placeholder="e.g. dairy, gluten, peanuts" maxLength={300} /></label>
        <label className="span-two">Description<textarea name="description" value={form.description} onChange={update} rows="3" maxLength={1000} placeholder="Anything else someone collecting should know?" required /></label>
      </div>
      <div className="publish-bar"><div><strong><MapPin size={15} /> A little care goes a long way</strong><span>Accurate info helps your neighbor collect with confidence.</span></div><Button onClick={() => {
        const absent = missing.filter((field) => !form[field]);
        if (absent.length) return toast.error(`Please complete: ${absent.join(', ')}`);
        if (!form.description.trim()) return toast.error('Add a short description');
        if (new Date(form.expiry) <= new Date()) return toast.error('Choose an expiry time in the future');
        setConfirm(true);
      }}><Check size={16} /> Review & publish</Button></div>
    </section>}
    {!parsed && <div className="privacy-note"><Leaf size={16} /><span>Your listing stays private until you choose to publish it.</span></div>}
    {confirm && <div className="modal-backdrop" role="presentation" onClick={() => !publishBusy && setConfirm(false)}><div className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title" onClick={(e) => e.stopPropagation()}><div className="confirm-icon"><Check size={21} /></div><h2 id="confirm-title">Ready to share this food?</h2><p>Your listing for <strong>{form.foodName}</strong> will be visible to nearby community members until {form.expiry ? new Date(form.expiry).toLocaleString() : 'its expiry time'}.</p><div className="modal-food-preview"><span>🥗</span><div><strong>{form.quantity} portions</strong><small>{form.foodType} · {form.location}</small></div><Clock3 size={16} /></div><div className="modal-actions"><Button variant="secondary" disabled={publishBusy} onClick={() => setConfirm(false)}>Keep editing</Button><Button loading={publishBusy} onClick={publish}>Yes, publish listing <ArrowRight size={16} /></Button></div></div></div>}
    </div>
  </>;
}
