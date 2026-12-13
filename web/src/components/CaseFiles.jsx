import { CASES, LEVELS, UPCOMING } from '../cases/index.js'
import { RANKS, rankOf } from '../lib/progress.js'

export default function CaseFiles({ progress }) {
  const { xp, state } = progress
  const all = [...CASES.map((c) => ({ ...c, playable: true })), ...UPCOMING.map((c) => ({ ...c, playable: false }))]
  const { current } = rankOf(xp)
  return (
    <main className="wrap files">
      <div className="files-head">
        <div>
          <p className="eyebrow">Arşiv</p>
          <h1>Vaka dosyaları</h1>
        </div>
        <ol className="ranks" aria-label="Rütbeler">
          {RANKS.map((r) => (
            <li key={r.name} className={r === current ? 'on' : xp >= r.xp ? 'done' : ''}><span>{r.name}</span><small>{r.xp} XP</small></li>
          ))}
        </ol>
      </div>

      {LEVELS.map((level) => (
        <section key={level} className="level">
          <h2>{level}</h2>
          <div className="folder-grid">
            {all.filter((c) => c.level === level).map((c) => {
              const solved = state.solved[c.id]
              const open = c.playable && xp >= c.requiresXp
              const Tag = open ? 'a' : 'div'
              return (
                <Tag key={c.id} className={`folder ${open ? 'open' : 'locked'} ${solved ? 'solved' : ''}`} href={open ? `#/vaka/${c.id}` : undefined}>
                  <div className="folder-tab">Dosya {String(c.id).padStart(3, '0')}</div>
                  <div className="folder-body">
                    <div className="folder-top">
                      <span className="folder-xp">{c.xp} XP</span>
                      {solved && <span className="stamp small">ÇÖZÜLDÜ</span>}
                    </div>
                    <h3>{c.title}</h3>
                    <p>{c.teaser}</p>
                    <ul className="chips">{c.sql.map((s) => <li key={s}>{s}</li>)}</ul>
                    <div className="folder-foot">
                      {!c.playable && <span className="lock">Hazırlanıyor</span>}
                      {c.playable && !open && <span className="lock">Kilitli · {c.requiresXp} XP gerekli</span>}
                      {open && !solved && <span className="go">Dosyayı aç →</span>}
                      {open && solved && <span className="go muted">Tekrar incele →</span>}
                    </div>
                  </div>
                </Tag>
              )
            })}
          </div>
        </section>
      ))}

      <p className="files-note">İlerlemen bu tarayıcıda saklanır. <button className="linkbtn" onClick={() => { if (resetArmed()) progress.reset() }}>İlerlemeyi sıfırla</button></p>
    </main>
  )
}

// İlk tıklamada uyarır, 4 saniye içinde ikinci tıklama sıfırlar (tarayıcı confirm() yerine).
let armedAt = 0
function resetArmed() {
  const now = Date.now()
  if (now - armedAt < 4000) { armedAt = 0; return true }
  armedAt = now
  const btn = document.activeElement
  if (btn) { const old = btn.textContent; btn.textContent = 'Emin misin? Tekrar tıkla'; setTimeout(() => { btn.textContent = old }, 4000) }
  return false
}
