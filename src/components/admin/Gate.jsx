import { Link } from 'react-router';
import { useShop } from '../../context/ShopContext.jsx';
import { NECK, wallOf } from '../../lib/shop.js';
import HangingShirt from '../HangingShirt.jsx';
import { Logo } from '../Logo.jsx';

/* the wall with a shirt on it beside the login, forgot and reset forms */
export default function Gate({ title, line, children, ...form }) {
  const { products, find } = useShop();
  const shirt = find('pumpkin') ?? products[0] ?? { front: '/img/pumpkin.webp', neck: NECK, wall: '#4b1c27', on: '#ffffff' };
  return (
    <main id="desk" className="gate">
      <div className="dwall" style={wallOf(shirt)}><div className="bar" /><div className="hang"><HangingShirt product={shirt} /></div></div>
      <div className="dpane">
        <Link className="dlogo" to="/" aria-label="Mayors Collection, back to the shop"><Logo /></Link>
        <form noValidate {...form}>
          <h1>{title}</h1>
          <p className="tip">{line}</p>
          {children}
        </form>
      </div>
    </main>
  );
}
