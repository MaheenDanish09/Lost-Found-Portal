import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Wrench, Inbox } from 'lucide-react';
import api, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import { useReveal, useRowsIntro } from '../hooks/useGsap';

const CATEGORIES = ['Internet', 'Electricity', 'Water', 'Maintenance', 'Other'];
const STATUSES = ['Submitted', 'In Progress', 'Resolved'];

export default function Complaints() {
  const { user, refreshKey } = useAuth();
  const [form, setForm] = useState({ category: 'Internet', description: '' });
  const [list, setList] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const root = useRef(null);
  const isStaff = user.role === 'staff' || user.role === 'admin';

  const load = () => api.get('/complaints').then((r) => { setList(r.data); setLoaded(true); });
  useEffect(() => { load(); }, [refreshKey]);
  useReveal(root);
  useRowsIntro(root, loaded);

  const submit = async (e) => {
    e.preventDefault();
    try { await api.post('/complaints', form); toast.success('Complaint submitted'); setForm({ ...form, description: '' }); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };
  const update = async (id, status) => {
    try { await api.patch(`/complaints/${id}/status`, { status }); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <div ref={root}>
      <PageHeader icon={Wrench} title="Complaints" subtitle="Report an issue and follow its progress in real time." />
      <div className="row g-4">
        <div className="col-lg-4">
          <form className="panel panel-hover p-4" onSubmit={submit} data-reveal>
            <select className="form-select mb-3" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <textarea className="form-control mb-4" rows="4" required placeholder="Describe the problem and where it is" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <button className="btn btn-brand w-100">Submit complaint</button>
          </form>
        </div>
        <div className="col-lg-8">
          <div className="panel" data-reveal>
            <div className="table-responsive">
              <table className="table table-modern align-middle">
                <thead><tr><th>Category</th><th>Description</th>{isStaff && <th>By</th>}<th>Status</th></tr></thead>
                <tbody>
                  {list.map((c) => (
                    <tr key={c._id} className="row-anim">
                      <td className="fw-medium">{c.category}</td>
                      <td>{c.description}</td>
                      {isStaff && <td>{c.userId?.name}</td>}
                      <td style={{ minWidth: 150 }}>
                        {isStaff ? (
                          <select className="form-select form-select-sm" value={c.status} onChange={(e) => update(c._id, e.target.value)}>
                            {STATUSES.map((s) => <option key={s}>{s}</option>)}
                          </select>
                        ) : <StatusBadge status={c.status} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {loaded && list.length === 0 && <div className="empty"><Inbox size={36} /><div>No complaints yet. Use the form to file one.</div></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
