import { Link } from 'react-router';
import { useShop } from '../../context/ShopContext.jsx';
import { showcase } from '../../lib/shop.js';
import Tile from '../Tile.jsx';

export default function JustIn() {
  const { products } = useShop();
  return (
    <section id="latest">
      <div className="shead"><h2>Just in</h2><Link className="btn line" to="/shop">See all {products.length} pieces</Link></div>
      <div className="wall">{showcase(products).slice(0, 8).map((p, i) => <Tile key={p.id} product={p} drop={i} />)}</div>
    </section>
  );
}
