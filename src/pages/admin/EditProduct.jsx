import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import Board from '../../components/admin/Board.jsx';
import Field from '../../components/admin/Field.jsx';
import FixDialog from '../../components/admin/FixDialog.jsx';
import LeaveDialog from '../../components/admin/LeaveDialog.jsx';
import { useDesk } from '../../context/DeskContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import Cutout from '../../lib/cutout.js';
import { digits } from '../../lib/desk.js';
import { DEAL_UNIT, KINDS, SIZES, WALLS } from '../../lib/shop.js';

const percent = (p) => `${Math.round(p * 100)}%`;

/* a wall that suits the shirt, for when she hasn't chosen one */
function suits({ kind, cloth: [r, g, b] }) {
  if (kind === 'black' || (r + g + b) / 3 < 75) return WALLS[6];
  if (kind === 'white') return [WALLS[0], WALLS[3], WALLS[5], WALLS[4]][Math.floor(Math.random() * 4)];
  return r > b + 20 ? WALLS[5] : WALLS[1];
}

/* The cut-out tool is about 48 MB and is fetched once, while the details are being typed. */
function useCutoutTool() {
  const [status, setStatus] = useState('Getting the cut-out tool');
  useEffect(() => {
    let here = true;
    const say = (text) => here && setStatus(text);
    Cutout.load((p) => say(`Getting the cut-out tool, ${percent(p)}`)).then(
      () => say('Cut-out tool ready'),
      () => say('The cut-out tool didn’t load. It will try again when you add a photo.'),
    );
    return () => { here = false; };
  }, []);
  return status;
}

