import { CASES } from '../cases/index.js'

const LOG = [
  ['23:30', 'Acil servis', 'İlk başvuru: mide bulantısı, boğazda yanma'],
  ['23:43', 'Acil servis', 'Aynı düğünden ikinci başvuru'],
  ['00:10', 'Acil servis', 'Başvuru sayısı 6'],
  ['09:10', 'Fabrika revir', 'Baş dönmesi, gözlerde yanma'],
  ['11:01', 'Fabrika revir', 'Aynı hattan ikinci işçi'],
  ['—', 'Halk sağlığı', 'Dosyalar toksikoloji birimine iletildi'],
]

export default function Home({ progress }) {
  const solved = Object.keys(progress.state.solved).length
  return (
    <main className="home">
      <section className="hero wrap">
        <p className="eyebrow"><span className="pulse" aria-hidden="true" /> Toksikoloji birimi · açık dosya: {CASES.length - solved}</p>
        <h1 className="hero-title">Biri zehirlendi.<br />Kayıtlar <em>neden</em> olduğunu biliyor.</h1>
        <p className="hero-lead">Sen bir toksikologsun. Her vaka dosyasında gerçek bir veritabanı var: hastane kayıtları, servis listeleri, vardiya planları. SQL sorguları yazarak kaynağı bul ve raporunu teslim et.</p>
        <div className="hero-cta">
          <a className="btn primary big" href={solved ? '#/vakalar' : '#/vaka/1'}>{solved ? 'Dosyalara dön' : 'İlk vakayı aç'}</a>
          <a className="btn ghost big" href="#/vakalar">Bütün dosyalar</a>
        </div>
      </section>

      <section className="wrap log" aria-label="Gelen kayıtlar">
        <div className="log-head"><span>Gelen kayıtlar</span><span>kaynak belirsiz</span></div>
        <ol>
          {LOG.map(([t, where, what], i) => (
            <li key={i} style={{ '--i': i }}><time>{t}</time><span className="where">{where}</span><span>{what}</span></li>
          ))}
        </ol>
      </section>

      <section className="wrap steps" aria-label="Nasıl oynanır">
        <div><b>1</b><h3>Dosyayı oku</h3><p>Olay raporu neyin olduğunu anlatır. Herkesin şüphelendiği bir şey vardır. Genellikle yanlıştır.</p></div>
        <div><b>2</b><h3>Kayıtları sorgula</h3><p>Tabloları incele, sorgu yaz, sonuçları karşılaştır. Takılırsan ipuçları adım adım açılır.</p></div>
        <div><b>3</b><h3>Raporu teslim et</h3><p>Kaç kişi, hangi kaynak, kim? Doğru rapor XP kazandırır ve yeni dosyaların kilidini açar.</p></div>
      </section>
    </main>
  )
}
