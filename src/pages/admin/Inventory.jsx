import { useEffect, useState } from 'react';
import Thumb from '../../components/admin/Thumb.jsx';
import { useDesk } from '../../context/DeskContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import { digits, LOW } from '../../lib/desk.js';
import { SIZES } from '../../lib/shop.js';

const TABS = {
  all: ['Everything', () => true],
  low: ['Running low', (p) => p.stock && p.sizes.some((s) => p.left(s) > 0 && p.left(s) <= LOW)],
  out: ['Sold out', (p) => p.stock && p.sizes.some((s) => !p.left(s))],
  none: ['Not counted', (p) => !p.stock],
};
const asText = (stock) => Object.fromEntries(SIZES.map((s) => [s, stock && s in stock ? String(stock[s]) : '']));
const look = (v) => (v === '' ? undefined : Number(v) === 0 ? 'zero' : Number(v) <= LOW ? 'few' : undefined);

function Row({ product: p }) {
  const { changeProduct } = useDesk();
  const [counts, setCounts] = useState(() => asText(p.stock));
  const [note, setNote] = useState('');
  const saved = JSON.stringify(asText(p.stock));
  useEffect(() => setCounts(JSON.parse(saved)), [saved]);

  const save = async () => {
    if (JSON.stringify(counts) === saved) return;
    setNote('Saving');
    try {
      await changeProduct(p.id, { stock: counts });
      setNote('Saved');
      setTimeout(() => setNote((n) => (n === 'Saved' ? '' : n)), 1800);
    } catch {
      setNote('Not saved');
    }
  };
  const filled = Object.values(counts).filter((v) => v !== '');

  return (
    <div className="irow" role="row">
      <div className="iname" role="cell"><Thumb product={p} /><div><b>{p.name}</b><small>{p.colour}</small></div></div>
      {SIZES.map((s) => (
        <label key={s} role="cell">
          <span>{s}</span>
          <input
            inputMode="numeric"
            placeholder="-"
            className={look(counts[s])}
            aria-label={`${p.name}, ${p.colour}, ${s}`}
            value={counts[s]}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setCounts({ ...counts, [s]: digits(e.target.value).slice(0, 4) })}
            onBlur={save}
            onKeyDown={(e) => e.key === 'Enter' && e.target.blur()}
          />
        </label>
      ))}
      <div className="itot" role="cell"><span>{filled.length ? filled.reduce((n, v) => n + Number(v), 0) : '–'}</span><small role="status">{note}</small></div>
    </div>
  );
}

export default function Inventory() {
  const { products } = useDesk();
  const [tab, setTab] = useState('all');
  useTitle('Inventory');
  const counted = products.filter((p) => p.stock);
  const list = products.filter(TABS[tab][1]);

  return (
    <>
      <div className="dtop">
        <div><h1>Inventory</h1><p>{counted.reduce((n, p) => n + p.count, 0)} pieces counted across {counted.length} {counted.length === 1 ? 'product' : 'products'}. Type a number and it saves itself.</p></div>
      </div>
      <div className="tabs" role="group" aria-label="Show">
        {Object.entries(TABS).map(([key, [name, test]]) => <button key={key} type="button" aria-pressed={key === tab} onClick={() => setTab(key)}>{name} {products.filter(test).length}</button>)}
      </div>
      <div className="inv" role="table" aria-label="Stock by size">
        <div className="ihead" role="row">{['Product', ...SIZES, 'Total'].map((h) => <span key={h} role="columnheader">{h}</span>)}</div>
        {list.map((p) => <Row key={p.id} product={p} />)}
        {!list.length && <p className="none">Nothing here.</p>}
      </div>
      <p className="tip">Leave a size empty if you don’t sell it. Use 0 for sold out.</p>
    </>
  );
}
