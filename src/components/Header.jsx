import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { LuHouse, LuMenu, LuSearch, LuShoppingBag } from 'react-icons/lu';
import { Link } from 'react-router';
import { useAuth } from '../context/AuthContext.jsx';
import { useBag } from '../context/BagContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { useWall } from '../context/WallContext.jsx';
import { SwingingLogo } from './Logo.jsx';
import MenuDialog from './MenuDialog.jsx';
import SearchDialog from './SearchDialog.jsx';

export default function Header() {
  const { settings } = useShop();
  const { sum, setOpen } = useBag();
  const { owner } = useAuth();
  const { wall } = useWall();
  const [shown, setShown] = useState(null);       // 'menu', 'search' or nothing
  const calm = useReducedMotion();
  const count = useRef(null), last = useRef(sum.count);

  // the number jumps when something lands in the bag
  useEffect(() => {
    if (sum.count > last.current && !calm) animate(count.current, { scale: [1.7, 1] }, { type: 'spring', stiffness: 420, damping: 12 });
    last.current = sum.count;
  }, [sum.count, calm]);

  return (
    <>
      {settings.noteOn && settings.note && (
        <div className="note"><Link to={settings.dealOn ? '/#pair' : '/shop'}>{settings.note}</Link></div>
      )}
      <header className={wall ? 'painted' : undefined} style={{ '--wall': wall?.wall ?? '#ffffff', '--on': wall?.on ?? '#141312' }}>
        <nav aria-label="Main"><Link to="/shop">Shop</Link><Link to="/#help">Delivery</Link></nav>
        <button type="button" className="ic menu" aria-label="Menu" onClick={() => setShown('menu')}><LuMenu /></button>
        <Link className="logo" to="/" aria-label="Mayors Collection, home"><SwingingLogo /></Link>
        <div className="acts">
          {owner && <Link className="ic own" to="/admin" aria-label="Your dashboard"><LuHouse /><span>Dashboard</span></Link>}
          <button type="button" className="ic" aria-label="Search" onClick={() => setShown('search')}><LuSearch /><span>Search</span></button>
          <button type="button" className="ic" id="openbag" aria-label={`Open your bag, ${sum.count} inside`} onClick={() => setOpen(true)}>
            <LuShoppingBag /><span>Bag</span><b ref={count}>{sum.count}</b>
          </button>
        </div>
      </header>
      <MenuDialog open={shown === 'menu'} onClose={() => setShown(null)} />
      <SearchDialog open={shown === 'search'} onClose={() => setShown(null)} />
    </>
  );
}
