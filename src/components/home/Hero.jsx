import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';
import { Link, useNavigate } from 'react-router';
import { Parallax } from 'react-scroll-parallax';
import { useBag } from '../../context/BagContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { useWall } from '../../context/WallContext.jsx';
import { useTurn } from '../../hooks/useTurn.js';
import { Rail } from '../../lib/rail.js';
import { naira, pickSize, wallOf } from '../../lib/shop.js';
import HangingShirt from '../HangingShirt.jsx';
import SizeButtons from '../SizeButtons.jsx';
import TurnIcon from '../TurnIcon.jsx';

export default function Hero() {
  const { products, settings } = useShop();
  const { add } = useBag();
  const { setWall } = useWall();
  const navigate = useNavigate();
  const calm = useReducedMotion();

  const onRail = useMemo(() => {
    const inStock = products.filter((p) => !p.soldOut).slice(0, 12);
    return inStock.length < 3 ? products.slice(0, 12) : inStock;
  }, [products]);
  // enough hangers to fill the widest screen, going round and round
  const hangers = useMemo(() => Array(Math.max(2, Math.ceil(14 / onRail.length))).fill(onRail).flat(), [onRail]);
  const ids = onRail.map((p) => p.id).join();

  const hero = useRef(null), stage = useRef(null), rail = useRef(null), at = useRef(0);
  const [now, setNow] = useState(0);
  const [turned, setTurned] = useState(null);     // the hanger that is showing its back
  const [size, setSize] = useState('2XL');
  const [inView, setInView] = useState(true);
  const p = onRail[now] ?? onRail[0];

  useEffect(() => {
    const r = new Rail({
      hero: hero.current,
      stage: stage.current,
      hangers: [...stage.current.children],
      count: onRail.length,
      start: Math.min(at.current, onRail.length - 1),
      calm,
      onFront: (i) => {
        setNow(i);
        setTurned(null);
      },
      onTap: (i) => navigate(`/product/${onRail[i].id}`),
    });
    rail.current = r;
    return () => {
      at.current = r.resting();                     // if the rail is rebuilt, it stays on the same shirt
      r.destroy();
    };
  }, [ids, calm]); // eslint-disable-line react-hooks/exhaustive-deps

  // paint the header while the rail is behind it
  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: '-120px 0px 0px 0px' });
    seen.observe(hero.current);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    setWall(inView ? { wall: p.wall, on: p.on } : null);
  }, [inView, p.wall, p.on, setWall]);
  useEffect(() => () => setWall(null), [setWall]);

  const turn = useTurn(
    (angle, i) => rail.current?.setTurn(i, angle),
    (i) => setTurned((t) => (t === i ? null : i)),
  );
  const chosen = pickSize(p, size);

  return (
    <section className="hero" ref={hero} style={wallOf(p)} aria-roledescription="carousel" aria-label="The rail">
      <div className="bar" />
      <div className="stage" ref={stage}>
        {hangers.map((h, i) => (
          <div className="hang" key={`${h.id}-${i}`}><HangingShirt product={h} side={turned === i ? 'back' : 'front'} /></div>
        ))}
      </div>
      <Parallax className="htitle" speed={-6} disabled={calm}>
        <motion.h1 initial={{ x: -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}>
          Heavy tees, big sizes
        </motion.h1>
      </Parallax>
      <div className="hinfo">
        <div aria-live="polite">
          <h2>{p.name}</h2>
          <div className="pl"><span className="price">{naira(p.price)}</span><span className="deal">{p.pair ? `Two for ${naira(settings.deal)}` : p.colour}</span></div>
        </div>
        <SizeButtons product={p} value={chosen} onPick={setSize} />
        <div className="hact">
          <button type="button" className="btn" disabled={!chosen} onClick={() => add(p.id, chosen, { from: stage.current.children[rail.current.front()].querySelector('img') })}>
            {chosen ? 'Add to bag' : 'Sold out'}
          </button>
          {p.rear && <button type="button" className="btn line" onClick={() => turn(rail.current.front())}><TurnIcon />{turned === null ? 'See the back' : 'See the front'}</button>}
          <Link className="text" to={`/product/${p.id}`}>Details</Link>
        </div>
      </div>
      <div className="arrows">
        <button type="button" aria-label="Previous on the rail" onClick={() => rail.current.go(-1)}><LuChevronLeft /></button>
        <button type="button" aria-label="Next on the rail" onClick={() => rail.current.go(1)}><LuChevronRight /></button>
      </div>
    </section>
  );
}
