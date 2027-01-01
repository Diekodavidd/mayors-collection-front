import { motion, useMotionValue } from 'motion/react';
import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import Fold from '../components/Fold.jsx';
import HangingShirt from '../components/HangingShirt.jsx';
import SizeButtons from '../components/SizeButtons.jsx';
import Tile from '../components/Tile.jsx';
import Waiting from '../components/Waiting.jsx';
import { useBag } from '../context/BagContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { useTitle } from '../hooks/useTitle.js';
import { useTurn } from '../hooks/useTurn.js';
import { naira, phone, wallOf, whatsapp } from '../lib/shop.js';
import NotFound from './NotFound.jsx';

/* the shirt on its wall: turn it round, or zoom in and move over it */
function Viewer({ product: p, shirt }) {
  const [side, setSide] = useState('front');
  const [asked, setAsked] = useState('front');
  const [near, setNear] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [settled, setSettled] = useState(false);    // stops the hanging swing from playing over the turn
  const wall = useRef(null);
  const angle = useMotionValue(0);
  const turn = useTurn((v) => angle.set(v), setSide);

  const look = (e) => {
    const r = wall.current.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };
  const see = (next) => {
    if (next === asked) return;
    setAsked(next);
    setNear(false);
    setSettled(true);
    setOrigin('50% 50%');
    turn(next);
  };
  const colour = p.colour.toLowerCase();

  return (
    <div className={`pwall${near ? ' near' : ''}`} ref={wall} style={wallOf(p)} onPointerMove={near ? look : undefined}>
      <div className="bar" />
      <div
        className="zoomer"
        style={{ scale: near ? 2.2 : undefined, transformOrigin: origin }}
        onClick={(e) => {
          if (!near) look(e);
          setNear(!near);
        }}
      >
        <motion.div className="hang" ref={shirt} style={{ rotateY: angle, transformPerspective: 1400, originY: 0.5, animation: settled ? 'none' : undefined }}>
          <HangingShirt product={p} side={side} alt={`${p.name} in ${colour}, ${side}`} />
        </motion.div>
      </div>
      {p.rear && (
        <div className="sides" role="group" aria-label="Side">
          <button type="button" aria-pressed={asked === 'front'} onClick={() => see('front')}><img src={p.front} alt="" />Front</button>
          <button type="button" aria-pressed={asked === 'back'} onClick={() => see('back')}><img src={p.rear} alt="" />Back</button>
        </div>
      )}
      <button type="button" className="lens" aria-pressed={near} onClick={() => setNear(!near)}>{near ? 'Zoom out' : 'Zoom in'}</button>
    </div>
  );
}

function Details({ product: p }) {
  const { products, settings } = useShop();
  const { add } = useBag();
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const shirt = useRef(null);
  useTitle(p.name);

  const left = size ? p.left(size) : 99;
  const others = products.filter((x) => x.id !== p.id && !x.soldOut).sort((a, b) => (b.pair === p.pair) - (a.pair === p.pair)).slice(0, 4);
  const colour = p.colour.toLowerCase();

  return (
    <main>
      <div className="pdp">
        <Viewer product={p} shirt={shirt} />
        <div className="pinfo">
          <Link className="text back" to="/shop">Back to the shop</Link>
          <h1>{p.name}</h1>
          <div className="price">{naira(p.price)}</div>
          <p className="deal">{p.pair && `Two for ${naira(settings.deal)}, mixed with any other ${naira(p.price)} piece`}</p>
          <p className="desc">{p.text}</p>
          <div className="lab">Size</div>
          <SizeButtons
            product={p}
            value={size}
            onPick={(s) => {
              setSize(s);
              setError('');
              setQty((n) => Math.min(n, p.left(s)));
            }}
          />
          <p className="low">{size && left < 4 ? `Only ${left} left in ${size}` : ''}</p>
          <div className="buy">
            <div className="qty">
              <button type="button" aria-label="One less" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <output>{qty}</output>
              <button type="button" aria-label="One more" onClick={() => setQty(Math.min(left, qty + 1))}>+</button>
            </div>
            <button
              type="button"
              className="btn"
              disabled={p.soldOut}
              onClick={() => (size ? add(p.id, size, { qty, from: shirt.current.querySelector('img') }) : setError('Choose a size first.'))}
            >
              {p.soldOut ? 'Sold out' : 'Add to bag'}
            </button>
          </div>
          <p className="err" role="status">{error}</p>
          <div className="acc">
            <Fold title="Fabric and fit" open>
              {p.fabric || (p.kind === 'polo' ? 'Knitted, with an open stitch' : '350gsm cotton, heavy enough to hang straight')}. Colour: {colour}. Comes in {p.sizes.join(', ')}.
            </Fold>
            <Fold title="Delivery and payment">Order on WhatsApp from your bag. Pay on delivery anywhere in Lagos. For other states, we agree delivery and payment with you in the chat.</Fold>
            <Fold title="Ask about this one">
              <a href={whatsapp(settings.number, `Hi, I have a question about the ${p.name}`)} target="_blank" rel="noopener">Message us on WhatsApp</a>, {phone(settings.number)}.
            </Fold>
          </div>
        </div>
      </div>
      {p.rear && (
        <section className="both" style={wallOf(p)}>
          <figure><img src={p.front} alt={`${p.name}, front`} loading="lazy" /><figcaption>Front</figcaption></figure>
          <figure><img src={p.rear} alt={`${p.name}, back`} loading="lazy" /><figcaption>Back</figcaption></figure>
        </section>
      )}
      {others.length > 0 && (
        <>
          <div className="shead"><h2>{p.pair ? 'Pair it up' : 'Also on the rail'}</h2></div>
          <div className="wall">{others.map((x) => <Tile key={x.id} product={x} />)}</div>
        </>
      )}
    </main>
  );
}

export default function Product() {
  const { id } = useParams();
  const { find, ready, fresh, error } = useShop();
  const product = find(id);
  if (product) return <Details key={id} product={product} />;
  // a saved copy can be older than this product, so wait for the fresh one before giving up
  if (!ready || (!fresh && !error)) return <main><Waiting /></main>;
  return <NotFound what="That piece isn’t on the rail any more" />;
}
