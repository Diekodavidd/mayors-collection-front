import { useState } from 'react';
import Field, { PasswordField } from '../../components/admin/Field.jsx';
import { useDesk } from '../../context/DeskContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useShop } from '../../context/ShopContext.jsx';
import { useTitle } from '../../hooks/useTitle.js';
import { api } from '../../lib/api.js';
import { digits } from '../../lib/desk.js';
import { phone } from '../../lib/shop.js';

const Part = ({ title, line, children }) => <section><div><h2>{title}</h2><p className="tip">{line}</p></div><div>{children}</div></section>;

function ShopForm() {
  const { settings } = useShop();
  const { saveSettings } = useDesk();
  const [form, setForm] = useState({ ...settings, number: phone(settings.number), deal: String(settings.deal) });
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const change = (key, value) => {
    setForm({ ...form, [key]: value });
    setErrors({});
    setDone('');
  };
  const typed = (key) => ({ value: form[key], onChange: (e) => change(key, e.target.value), error: errors[key] });
  const tick = (key) => <input type="checkbox" checked={form[key]} onChange={(e) => change(key, e.target.checked)} />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveSettings({ ...form, deal: Number(digits(form.deal)) });
      setErrors({});
      setDone('Saved. The shop is updated.');
    } catch (problem) {
      setErrors({ ...problem.fields, form: problem.message });
    }
    setBusy(false);
  };

  return (
    <form className="sets" onSubmit={submit} noValidate>
      <Part title="WhatsApp" line="Every order goes to this number."><Field label="Number" inputMode="tel" {...typed('number')} /></Part>
      <Part title="Top bar" line="The black line above the menu.">
        <Field label="Message" maxLength={90} {...typed('note')} />
        <label className="tick">{tick('noteOn')} Show it</label>
      </Part>
      <Part title="Two-tee deal" line="For the ₦12,000 tees you’ve added to the deal.">
        <Field label="Price for any two" inputMode="numeric" {...typed('deal')} />
        <label className="tick">{tick('dealOn')} Run this deal</label>
      </Part>
      <Part title="Homepage" line="Parts you can switch off."><label className="tick">{tick('freak')} Freak Style section</label></Part>
      <div className="dsave"><p className={errors.form ? 'err' : 'ok'} role="status">{errors.form ?? done}</p><button className="btn" disabled={busy}>Save settings</button></div>
    </form>
  );
}

function PasswordForm() {
  const { owner } = useAuth();
  const [current, setCurrent] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setDone('');
    if (password.length < 8) return setErrors({ password: 'Use at least 8 characters' });
    try {
      await api('/auth/password', { method: 'POST', body: { current, password } });
      setCurrent('');
      setPassword('');
      setErrors({});
      setDone('Your password is changed. Other devices have been logged out.');
    } catch (problem) {
      setErrors({ ...problem.fields, form: problem.message });
    }
  };

  return (
    <form className="sets" onSubmit={submit} noValidate>
      <Part title="Your password" line={`You log in with ${owner?.email}.`}>
        <input type="email" autoComplete="username" value={owner?.email ?? ''} readOnly hidden />
        <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} error={errors.current} />
        <PasswordField label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
        <p className={errors.form ? 'err' : 'ok'} role="status">{errors.form ?? done}</p>
        <div><button className="btn line">Change password</button></div>
      </Part>
    </form>
  );
}

export default function Settings() {
  const { fresh } = useShop();
  useTitle('Shop settings');
  return (
    <>
      <div className="dtop"><div><h1>Shop settings</h1><p>Changes show in the shop as soon as you save.</p></div></div>
      {/* waits for the newest settings, so an old copy is never saved over them */}
      {fresh && <ShopForm />}
      <PasswordForm />
    </>
  );
}
