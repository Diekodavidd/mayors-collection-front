import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, patiently } from '../lib/api.js';
import { prepare } from '../lib/shop.js';
import { useAuth } from './AuthContext.jsx';
import { useShop } from './ShopContext.jsx';

const Desk = createContext(null);
export const useDesk = () => useContext(Desk);

const EVERY = 20_000;                               // how often to look for new orders

/* what the dashboard's pages share: every product (hidden ones too) and every order */
export function DeskProvider({ children }) {
  const { settings, reload: reloadShop } = useShop();
  const { settle } = useAuth();
  const [raw, setRaw] = useState(null);
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);

  /* every request goes through here, so a login that has run out leads back to the login page */
  const call = useCallback(async (path, options) => {
    try {
      return await api(`/admin${path}`, options);
    } catch (problem) {
      if (problem.status === 401) settle(null);
      throw problem;
    }
  }, [settle]);

  const loadProducts = useCallback(async () => setRaw((await call('/products')).products), [call]);
  const loadOrders = useCallback(async () => setOrders((await call('/orders')).orders), [call]);
  const load = useCallback(async () => {
    setError(null);
    try {
      await patiently(() => Promise.all([loadProducts(), loadOrders()]));
    } catch (problem) {
      setError(problem);
    }
  }, [loadProducts, loadOrders]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    const look = () => document.visibilityState === 'visible' && loadOrders().catch(() => {});
    const timer = setInterval(look, EVERY);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, [loadOrders]);

  const value = useMemo(() => {
    const products = (raw ?? []).map((p) => prepare(p, settings));
    const keep = ({ product }) => {
      setRaw((all) => (all.some((p) => p.id === product.id) ? all.map((p) => (p.id === product.id ? product : p)) : [product, ...all]));
      reloadShop();
      return product;
    };
    const keepOrder = ({ order }) => {
      setOrders((all) => (all.some((o) => o.ref === order.ref) ? all.map((o) => (o.ref === order.ref ? order : o)) : [order, ...all]));
      return order;
    };
    return {
      products,
      orders: orders ?? [],
      ready: Boolean(raw && orders),
      error,
      load,
      waiting: (orders ?? []).filter((o) => o.status === 'new').length,
      find: (id) => products.find((p) => p.id === id),

      saveProduct: async (id, form) => keep(await call(id ? `/products/${id}` : '/products', { method: id ? 'PUT' : 'POST', body: form })),
      changeProduct: async (id, change) => keep(await call(`/products/${id}`, { method: 'PATCH', body: change })),
      removeProduct: async (id) => {
        await call(`/products/${id}`, { method: 'DELETE' });
        setRaw((all) => all.filter((p) => p.id !== id));
        reloadShop();
      },
      changeOrder: async (ref, change) => {
        const order = keepOrder(await call(`/orders/${ref}`, { method: 'PATCH', body: change }));
        if (change.status) await Promise.all([loadProducts(), reloadShop()]);      // the stock has moved
        return order;
      },
      recordSale: async (sale) => {
        keepOrder(await call('/orders', { method: 'POST', body: sale }));
        await Promise.all([loadProducts(), reloadShop()]);
      },
      saveSettings: async (change) => {
        await call('/settings', { method: 'PUT', body: change });
        await reloadShop();
      },
    };
  }, [raw, orders, error, settings, load, loadProducts, call, reloadShop]);

  return <Desk.Provider value={value}>{children}</Desk.Provider>;
}
