/* Everything about a product that more than one page needs. */
export const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'];
const USUAL = ['XL', '2XL', '3XL'];            // shown until the owner has counted her stock
export const DEAL_UNIT = 12000;                // only tees at this price can be in the two-tee deal
export const KINDS = { tee: 'Tees', polo: 'Polos', shirt: 'Shirts', hoodie: 'Hoodies', short: 'Shorts', trouser: 'Trousers', cap: 'Caps' };
export const WALLS = [
  ['#8a2e27', '#ffffff', 'Brick'],
  ['#4b1c27', '#ffffff', 'Wine'],
  ['#bd9346', '#141312', 'Ochre'],
  ['#22382f', '#ffffff', 'Forest'],
  ['#546a7b', '#ffffff', 'Slate'],
  ['#232f4b', '#ffffff', 'Navy'],
  ['#c8bdab', '#141312', 'Stone'],
  ['#2a292c', '#ffffff', 'Coal'],
];
export const NECK = [[311, 49], [335, 70], [360, 85], [388, 90], [415, 84], [440, 68], [457, 48]];
export const INSTAGRAM = 'https://www.instagram.com/mayors_collection1';
export const SETTINGS = { number: '2349023711221', note: '', noteOn: false, deal: 20000, dealOn: true, freak: true };

export const naira = (n) => `₦${Number(n || 0).toLocaleString('en-NG')}`;
export const phone = (number) => number.replace(/^234/, '0').replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3');
export const whatsapp = (number, text) => `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
export const wallOf = (p) => ({ '--wall': p.wall, '--on': p.on });

/* Cloudinary sends the best format for each browser, at the size we use */
const photo = (url) => url?.replace(/(res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?!f_auto)/, '$1f_auto,q_auto,w_760/') ?? '';

/* add what the pages ask for to a product as the server sends it */
export function prepare(p, settings) {
  const sizes = p.stock ? SIZES.filter((s) => s in p.stock) : USUAL;
  const left = (size) => (p.stock ? Math.max(0, p.stock[size] ?? 0) : 99);
  return {
    ...p,
    front: photo(p.front),
    rear: photo(p.rear),
    neck: p.neck?.length > 3 ? p.neck : NECK,
    pair: settings.dealOn && p.inDeal && p.price === DEAL_UNIT,
    sizes,
    left,
    soldOut: sizes.every((s) => !left(s)),
    count: p.stock ? sizes.reduce((n, s) => n + left(s), 0) : null,
  };
}

/* the size asked for if it is in stock, otherwise the first one that is */
export const pickSize = (p, want) => (p.sizes.includes(want) && p.left(want) ? want : p.sizes.find((s) => p.left(s)) ?? '');

/* What the homepage shows off: the newest pieces, with four that can be turned round mixed in,
   starting with the second one. Change this list to choose which four. */
const TURNERS = ['pumpkin', '1985', 'vision', 'life-hustlers'];
export function showcase(products) {
  const inStock = products.filter((p) => !p.soldOut);
  const all = inStock.length < 3 ? products : inStock;
  const turners = [...TURNERS.map((id) => all.find((p) => p.id === id && p.rear)).filter(Boolean), ...all.filter((p) => p.rear && !TURNERS.includes(p.id))].slice(0, 4);
  const rest = all.filter((p) => !turners.includes(p)), mixed = [];
  while (turners.length || rest.length) mixed.push(mixed.length % 3 === 1 && turners.length ? turners.shift() : rest.shift() ?? turners.shift());
  return mixed;
}
