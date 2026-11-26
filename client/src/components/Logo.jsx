// Picks up src/assets/logo.(png|svg|jpg|jpeg|webp) automatically. Shows a placeholder until a logo is added.
const logos = import.meta.glob('../assets/logo.{png,svg,jpg,jpeg,webp}', { eager: true, import: 'default' });
const logoSrc = Object.values(logos)[0];

export default function Logo({ withText = true }) {
  return (
    <span className="d-inline-flex align-items-center gap-2">
      <span className="logo-slot">
        {logoSrc ? <img src={logoSrc} alt="Saylani logo" /> : <span className="logo-placeholder">S</span>}
      </span>
      {withText && <span className="fw-bold display-font" style={{ color: '#00305f' }}>Saylani Campus Portal</span>}
    </span>
  );
}
