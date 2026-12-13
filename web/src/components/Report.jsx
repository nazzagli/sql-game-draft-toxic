import { useState } from 'react'

/**
 * Rapor formu. `key: true` olan soru doğru cevaplanınca `followUp` soruları açılır.
 * Hepsi doğruysa vaka çözülür; varsa ekstra soru gösterilir.
 */
export default function Report({ c, progress }) {
  const wasSolved = !!progress.state.solved[c.id]
  const [answers, setAnswers] = useState({})
  const [marks, setMarks] = useState({})
  const [followUpOpen, setFollowUpOpen] = useState(wasSolved)
  const [msg, setMsg] = useState('')
  const [justSolved, setJustSolved] = useState(false)
  const solved = wasSolved || justSolved

  const visible = c.questions.filter((q) => !q.followUp || followUpOpen)

  const submit = (e) => {
    e.preventDefault()
    const next = {}
    let ok = 0
    let keyOk = false
    for (const q of visible) {
      const v = answers[q.id] ?? ''
      const good = q.check(v)
      if (good) ok++
      if (q.key) keyOk = good
      if (v !== '') next[q.id] = good
    }
    setMarks(next)
    if (keyOk && !followUpOpen && c.questions.some((q) => q.followUp)) {
      setFollowUpOpen(true)
      setMsg('Kaynağı buldun. Bir soru daha var.')
      return
    }
    if (ok === c.questions.length) {
      setMsg('')
      setJustSolved(true)
      progress.markSolved(c.id)
    } else {
      setMsg(`${ok}/${visible.length} doğru. Verilere tekrar bak.`)
    }
  }

  return (
    <section className="card report">
      <h2>Rapor</h2>
      <form onSubmit={submit}>
        {visible.map((q, i) => (
          <div className="field" key={q.id}>
            <label htmlFor={`q-${c.id}-${q.id}`}>
              {i + 1}. {q.label}
              {q.id in marks && <span className={`mark ${marks[q.id] ? 'ok' : 'bad'}`}>{marks[q.id] ? '✓' : '✗'}</span>}
            </label>
            {q.type === 'select' ? (
              <select id={`q-${c.id}-${q.id}`} value={answers[q.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}>
                <option value="">Seç…</option>
                {q.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input
                id={`q-${c.id}-${q.id}`} type={q.type === 'number' ? 'number' : 'text'} inputMode={q.type === 'number' ? 'numeric' : undefined}
                autoComplete="off" placeholder={q.placeholder} value={answers[q.id] ?? ''}
                onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
              />
            )}
          </div>
        ))}
        <div className="bar"><span className="kbd" role="status">{msg}</span><button className="btn primary" type="submit">Raporu gönder</button></div>
      </form>

      {solved && (
        <div className={`solved ${justSolved ? 'fresh' : ''}`}>
          <div className="solved-stamp" aria-hidden="true">ÇÖZÜLDÜ</div>
          <h3>Vaka çözüldü · +{c.xp} XP</h3>
          <ul>{c.solved.map(([b, t], i) => <li key={i}><strong>{b}</strong> {t}</li>)}</ul>
          {c.extra && <Extra c={c} progress={progress} />}
          <a className="btn ghost" href="#/vakalar">Vaka dosyalarına dön</a>
        </div>
      )}
    </section>
  )
}

function Extra({ c, progress }) {
  const done = !!progress.state.extra[c.id]
  const [value, setValue] = useState('')
  const [msg, setMsg] = useState('')
  const submit = (e) => {
    e.preventDefault()
    if (c.extra.check(value)) { setMsg(''); progress.markExtra(c.id) } else setMsg(c.extra.wrong)
  }
  return (
    <div className="extra">
      <h4>Ekstra soru · +{c.extra.xp} XP</h4>
      <p>{c.extra.question}</p>
      {done ? (
        <ul><li><strong>{c.extra.answer[0]}</strong> {c.extra.answer[1]}</li></ul>
      ) : (
        <form onSubmit={submit}>
          <input id={`extra-${c.id}`} type="text" autoComplete="off" aria-label="Ekstra soru cevabı" placeholder="Kendi kelimelerinle yaz" value={value} onChange={(e) => setValue(e.target.value)} />
          <div className="bar"><span className="kbd" role="status">{msg}</span><button className="btn" type="submit">Cevapla</button></div>
        </form>
      )}
    </div>
  )
}
