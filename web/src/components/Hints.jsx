import { useState } from 'react'

/** İpuçları iki adımda açılır: önce başlık, sonra açıklama ve SQL taslağı. */
export default function Hints({ hints, drafts, onDraft }) {
  const [stage, setStage] = useState(() => hints.map(() => 0))
  const next = (i) => setStage((s) => s.map((v, j) => (j === i ? Math.min(v + 1, 2) : v)))
  return (
    <div className="hints">
      {hints.map(([title, body], i) => (
        <div className="hint" key={i}>
          <button className="hint-btn" aria-expanded={stage[i] === 2} onClick={() => next(i)}>
            İpucu {i + 1}{stage[i] > 0 && `: ${title}`}
          </button>
          {stage[i] === 1 && <span className="kbd"> · devamı için tekrar tıkla</span>}
          {stage[i] === 2 && (
            <>
              <p dangerouslySetInnerHTML={{ __html: body }} />
              {drafts[i] && <button className="draft" onClick={() => onDraft(drafts[i])}>SQL taslağını göster ↗</button>}
            </>
          )}
        </div>
      ))}
    </div>
  )
}
