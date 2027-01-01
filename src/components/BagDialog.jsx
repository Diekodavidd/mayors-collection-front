import { FaWhatsapp } from 'react-icons/fa6';
import { Link } from 'react-router';
import { useBag } from '../context/BagContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { DEAL_UNIT, naira, wallOf } from '../lib/shop.js';
import Dialog from './Dialog.jsx';

export default function BagDialog() {
  const { lines, sum, sent, link, send, setQty, empty, open, setOpen } = useBag();
  const { settings } = useShop();
  const close = () => setOpen(false);

  return (
    <Dialog aria-label="Your bag" open={open} onClose={close}>
      <div className="dh"><h2>Your bag</h2><button type="button" className="text" onClick={close}>Close</button></div>
      <div className="items">
        {!lines.length && (
          <div className="empty">
            <h3>Nothing in here yet</h3>
            <p>Pick a tee and a size and it will show up here.</p>
            <Link className="btn" to="/shop" onClick={close}>Shop the rail</Link>
          </div>
        )}
        {lines.map(({ product: p, size, qty }, i) => (
          <div className="item" key={`${p.id} ${size}`}>
            <div className="th" style={wallOf(p)}><img src={p.front} alt="" /></div>
            <div>
              <h3>{p.name}</h3>
              <small>{p.colour}, {size}</small>
              <div className="qty">
                <button type="button" aria-label={`One less ${p.name}`} onClick={() => setQty(i, qty - 1)}>−</button>
                <output>{qty}</output>
                <button type="button" aria-label={`One more ${p.name}`} disabled={qty >= p.left(size)} onClick={() => setQty(i, qty + 1)}>+</button>
              </div>
            </div>
            <div className="price">{naira(p.price * qty)}</div>
          </div>
        ))}
      </div>
      {sum.oneShort && (
        <div className="nudge">Add one more {naira(DEAL_UNIT)} piece and the two cost {naira(settings.deal)}. <Link to="/#pair" onClick={close}>Pick one</Link></div>
      )}
      {lines.length > 0 && (
        <div className="df">
          {sum.off > 0 && (
            <>
              <div className="sum"><span>Subtotal</span><span>{naira(sum.full)}</span></div>
              <div className="sum"><b>Two-tee price</b><b>−{naira(sum.off)}</b></div>
            </>
          )}
          <div className="sum"><span>Delivery</span><span>Agreed on WhatsApp</span></div>
          <div className="sum t"><span>Total</span><span>{naira(sum.total)}</span></div>
          <a className="btn wa" href={link} target="_blank" rel="noopener" onClick={send}><FaWhatsapp />Order on WhatsApp</a>
          <p className="sent" role="status">
            {sent
              ? <>Your order is open in WhatsApp. Press send there to finish. <button type="button" className="text" onClick={empty}>Empty my bag</button></>
              : 'Opens a message with your order, ready to send.'}
          </p>
        </div>
      )}
    </Dialog>
  );
}
