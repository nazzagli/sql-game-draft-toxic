import vaka1 from './vaka1.js'
import vaka2 from './vaka2.js'

/** Oynanabilir vakalar. Yeni vaka: veri dosyasını yaz, buraya ekle. */
export const CASES = [vaka1, vaka2]

/** Henüz yazılmamış vakalar: dosya listesinde kilitli görünür. */
export const UPCOMING = [
  { id: 3, title: 'Hatalı Parti', level: 'Orta', xp: 300, sql: ['Çoklu JOIN', 'Alt sorgu', 'CTE'], teaser: 'Kirlenmiş bir ilaç partisi depodan eczanelere dağılmış. İz sür.' },
  { id: 4, title: 'Deneme', level: 'İleri', xp: 500, sql: ['Çok sütunlu GROUP BY', 'CASE'], teaser: 'Bir ilaç toplamda iyi görünüyor. Gruplara ayırınca tablo değişiyor.' },
  { id: 5, title: 'Sıfırıncı Hasta', level: 'İleri', xp: 1000, sql: ['Window', 'UPDATE', 'ROLLBACK'], teaser: 'Laboratuvar kayıtları sonradan değiştirilmiş. Bozuk kayıtları bul ve düzelt.' },
]

export const LEVELS = ['Başlangıç', 'Orta', 'İleri']
