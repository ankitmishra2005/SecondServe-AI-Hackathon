import { GoogleGenAI } from '@google/genai';

const schema = {
  type: 'OBJECT',
  properties: {
    foodName: { type: 'STRING' },
    quantity: { type: 'INTEGER' },
    category: { type: 'STRING', enum: ['prepared', 'produce', 'bakery', 'dairy', 'packaged', 'other'] },
    foodType: { type: 'STRING', enum: ['vegetarian', 'non-vegetarian', 'vegan'] },
    location: { type: 'STRING' },
    expiry: { type: 'STRING', description: 'ISO 8601 date-time with timezone, or empty string if not given' },
    allergens: { type: 'ARRAY', items: { type: 'STRING' } },
    description: { type: 'STRING' },
  },
  required: ['foodName', 'quantity', 'category', 'foodType', 'location', 'expiry', 'allergens', 'description'],
};

function extractFallback(text) {
  const quantity = Number(text.match(/\b(\d{1,5})\s*(?:portions?|servings?|meals?|plates?|thalis?|pieces?|boxes?)?\b/i)?.[1]) || 0;
  const location = text.match(/\b(?:at|from|near)\s+([^,.]+(?:\s+[^,.]+){0,3})/i)?.[1]?.trim() || '';
  const allergenWords = ['dairy', 'milk', 'peanut', 'nuts', 'tree nuts', 'gluten', 'wheat', 'soy', 'egg', 'eggs', 'sesame', 'fish', 'shellfish'];
  const allergens = allergenWords.filter((word) => new RegExp(`\\b${word}\\b`, 'i').test(text));
  const lower = text.toLowerCase();
  const foodType = /\bvegan\b/.test(lower) ? 'vegan' : /\b(non[- ]?veg|chicken|beef|fish|meat|egg)\b/.test(lower) ? 'non-vegetarian' : 'vegetarian';
  const foodContext = text.replace(/^\s*\d+\s*/, '').split(/\b(?:at|from|pickup|good|contains|with|available)\b/i)[0].toLowerCase();
  const category = /\b(bread|cake|pastr|bakery|croissant|muffin)\b/.test(foodContext) ? 'bakery' :
    /\b(fruit|vegetable|produce)\b/.test(foodContext) ? 'produce' :
    /\b(milk|yogurt|cheese|dairy)\b/.test(foodContext) ? 'dairy' :
    /\b(packaged|packet|canned)\b/.test(foodContext) ? 'packaged' : 'prepared';
  const time = text.match(/\b(?:by|before|till|until|good\s+until)\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  let expiry = '';
  if (time) {
    const date = new Date();
    let hours = Number(time[1]) % 12;
    if (time[3].toLowerCase() === 'pm') hours += 12;
    date.setHours(hours, Number(time[2] || 0), 0, 0);
    if (date.getTime() <= Date.now()) date.setDate(date.getDate() + 1);
    expiry = date.toISOString();
  }
  const foodName = text.replace(/^\s*\d+\s*/, '').split(/\b(?:at|from|pickup|good|contains|with|available)\b/i)[0].replace(/[,.]+$/, '').trim().slice(0, 100);
  return {
    foodName: foodName || '', quantity, category, foodType, location, expiry, allergens,
    description: text.trim().slice(0, 500),
  };
}

function validateExtraction(value) {
  const categories = ['prepared', 'produce', 'bakery', 'dairy', 'packaged', 'other'];
  const foodTypes = ['vegetarian', 'non-vegetarian', 'vegan'];
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid extraction object');
  const quantity = Number.isInteger(value.quantity) && value.quantity > 0 && value.quantity <= 10000 ? value.quantity : 0;
  const expiry = typeof value.expiry === 'string' && !Number.isNaN(Date.parse(value.expiry)) ? new Date(value.expiry).toISOString() : '';
  return {
    foodName: typeof value.foodName === 'string' ? value.foodName.trim().slice(0, 100) : '',
    quantity,
    category: categories.includes(value.category) ? value.category : 'other',
    foodType: foodTypes.includes(value.foodType) ? value.foodType : '',
    location: typeof value.location === 'string' ? value.location.trim().slice(0, 200) : '',
    expiry,
    allergens: Array.isArray(value.allergens) ? value.allergens.filter((item) => typeof item === 'string').map((item) => item.trim().toLowerCase()).slice(0, 20) : [],
    description: typeof value.description === 'string' ? value.description.trim().slice(0, 1000) : '',
  };
}

export async function parseFoodDescription(text) {
  const fallback = () => ({ ...validateExtraction(extractFallback(text)), aiPowered: false, fallbackUsed: true });
  if (!process.env.GEMINI_API_KEY) return fallback();
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await Promise.race([
      ai.models.generateContent({
        model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
        contents: `Extract only explicitly stated details from this food donation description. Do not invent missing information. Use empty strings/zero/empty arrays for missing values. If uncertain, leave the field empty. Current date: ${new Date().toISOString()}.\n\n${text}`,
        config: { responseMimeType: 'application/json', responseSchema: schema },
      }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Gemini request timed out')), 12000)),
    ]);
    const parsed = JSON.parse(result.text);
    return { ...validateExtraction(parsed), aiPowered: true, fallbackUsed: false };
  } catch (error) {
    console.warn(`Gemini extraction unavailable; using rule-based fallback: ${error.message}`);
    return fallback();
  }
}
