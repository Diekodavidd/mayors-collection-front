import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import Thumb from '../../components/admin/Thumb.jsx';
import { useDesk } from '../../context/DeskContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import { naira } from '../../lib/shop.js';

function Row({ product: p, onError }) {
  const { changeProduct, removeProduct } = useDesk();
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!sure) return undefined;
    const timer = setTimeout(() => setSure(false), 4000);
    return () => clearTimeout(timer);
  }, [sure]);

  const run = async (job) => {
    setBusy(true);
    onError('');
    try {
      await job();
    } catch (problem) {
      onError(problem.message);
    }
    setBusy(false);
  };
  return (
    <div className={`drow${p.hidden ? ' off' : ''}`}>
      <Thumb product={p} />
      <Thumb product={p} side="back" />
      <div><h3>{p.name}</h3><p>{p.colour}, {naira(p.price)}{p.inDeal ? ', two-tee deal' : ''}</p></div>
      <p className="dst">{p.count === null ? 'Stock not counted' : p.count ? `${p.count} in stock` : 'Sold out'}</p>
      <div className="dact">
        <Link className="text" to={`/admin/products/${p.id}`}>Edit</Link>
        <button type="button" className="text" disabled={busy} onClick={() => run(() => changeProduct(p.id, { hidden: !p.hidden }))}>{p.hidden ? 'Show' : 'Hide'}</button>
        <button type="button" className="text" disabled={busy} onClick={() => (sure ? run(() => removeProduct(p.id)) : setSure(true))}>{sure ? 'Delete for good?' : 'Delete'}</button>
      </div>
    </div>
  );
}

export default function Products() {
  const { products } = useDesk();
  const { state } = useLocation();
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  useTitle('Products');

  const counted = (test) => products.filter(test).length;
  const facts = [
    `${products.length} on the list`,
    `${counted((p) => p.hidden)} hidden`,
    `${counted((p) => p.count === 0)} sold out`,
    ...(counted((p) => !p.rear) ? [`${counted((p) => !p.rear)} without a back photo`] : []),
  ];
  const list = products.filter((p) => `${p.name} ${p.colour}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <>
      <div className="dtop">
        <div><h1>Products</h1><p>{facts.join(', ')}.</p></div>
        <Link className="btn" to="/admin/products/new">Add a product</Link>
      </div>
      {state?.saved && <p className="saved" role="status">{state.saved.name} is saved. {!state.saved.hidden && <Link to={`/product/${state.saved.id}`}>See it in the shop</Link>}</p>}
      <label className="find"><input type="search" placeholder="Find a product" aria-label="Find a product" value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p className="err" role="status">{error}</p>
      <div className="dlist">
        {list.map((p) => <Row key={p.id} product={p} onError={setError} />)}
        {!list.length && <p className="none">{products.length ? 'No product with that name.' : 'Nothing here yet. Add your first product.'}</p>}
      </div>
    </>
  );
}
