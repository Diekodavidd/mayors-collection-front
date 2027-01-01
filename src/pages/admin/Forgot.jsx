import { useState } from 'react';
import { Link } from 'react-router';
import Field from '../../components/admin/Field.jsx';
import Gate from '../../components/admin/Gate.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import { api } from '../../lib/api.js';

export default function Forgot() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  useTitle('Forgot your password');

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('Enter your email');
    try {
      await api('/auth/forgot', { method: 'POST', body: { email } });
      setSent(true);
    } catch (problem) {
      setError(problem.message);
    }
  };

  if (sent) {
    return (
      <Gate title="Check your email" line="If that’s the email for this shop, a link is on its way. It works for an hour.">
        <Link className="text" to="/admin/login">Back to log in</Link>
      </Gate>
    );
  }
  return (
    <Gate title="Forgot your password?" line="We’ll email you a link to set a new one." onSubmit={submit} onInput={() => setError('')}>
      <Field label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
      <button className="btn">Send the link</button>
      <Link className="text" to="/admin/login">Back to log in</Link>
    </Gate>
  );
}
