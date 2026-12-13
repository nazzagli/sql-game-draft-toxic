import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'

let sqlPromise = null
const bytesCache = new Map()

/** sql.js'i bir kez yükler. */
function loadSql() {
  sqlPromise ??= initSqlJs({ locateFile: () => wasmUrl })
  return sqlPromise
}

/** Vakanın veritabanını yükler. Her çağrı temiz bir kopya döndürür. */
export async function openCaseDb(url) {
  const [SQL, bytes] = await Promise.all([loadSql(), loadBytes(url)])
  return new SQL.Database(bytes)
}

async function loadBytes(url) {
  if (!bytesCache.has(url)) {
    bytesCache.set(url, fetch(url).then((r) => {
      if (!r.ok) throw new Error(`Veritabanı indirilemedi (${r.status})`)
      return r.arrayBuffer()
    }))
  }
  return new Uint8Array(await bytesCache.get(url))
}
