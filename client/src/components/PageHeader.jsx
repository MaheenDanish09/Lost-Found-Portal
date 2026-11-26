export default function PageHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="page-head" data-reveal>
      <span className="icon-chip"><Icon size={22} /></span>
      <div><h4>{title}</h4>{subtitle && <p>{subtitle}</p>}</div>
    </div>
  );
}
