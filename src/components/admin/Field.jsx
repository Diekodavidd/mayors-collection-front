import { useState } from 'react';

/* a label, its input and the message under it when something is wrong */
export default function Field({ label, error, as: Input = 'input', children, ...input }) {
  return (
    <label className="f">
      {label}
      <Input aria-invalid={error ? true : undefined} {...input}>{children}</Input>
      <em>{error}</em>
    </label>
  );
}

export function PasswordField({ label = 'Password', error, ...input }) {
  const [shown, setShown] = useState(false);
  return (
    <label className="f">
      {label}
      <span className="eye">
        <input type={shown ? 'text' : 'password'} aria-invalid={error ? true : undefined} {...input} />
        <button type="button" onClick={() => setShown(!shown)}>{shown ? 'Hide' : 'Show'}</button>
      </span>
      <em>{error}</em>
    </label>
  );
}
