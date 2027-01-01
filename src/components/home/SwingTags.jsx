import { useInView } from 'motion/react';
import { useRef } from 'react';
import { Cotton, Naira, Sizes, Van } from '../art/TagArt.jsx';

const TAGS = [
  [Cotton, '350gsm cotton', 'Thick, and it hangs straight'],
  [Sizes, 'XL to 3XL', 'Cut for a bigger fit'],
  [Naira, 'Pay on delivery', 'Anywhere in Lagos'],
  [Van, 'Nationwide delivery', 'We send to every state'],
];

/* four tags on cords, strung from the edge of the rail. They sway once when they come into view. */
export default function SwingTags() {
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.3 });
  return (
    <ul className="tags" ref={ref}>
      {TAGS.map(([Art, title, line]) => (
        <li key={title} className={seen ? 'sway' : undefined}>
          <svg className="cord" viewBox="0 0 40 96" aria-hidden="true"><path d="M15 0C15 40 12 66 20 88C28 66 25 40 25 0" fill="none" stroke="#a9813a" strokeWidth="2" /></svg>
          <div className="tag"><Art /><b>{title}</b><span>{line}</span></div>
        </li>
      ))}
    </ul>
  );
}
