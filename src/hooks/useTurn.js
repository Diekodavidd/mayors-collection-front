import { animate, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef } from 'react';

/* Swing something round: half a turn, swap what it shows while it is edge-on, half a turn back.
   `draw` gets the angle on every frame, `swap` is called once in the middle. */
export function useTurn(draw, swap) {
  const calm = useReducedMotion();
  const latest = useRef({});
  const running = useRef(null);
  useEffect(() => {
    latest.current = { draw, swap };
  });
  useEffect(() => () => running.current?.stop(), []);

  return useCallback((...args) => {
    const { draw: d, swap: s } = latest.current;
    if (calm) {
      s(...args);
      d(0, ...args);
      return;
    }
    running.current?.complete();
    let done = false;
    running.current = animate(0, 180, {
      type: 'spring',
      stiffness: 90,
      damping: 15,
      onUpdate: (v) => {
        if (v >= 90 && !done) {
          done = true;
          s(...args);
        }
        d(done ? v - 180 : v, ...args);
      },
    });
  }, [calm]);
}
