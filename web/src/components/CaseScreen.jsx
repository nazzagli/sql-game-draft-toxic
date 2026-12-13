import { useCallback, useEffect, useRef, useState } from 'react'
import { openCaseDb } from '../lib/db.js'
import { explainError } from '../lib/errors.js'
import Hints from './Hints.jsx'
import Report from './Report.jsx'

const BLANK = '______'
const ROW_LIMIT = 500

export default function CaseScreen({ c, progress }) {
  const [db, setDb] = useState(null)
  const [tables, setTables] = useState([])
  const [openTable, setOpenTable] = useState(null)
  const [sql, setSql] = useState(c.startQuery)
  const [out, setOut] = useState({ kind: 'info', text: 'Veritabanı yükleniyor…' })
  const editor = useRef(null)

  const load = useCallback(async () => {
    try {
      const fresh = await openCaseDb(c.db)
      setDb((old) => { old?.close(); return fresh })
      setTables(listTables(fresh, c.tableOrder))
      return fresh
    } catch {
      setOut({ kind: 'error', title: ['', 'Veritabanı yüklenemedi.'], help: 'Sayfayı yenilemeyi dene.' })
      return null
    }
  }, [c])

  const run = useCallback((query = sql, target = db) => {
    if (!target) return
    const q = query.trim()
    if (!q) return
    if (q.includes(BLANK)) {
      setOut({ kind: 'error', title: ['', 'Boşluklar henüz doldurulmamış.'], help: `${BLANK} yazan yerlere doğru sütun adını ya da değeri yaz, sonra tekrar çalıştır. İpucu metni neyin gelmesi gerektiğini anlatıyor.` })
      return
    }
    const t0 = performance.now()
    try {
      const res = target.exec(q)
      const ms = Math.round(performance.now() - t0)
      if (!res.length) setOut({ kind: 'empty', ms })
      else setOut({ kind: 'table', ms, ...res[res.length - 1] })
    } catch (e) {
      setOut({ kind: 'error', ...explainError(e.message, c.errorExamples), raw: e.message })
    }
  }, [sql, db, c])

  useEffect(() => {
    let alive = true
    load().then((fresh) => { if (alive && fresh) run(c.startQuery, fresh) })
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c])

  const showTable = (name) => {
    const opening = openTable !== name
    setOpenTable(opening ? name : null)
    if (opening) { const q = `SELECT * FROM ${name};`; setSql(q); run(q) }
  }

  const useDraft = (draft) => {
    setSql(draft)
    setOut({ kind: 'info', text: `Taslak sorgu kutusuna geldi. ${BLANK} yazan boşlukları doldurup çalıştır.` })
    requestAnimationFrame(() => {
      const ta = editor.current
      if (!ta) return
      ta.scrollIntoView({ behavior: 'smooth', block: 'center' })
      ta.focus({ preventScroll: true })
      const k = draft.indexOf(BLANK)
      if (k >= 0) ta.setSelectionRange(k, k + BLANK.length)
    })
  }

  const reset = async () => {
    const fresh = await load()
    if (fresh) setOut({ kind: 'info', text: 'Veritabanı başlangıç haline döndü.' })
  }

  return (
    <main className="wrap case">
      <div className="case-crumb">
        <a href="#/vakalar">← Vaka dosyaları</a>
        <span>Dosya {String(c.id).padStart(3, '0')} · {c.level} · {c.xp} XP</span>
      </div>

      <div className="case-grid">
        <div className="col side">
          <section className="card file">
            <div className={`stamp ${progress.state.solved[c.id] ? 'done' : ''}`}>{progress.state.solved[c.id] ? 'ÇÖZÜLDÜ' : 'ACİL'}</div>
            <div className="date">{c.date} · Olay raporu</div>
            <h1>{c.title}</h1>
            {c.report.map((p, i) => <p key={i}>{p}</p>)}
            <p className="task">{c.task}</p>
          </section>

          <section className="card">
            <h2>Tablolar <span className="kbd">tıkla: tümünü göster</span></h2>
            <div className="tables">
              {tables.map((t) => (
                <div key={t.name}>
                  <button className="tbl" aria-expanded={openTable === t.name} onClick={() => showTable(t.name)}>
                    {t.name}<small>{t.count} satır</small>
                  </button>
                  {openTable === t.name && (
                    <div className="cols">{t.columns.map((col, i) => <span key={col.name}>{i > 0 && ', '}<code>{col.name}</code> {col.type}</span>)}</div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <h2>İpuçları</h2>
            <Hints hints={c.hints} drafts={c.drafts} onDraft={useDraft} />
          </section>
        </div>

        <div className="col">
          <section className="card console">
            <h2>Sorgu</h2>
            <textarea
              id={`sql-${c.id}`} ref={editor} className="editor" spellCheck={false} aria-label="SQL sorgusu"
              value={sql} onChange={(e) => setSql(e.target.value)}
              onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); run() } }}
            />
            <div className="bar">
              <span className="kbd">Ctrl / ⌘ + Enter ile çalıştır</span>
              <div className="bar-btns">
                <button className="btn" onClick={reset} title="Veritabanını başlangıç haline getir">Veritabanını sıfırla</button>
                <button className="btn primary" onClick={() => run()} disabled={!db}>Çalıştır</button>
              </div>
            </div>
          </section>

          <section className="card">
            <h2>Sonuç</h2>
            <Output out={out} />
          </section>

          <Report c={c} progress={progress} />

          <section className="card">
            <h2>Not defteri</h2>
            <textarea
              id={`notes-${c.id}`} className="notes" aria-label="Not defteri" placeholder="Bulduklarını buraya yaz. Bu tarayıcıda saklanır."
              value={progress.state.notes[c.id] ?? ''} onChange={(e) => progress.setNote(c.id, e.target.value)}
            />
          </section>
        </div>
      </div>
    </main>
  )
}

function Output({ out }) {
  if (out.kind === 'info') return <div className="empty">{out.text}</div>
  if (out.kind === 'empty') return <><div className="meta">{out.ms} ms</div><div className="empty">Sorgu çalıştı ama sonuç döndürmedi.</div></>
  if (out.kind === 'error') return (
    <div className="err">
      <b>{out.title[0] && <code>{out.title[0]}</code>}{out.title[1]}</b>
      <div>{out.help}</div>
      {out.raw && <div className="raw">SQLite: {out.raw}</div>}
    </div>
  )
  const rows = out.values.slice(0, ROW_LIMIT)
  return (
    <>
      <div className="meta">{out.values.length} satır · {out.ms} ms{out.values.length > ROW_LIMIT && ` · ilk ${ROW_LIMIT} satır gösteriliyor`}</div>
      <div className="scroll">
        <table>
          <thead><tr>{out.columns.map((col, i) => <th key={i}>{col}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, r) => (
              <tr key={r}>{row.map((v, i) => v === null ? <td key={i} className="null">NULL</td> : <td key={i}>{String(v)}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function listTables(db, order) {
  const names = db.exec("SELECT name FROM sqlite_master WHERE type='table'")[0].values.map((v) => v[0])
  const rank = (n) => { const i = order.indexOf(n); return i < 0 ? 99 : i }
  names.sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
  return names.map((name) => ({
    name,
    count: db.exec(`SELECT COUNT(*) FROM "${name}"`)[0].values[0][0],
    columns: db.exec(`PRAGMA table_info("${name}")`)[0].values.map((col) => ({ name: col[1], type: String(col[2] || '').toLowerCase() })),
  }))
}
