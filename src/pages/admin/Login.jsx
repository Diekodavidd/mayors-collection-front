import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import Field, { PasswordField } from '../../components/admin/Field.jsx';
import Gate from '../../components/admin/Gate.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';

export default function Login() {
  const { owner, logIn } = useAuth();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  useTitle('Log in');
  if (owner) return <Navigate to={state?.from ?? '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    const bad = {};
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) bad.email = 'Enter your email';
    if (!password) bad.password = 'Enter your password';
    setErrors(bad);
    if (Object.keys(bad).length) return;
    setBusy(true);
    try {
      await logIn(email.trim(), password);
    } catch (problem) {
      setErrors({ form: problem.message });
      setBusy(false);
    }
  };

  return (
    <Gate title="Welcome back" line="Log in to run your shop." onSubmit={submit} onInput={() => setErrors({})}>
      <Field label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />
      <PasswordField autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
      <button className="btn" disabled={busy}>{busy ? 'Opening…' : 'Log in'}</button>
      <Link className="text" to="/admin/forgot">Forgot your password?</Link>
      <p className="err" role="alert">{errors.form}</p>
    </Gate>
  );
}
