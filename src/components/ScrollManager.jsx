import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { useShop } from '../context/ShopContext.jsx';

/* New pages start at the top, Back returns to where you were, and links like /#help glide
   when you're already on the page. */
export default function ScrollManager() {
  const { pathname, hash, key, state } = useLocation();
  const how = useNavigationType();
  const { ready } = useShop();
  const places = useRef(new Map()), here = useRef(key), path = useRef(null);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    const note = () => places.current.set(here.current, scrollY);
    addEventListener('scroll', note, { passive: true });
    return () => removeEventListener('scroll', note);
  }, []);

  useLayoutEffect(() => {
    const samePage = path.current === pathname;
    here.current = key;
    path.current = pathname;
    if (state?.stay) return;                       // changing a filter shouldn't move the page
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = samePage && !calm ? 'smooth' : 'instant';
    const target = hash && document.getElementById(hash.slice(1));
    if (how === 'POP' && places.current.has(key)) scrollTo({ top: places.current.get(key), behavior: 'instant' });
    else if (target) target.scrollIntoView({ behavior });
    else if (!hash) scrollTo({ top: 0, behavior });
    // `ready` is here so a link straight to /#help works once the products above it are in place
  }, [key, ready]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
