import { useState } from 'react';
import { useDesk } from '../../context/DeskContext.jsx';
import { digits } from '../../lib/desk.js';
import Dialog from '../Dialog.jsx';
import Field from './Field.jsx';

function Sheet({ onClose }) {
  const { products, recordSale } = useDesk();
  const [id, setId] = useState(products[0]?.id ?? '');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState('1');
  const [amount, setAmount] = useState(null);      // null means the usual price
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const p = products.find((x) => x.id === id);
  const n = Math.max(1, Number(digits(qty)) || 1);
  const chosen = p?.sizes.includes(size) ? size : p?.sizes[0] ?? '';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await recordSale({ id, size: chosen, qty: n, name, total: amount === null ? p.price * n : Number(digits(amount)) });
      onClose();
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  return (
    <form className="sheet" onSubmit={submit}>
      <div className="dh"><h2>Record a sale</h2><button type="button" className="text" onClick={onClose}>Close</button></div>
      <div className="items">
        <p className="tip">For sales you made in person or in your DMs. It comes out of your stock.</p>
        <Field label="Product" as="select" value={id} onChange={(e) => { setId(e.target.value); setAmount(null); }}>
          {products.map((x) => <option key={x.id} value={x.id}>{x.name}, {x.colour}</option>)}
        </Field>
        <div className="two2">
          <Field label="Size" as="select" value={chosen} onChange={(e) => setSize(e.target.value)}>{p?.sizes.map((s) => <option key={s}>{s}</option>)}</Field>
          <Field label="Quantity" inputMode="numeric" value={qty} onChange={(e) => { setQty(e.target.value); setAmount(null); }} />
        </div>
        <Field label="Amount paid" inputMode="numeric" value={amount ?? (p ? p.price * n : '')} onChange={(e) => setAmount(e.target.value)} />
        <Field label="Customer’s name (optional)" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="df"><p className="err" role="alert">{error}</p><button className="btn" disabled={busy || !p}>Save the sale</button></div>
    </form>
  );
}

export default function SaleSheet({ open, onClose }) {
  return <Dialog className="osheet" aria-label="Record a sale" open={open} onClose={onClose}><Sheet onClose={onClose} /></Dialog>;
}
