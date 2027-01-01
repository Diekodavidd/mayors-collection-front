import { useEffect, useState } from 'react';
import { LuSearch } from 'react-icons/lu';
import { useLocation, useSearchParams } from 'react-router';
import Tile from '../components/Tile.jsx';
import Waiting from '../components/Waiting.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { useTitle } from '../hooks/useTitle.js';
import { KINDS, naira, SIZES } from '../lib/shop.js';

const PAGE = 12;
const SORTS = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  az: (a, b) => a.name.localeCompare(b.name),
};

/* the filters live in the address, so they survive Back and can be shared */
export default function Shop() {
  const { products, settings, ready } = useShop();
  const [params, setParams] = useSearchParams();
  const { key, state } = useLocation();
  const [shown, setShown] = useState(PAGE);
  const [typed, setTyped] = useState('');
  useTitle('Shop');

  const get = (key) => params.get(key) ?? '';
  const set = (key, value) => {
    setShown(PAGE);
    setParams((now) => {
      if (value) now.set(key, value);
      else now.delete(key);
      return now;
    }, { replace: true, preventScrollReset: true, state: { stay: true } });
  };
  // a link to the shop starts it fresh; changing a filter here doesn't
  useEffect(() => {
    if (!state?.stay) setTyped('');
  }, [key, state]);
  if (!ready) return <main><Waiting /></main>;

  const kind = get('kind'), colour = get('colour'), size = get('size'), sort = get('sort'), pair = get('pair') && settings.dealOn;
  const q = typed.trim().toLowerCase();
  const kinds = [...new Set(products.map((p) => p.kind))];
  const colours = [...new Set(products.map((p) => p.colour))].sort();
  const sizes = SIZES.filter((s) => products.some((p) => p.sizes.includes(s)));
  const list = products.filter((p) => (!kind || p.kind === kind)
    && (!colour || p.colour === colour)
    && (!size || (p.sizes.includes(size) && p.left(size)))
    && (!pair || p.pair)
    && `${p.name} ${p.colour} ${KINDS[p.kind]}`.toLowerCase().includes(q));
  if (SORTS[sort]) list.sort(SORTS[sort]);
  const more = list.length - shown;

  return (
    <main>
      <div className="shead shop">
        <div><h1>The whole rail</h1><p aria-live="polite">{list.length} {list.length === 1 ? 'piece' : 'pieces'}</p></div>
        <label className="find"><LuSearch /><input type="search" placeholder="Search the shop" aria-label="Search the shop" value={typed} onChange={(e) => { setTyped(e.target.value); setShown(PAGE); }} /></label>
      </div>
      <div className="filters">
        <div className="tabs" role="group" aria-label="Type">
          {['', ...kinds].map((k) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => set('kind', k)}>{k ? KINDS[k] : 'All'}</button>)}
        </div>
        <select aria-label="Colour" value={colour} onChange={(e) => set('colour', e.target.value)}>
          <option value="">Any colour</option>
          {colours.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Size" value={size} onChange={(e) => set('size', e.target.value)}>
          <option value="">Any size</option>
          {sizes.map((s) => <option key={s}>{s}</option>)}
        </select>
        {settings.dealOn && <label className="tick"><input type="checkbox" checked={Boolean(pair)} onChange={(e) => set('pair', e.target.checked ? '1' : '')} /> Two for {naira(settings.deal)}</label>}
        <select id="sort" aria-label="Sort" value={sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="">Newest first</option>
          <option value="low">Lowest price</option>
          <option value="high">Highest price</option>
          <option value="az">A to Z</option>
        </select>
      </div>
      <div className="wall">{list.slice(0, shown).map((p) => <Tile key={p.id} product={p} />)}</div>
      {!list.length && <p className="none">Nothing matches that. Try another colour or size.</p>}
      <div className="more">{more > 0 && <button type="button" className="btn line" onClick={() => setShown(shown + PAGE)}>Show {Math.min(PAGE, more)} more</button>}</div>
    </main>
  );
}
