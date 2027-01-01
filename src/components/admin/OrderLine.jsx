import { ago, STATES } from '../../lib/desk.js';
import { naira } from '../../lib/shop.js';

export default function OrderLine({ order: o, onOpen }) {
  return (
    <button type="button" className="oline" onClick={() => onOpen(o.ref)}>
      <span className={`ost ${o.status}`}>{STATES[o.status]}</span>
      <span className="owho">
        <b>{o.name || 'Customer on WhatsApp'}</b>
        <small>{o.items.map((x) => `${x.qty} × ${x.name}, ${x.size}`).join('; ')}</small>
      </span>
      <span className="oamt"><b>{naira(o.total)}</b><small>{o.ref}, {ago(o.at)}</small></span>
    </button>
  );
}
