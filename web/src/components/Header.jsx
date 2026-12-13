import { rankOf } from '../lib/progress.js'

export default function Header({ xp, page }) {
  const { current, next } = rankOf(xp)
  const pct = next ? Math.round(((xp - current.xp) / (next.xp - current.xp)) * 100) : 100
  return (
    <header className="topbar">
      <div className="wrap topbar-in">
        <a className="logo" href="#/" aria-label="Zehir ana sayfa">ZEHİ<span>R</span></a>
        <nav className="nav">
          <a href="#/vakalar" aria-current={page === 'cases' ? 'page' : undefined}>Vaka dosyaları</a>
        </nav>
        <div className="rank" title={next ? `${next.name} rütbesine ${next.xp - xp} XP kaldı` : 'En yüksek rütbe'}>
          <span className="rank-name">{current.name}</span>
          <span className="rank-xp"><b>{xp}</b> XP</span>
          <span className="rank-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></span>
        </div>
      </div>
    </header>
  )
}
