import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';

export default function Signup() {
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [busy, setBusy] = useState(false);
  if (token) return <Navigate to="/" replace />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate('/');
    } catch (err) { toast.error(errMsg(err)); }
    setBusy(false);
  };

  return (
    <AuthShell title="Create your account" subtitle="It takes less than a minute." footer={<>Already registered? <Link to="/login">Log in</Link></>}>
      <form onSubmit={submit}>
        <input className="form-control mb-3 field" placeholder="Full name" required value={form.name} onChange={set('name')} />
        <input className="form-control mb-3 field" type="email" placeholder="Email" required value={form.email} onChange={set('email')} />
        <input className="form-control mb-3 field" type="password" placeholder="Password (min 6 characters)" minLength={6} required value={form.password} onChange={set('password')} />
        <select className="form-select mb-4 field" value={form.role} onChange={set('role')}>
          <option value="student">Student</option>
          <option value="staff">Staff</option>
        </select>
        <button className="btn btn-brand w-100 field" disabled={busy}>{busy ? 'Creating…' : 'Sign up'}</button>
      </form>
    </AuthShell>
  );
}
