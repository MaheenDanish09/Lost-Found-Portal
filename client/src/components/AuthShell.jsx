import { useLayoutEffect, useRef } from 'react';
import { Package, Wrench, HeartHandshake } from 'lucide-react';
import { gsap, reduced } from '../hooks/useGsap';
import Logo from './Logo';

const FEATURES = [
  [Package, 'Post and match lost and found items'],
  [Wrench, 'Report campus issues and track them live'],
  [HeartHandshake, 'Sign up to volunteer at events'],
];

export default function AuthShell({ title, subtitle, footer, children }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    if (reduced()) return;
    const ctx = gsap.context(() => {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.auth-side .reveal', { y: 28, opacity: 0, duration: 0.8, stagger: 0.12 })
        .from('.auth-card', { y: 30, opacity: 0, scale: 0.97, duration: 0.7 }, 0.15)
        .from('.auth-card .field', { y: 14, opacity: 0, duration: 0.45, stagger: 0.07 }, '-=0.35');
      gsap.to('.blob-a', { y: -22, x: 14, duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.blob-b', { y: 18, x: -16, duration: 6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div className="auth-shell" ref={root}>
      <aside className="auth-side">
        <span className="blob blob-a" /><span className="blob blob-b" />
        <div className="reveal"><span className="logo-chip"><Logo /></span></div>
        <h1 className="reveal">Campus help, in one place.</h1>
        <p className="lead reveal">Find what you lost, report what is broken and lend a hand at campus events.</p>
        {FEATURES.map(([Icon, text]) => (
          <div className="feature reveal" key={text}><span className="ico"><Icon size={19} /></span>{text}</div>
        ))}
      </aside>
      <main className="auth-main">
        <div className="d-lg-none"><Logo /></div>
        <div className="panel auth-card">
          <h3 className="field">{title}</h3>
          <p className="text-muted field">{subtitle}</p>
          {children}
          <p className="small text-center mt-3 mb-0 field">{footer}</p>
        </div>
      </main>
    </div>
  );
}
