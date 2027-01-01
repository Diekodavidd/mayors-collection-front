import { useReducedMotion } from 'motion/react';
import { Parallax } from 'react-scroll-parallax';
import { useShop } from '../../context/ShopContext.jsx';
import { whatsapp } from '../../lib/shop.js';

/* each photo is a little taller than its frame and drifts at its own speed as the page moves */
function Look({ name, src, alt, drift }) {
  const calm = useReducedMotion();
  return (
    <figure className={name}>
      <Parallax className="drift" translateY={[-drift, drift]} disabled={calm}>
        <img src={src} alt={alt} loading="lazy" />
      </Parallax>
    </figure>
  );
}

export default function FreakStyle() {
  const { settings } = useShop();
  if (!settings.freak) return null;
  return (
    <section className="floor" id="floor">
      <Look name="tall" drift={5} src="/img/look-white.webp" alt="White Freak Style tee seen from behind, in front of a clothes shelf" />
      <div className="copy">
        <h2>Freak Style, back print</h2>
        <p>White, maroon and charcoal. This one isn’t online yet, so message us for the price and your size.</p>
        <a className="btn line" href={whatsapp(settings.number, 'Hi, is the Freak Style tee available?')} target="_blank" rel="noopener">Ask on WhatsApp</a>
      </div>
      <Look name="two" drift={6} src="/img/look-maroon.webp" alt="Maroon Freak Style tee seen from behind" />
      <Look name="two" drift={9} src="/img/look-charcoal.webp" alt="Charcoal Freak Style tee with pink script, seen from behind" />
    </section>
  );
}
