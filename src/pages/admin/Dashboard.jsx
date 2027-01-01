import { useState } from 'react';
import { Link } from 'react-router';
import OrderLine from '../../components/admin/OrderLine.jsx';
import OrderSheet from '../../components/admin/OrderSheet.jsx';
import Thumb from '../../components/admin/Thumb.jsx';
import { useDesk } from '../../context/DeskContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import { bestSellers, isSold, LOW, runningOut } from '../../lib/desk.js';
import { naira } from '../../lib/shop.js';

const WEEK = 7 * 864e5;
const greeting = (hour) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function todo(products, waiting) {
  const uncounted = products.filter((p) => !p.stock).length, noBack = products.filter((p) => !p.rear);
  const list = [];
  if (waiting) list.push([plural(waiting, 'order is waiting for your reply', 'orders are waiting for your reply'), '/admin/orders', 'Open orders']);
  if (uncounted) list.push([plural(uncounted, 'product has no stock count', 'products have no stock count'), '/admin/inventory', 'Count stock']);
  if (noBack.length) {
    const names = noBack.slice(0, 2).map((p) => p.name).join(' and ') + (noBack.length > 2 ? ` and ${noBack.length - 2} more` : '');
    list.push([`${names} ${noBack.length === 1 ? 'needs' : 'need'} a back photo`, '/admin/products', 'Add photos']);
  }
  return list;
}

export default function Dashboard() {
  const { products, orders, waiting } = useDesk();
  const [openRef, setOpenRef] = useState(null);
  useTitle('Dashboard');

  const sold = orders.filter((o) => isSold(o) && o.at > Date.now() - WEEK);
  const low = runningOut(products), best = bestSellers(products, orders).slice(0, 4), jobs = todo(products, waiting);
  const hidden = products.filter((p) => p.hidden).length;

  return (
    <>
      <div className="dtop">
        <div><h1>{greeting(new Date().getHours())}</h1><p>Here’s how the shop is doing.</p></div>
        <Link className="btn" to="/admin/products/new">Add a product</Link>
      </div>
      <dl className="nums">
        <div><dt>Sold this week</dt><dd>{naira(sold.reduce((sum, o) => sum + o.total, 0))}</dd><p>{plural(sold.length, 'paid order', 'paid orders')}</p></div>
        <div><dt>Waiting for you</dt><dd>{waiting}</dd><p>new on WhatsApp</p></div>
        <div><dt>In the shop</dt><dd>{products.length - hidden}</dd><p>{hidden} hidden</p></div>
        <div><dt>Sizes running out</dt><dd>{low.length}</dd><p>{LOW} or fewer left</p></div>
      </dl>
      <div className="cols">
        <section>
          <h2>To do</h2>
          {jobs.length
            ? <ul className="todo">{jobs.map(([text, to, label]) => <li key={to}><span>{text}</span><Link to={to}>{label}</Link></li>)}</ul>
            : <p className="tip">You’re all caught up.</p>}
          <h2>Latest orders</h2>
          {orders.length
            ? <div className="olist">{orders.slice(0, 5).map((o) => <OrderLine key={o.ref} order={o} onOpen={setOpenRef} />)}</div>
            : <p className="tip">When someone taps “Order on WhatsApp”, the order shows here too.</p>}
        </section>
        <section>
          <h2>Running out</h2>
          {low.length ? (
            <>
              <ul className="lows">
                {low.slice(0, 6).map(({ product: p, size, left }) => (
                  <li key={`${p.id} ${size}`}><Thumb product={p} /><div>{p.name}<small>{p.colour}, {size}</small></div><b>{left ? `${left} left` : 'Sold out'}</b></li>
                ))}
              </ul>
              <Link className="text" to="/admin/inventory">Update stock</Link>
            </>
          ) : <p className="tip">{products.some((p) => p.stock) ? 'Nothing is low.' : 'Count your stock once and low sizes will show here.'}</p>}
          <h2>Best sellers</h2>
          {best.length
            ? <ul className="lows">{best.map(({ product: p, n }) => <li key={p.id}><Thumb product={p} /><div>{p.name}<small>{p.colour}</small></div><b>{n} sold</b></li>)}</ul>
            : <p className="tip">Mark orders as paid and your best sellers will show here.</p>}
        </section>
      </div>
      <OrderSheet order={orders.find((o) => o.ref === openRef)} onClose={() => setOpenRef(null)} />
    </>
  );
}
