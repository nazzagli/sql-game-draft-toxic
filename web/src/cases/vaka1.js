import db from '../../../data/vaka1.sqlite?url'
import { norm } from '../lib/text.js'

export default {
  id: 1,
  title: 'Düğün Pastası',
  level: 'Başlangıç',
  xp: 50,
  requiresXp: 0,
  sql: ['SELECT', 'WHERE', 'ORDER BY', 'JOIN'],
  date: '14 Kasım 2026, Cumartesi',
  teaser: '120 kişilik bir düğünden sonra misafirler gece yarısı hastaneye akın ediyor.',
  report: [
    '120 kişilik bir düğünden sonra, gece 23:30\'dan itibaren misafirler mide bulantısı, kusma ve boğazda yanma şikâyetiyle hastaneye başvurmaya başladı.',
    'Hastane kayıtları, misafir listesi, menü ve servis kayıtları sana iletildi.',
  ],
  task: 'Zehirlenmenin kaynağını bul ve raporunu yaz.',
  db,
  tableOrder: ['hastane_basvurulari', 'misafirler', 'masalar', 'menu', 'garsonlar', 'servis'],
  startQuery: 'SELECT * FROM hastane_basvurulari\nORDER BY basvuru_saati;',
  errorExamples: {
    tables: 'misafirler, hastane_basvurulari',
    where: "WHERE ad = 'Yusuf'",
    alias: 'misafirler.misafir_id ya da kısaltmayla m.misafir_id',
  },
  hints: [
    ['Nereden başlamalı?', 'Bir dedektif işe önce kurbanları tanıyarak başlar. Hastane başvurularına bak: kimler gelmiş, hangi şikâyetlerle, saat kaçta? Raporda kaç <em>kişinin</em> zehirlendiği soruluyor, kaç başvuru yapıldığı değil. Aynı kişi iki kez gelmiş olabilir mi, onu da kontrol et.'],
    ['Herkesin şüphelendiği şey', 'Herkes pastadan şüpheleniyor. Bunu test etmek için iki şeyi birlikte öğrenmen gerekiyor: pastayı toplam kaç kişi yedi ve hastaların kaçı pasta yemişti? Pasta gerçekten zehirli olsaydı, yiyenlerin çoğunun hastalanmasını beklerdin. Bulduğun sayılar bu beklentiye uyuyor mu? Uymuyorsa pasta tek başına açıklama olamaz.'],
    ['Hastalar nerede oturuyordu?', 'Zehir salona rastgele dağılmaz. Hasta listesini misafir listesiyle eşleştirip her hastanın hangi masada oturduğunu bul. Hastalar bütün salona mı yayılmış, yoksa birkaç masada mı toplanmış? Toplanmışsa o masaların ortak bir noktası olmalı.'],
    ['Pastayla birlikte ne geldi?', 'Pasta tabağa kendi kendine gelmedi. Servis kayıtlarında pastayla birlikte masalara başka neyin getirildiğine ve bunu kimin getirdiğine bak. Hastaların oturduğu masalara servis yapan kişiyi diğer masalara servis yapanlarla karşılaştır.'],
    ['Saatler ne anlatıyor?', 'Aynı masada aynı şeyi alan herkes hastalanmamış. Servis kayıtlarında bir de saat var. O masadaki servisleri saat sırasına diz ve kimin hasta kimin sağlam olduğunu yanına not et. Hastalar listenin bir bölümünde mi toplanıyor? Arada bir boşluk varsa, o sırada ne değişmiş olabilir?'],
  ],
  drafts: [
`-- Kaç farklı kişi hastaneye başvurmuş?
SELECT COUNT(DISTINCT ______)
FROM hastane_basvurulari;`,
`-- Pastayı kaç kişi yedi, bunların kaçı hasta?
SELECT COUNT(DISTINCT s.misafir_id) AS pasta_yiyen,
       COUNT(DISTINCT h.misafir_id) AS hasta_olan
FROM servis s
LEFT JOIN hastane_basvurulari h ON h.misafir_id = s.______
WHERE s.yemek = '______';`,
`-- Hastalar hangi masalarda?
SELECT m.______, COUNT(*) AS hasta_sayisi
FROM hastane_basvurulari h
JOIN misafirler m ON m.misafir_id = h.misafir_id
GROUP BY ______
ORDER BY hasta_sayisi DESC;`,
`-- Her masaya bu eşyayı hangi garson getirdi, o masada kaç hasta var?
SELECT m.masa_no, g.ad AS garson, COUNT(DISTINCT h.misafir_id) AS hasta
FROM servis s
JOIN misafirler m ON m.misafir_id = s.misafir_id
JOIN garsonlar g ON g.garson_id = s.______
LEFT JOIN hastane_basvurulari h ON h.misafir_id = s.misafir_id
WHERE s.esya = '______'
GROUP BY m.masa_no, g.ad
ORDER BY m.masa_no;`,
`-- Bir masadaki çatal servisleri, saat sırasıyla
SELECT s.saat, g.ad AS garson, m.ad, m.soyad,
       CASE WHEN h.misafir_id IS NULL THEN 'sağlam' ELSE 'HASTA' END AS durum
FROM servis s
JOIN misafirler m ON m.misafir_id = s.misafir_id
JOIN garsonlar g ON g.garson_id = s.garson_id
LEFT JOIN hastane_basvurulari h ON h.misafir_id = s.misafir_id
WHERE s.esya = '______' AND m.masa_no = ______
ORDER BY ______;`,
  ],
  questions: [
    { id: 'kisi', label: 'Kaç kişi zehirlendi?', type: 'number', check: (v) => v.trim() === '19' },
    {
      id: 'kaynak', label: 'Zehirlenmenin kaynağı ne?', type: 'text', key: true,
      placeholder: 'Bulduğun kaynağı kendi kelimelerinle yaz',
      check: (v) => { const t = norm(v); return /catal/.test(t) && !/ana yemek/.test(t) },
    },
    {
      id: 'garson', label: 'Devam sorusu: Bunu hangi garson servis etti?', type: 'select', followUp: true,
      options: ['Serdar', 'Nilay', 'Yusuf', 'Hande'], check: (v) => v === 'Yusuf',
    },
  ],
  solved: [
    ['Pasta zehirlenmenin yolu oldu, kaynağı değil.', 'Hastaların hepsi pasta yemişti, ama pasta yiyen 92 kişinin 73\'ü sağlamdı.'],
    ['İki koşul birlikte aranmalıydı.', 'Zehirlenmek için hem Yusuf\'un dağıttığı ilk çatallardan birini almak hem de pastayı onunla yemek gerekiyordu. Tatlı çatalı gelip pastası gelmeyen 3 kişi sağlam kaldı.'],
    ['Saat sütunu gizli ipucuydu.', '9 numaralı masada 22:13\'ten önce dağıtılan çatallarda hastalar var, 22:33\'ten sonrakilerde yok. Yusuf\'un temiz çatalları bitince depodan aldığı kutunun üstüne temizlik kimyasalı devrilmişti. Kutu bitince mutfaktan temiz çatal getirdi.'],
  ],
  extra: null,
}
