import { useReducedMotion } from 'motion/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, patiently } from '../lib/api.js';
import { addUp, newCode, orderMessage } from '../lib/order.js';
import { whatsapp } from '../lib/shop.js';
import { store } from '../lib/store.js';
import { useShop } from './ShopContext.jsx';

const Bag = createContext(null);
export const useBag = () => useContext(Bag);

const EMPTY = { lines: [], code: '', sent: false };
const saved = () => {
  const bag = store.get('mayors-bag-2', EMPTY);
  return Array.isArray(bag?.lines) ? bag : EMPTY;
};

export function BagProvider({ children }) {
  const { find, fresh, settings } = useShop();
  const calm = useReducedMotion();
  const [bag, setBag] = useState(saved);           // { lines: [{ id, size, qty }], code, sent }
  const [open, setOpen] = useState(false);
  const [flights, setFlights] = useState([]);      // shirts on their way to the bag icon

  useEffect(() => store.set('mayors-bag-2', bag), [bag]);

  // any change makes it a new order, with its own code
  const change = useCallback((fn) => setBag((b) => ({ lines: fn(b.lines), code: newCode(), sent: false })), []);

  // drop anything the owner has taken out of the shop
  useEffect(() => {
    if (fresh && bag.lines.some((l) => !find(l.id))) change((lines) => lines.filter((l) => find(l.id)));
  }, [fresh, find, bag.lines, change]);

  const add = useCallback((id, size, { qty = 1, from, show = true } = {}) => {
    change((lines) => (lines.some((l) => l.id === id && l.size === size)
      ? lines.map((l) => (l.id === id && l.size === size ? { ...l, qty: Math.min(99, l.qty + qty) } : l))
      : [...lines, { id, size, qty }]));
    const box = !calm && from?.getBoundingClientRect();
    if (box) setFlights((f) => [...f, { key: crypto.randomUUID(), src: from.currentSrc || from.src, box, show }]);
    else if (show) setOpen(true);
  }, [calm, change]);

  const landed = useCallback((flight) => {
    setFlights((f) => f.filter((x) => x !== flight));
    if (flight.show) setOpen(true);
  }, []);

  const setQty = useCallback((i, qty) => change((lines) => (qty > 0 ? lines.map((l, k) => (k === i ? { ...l, qty: Math.min(99, qty) } : l)) : lines.filter((_, k) => k !== i))), [change]);
  const empty = useCallback(() => setBag(EMPTY), []);

  const value = useMemo(() => {
    const lines = bag.lines.map((l) => ({ ...l, product: find(l.id) })).filter((l) => l.product);
    const sum = addUp(lines, settings.deal);
    /* the same order the owner reads on WhatsApp also lands in her dashboard, under the same code */
    const send = () => {
      if (bag.sent) return;
      const order = { ref: bag.code, items: lines.map(({ id, size, qty }) => ({ id, size, qty })) };
      patiently(() => api('/orders', { method: 'POST', body: order, keepalive: true })).catch(() => {});
      // a moment later, so the link still opens with the message it had when it was tapped
      setTimeout(() => setBag((b) => (b.code === order.ref ? { ...b, sent: true } : b)), 400);
    };
    return { lines, sum, sent: bag.sent, link: whatsapp(settings.number, orderMessage(lines, sum, bag.code)), send, add, setQty, empty, open, setOpen, flights, landed };
  }, [bag, find, settings, add, setQty, empty, open, flights, landed]);

  return <Bag.Provider value={value}>{children}</Bag.Provider>;
}
