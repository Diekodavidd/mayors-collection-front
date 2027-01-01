import { DEAL_UNIT, naira } from './shop.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
/* the short code that links the WhatsApp message to the order in the dashboard */
export const newCode = () => `M${Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => LETTERS[n % 32]).join('')}`;

export function addUp(lines, deal) {
  const full = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const inDeal = lines.reduce((n, l) => n + (l.product.pair ? l.qty : 0), 0);
  const off = Math.floor(inDeal / 2) * (2 * DEAL_UNIT - deal);
  return { full, off, total: full - off, oneShort: inDeal % 2 === 1, count: lines.reduce((n, l) => n + l.qty, 0) };
}

export function orderMessage(lines, sum, code) {
  return [
    `Hello Mayors Collection, I’d like to order (${code}):`,
    '',
    ...lines.map((l, i) => `${i + 1}. ${l.product.name} (${l.product.colour})\n    Size ${l.size}, quantity ${l.qty}: ${naira(l.product.price * l.qty)}`),
    '',
    ...(sum.off ? [`Two-tee price: -${naira(sum.off)}`] : []),
    `Total: ${naira(sum.total)} (before delivery)`,
    '',
    'Are these available, and how much is delivery to me?',
  ].join('\n');
}
