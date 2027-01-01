import { LuShirt } from 'react-icons/lu';
import { NECK } from '../../lib/shop.js';
import HangingShirt from '../HangingShirt.jsx';

/* One side of the product: a place to drop a photo, then the shirt cut out and hung up. */
export default function Board({ side, shot, wall, busy, error, onFile, onFix }) {
  const name = side === 'front' ? 'front' : 'back';
  const input = `photo-${side}`;
  const product = shot && { front: shot.url, rear: shot.url, neck: shot.neck ?? NECK, bh: shot.half };

  return (
    <div className="shot">
      <div
        className="board"
        style={{ background: wall[0], color: wall[1] }}
        onDragOver={(e) => {
          e.preventDefault();
          e.currentTarget.classList.add('over');
        }}
        onDragLeave={(e) => e.currentTarget.classList.remove('over')}
        onDrop={(e) => {
          e.preventDefault();
          e.currentTarget.classList.remove('over');
          if (e.dataTransfer.files[0]) onFile(e.dataTransfer.files[0]);
        }}
      >
        {busy && <div className="work"><div className="spin" /><p role="status">{busy}</p></div>}
        {!busy && !shot && <label className="empty-b" htmlFor={input}><LuShirt />Add the {name}</label>}
        {!busy && shot && <><div className="bar" /><div className="hang"><HangingShirt product={product} side={name} /></div></>}
      </div>
      <div className="under">
        <b>{side === 'front' ? 'Front' : 'Back'}</b>
        <label className="text pickf">
          {shot ? 'Change photo' : 'Choose photo'}
          <input
            type="file"
            id={input}
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              e.target.value = '';
              if (file) onFile(file);
            }}
          />
        </label>
        {shot?.photo && !busy && <button type="button" className="text" onClick={onFix}>Fix the cut-out</button>}
      </div>
      <p className="err" role="status">{error}</p>
    </div>
  );
}
