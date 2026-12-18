export function ProgressRing({ nilai, maks, label }: { nilai: number; maks: number; label: string }) {
  const r = 48;
  const c = 2 * Math.PI * r;
  const pct = Math.min(1, maks ? nilai / maks : 0);
  return (
    <div className="ring" role="img" aria-label={`${label}: ${nilai} dari ${maks}`}>
      <svg width="112" height="112" viewBox="0 0 112 112">
        <circle cx="56" cy="56" r={r} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
        <circle cx="56" cy="56" r={r} fill="none" stroke={pct >= 1 ? 'var(--ok)' : 'var(--brand)'} strokeWidth="10" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct)} style={{ transition: 'stroke-dashoffset .5s' }} />
      </svg>
      <div className="num"><div>{Math.min(nilai, maks)}/{maks}<small>{label}</small></div></div>
    </div>
  );
}
