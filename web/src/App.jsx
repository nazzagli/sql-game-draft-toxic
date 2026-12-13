import { useEffect } from 'react'
import { CASES } from './cases/index.js'
import { useProgress } from './lib/progress.js'
import { useRoute } from './lib/route.js'
import Header from './components/Header.jsx'
import Home from './components/Home.jsx'
import CaseFiles from './components/CaseFiles.jsx'
import CaseScreen from './components/CaseScreen.jsx'

export default function App() {
  const route = useRoute()
  const progress = useProgress()
  const current = route.page === 'case' ? CASES.find((c) => c.id === route.id) : null
  const locked = current && progress.xp < current.requiresXp

  useEffect(() => {
    document.title = current ? `${current.title} · Zehir` : 'Zehir'
  }, [current])

  return (
    <>
      <div className="grain" aria-hidden="true" />
      <Header xp={progress.xp} page={route.page} />
      {route.page === 'home' && <Home progress={progress} />}
      {route.page === 'cases' && <CaseFiles progress={progress} />}
      {route.page === 'case' && current && !locked && <CaseScreen key={current.id} c={current} progress={progress} />}
      {route.page === 'case' && (!current || locked) && (
        <main className="wrap notfound">
          <p className="eyebrow">Erişim yok</p>
          <h1>{current ? 'Bu dosya henüz kilitli.' : 'Böyle bir dosya yok.'}</h1>
          <p>{current ? `Açmak için ${current.requiresXp} XP gerekiyor. Önceki vakaları çöz.` : 'Dosya numarasını kontrol et.'}</p>
          <a className="btn primary" href="#/vakalar">Vaka dosyalarına dön</a>
        </main>
      )}
    </>
  )
}
