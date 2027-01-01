/* The delivery rider and the door he is heading for. */
export const Bike = () => (
  <svg viewBox="0 0 168 112" aria-hidden="true">
    <g fill="none" stroke="#141312" strokeWidth="5">
      <g className="wheel">
        <circle cx="34" cy="88" r="19"/>
        <path d="M34 69v38M15 88h38" strokeWidth="2"/>
      </g>
      <g className="wheel">
        <circle cx="134" cy="88" r="19"/>
        <path d="M134 69v38M115 88h38" strokeWidth="2"/>
      </g>
    </g>
    <path d="M34 88L52 66H92L104 84H124L116 46" fill="none" stroke="#141312" strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M110 42h18M134 88L117 48" stroke="#141312" strokeWidth="5" strokeLinecap="round"/>
    <path d="M44 62h48c6 0 8 6 4 9H50c-7 0-10-5-6-9Z" fill="#141312"/>
    <rect x="6" y="20" width="46" height="42" rx="3" fill="#fff" stroke="#141312" strokeWidth="3"/>
    <g transform="translate(13 22) scale(.19)" color="#141312">
      <use href="#mark"/>
    </g>
    <path d="M70 62L74 30" stroke="#5b5751" strokeWidth="19" strokeLinecap="round"/>
    <path d="M72 62L94 66L96 84" fill="none" stroke="#2b2927" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M76 32L94 46L112 42" fill="none" stroke="#5b5751" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
    <circle cx="79" cy="13" r="12" fill="#8a2e27"/>
    <path d="M80 9h12v8H81Z" fill="#141312"/>
  </svg>
);

export const Door = () => (
  <svg className="door" viewBox="0 0 70 96" aria-hidden="true">
    <path d="M3 93V34L35 6l32 28v59Z" fill="#fff" stroke="#141312" strokeWidth="4" strokeLinejoin="round"/>
    <path d="M23 93V50h24v43" fill="#8a2e27" stroke="#141312" strokeWidth="4"/>
    <circle cx="41" cy="73" r="2.5" fill="#fff"/>
  </svg>
);
