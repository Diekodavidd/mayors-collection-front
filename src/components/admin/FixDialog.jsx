import { useEffect, useRef, useState } from 'react';
import Cutout from '../../lib/cutout.js';
import Dialog from '../Dialog.jsx';

const TOOLS = {
  add: ['Add', 'Tap any part of the shirt that’s covered in pink.'],
  remove: ['Remove', 'Tap anything that isn’t shirt, like a hand or the hanger.'],
  dots: ['Straighten', 'Drag the dots to the two sides and the bottom of the collar, the shoulders, and the corners of the hem.'],
};
const OUTLINE = ['cl', 'sl', 'hl', 'hr', 'sr', 'cr', 'cb'];

/* everything that isn't shirt, in see-through pink */
function shade({ mask, W, H }) {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'), image = g.createImageData(W, H);
  for (let i = 0; i < mask.length; i++) if (!mask[i]) image.data.set([226, 60, 130, 165], i * 4);
  g.putImageData(image, 0, 0);
  return c;
}

function Fixer({ shot, onUse, onClose }) {
  const { photo } = shot;
  const canvas = useRef(null), held = useRef(null), history = useRef([]), busy = useRef(false);
  const [work, setWork] = useState(() => ({ taps: photo.taps, mask: photo.mask, dots: photo.dots }));
  const [pink, setPink] = useState(() => shade(photo));
  const [tool, setTool] = useState('add');
  const [mirrored, setMirrored] = useState(Boolean(shot.mirrored));
  const [wait, setWait] = useState('');
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const seen = new ResizeObserver(() => setWidth(canvas.current?.clientWidth ?? 0));
    seen.observe(canvas.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    const g = canvas.current.getContext('2d'), k = photo.W / width;
    const dot = ([x, y], r, fill) => {
      g.beginPath();
      g.arc(x, y, r * k, 0, 7);
      g.fillStyle = fill;
      g.fill();
    };
    g.drawImage(photo.canvas, 0, 0);
    g.drawImage(pink, 0, 0);
    if (tool === 'dots') {
      g.lineWidth = 2 * k;
      g.strokeStyle = '#fff';
      g.beginPath();
      OUTLINE.forEach((n, i) => g[i ? 'lineTo' : 'moveTo'](...work.dots[n]));
      g.closePath();
      g.stroke();
      for (const p of Object.values(work.dots)) {
        dot(p, 11, '#fff');
        dot(p, 6, '#141312');
      }
    } else {
      for (const [x, y, keep] of work.taps.slice(photo.auto)) {
        dot([x, y], 8, keep ? '#141312' : '#fff');
        dot([x, y], 6, keep ? '#fff' : '#141312');
      }
    }
  }, [width, work, pink, tool, photo]);

  const at = (e) => {
    const r = canvas.current.getBoundingClientRect(), k = photo.W / r.width;
    return [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
  };
  const show = (next) => {
    setWork({ taps: next.taps, mask: next.mask, dots: next.dots });
    setPink(shade(next));
  };

  const down = async (e) => {
    const [x, y] = at(e);
    if (tool === 'dots') {
      const near = Object.entries(work.dots).map(([n, p]) => [Math.hypot(p[0] - x, p[1] - y), n]).sort((a, b) => a[0] - b[0])[0];
      if (near[0] < (60 * photo.W) / width) {
        held.current = near[1];
        canvas.current.setPointerCapture(e.pointerId);
      }
      return;
    }
    if (busy.current) return;
    busy.current = true;
    history.current.push(work);
    const next = { ...photo, taps: [...work.taps, [x, y, tool === 'add' ? 1 : 0]] };
    setWork({ ...work, taps: next.taps });
    setWait('Looking again…');
    await new Promise((r) => setTimeout(r, 20));      // let the dot appear before the heavy part
    try {
      await Cutout.segment(next);
      next.dots = Cutout.find(next);
      show(next);
    } catch {
      setWork(history.current.pop());
    }
    setWait('');
    busy.current = false;
  };
  const undo = () => {
    if (busy.current || !history.current.length) return;
    show({ ...photo, ...history.current.pop() });
  };
  const use = async () => {
    if (busy.current) return;
    setWait('Working…');
    await new Promise((r) => setTimeout(r, 30));
    await onUse({ ...photo, ...work }, mirrored);
  };

  return (
    <>
      <div className="dh"><h2>Fix the cut-out</h2><button type="button" className="text" onClick={onClose}>Cancel</button></div>
      <div className="fx">
        <canvas
          ref={canvas}
          width={photo.W}
          height={photo.H}
          style={{ opacity: wait ? 0.7 : 1 }}
          onPointerDown={down}
          onPointerMove={(e) => {
            if (!held.current) return;
            const p = at(e);
            setWork((w) => ({ ...w, dots: { ...w.dots, [held.current]: p } }));
          }}
          onPointerUp={() => { held.current = null; }}
          onPointerCancel={() => { held.current = null; }}
        />
        <div className="fside">
          <div className="tabs" role="group" aria-label="Tool">
            {Object.entries(TOOLS).map(([key, [name]]) => <button key={key} type="button" aria-pressed={key === tool} onClick={() => setTool(key)}>{name}</button>)}
          </div>
          <p>{TOOLS[tool][1]}</p>
          <button type="button" className="btn line" onClick={undo}>Undo</button>
          <label className="tick"><input type="checkbox" checked={mirrored} onChange={(e) => setMirrored(e.target.checked)} /> The writing is backwards, flip it</label>
          <button type="button" className="btn" disabled={Boolean(wait)} onClick={use}>{wait || 'Use this'}</button>
        </div>
      </div>
    </>
  );
}

export default function FixDialog({ shot, onUse, onClose }) {
  return <Dialog className="fixer" aria-label="Fix the cut-out" open={Boolean(shot)} onClose={onClose}>{shot && <Fixer shot={shot} onUse={onUse} onClose={onClose} />}</Dialog>;
}
