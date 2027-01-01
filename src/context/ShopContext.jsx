import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, patiently } from '../lib/api.js';
import { prepare, SETTINGS } from '../lib/shop.js';
import { store } from '../lib/store.js';

const Shop = createContext(null);
export const useShop = () => useContext(Shop);

/* The products and the shop's settings. The last copy is kept on the device, so people
   who come back see the shop at once while a fresh copy is on its way. */
export function ShopProvider({ children }) {
  const [data, setData] = useState(() => store.get('mayors-shop'));
  const [fresh, setFresh] = useState(false);
  const [error, setError] = useState(null);
  const [slow, setSlow] = useState(false);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const next = await patiently(() => api('/shop'), { onRetry: () => setSlow(true) });
      setData(next);
      setFresh(true);
      store.set('mayors-shop', next);
    } catch (problem) {
      setError(problem);
    }
    setSlow(false);
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);

  const value = useMemo(() => {
    const settings = { ...SETTINGS, ...data?.settings };
    const products = (data?.products ?? []).map((p) => prepare(p, settings));
    const byId = new Map(products.map((p) => [p.id, p]));
    return { settings, products, find: (id) => byId.get(id), ready: Boolean(data), fresh, slow, error, reload };
  }, [data, fresh, slow, error, reload]);

  return <Shop.Provider value={value}>{children}</Shop.Provider>;
}
