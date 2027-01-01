import { motion } from 'motion/react';
import { useState } from 'react';
import { useBag } from '../../context/BagContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { DEAL_UNIT, naira, pickSize, wallOf } from '../../lib/shop.js';
import SizeButtons from '../SizeButtons.jsx';

/* choose two tees and add them together at the two-tee price */
export default function PairBuilder() {
  const { products, settings } = useShop();
  const { add } = useBag();
  const inDeal = products.filter((p) => p.pair && !p.soldOut);
  const [slots, setSlots] = useState([{ size: '2XL' }, { size: '2XL' }]);
  const [next, setNext] = useState(0);            // the slot the next pick goes into
  if (inDeal.length < 2) return null;

  // start with two that look different from each other
  const first = [inDeal[0], inDeal.find((p) => p.colour !== inDeal[0].colour) ?? inDeal[1]];
  const filled = slots.map((s, i) => {
    const product = inDeal.find((p) => p.id === s.id) ?? first[i];
    return { product, size: pickSize(product, s.size) };
  });
  const put = (i, change) => setSlots(filled.map((s, k) => ({ id: s.product.id, size: slots[k].size, ...(k === i ? change : null) })));

  return (
    <section className="pair" id="pair">
      <div>
        <h2>Any two for {naira(settings.deal)}</h2>
        <p>Some of our 350gsm tees are {naira(DEAL_UNIT)} each. Take two together and the pair drops to {naira(settings.deal)}. Two of the same is fine.</p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            add(filled[0].product.id, filled[0].size, { show: false });
            add(filled[1].product.id, filled[1].size);
          }}
        >
          Add both for {naira(settings.deal)}
        </button>
      </div>
      <div>
        <div className="slots">
          {filled.map(({ product: p, size }, i) => (
            <div className="slot" key={i} style={wallOf(p)}>
              <motion.img
                key={p.id}
                src={p.front}
                alt=""
                initial={{ y: -70, rotate: 6, opacity: 0 }}
                whileInView={{ y: 0, rotate: 0, opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ type: 'spring', stiffness: 260, damping: 15, delay: slots[i].id ? 0 : i * 0.15 }}
              />
              <h3>{p.name}</h3>
              <SizeButtons product={p} value={size} onPick={(s) => put(i, { size: s })} label={`Size for ${p.name}`} />
            </div>
          ))}
        </div>
        <div className="picks" role="group" aria-label="Choose your two tees">
          {inDeal.map((p) => (
            <button
              key={p.id}
              type="button"
              style={wallOf(p)}
              aria-pressed={filled.some((s) => s.product.id === p.id)}
              aria-label={`${p.name}, ${p.colour.toLowerCase()}`}
              onClick={() => {
                put(next, { id: p.id });
                setNext(1 - next);
              }}
            >
              <img src={p.front} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
