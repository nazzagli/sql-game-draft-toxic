import { useEffect, useState } from 'react'

/** Hash tabanlı yönlendirme: #/ · #/vakalar · #/vaka/2 */
export function useRoute() {
  const [hash, setHash] = useState(() => location.hash)
  useEffect(() => {
    const onChange = () => { setHash(location.hash); window.scrollTo(0, 0) }
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  const path = hash.replace(/^#/, '') || '/'
  const m = path.match(/^\/vaka\/(\d+)$/)
  if (m) return { page: 'case', id: Number(m[1]) }
  if (path === '/vakalar') return { page: 'cases' }
  return { page: 'home' }
}
