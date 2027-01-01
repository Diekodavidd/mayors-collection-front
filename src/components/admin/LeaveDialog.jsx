import { useCallback, useEffect } from 'react';
import { useBlocker } from 'react-router';
import Dialog from '../Dialog.jsx';

/* asks before unsaved work is lost. `dirty` is a ref, so saving can switch it off at once */
export default function LeaveDialog({ dirty }) {
  const blocker = useBlocker(useCallback(() => dirty.current, [dirty]));
  useEffect(() => {
    const warn = (e) => dirty.current && e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  return (
    <Dialog className="ask" aria-label="Leave without saving?" open={blocker.state === 'blocked'} onClose={() => blocker.reset?.()}>
      <h2>Leave without saving?</h2>
      <p>The photos and details you’ve added to this product will be lost.</p>
      <div>
        <button type="button" className="btn line" onClick={() => blocker.reset()}>Stay here</button>
        <button type="button" className="btn" onClick={() => blocker.proceed()}>Leave</button>
      </div>
    </Dialog>
  );
}
