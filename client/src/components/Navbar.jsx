import { useLayoutEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, Wrench, HeartHandshake, Users, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { gsap, reduced } from '../hooks/useGsap';
import Logo from './Logo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const ref = useRef(null);

  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.from(ref.current, { y: -70, opacity: 0, duration: 0.6, ease: 'power3.out' });
    }, ref);
    return () => ctx.revert();
  }, []);

  const link = (to, Icon, label, end) => (
    <li className="nav-item"><NavLink className="nav-pill" to={to} end={end}><Icon size={17} />{label}</NavLink></li>
  );

  return (
    <nav className="navbar navbar-expand-lg topbar" ref={ref}>
      <div className="container">
        <NavLink to="/" className="navbar-brand m-0"><Logo withText={false} /></NavLink>
        <button className="navbar-toggler border-0" data-bs-toggle="collapse" data-bs-target="#nav" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="nav">
          <ul className="navbar-nav mx-lg-auto gap-lg-1 py-2 py-lg-0">
            {link('/', LayoutDashboard, 'Dashboard', true)}
            {link('/lost-found', Package, 'Lost & Found')}
            {link('/complaints', Wrench, 'Complaints')}
            {link('/volunteer', HeartHandshake, 'Volunteer')}
            {user?.role === 'admin' && link('/admin', Users, 'Admin')}
          </ul>
          <div className="d-flex align-items-center gap-2 pb-2 pb-lg-0">
            <span className="avatar">{user?.name?.[0]?.toUpperCase()}</span>
            <div className="lh-sm me-2"><div className="fw-semibold small">{user?.name}</div><div className="text-muted" style={{ fontSize: '.75rem' }}>{user?.role}</div></div>
            <button className="btn-soft btn-soft-blue d-inline-flex align-items-center gap-1" onClick={() => { logout(); navigate('/login'); }}><LogOut size={15} />Log out</button>
          </div>
        </div>
      </div>
    </nav>
  );
}
