import { motion } from 'motion/react';

/* the full name, hung by the hook in its M */
export const Logo = () => (
  <svg viewBox="-4 12 675 244"><use href="#logo" /></svg>
);

export const SwingingLogo = () => (
  <motion.svg
    viewBox="-4 12 675 244"
    style={{ originX: 0.12, originY: 0.1 }}
    initial={{ rotate: -7, y: -14 }}
    animate={{ rotate: 0, y: 0 }}
    transition={{ type: 'spring', stiffness: 170, damping: 7 }}
  >
    <use href="#logo" />
  </motion.svg>
);
