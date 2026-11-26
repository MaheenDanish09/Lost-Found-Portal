import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { HeartHandshake, Inbox } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import PageHeader from '../components/PageHeader';
import { useReveal, useRowsIntro } from '../hooks/useGsap';

export default function Volunteer() {
  const { user } = useAuth();
  const [form, setForm] = useState({ name: user.name, event: '', availability: '' });
  const [mine, setMine] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const root = useRef(null);
  const load = () => api.get('/volunteers/mine').then((r) => { setMine(r.data); setLoaded(true); });
  useEffect(() => { load(); }, []);
  useReveal(root);
  useRowsIntro(root, loaded);

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/volunteers', form); toast.success('Registered as volunteer'); setForm({ ...form, event: '', availability: '' }); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div ref={root}>
      <PageHeader icon={HeartHandshake} title="Volunteer registration" subtitle="Tell us which event you can help with and when you are free." />
      <div className="row g-4">
        <div className="col-lg-4">
          <form className="panel panel-hover p-4" onSubmit={submit} data-reveal>
            <input className="form-control mb-3" placeholder="Your name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="form-control mb-3" placeholder="Event (e.g. Orientation Day)" required value={form.event} onChange={(e) => setForm({ ...form, event: e.target.value })} />
            <input className="form-control mb-4" placeholder="Availability (e.g. Weekends, 10am–2pm)" required value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} />
            <button className="btn btn-brand w-100">Register</button>
          </form>
        </div>
        <div className="col-lg-8">
          <div className="panel" data-reveal>
            <div className="table-responsive">
              <table className="table table-modern">
                <thead><tr><th>Event</th><th>Availability</th><th>Registered</th></tr></thead>
                <tbody>
                  {mine.map((v) => <tr key={v._id} className="row-anim"><td className="fw-medium">{v.event}</td><td>{v.availability}</td><td className="text-muted">{new Date(v.createdAt).toLocaleDateString()}</td></tr>)}
                </tbody>
              </table>
            </div>
            {loaded && mine.length === 0 && <div className="empty"><Inbox size={36} /><div>You have not registered for any event yet.</div></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
