import { motion } from 'motion/react';
import { Link } from 'react-router';
import { useShop } from '../context/ShopContext.jsx';
import { INSTAGRAM, naira, phone, whatsapp } from '../lib/shop.js';

export default function Footer() {
  const { settings } = useShop();
  return (
    <footer>
      {/* the name hangs from the rail by its own hook, and swings when it comes into view */}
      <svg className="sign" viewBox="-4 0 669 210" role="img" aria-label="Mayors">
        <rect x="-3000" y="23.4" width="7000" height="7" fill="url(#steelv)" />
        <motion.g
          style={{ transformBox: 'view-box', transformOrigin: '90px 26px' }}
          initial={{ rotate: -3.2 }}
          whileInView={{ rotate: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ type: 'spring', stiffness: 45, damping: 2.6, mass: 1 }}
        >
          <use href="#word" />
        </motion.g>
      </svg>
      <div className="fgrid">
        <div className="finvite">
          <h2>New pieces go on the rail often</h2>
          <p>Follow along and you’ll see them first.</p>
          <div>
            <a className="btn" href={INSTAGRAM}>Follow on Instagram</a>
            <a className="btn line" href={whatsapp(settings.number)}>Message us</a>
          </div>
        </div>
        <nav aria-label="Shop">
          <h3>Shop</h3>
          <Link to="/shop">Everything</Link>
          <Link to="/shop?kind=tee">Tees</Link>
          <Link to="/shop?kind=polo">Polos</Link>
          {settings.dealOn && <Link to="/#pair">Two for {naira(settings.deal)}</Link>}
        </nav>
        <nav aria-label="Help">
          <h3>Help</h3>
          <Link to="/#help">Delivery</Link>
          <Link to="/#faq">Sizes and questions</Link>
          <Link to="/#faq">How to order</Link>
        </nav>
        <address>
          <h3>Reach us</h3>
          <a href={`tel:+${settings.number}`}>{phone(settings.number)}</a>
          <a href={INSTAGRAM}>@mayors_collection1</a>
          <span>Lagos, Nigeria</span>
        </address>
      </div>
      <div className="fend">
        <span>© {new Date().getFullYear()} Mayors Collection</span>
        <span>Order on WhatsApp. Pay on delivery in Lagos.</span>
        <Link to="/">Back to the rail</Link>
      </div>
    </footer>
  );
}
