import { memo, useId } from 'react';

/* The hanger, drawn 760 wide like the photos. The top of the pole is y=18 and the photo starts at y=122.
   From the front, the arms go down inside the collar, behind the front of the neck traced in product.neck.
   From behind, the collar covers the arms and only the crest shows. */
const TOP = 122, CREST = 112;
const WIRE = ['M380 110V80C380 62 398 64 398 46V33.5', 'M398 18C398 3 362 3 362 18V47'];

const Hook = ({ x, behind }) => (
  <g transform={`translate(${x - 380} 0)`}>
    <g fill="none" transform={behind ? 'matrix(-1 0 0 1 760 0)' : undefined}>
      {WIRE.map((d) => <path key={`a${d}`} d={d} stroke="#55575a" strokeWidth="9" />)}
      {WIRE.map((d) => <path key={`b${d}`} d={d} stroke="url(#steel)" strokeWidth="5.5" />)}
      <circle cx="362" cy="48" r="5.5" fill="#b9bbbe" stroke="#55575a" strokeWidth="1.5" />
    </g>
    <path d="M372 103h16l3 11h-22Z" fill="#8f9194" stroke="#55575a" strokeWidth="1.5" />
  </g>
);

const Grain = ({ l, r, c, h, y }) => (
  <>
    <path d={`M${l + h * 0.2} ${y + 2}C${l + h * 0.55} ${y - 22} ${c - h * 0.2} ${CREST + 13} ${c} ${CREST + 13}S${r - h * 0.55} ${y - 22} ${r - h * 0.2} ${y + 2}`} fill="none" stroke="#b98a4f" strokeWidth="1.5" opacity=".6" />
    <path d={`M${l + h * 0.12} ${y - 9}C${l + h * 0.46} ${y - 32} ${c - h * 0.3} ${CREST + 3.5} ${c} ${CREST + 3.5}S${r - h * 0.46} ${y - 32} ${r - h * 0.12} ${y - 9}`} fill="none" stroke="#fbe9c8" strokeWidth="2.5" opacity=".8" />
  </>
);

function Hanger({ neck, bh, behind = false }) {
  const id = useId();
  const points = neck.map(([x, y]) => [x, y + TOP]);
  const first = points[0], last = points.at(-1), half = (last[0] - first[0]) / 2;

  const h = behind ? Math.min(bh || 74, half) : half;
  const c = behind ? 380 : (first[0] + last[0]) / 2;
  const y = behind ? 49 + TOP : (first[1] + last[1]) / 2;
  const l = c - h, r = c + h;

  const over = `M${l - 26} ${y + 24}L${l - 2} ${y + 1}C${l + h * 0.36} ${y - 29} ${c - h * 0.34} ${CREST} ${c} ${CREST}S${r - h * 0.36} ${y - 29} ${r + 2} ${y + 1}L${r + 26} ${y + 24}`;
  const wood = behind
    ? `${over}V${y + 40}H${l - 26}Z`
    : `${over}L${r - 2} ${y + 62}C${r - h * 0.36} ${y + 22} ${c + h * 0.36} ${CREST + 41} ${c} ${CREST + 41}S${l + h * 0.36} ${y + 22} ${l + 2} ${y + 62}Z`;

  if (behind) {
    return (
      <svg viewBox="0 0 760 300" aria-hidden="true">
        <Hook x={c} behind />
        <path d={wood} fill="url(#wood)" />
        <Grain {...{ l, r, c, h, y }} />
        <path d={`M${l - 4} ${y + 1}Q${c} ${y + 9} ${r + 4} ${y + 1}V${y + 40}H${l - 4}Z`} fill="#3a2208" opacity=".28" />
      </svg>
    );
  }

  const curve = points.slice(1, -1).map((p, i, mid) => {
    const end = i < mid.length - 1 ? [(p[0] + mid[i + 1][0]) / 2, (p[1] + mid[i + 1][1]) / 2] : last;
    return `Q${p} ${end}`;
  }).join('');
  const rim = `M${first}${curve}`;
  return (
    <svg viewBox="0 0 760 300" aria-hidden="true">
      <defs>
        <clipPath id={`neck${id}`}><path d={`${rim}L${last[0] + 3} ${last[1] - 3}V0H${first[0] - 3}V${first[1] - 3}Z`} /></clipPath>
        <clipPath id={`wood${id}`}><path d={wood} /></clipPath>
      </defs>
      <Hook x={c} />
      <g clipPath={`url(#neck${id})`}>
        <path d={wood} fill="url(#wood)" />
        <Grain {...{ l, r, c, h, y }} />
        <g clipPath={`url(#wood${id})`}><path d={rim} fill="none" stroke="#3a2208" strokeWidth="18" opacity=".38" /></g>
      </g>
    </svg>
  );
}

export default memo(Hanger);
