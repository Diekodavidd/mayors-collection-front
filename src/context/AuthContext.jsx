import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, patiently } from '../lib/api.js';
import { store } from '../lib/store.js';

const Auth = createContext(null);
export const useAuth = () => useContext(Auth);

/* Who is logged in. Only a device the owner has used before asks the server,
   so shoppers never send that request. The server is the one that decides. */
export function AuthProvider({ children }) {
  const [owner, setOwner] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(store.get('mayors-owner')));

  const settle = useCallback((who) => {
    setOwner(who);
    setChecking(false);
    if (who) store.set('mayors-owner', true);
    else store.remove('mayors-owner');
  }, []);

  useEffect(() => {
    if (store.get('mayors-owner')) patiently(() => api('/auth/me')).then((r) => settle(r.owner), () => setChecking(false));
  }, [settle]);

  const value = useMemo(() => ({
    owner,
    checking,
    settle,
    logIn: async (email, password) => settle((await api('/auth/login', { method: 'POST', body: { email, password } })).owner),
    logOut: async () => {
      await api('/auth/logout', { method: 'POST' }).catch(() => {});
      settle(null);
    },
  }), [owner, checking, settle]);

  return <Auth.Provider value={value}>{children}</Auth.Provider>;
}
