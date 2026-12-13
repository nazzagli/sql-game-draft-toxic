import { useCallback, useEffect, useState } from 'react'
import { CASES } from '../cases/index.js'

const KEY = 'zehir-ilerleme-v1'

export const RANKS = [
  { name: 'Stajyer', xp: 0 },
  { name: 'Araştırmacı', xp: 150 },
  { name: 'Uzman', xp: 500 },
  { name: 'Baş Toksikolog', xp: 1200 },
]

function read() {
  try {
    return { solved: {}, extra: {}, notes: {}, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { solved: {}, extra: {}, notes: {} }
  }
}

export function xpOf(state) {
  let xp = 0
  for (const c of CASES) {
    if (state.solved[c.id]) xp += c.xp
    if (state.extra[c.id] && c.extra) xp += c.extra.xp
  }
  return xp
}

export function rankOf(xp) {
  let current = RANKS[0]
  for (const r of RANKS) if (xp >= r.xp) current = r
  const next = RANKS.find((r) => r.xp > xp) ?? null
  return { current, next }
}

/** Oyuncunun ilerlemesi: çözülen vakalar, ekstra sorular, notlar. Tarayıcıda saklanır. */
export function useProgress() {
  const [state, setState] = useState(read)

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* saklanamazsa oyun yine çalışır */ }
  }, [state])

  const markSolved = useCallback((id) => setState((s) => ({ ...s, solved: { ...s.solved, [id]: true } })), [])
  const markExtra = useCallback((id) => setState((s) => ({ ...s, extra: { ...s.extra, [id]: true } })), [])
  const setNote = useCallback((id, text) => setState((s) => ({ ...s, notes: { ...s.notes, [id]: text } })), [])
  const reset = useCallback(() => setState({ solved: {}, extra: {}, notes: {} }), [])

  return { state, xp: xpOf(state), markSolved, markExtra, setNote, reset }
}
