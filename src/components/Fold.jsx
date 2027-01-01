import { motion } from 'motion/react';
import { useState } from 'react';

/* a question that opens to show its answer */
export default function Fold({ title, children, open: first = false }) {
  const [open, setOpen] = useState(first);
  return (
    <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{title}</summary>
      <motion.p initial={false} animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>{children}</motion.p>
    </details>
  );
}
