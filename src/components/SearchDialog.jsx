import { useState } from 'react';
import { Link } from 'react-router';
import { useShop } from '../context/ShopContext.jsx';
import { KINDS, naira, wallOf } from '../lib/shop.js';
import Dialog from './Dialog.jsx';

function Search({ onClose }) {
  const { products } = useShop();
  const [q, setQ] = useState('');
  const found = products.filter((p) => `${p.name} ${p.colour} ${KINDS[p.kind]}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 24);
  return (
    <>
      <div className="sbar">
        <input type="search" autoFocus autoComplete="off" placeholder="Search by name or colour" aria-label="Search by name or colour" value={q} onChange={(e) => setQ(e.target.value)} />
        <button type="button" className="text" onClick={onClose}>Close</button>
      </div>
      <div className="found">
        {found.map((p) => (
          <Link key={p.id} to={`/product/${p.id}`} style={wallOf(p)} onClick={onClose}>
            <span><img src={p.front} alt="" /></span>
            <div><h3>{p.name}</h3>{p.colour}, {naira(p.price)}</div>
          </Link>
        ))}
        {!found.length && <p>Nothing matches that. Try a colour, like black or white.</p>}
      </div>
    </>
  );
}

export default function SearchDialog({ open, onClose }) {
  return <Dialog id="searchd" aria-label="Search" open={open} onClose={onClose}><Search onClose={onClose} /></Dialog>;
}
