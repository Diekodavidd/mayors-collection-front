/* Words and sums for the dashboard. */
export const LOW = 3;                               // a size with this many or fewer is "running out"
export const STATES = { new: 'New', confirmed: 'Confirmed', paid: 'Paid', delivered: 'Delivered', cancelled: 'Cancelled' };
export const NEXT = { new: ['confirmed', 'Confirm'], confirmed: ['paid', 'Mark as paid'], paid: ['delivered', 'Mark as delivered'] };
export const isSold = (order) => order.status === 'paid' || order.status === 'delivered';

export const runningOut = (products) => products
  .flatMap((p) => (p.stock ? p.sizes.filter((s) => p.left(s) <= LOW).map((size) => ({ product: p, size, left: p.left(size) })) : []))
  .sort((a, b) => a.left - b.left);

export function bestSellers(products, orders) {
  const sold = new Map();
  for (const order of orders.filter(isSold)) for (const item of order.items) sold.set(item.id, (sold.get(item.id) ?? 0) + item.qty);
  return [...sold].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ product: products.find((p) => p.id === id), n })).filter((x) => x.product);
}

export function ago(time) {
  const minutes = (Date.now() - time) / 60e3;
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${Math.floor(minutes)} min ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} h ago`;
  return new Date(time).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' });
}
export const digits = (text) => String(text).replace(/\D/g, '');
