import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Package, ImageOff, CheckCircle2, RotateCcw, Trash2, Inbox } from 'lucide-react';
import api, { API_URL, errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PageHeader from '../components/PageHeader';
import { useReveal, useRowsIntro } from '../hooks/useGsap';

const empty = { type: 'lost', title: '', description: '', imageUrl: '' };
const imgSrc = (p) => (p ? (p.startsWith('/uploads') ? `${API_URL}${p}` : p) : null);

export default function LostFound() {
  const { user, refreshKey } = useAuth();
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState(null);
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [mineOnly, setMineOnly] = useState(false);
  const root = useRef(null);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const load = () => api.get('/lostfound', { params: mineOnly ? { mine: 1 } : {} }).then((r) => { setItems(r.data); setLoaded(true); });
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [mineOnly, refreshKey]);
  useReveal(root);
  useRowsIntro(root, loaded);

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
    if (file) fd.append('image', file);
    try {
      await api.post('/lostfound', fd);
      toast.success('Posted');
      setForm(empty); setFile(null); e.target.reset();
      load();
    } catch (err) { toast.error(errMsg(err)); }
  };
  const toggle = async (id) => { try { await api.patch(`/lostfound/${id}/status`); load(); } catch (err) { toast.error(errMsg(err)); } };
  const remove = async (id) => { if (!confirm('Delete this post?')) return; try { await api.delete(`/lostfound/${id}`); load(); } catch (err) { toast.error(errMsg(err)); } };
  const canEdit = (i) => i.userId?._id === user.id || user.role === 'admin';

  return (
    <div ref={root}>
      <PageHeader icon={Package} title="Lost & Found" subtitle="Post what you lost or found. We look for matches automatically." />
      <div className="row g-4">
        <div className="col-lg-4">
          <form className="panel panel-hover p-4" onSubmit={submit} data-reveal>
            <select className="form-select mb-3" value={form.type} onChange={set('type')}>
              <option value="lost">I lost something</option>
              <option value="found">I found something</option>
            </select>
            <input className="form-control mb-3" placeholder="Title (e.g. Black wallet)" required value={form.title} onChange={set('title')} />
            <textarea className="form-control mb-3" rows="3" placeholder="Description: colour, brand, where and when" value={form.description} onChange={set('description')} />
            <div className="field-label">Photo (optional)</div>
            <input className="form-control mb-3" type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} />
            <input className="form-control mb-4" placeholder="…or paste an image URL" value={form.imageUrl} onChange={set('imageUrl')} />
            <button className="btn btn-brand w-100">Post item</button>
          </form>
        </div>
        <div className="col-lg-8">
          <div className="form-check form-switch mb-3" data-reveal>
            <input className="form-check-input" type="checkbox" id="mine" checked={mineOnly} onChange={(e) => setMineOnly(e.target.checked)} />
            <label className="form-check-label" htmlFor="mine">Show only my posts</label>
          </div>
          <div className="panel" data-reveal>
            {loaded && items.length === 0 && <div className="empty"><Inbox size={36} /><div>No items yet. Be the first to post one.</div></div>}
            {items.map((i) => (
              <div className="lf-item row-anim" key={i._id}>
                <div className="thumb">{imgSrc(i.image) ? <img src={imgSrc(i.image)} alt={i.title} /> : <ImageOff size={22} />}</div>
                <div className="flex-grow-1">
                  <div className="fw-semibold mb-1">{i.title} <span className="ms-1 d-inline-flex gap-1"><StatusBadge status={i.type} /><StatusBadge status={i.status} /></span></div>
                  <div className="small text-muted">{i.description || 'No description'} · by {i.userId?.name}</div>
                </div>
                {canEdit(i) && (
                  <div className="d-flex gap-2">
                    <button className="btn-soft btn-soft-green d-inline-flex align-items-center gap-1" onClick={() => toggle(i._id)}>
                      {i.status === 'Pending' ? <><CheckCircle2 size={15} />Mark found</> : <><RotateCcw size={15} />Reopen</>}
                    </button>
                    <button className="btn-soft btn-soft-red" aria-label="Delete" onClick={() => remove(i._id)}><Trash2 size={15} /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
