import { motion } from 'motion/react';
import { useBag } from '../context/BagContext.jsx';

/* a copy of the shirt that flies from where it was tapped into the bag */
export default function FlyToBag() {
  const { flights, landed } = useBag();
  return flights.map((flight) => {
    const from = flight.box, to = document.getElementById('openbag').getBoundingClientRect();
    const x = to.left + to.width / 2 - from.width / 2, y = to.top + to.height / 2 - from.height / 2;
    return (
      <motion.img
        key={flight.key}
        className="fly"
        src={flight.src}
        alt=""
        style={{ width: from.width }}
        initial={{ x: from.left, y: from.top, scale: 1, rotate: 0 }}
        animate={{ x, y, scale: 0.06, rotate: 14 }}
        transition={{ duration: 0.62, ease: [0.5, 0, 0.3, 1] }}
        onAnimationComplete={() => landed(flight)}
      />
    );
  });
}
