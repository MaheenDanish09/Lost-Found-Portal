import { useEffect, useRef, useState } from 'react';
import { Users, Inbox } from 'lucide-react';
import api from '../api';
import PageHeader from '../components/PageHeader';
import { useReveal, useRowsIntro } from '../hooks/useGsap';

export default function Admin() {
  const [list, setList] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const root = useRef(null);
  useEffect(() => { api.get('/volunteers').then((r) => { setList(r.data); setLoaded(true); }); }, []);
  useReveal(root);
  useRowsIntro(root, loaded);

  return (
    <div ref={root}>
      <PageHeader icon={Users} title={`All volunteers (${list.length})`} subtitle="Everyone who has registered for a campus event." />
      <div className="panel" data-reveal>
        <div className="table-responsive">
          <table className="table table-modern">
            <thead><tr><th>Name</th><th>Email</th><th>Event</th><th>Availability</th><th>Registered</th></tr></thead>
            <tbody>
              {list.map((v) => (
                <tr key={v._id} className="row-anim"><td className="fw-medium">{v.name}</td><td>{v.userId?.email}</td><td>{v.event}</td><td>{v.availability}</td><td className="text-muted">{new Date(v.createdAt).toLocaleDateString()}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        {loaded && list.length === 0 && <div className="empty"><Inbox size={36} /><div>No volunteers have registered yet.</div></div>}
      </div>
    </div>
  );
}
