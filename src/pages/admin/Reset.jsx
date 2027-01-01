import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { PasswordField } from '../../components/admin/Field.jsx';
import Gate from '../../components/admin/Gate.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import { api } from '../../lib/api.js';

export default function Reset() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { settle } = useAuth();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  useTitle('Set a new password');

  const submit = async (e) => {
    e.preventDefault();
    if (password.length < 8) return setError('Use at least 8 characters');
    try {
      settle((await api('/auth/reset', { method: 'POST', body: { token: params.get('token'), password } })).owner);
      navigate('/admin', { replace: true });
    } catch (problem) {
      setError(problem.message);
    }
  };

  return (
    <Gate title="Set a new password" line="Use at least 8 characters. You’ll be logged in straight after." onSubmit={submit} onInput={() => setError('')}>
      <PasswordField label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={error} />
      <button className="btn">Save and log in</button>
      <Link className="text" to="/admin/forgot">Ask for a new link</Link>
    </Gate>
  );
}
