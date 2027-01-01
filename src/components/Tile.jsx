import { motion, useMotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { LuPlus } from 'react-icons/lu';
import { Link } from 'react-router';
import { useBag } from '../context/BagContext.jsx';
import { useShop } from '../context/ShopContext.jsx';
import { useTurn } from '../hooks/useTurn.js';
import { naira, wallOf } from '../lib/shop.js';
import TurnIcon from './TurnIcon.jsx';

const fall = (i) => ({
  initial: { y: -60, opacity: 0 },
  whileInView: { y: 0, opacity: 1 },
  viewport: { once: true, amount: 0.1 },
  transition: { type: 'spring', stiffness: 170, damping: 15, delay: (i % 4) * 0.07 },
});

/* One product on the wall. `drop` is its place in the row when it should fall onto the wall. */
export default function Tile({ product: p, drop }) {
  const { settings } = useShop();
  const { add } = useBag();
  const [back, setBack] = useState(false);
  const [picking, setPicking] = useState(false);
  const img = useRef(null), sizes = useRef(null);
  const angle = useMotionValue(0);
  const turn = useTurn((v) => angle.set(v), () => setBack((b) => !b));

  useEffect(() => {
    if (picking) sizes.current?.querySelector('button:not(:disabled)')?.focus();
  }, [picking]);

  return (
    <article className={`tile${p.soldOut ? ' gone' : ''}${back ? ' rev' : ''}`} style={wallOf(p)}>
      <Link to={`/product/${p.id}`}>
        <motion.div {...(drop === undefined ? {} : fall(drop))}>
          <motion.img
            ref={img}
            src={back ? p.rear : p.front}
            alt={`${p.name}, ${p.colour.toLowerCase()}`}
            loading="lazy"
            style={{ rotateY: angle, transformPerspective: 900 }}
          />
        </motion.div>
        <div className="nm">
          <h3>{p.name}</h3>
          <span className="price">{naira(p.price)}</span>
        </div>
      </Link>
      {p.rear && (
        <button type="button" className="flip" onClick={() => turn()} aria-label={`See the ${back ? 'front' : 'back'} of ${p.name}`}><TurnIcon /></button>
      )}
      <div className="row">
        {p.soldOut && <span>Sold out</span>}
        {!p.soldOut && !picking && (
          <>
            <span>{p.pair ? `Two for ${naira(settings.deal)}` : ''}</span>
            <button type="button" className="add" onClick={() => setPicking(true)} aria-label={`Quick add ${p.name}`}><LuPlus /></button>
          </>
        )}
        {!p.soldOut && picking && (
          <div className="sizes" role="group" aria-label="Choose a size to add" ref={sizes}>
            {p.sizes.map((s) => (
              <button
                key={s}
                type="button"
                disabled={!p.left(s)}
                onClick={() => {
                  add(p.id, s, { from: img.current });
                  setPicking(false);
                }}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
