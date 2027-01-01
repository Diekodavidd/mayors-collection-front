import { wallOf } from '../../lib/shop.js';

export default function Thumb({ product: p, side = 'front' }) {
  const src = side === 'back' ? p.rear : p.front;
  return <span className="dth" style={wallOf(p)}>{src ? <img src={src} alt="" loading="lazy" /> : <small>No back yet</small>}</span>;
}
