import { useEffect, useRef } from 'react';

/* The browser's own dialog, so focus, Escape and the page behind it are handled for us. */
export default function Dialog({ open, onClose, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      {...rest}
    >
      {open && children}
    </dialog>
  );
}
