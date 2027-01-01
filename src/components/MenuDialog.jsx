import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { INSTAGRAM, phone, whatsapp } from '../lib/shop.js';
import Dialog from './Dialog.jsx';

export default function MenuDialog({ open, onClose }) {
  const { settings } = useShop();
  const { owner } = useAuth();
  return (
    <Dialog id="menud" aria-label="Menu" open={open} onClose={onClose}>
      <div className="dh">
        <svg viewBox="-12 12 202 194" height="56" aria-hidden="true"><use href="#mark" /></svg>
        <button type="button" className="text" onClick={onClose}>Close</button>
      </div>
      <nav onClick={onClose}>
        <Link to="/shop">Shop</Link>
        <Link to="/#help">Delivery</Link>
        {owner && <Link to="/admin">Dashboard</Link>}
      </nav>
      <p>
        <a href={whatsapp(settings.number)}>WhatsApp {phone(settings.number)}</a><br />
        <a href={INSTAGRAM}>Instagram @mayors_collection1</a>
      </p>
    </Dialog>
  );
}
