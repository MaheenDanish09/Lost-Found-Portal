import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Wrench, HeartHandshake, Inbox } from 'lucide-react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { gsap, reduced, useReveal, useRowsIntro } from '../hooks/useGsap';

const fmt = (d) => new Date(d).toLocaleDateString();

function StatCard({ icon: Icon, label, value, tone }) {
  const num = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    if (reduced()) { num.current.textContent = value; return; }
    const o = { v: prev.current };
    const t = gsap.to(o, { v: value, duration: 1.1, ease: 'power2.out', onUpdate: () => { if (num.current) num.current.textContent = Math.round(o.v); } });
    prev.current = value;
    return () => t.kill();
  }, [value]);
  return (
    <div className={`panel panel-hover stat stat-${tone}`} data-reveal>
      <span className="stat-icon"><Icon size={24} /></span>
      <div><div className="stat-num" ref={num}>0</div><div className="stat-label">{label}</div></div>
    </div>
  );
}

export default function Dashboard() {
  const { user, refreshKey } = useAuth();
  const [data, setData] = useState({ items: [], complaints: [], volunteers: [] });
  const [loaded, setLoaded] = useState(false);
  const root = useRef(null);
  const hero = useRef(null);
  const glow = useRef(null);

  useEffect(() => { api.get('/dashboard').then((r) => { setData(r.data); setLoaded(true); }); }, [refreshKey]);
  useReveal(root);
  useRowsIntro(root, loaded);

  // Spotlight follows the cursor inside the hero; blobs drift slowly
  useEffect(() => {
    if (reduced()) return;
    const el = hero.current;
    const qx = gsap.quickTo(glow.current, 'x', { duration: 0.6, ease: 'power3' });
    const qy = gsap.quickTo(glow.current, 'y', { duration: 0.6, ease: 'power3' });
    const move = (e) => { const r = el.getBoundingClientRect(); qx(e.clientX - r.left); qy(e.clientY - r.top); };
    el.addEventListener('mousemove', move);
    const ctx = gsap.context(() => {
      gsap.to('.blob-a', { y: -20, x: 12, duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.blob-b', { y: 16, x: -14, duration: 6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }, hero);
    return () => { el.removeEventListener('mousemove', move); ctx.revert(); };
  }, []);

  const rows = [
    ...data.items.map((i) => ({ id: i._id, icon: Package, kind: `Item (${i.type})`, title: i.title, status: i.status, date: i.createdAt })),
    ...data.complaints.map((c) => ({ id: c._id, icon: Wrench, kind: 'Complaint', title: `${c.category}: ${c.description.slice(0, 50)}`, status: c.status, date: c.createdAt })),
    ...data.volunteers.map((v) => ({ id: v._id, icon: HeartHandshake, kind: 'Volunteer', title: `${v.event} (${v.availability})`, status: 'Registered', date: v.createdAt })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div ref={root}>
      <section className="hero mb-4" ref={hero} data-reveal>
        <span className="blob blob-a" /><span className="blob blob-b" /><span className="spotlight" ref={glow} />
        <h2>Welcome back, {user.name.split(' ')[0]}</h2>
        <p>Everything you have posted, filed or signed up for, with live status updates.</p>
        <div className="d-flex flex-wrap gap-2 mt-3">
          <Link to="/complaints" className="btn-glass">Report an issue</Link>
          <Link to="/lost-found" className="btn-glass">Post an item</Link>
          <Link to="/volunteer" className="btn-glass">Volunteer</Link>
        </div>
      </section>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4"><StatCard icon={Package} label="Items" value={data.items.length} tone="green" /></div>
        <div className="col-12 col-md-4"><StatCard icon={Wrench} label="Complaints" value={data.complaints.length} tone="blue" /></div>
        <div className="col-12 col-md-4"><StatCard icon={HeartHandshake} label="Volunteer signups" value={data.volunteers.length} tone="teal" /></div>
      </div>

      <div className="panel" data-reveal>
        <div className="table-responsive">
          <table className="table table-modern align-middle">
            <thead><tr><th>Type</th><th>Details</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="row-anim">
                  <td><span className="kind"><r.icon size={17} color="#0057a8" />{r.kind}</span></td>
                  <td>{r.title}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="text-muted">{fmt(r.date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loaded && rows.length === 0 && (
          <div className="empty"><Inbox size={36} /><div>Nothing yet. Post an item, file a complaint or register as a volunteer.</div></div>
        )}
      </div>
    </div>
  );
}