function Form({ product: p }) {
  const { saveProduct } = useDesk();
  const navigate = useNavigate();
  const tool = useCutoutTool();
  const form = useRef(null), dirty = useRef(false), here = useRef(true), working = useRef(false);

  const [d, setD] = useState({
    name: p?.name ?? '',
    price: p ? String(p.price) : '',
    kind: p?.kind ?? 'tee',
    colour: p?.colour ?? '',
    fabric: p?.fabric ?? '',
    text: p?.text ?? '',
    inDeal: p?.inDeal ?? false,
    live: !p?.hidden,
  });
  const [stock, setStock] = useState(() => Object.fromEntries(SIZES.map((s) => [s, p?.stock && s in p.stock ? String(p.stock[s]) : ''])));
  const [wall, setWall] = useState(p ? [p.wall, p.on] : ['#c8bdab', '#141312']);
  const [wallChosen, setWallChosen] = useState(Boolean(p));
  const [shots, setShots] = useState({
    front: p ? { url: p.front, neck: p.neck } : null,
    rear: p?.rear ? { url: p.rear, half: p.bh } : null,
  });
  const [busy, setBusy] = useState({});             // { front: 'Cutting out the shirt' }
  const [errors, setErrors] = useState({});
  const [fixing, setFixing] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    here.current = true;
    return () => { here.current = false; };
  }, []);

  const clear = (...keys) => {
    dirty.current = true;
    setErrors((all) => Object.fromEntries(Object.entries(all).filter(([k]) => !keys.includes(k) && k !== 'form')));
  };
  const typed = (key) => ({
    value: d[key],
    error: errors[key],
    onChange: (e) => {
      setD({ ...d, [key]: e.target.value });
      clear(key);
    },
  });
  const tick = (key) => (
    <input
      type="checkbox"
      checked={d[key]}
      onChange={(e) => {
        setD({ ...d, [key]: e.target.checked });
        clear('price');
      }}
    />
  );

  /* straighten the cut-out and keep it as a picture, ready to upload */
  const bake = async (side, photo, mirrored) => {
    const made = Cutout.finish(photo, { mirrored });
    const blob = await new Promise((done) => made.canvas.toBlob(done, 'image/webp', 0.9));
    setShots((all) => {
      if (all[side]?.url.startsWith('blob:')) URL.revokeObjectURL(all[side].url);
      return { ...all, [side]: { photo, mirrored, blob, url: URL.createObjectURL(blob), neck: made.neck, half: made.half } };
    });
    return made;
  };

  const take = async (side, file) => {
    if (working.current) return setErrors((e) => ({ ...e, [side]: 'One moment, the other photo is still being cut out.' }));
    working.current = true;
    clear(side);
    const say = (text) => here.current && setBusy({ [side]: text });
    say('Getting the cut-out tool ready');
    try {
      await Cutout.load((n) => say(`Getting the cut-out tool ready, ${percent(n)}`));
      say('Cutting out the shirt');
      await new Promise((r) => setTimeout(r, 60));
      const photo = await Cutout.open(file);
      if (!here.current) return undefined;
      const made = await bake(side, photo, false);
      if (side === 'front' && !wallChosen) setWall(suits(made).slice(0, 2));
    } catch (problem) {
      console.warn(problem);
      if (here.current) setErrors((e) => ({ ...e, [side]: /decode|source image/i.test(problem.message) ? 'That file can’t be opened as a photo. Try a JPG or PNG.' : 'The cut-out didn’t work. Check your connection and try the photo again.' }));
    } finally {
      working.current = false;
      if (here.current) setBusy({});
    }
    return undefined;
  };

  const check = () => {
    const bad = {}, price = Number(digits(d.price));
    if (!shots.front) bad.front = 'Add a photo of the front.';
    if (!shots.rear && !p) bad.rear = 'Add a photo of the back.';
    if (d.name.trim().length < 2) bad.name = 'Give it a name';
    if (!price) bad.price = 'Enter the price, like 15000';
    else if (d.inDeal && price !== DEAL_UNIT) bad.price = `The two-tee deal needs a price of ${DEAL_UNIT}`;
    if (!d.colour.trim()) bad.colour = 'Say what colour it is';
    if (!d.text.trim()) bad.text = 'Add a line about the design';
    if (SIZES.every((s) => stock[s] === '') && !(p && !p.stock)) bad.stock = 'Enter how many you have in at least one size.';
    return bad;
  };

  const save = async (e) => {
    e.preventDefault();
    if (working.current) return setErrors({ form: 'Wait for the photo to finish.' });
    const bad = check();
    if (Object.keys(bad).length) {
      setErrors({ ...bad, form: 'A few things are missing. They’re marked above.' });
      requestAnimationFrame(() => form.current.querySelector('[aria-invalid], .err:not(:empty)')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return undefined;
    }
    setSaving(true);
    setErrors({});
    const body = new FormData();
    body.append('data', JSON.stringify({ ...d, price: Number(digits(d.price)), hidden: !d.live, wall: wall[0], on: wall[1], stock, neck: shots.front.neck, bh: shots.rear?.half ?? 0 }));
    for (const side of ['front', 'rear']) if (shots[side]?.blob) body.append(side, shots[side].blob, `${side}.webp`);
    try {
      const { id, name, hidden } = await saveProduct(p?.id, body);
      dirty.current = false;
      navigate('/admin/products', { state: { saved: { id, name, hidden } } });
    } catch (problem) {
      setErrors({ ...problem.fields, form: `${problem.message} Your details are still here.` });
      setSaving(false);
    }
    return undefined;
  };

  return (
    <>
      <div className="dtop"><div><Link className="text" to="/admin/products">All products</Link><h1>{p ? 'Edit product' : 'New product'}</h1></div></div>
      <form className="dform" ref={form} onSubmit={save} noValidate>
        <section>
          <h2>Photos</h2>
          <p className="tip">One photo of the front and one of the back. Lay the shirt flat or hang it on a plain wall, get all of it in the picture, and keep hands out if you can. We cut it out and hang it up for you.</p>
          <p className="ready" role="status">{tool}</p>
          <div className="shots">
            {['front', 'rear'].map((side) => (
              <Board key={side} side={side} shot={shots[side]} wall={wall} busy={busy[side]} error={errors[side]} onFile={(file) => take(side, file)} onFix={() => setFixing(side)} />
            ))}
          </div>
          <div className="lab">Wall colour</div>
          <div className="walls">
            {WALLS.map(([colour, on, name]) => (
              <button
                key={colour}
                type="button"
                style={{ background: colour }}
                aria-label={name}
                title={name}
                aria-pressed={colour === wall[0]}
                onClick={() => {
                  setWall([colour, on]);
                  setWallChosen(true);
                  dirty.current = true;
                }}
              />
            ))}
          </div>
        </section>
        <section>
          <h2>Details</h2>
          <Field label="Name" placeholder="What the print says works well" maxLength={60} {...typed('name')} />
          <div className="two">
            <Field label="Price in naira" inputMode="numeric" placeholder="15000" {...typed('price')} />
            <Field label="Type" as="select" {...typed('kind')}>{Object.entries(KINDS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}</Field>
          </div>
          <div className="two">
            <Field label="Colour" placeholder="Black" maxLength={24} {...typed('colour')} />
            <Field label="Fabric (optional)" placeholder="350gsm cotton" maxLength={80} {...typed('fabric')} />
          </div>
          <Field label="Description" as="textarea" rows={3} maxLength={240} placeholder="One or two lines on the design, front and back" {...typed('text')} />
          <div className="lab">How many of each size?</div>
          <p className="tip">Leave a size empty if you don’t sell it. Put 0 when it’s sold out.</p>
          <div className="stock">
            {SIZES.map((s) => (
              <label key={s}>
                {s}
                <input
                  inputMode="numeric"
                  placeholder="-"
                  value={stock[s]}
                  onChange={(e) => {
                    setStock({ ...stock, [s]: digits(e.target.value).slice(0, 4) });
                    clear('stock');
                  }}
                />
              </label>
            ))}
          </div>
          <p className="err">{errors.stock}</p>
          <label className="tick">{tick('inDeal')} Part of the two-tee deal (price must be {DEAL_UNIT})</label>
          <label className="tick">{tick('live')} Show it in the shop</label>
        </section>
        <div className="dsave">
          <p className="err" role="alert">{errors.form}</p>
          <Link className="btn line" to="/admin/products">Cancel</Link>
          <button className="btn" disabled={saving}>{saving ? 'Saving…' : p ? 'Save changes' : 'Put it in the shop'}</button>
        </div>
      </form>
      <FixDialog
        shot={fixing && shots[fixing]}
        onClose={() => setFixing(null)}
        onUse={async (photo, mirrored) => {
          await bake(fixing, photo, mirrored);
          setFixing(null);
          dirty.current = true;
        }}
      />
      <LeaveDialog dirty={dirty} />
    </>
  );
}

export default function EditProduct() {
  const { id } = useParams();
  const { find } = useDesk();
  const product = id && find(id);
  useTitle(id ? 'Edit product' : 'New product');
  if (id && !product) {
    return (
      <div className="desk-wait">
        <h1>That product is gone</h1>
        <p>It may have been deleted on another device.</p>
        <Link className="btn" to="/admin/products">All products</Link>
      </div>
    );
  }
  return <Form key={id ?? 'new'} product={product || undefined} />;
}
