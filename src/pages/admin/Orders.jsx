import { useState } from 'react';
import OrderLine from '../../components/admin/OrderLine.jsx';
import OrderSheet from '../../components/admin/OrderSheet.jsx';
import SaleSheet from '../../components/admin/SaleSheet.jsx';
import { useDesk } from '../../context/DeskContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';

const TABS = {
  open: ['Open', (o) => ['new', 'confirmed', 'paid'].includes(o.status)],
  delivered: ['Delivered', (o) => o.status === 'delivered'],
  cancelled: ['Cancelled', (o) => o.status === 'cancelled'],
  all: ['All', () => true],
};

export default function Orders() {
  const { orders } = useDesk();
  const [tab, setTab] = useState('open');
  const [openRef, setOpenRef] = useState(null);
  const [selling, setSelling] = useState(false);
  useTitle('Orders');
  const list = orders.filter(TABS[tab][1]);

  return (
    <>
      <div className="dtop">
        <div><h1>Orders</h1><p>Each one matches the code in the customer’s WhatsApp message.</p></div>
        <button type="button" className="btn" onClick={() => setSelling(true)}>Record a sale</button>
      </div>
      <div className="tabs" role="group" aria-label="Show">
        {Object.entries(TABS).map(([key, [name, test]]) => <button key={key} type="button" aria-pressed={key === tab} onClick={() => setTab(key)}>{name} {orders.filter(test).length}</button>)}
      </div>
      <div className="olist">
        {list.map((o) => <OrderLine key={o.ref} order={o} onOpen={setOpenRef} />)}
        {!list.length && <p className="none">{orders.length ? 'No orders here.' : 'No orders yet. They’ll appear when someone taps “Order on WhatsApp”, and you can record sales you make in person.'}</p>}
      </div>
      <OrderSheet order={orders.find((o) => o.ref === openRef)} onClose={() => setOpenRef(null)} />
      <SaleSheet open={selling} onClose={() => setSelling(false)} />
    </>
  );
}
