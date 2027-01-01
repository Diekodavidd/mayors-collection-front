import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useRef, useState } from 'react';
import { WAYS } from '../../lib/words.js';
import { Bike, Door } from '../art/Ride.jsx';

const STOPS = [0.03, 0.36, 0.7];                   // where on the road each step lights up

/* the rider crosses the road as you scroll, lighting up each step as he passes */
export default function Delivery() {
  const calm = useReducedMotion();
  const [where, setWhere] = useState('lagos');
  const [reached, setReached] = useState(calm ? 3 : 0);
  const road = useRef(null);
  const ride = useMotionValue(calm ? 1 : 0.03);
  const { scrollYProgress } = useScroll({ target: road, offset: ['start end', 'start 0.25'] });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!calm && !ride.isAnimating()) ride.set(Math.min(1, Math.max(0.03, v * 1.25)));
  });
  useMotionValueEvent(ride, 'change', (v) => setReached(STOPS.filter((s) => v >= s).length));

  const choose = (key) => {
    setWhere(key);
    if (calm) return;
    ride.set(0.03);
    animate(ride, 1, { duration: 2.6, ease: [0.45, 0, 0.2, 1] });
  };
  const way = WAYS[where];

  return (
    <section className="way" id="help">
      <div className="whead">
        <h2>Getting it to you</h2>
        <div className="tabs" role="group" aria-label="Where are you?">
          {Object.entries(WAYS).map(([key, { tab }]) => (
            <button key={key} type="button" aria-pressed={key === where} onClick={() => choose(key)}>{tab}</button>
          ))}
        </div>
      </div>
      <p className="promise" aria-live="polite">{way.promise}</p>
      <motion.div className="road" ref={road} style={{ '--p': ride }}>
        <div className="tar"><i /></div>
        <div className="bike"><Bike /></div>
        <Door />
      </motion.div>
      <ol className="steps">
        {way.steps.map(([title, line], i) => (
          <motion.li
            key={`${where} ${i}`}
            className={i < reached ? 'on' : undefined}
            initial={{ y: 18 }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 18, delay: i * 0.12 }}
          >
            <h3>{title}</h3>
            <p>{line}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}
