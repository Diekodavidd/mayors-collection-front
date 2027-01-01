/* The line drawings on the four swing tags under the rail. */
const Drawing = ({ box, children }) => (
  <svg viewBox={box} aria-hidden="true">
    <g fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
      {children}
    </g>
  </svg>
);

export const Cotton = () => (
  <Drawing box="33 0 190 108">
    <path d="M34 80H150a11 11 0 0 1 0 22H34a11 11 0 0 0 0-22Z" fill="var(--tag)"/>
    <path d="M52 91H146" opacity=".5" strokeDasharray="5 6"/>
    <path d="M34 58H150a11 11 0 0 1 0 22H34a11 11 0 0 0 0-22Z" fill="var(--tag)"/>
    <path d="M52 69H146" opacity=".5" strokeDasharray="5 6"/>
    <path d="M34 36H150a11 11 0 0 1 0 22H34a11 11 0 0 0 0-22Z" fill="var(--tag)"/>
    <path d="M52 47H146" opacity=".5" strokeDasharray="5 6"/>
    <path d="M34 14H150a11 11 0 0 1 0 22H34a11 11 0 0 0 0-22Z" fill="var(--tag)"/>
    <path d="M52 25H146" opacity=".5" strokeDasharray="5 6"/>
  </Drawing>
);

export const Sizes = () => (
  <Drawing box="2 0 190 108">
    <path transform="translate(133 58) scale(1.5)" d="M-17-26-36-15-29 2-20-3V30H20V-3L29 2 36-15 17-26C11-18-11-18-17-26Z" fill="var(--tag)" vectorEffect="non-scaling-stroke"/>
    <path transform="translate(85 67) scale(1.2)" d="M-17-26-36-15-29 2-20-3V30H20V-3L29 2 36-15 17-26C11-18-11-18-17-26Z" fill="var(--tag)" vectorEffect="non-scaling-stroke"/>
    <path transform="translate(40 76) scale(0.9)" d="M-17-26-36-15-29 2-20-3V30H20V-3L29 2 36-15 17-26C11-18-11-18-17-26Z" fill="var(--tag)" vectorEffect="non-scaling-stroke"/>
  </Drawing>
);

export const Naira = () => (
  <Drawing box="37 0 190 108">
    <rect x="50" y="18" width="112" height="60" fill="var(--tag)" transform="rotate(-7 106 48)"/>
    <rect x="38" y="36" width="112" height="60" fill="var(--tag)"/>
    <circle cx="94" cy="66" r="18"/>
    <path d="M87 75V57L101 75V57M83 63.5H105M83 69H105" strokeWidth="2"/>
    <path d="M50 48h6M132 84h6"/>
  </Drawing>
);

export const Van = () => (
  <Drawing box="5 0 190 108">
    <path d="M20 88H176" opacity=".5" strokeDasharray="5 7"/>
    <path d="M42 30H112V82H42Z" fill="var(--tag)"/>
    <path d="M112 46H136L154 64V82H112Z" fill="var(--tag)"/>
    <path d="M122 55H133L142 65H122Z"/>
    <circle cx="66" cy="84" r="10" fill="var(--tag)"/>
    <circle cx="130" cy="84" r="10" fill="var(--tag)"/>
    <path d="M14 44H32M6 58H32M18 72H32"/>
    <path d="M69 42V56M85 42V56M69 42H85V56H69"/>
  </Drawing>
);
