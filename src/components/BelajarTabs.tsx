export const TAB_BELAJAR = [
  ['/latihan', '📝 Latihan soal'],
  ['/hafalan', '📇 Hafalan'],
  ['/harian', '🎯 Sesi hari ini'],
  ['/bareng', '👫 Bareng'],
  ['/survival', '❤️ Survival'],
] as const;

export function BelajarTabs({ path }: { path: string }) {
  return (
    <nav className="tabs" aria-label="Mode belajar">
      {TAB_BELAJAR.map(([p, label]) => (
        <a key={p} href={`#${p}`} className={path === p ? 'active' : ''} aria-current={path === p ? 'page' : undefined}>{label}</a>
      ))}
    </nav>
  );
}
