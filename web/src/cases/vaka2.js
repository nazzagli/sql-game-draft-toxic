import db from '../../../data/vaka2.sqlite?url'
import { norm } from '../lib/text.js'

export default {
  id: 2,
  title: 'Sessiz Fabrika',
  level: 'Başlangıç',
  xp: 100,
  requiresXp: 50,
  sql: ['GROUP BY', 'HAVING', 'MIN'],
  date: '16 Ekim 2026, Cuma',
  teaser: 'Bir tekstil fabrikasında işçiler birer birer revire düşüyor. Herkes boya bölümüne bakıyor.',
  report: [
    'Bir tekstil fabrikasında bu hafta işçiler baş dönmesi, bulantı ve gözlerde yanma şikâyetiyle revire gitmeye başladı. Fabrika iki vardiya çalışıyor: gündüz (08–16) ve gece (16–24).',
    'Revir kayıtları, işçi listesi, vardiya planı ve puantaj sana iletildi.',
  ],
  task: 'Zehirlenmenin kaynağını bul ve raporunu yaz.',
  db,
  tableOrder: ['revir', 'isciler', 'vardiyalar', 'puantaj'],
  startQuery: 'SELECT * FROM revir\nORDER BY revir_saati;',
  errorExamples: {
    tables: 'isciler, revir',
    where: "WHERE bolum = 'boya'",
    alias: 'isciler.isci_id ya da kısaltmayla i.isci_id',
  },
  hints: [
    ['Nereden başlamalı?', 'Önce revir kayıtlarına bak: kimler gelmiş, hangi şikâyetlerle, saat kaçta? Raporda kaç <em>işçinin</em> zehirlendiği soruluyor, kaç kayıt olduğu değil. Aynı kişi iki kez gelmiş olabilir.'],
    ['Hastalar hangi bölümden?', 'Revir kayıtlarını işçi listesiyle eşleştir ve hastaları bölüme göre grupla. <code>GROUP BY</code> her bölüm için tek bir satır üretir, <code>COUNT</code> o satırdaki kişileri sayar.'],
    ['Bölümün tamamı mı suçlu?', 'Herkes boya bölümünden şüpheleniyor. Ama boya bölümünde kaç kişi çalışıyor ve bunların kaçı hasta? Aynı bölümde çalışan herkes aynı malzemeyi mi kullandı? Vardiya planında her hattın her vardiyada hangi boyayı kullandığı yazıyor.'],
    ['Hangi partide hasta var?', 'Revir kaydında işçinin o sırada çalıştığı vardiya yazıyor. Vardiyalar tablosuyla eşleştirip hastaları boya partisine göre grupla. <code>HAVING</code>, <code>WHERE</code> gibi süzer ama satırları değil grupları süzer: "en az şu kadar hastası olan partiler" gibi.'],
    ['İlk hasta kim?', 'Bir zincirin başını bulmak için en erken kayda bak. <code>MIN(revir_saati)</code> en küçük saati verir. Kimin olduğunu görmek için kayıtları saate göre sıralayıp ilk satıra bakmak da işe yarar.'],
  ],
  drafts: [
`-- Kaç farklı işçi revire gelmiş?
SELECT COUNT(DISTINCT ______)
FROM revir;`,
`-- Hastalar hangi bölümlerden?
SELECT i.______, COUNT(DISTINCT r.isci_id) AS hasta
FROM revir r
JOIN isciler i ON i.isci_id = r.isci_id
GROUP BY i.______
ORDER BY hasta DESC;`,
`-- Boya bölümünde her hat ve vardiyada kaç işçi var, kaçı hasta?
SELECT i.hat, i.vardiya,
       COUNT(DISTINCT i.isci_id) AS isci,
       COUNT(DISTINCT r.isci_id) AS hasta
FROM isciler i
LEFT JOIN revir r ON r.isci_id = i.isci_id
WHERE i.bolum = '______'
GROUP BY i.hat, i.______;`,
`-- Hangi boya partilerinde en az 3 hasta çıktı?
SELECT v.boya_partisi, COUNT(DISTINCT r.isci_id) AS hasta
FROM revir r
JOIN vardiyalar v ON v.vardiya_id = r.______
GROUP BY v.boya_partisi
HAVING COUNT(DISTINCT r.isci_id) >= ______;`,
`-- İlk revir kaydı kime ait?
SELECT r.revir_saati, i.ad, i.soyad, i.gorev, i.hat, i.vardiya
FROM revir r
JOIN isciler i ON i.isci_id = r.isci_id
ORDER BY r.______
LIMIT 1;`,
  ],
  questions: [
    { id: 'kisi', label: 'Kaç işçi zehirlendi?', type: 'number', check: (v) => v.trim() === '17' },
    {
      id: 'kaynak', label: 'Zehirlenmenin kaynağı ne?', type: 'text', key: true,
      placeholder: 'Bulduğun kaynağı kendi kelimelerinle yaz',
      check: (v) => /b ?-? ?17/.test(norm(v)),
    },
    {
      id: 'ilk', label: 'Devam sorusu: İlk hastalanan işçi kim?', type: 'text', followUp: true,
      placeholder: 'Ad ve soyad',
      check: (v) => { const t = norm(v); return /kemal/.test(t) || /aksoy/.test(t) },
    },
  ],
  solved: [
    ['Boya bölümü etkilenen yerdi, kaynak değil.', 'Hastaların hepsi boya bölümündendi, ama bölümdeki 30 işçinin 13\'ü hiç hastalanmadı. Bölümün tamamı suçlu olsaydı herkes etkilenirdi.'],
    ['Doğru soru "hangi parti?" idi.', 'Hastaları vardiyada kullanılan boya partisine göre gruplayınca tek bir grup kaldı: B-17. Bu parti 2. hatta iki gün, 3. hatta bir gün kullanılmıştı. 1. hatta hiç kullanılmadığı için orada kimse hastalanmadı.'],
    ['İlk vaka zinciri başlattı.', 'İlk hastalanan Kemal Aksoy, 7 Ekim sabahı B-17 varillerini açıp boyayı karıştıran işçiydi. Ertesi gün tekrar revire geldiği için kayıt sayısı (18) hasta sayısından (17) fazlaydı.'],
  ],
  extra: {
    xp: 20,
    question: 'B-17 kullanılan vardiyalarda çalışıp hiç hastalanmayan işçiler var. Onları ne korudu?',
    check: (v) => /maske/.test(norm(v)),
    wrong: 'Değil. B-17 vardiyalarında çalışanların puantaj kayıtlarına bak.',
    answer: ['Maske.', 'B-17 vardiyalarında çalışıp sağlam kalan iki işçinin puantajında maske "evet" yazıyordu. Bu da zehrin havaya karışan bir şey olduğunu doğruluyor. Bir işçi de B-17\'nin kullanıldığı gün izinliydi, o yüzden hiç maruz kalmadı.'],
  },
}
