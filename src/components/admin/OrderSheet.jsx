import { useState } from 'react';
import { useDesk } from '../../context/DeskContext.jsx';
import { ago, digits, NEXT, STATES } from '../../lib/desk.js';
import { naira, wallOf, whatsapp } from '../../lib/shop.js';
import Dialog from '../Dialog.jsx';
import Field from './Field.jsx';

const ROAD = ['new', 'confirmed', 'paid', 'delivered'];

function Sheet({ order: o, onClose }) {
  const { find, changeOrder } = useDesk();
  const [contact, setContact] = useState({ name: o.name, phone: o.phone, note: o.note });
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const next = NEXT[o.status];
  const number = digits(contact.phone).replace(/^0/, '234');
  const field = (key) => ({ value: contact[key], onChange: (e) => setContact({ ...contact, [key]: e.target.value }) });

  const save = async (status) => {
    setBusy(true);
    setError('');
    try {
      await changeOrder(o.ref, { ...contact, ...(status && { status }) });
      onClose();
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  };

  return (
    <>
      <div className="dh">
        <div><h2>{o.ref}</h2><small>{ago(o.at)}</small></div>
        <button type="button" className="text" onClick={onClose}>Close</button>
      </div>
      <div className="items">
        <div className="track">{ROAD.map((s, i) => <span key={s} className={ROAD.indexOf(o.status) >= i ? 'on' : undefined}>{STATES[s]}</span>)}</div>
        {o.status === 'cancelled' && <p className="err">This order was cancelled.</p>}
        {o.items.map((x, i) => {
          const p = find(x.id);
          return (
            <div className="item" key={i}>
              <div className="th" style={p && wallOf(p)}>{p && <img src={p.front} alt="" />}</div>
              <div><h3>{x.name}</h3><small>{x.colour}, {x.size}, quantity {x.qty}</small></div>
              <div className="price">{naira(x.price * x.qty)}</div>
            </div>
          );
        })}
        {o.off > 0 && <div className="sum two-off"><span>Two-tee price</span><span>−{naira(o.off)}</span></div>}
        <div className="sum t"><span>Total</span><span>{naira(o.total)}</span></div>
        <Field label="Customer’s name" maxLength={60} {...field('name')} />
        <Field label="Phone" inputMode="tel" maxLength={20} {...field('phone')} />
        <Field label="Delivery address or note" as="textarea" rows={2} maxLength={300} {...field('note')} />
      </div>
      <div className="df">
        <p className="err" role="alert">{error}</p>
        {next && <button type="button" className="btn" disabled={busy} onClick={() => save(next[0])}>{next[1]}</button>}
        <div className="gmore">
          {number.length > 9 && <a className="text" href={whatsapp(number)} target="_blank" rel="noopener">Message on WhatsApp</a>}
          <button type="button" className="text" disabled={busy} onClick={() => save()}>Save details</button>
          {next && <button type="button" className="text" disabled={busy} onClick={() => (sure ? save('cancelled') : setSure(true))}>{sure ? 'Yes, cancel it' : 'Cancel order'}</button>}
        </div>
      </div>
    </>
  );
}

export default function OrderSheet({ order, onClose }) {
  return <Dialog className="osheet" aria-label={order ? `Order ${order.ref}` : 'Order'} open={Boolean(order)} onClose={onClose}>{order && <Sheet key={order.ref} order={order} onClose={onClose} />}</Dialog>;
}
