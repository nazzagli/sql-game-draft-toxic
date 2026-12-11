# Hikaye defteri

## Ana fikir
Oyuncu bir **toksikolog**. Halk sağlığı biriminde çalışıyor. Her vaka bir zehirlenme olayı: oyuncu kayıtları sorgulayarak kaynağı buluyor ve bir rapor yazıyor.

Her vakanın numunesinde tanımlanamayan aynı bileşik çıkıyor: **K-7**. İlk vakalarda kimse önemsemiyor. Vakalar ilerledikçe K-7'nin tesadüf olmadığı anlaşılıyor. Finalde (Sıfırıncı Hasta) kimin, neden yaptığı ortaya çıkıyor.

> **Açık soru:** K-7'yi kim yapıyor ve neden? (bkz. PLAN.md, adım 1)

## Vakalar
| Seviye | Vaka | Hikaye | SQL | XP |
|---|---|---|---|---|
| Başlangıç | Düğün Pastası | Bir düğünden sonra misafirler hastalanıyor. | SELECT, WHERE, ORDER BY, ilk JOIN | 50 |
| Başlangıç | Kuyu | Bir köyde hastalar haritada kümeleniyor. Hangi su kaynağı? | GROUP BY, COUNT | 100 |
| Orta | Sessiz Fabrika | İşçiler hastalanıyor, ama sadece bazı vardiyalarda. | JOIN, tarih işlemleri, HAVING | 200 |
| Orta | Hatalı Parti | Kirlenmiş bir ilaç partisini depodan eczaneye kadar izle. | çoklu JOIN, alt sorgu, CTE | 300 |
| İleri | Deneme | Bir ilaç toplamda iyi görünüyor, gruplara ayırınca ölümcül çıkıyor (Simpson paradoksu). | çok sütunlu GROUP BY, CASE | 500 |
| İleri | Sıfırıncı Hasta | Bütün vakalar birleşiyor. Laboratuvar kayıtları sonradan değiştirilmiş. Bozuk kayıtları düzelt. | window (LAG), UPDATE, transaction / ROLLBACK | 1000 |

Rütbeler: Stajyer → Araştırmacı → Uzman → Baş Toksikolog.

## Vaka 1 — Düğün Pastası

**Olay:** Bir düğünden sonraki gece onlarca misafir mide bulantısı ve baş dönmesiyle hastaneye başvuruyor. Herkes düğün pastasından şüpheleniyor.

**Gerçek:** Suçlu pasta değil. Bazı **çatallar** 3 numaralı bulaşık makinesinde yıkanmış. Makinenin durulama adımı arızalı, çatallarda deterjan kalıntısı kalmış. Hastaların ortak noktası yedikleri yemek değil, masalarına giden çatal partisi.

**Oyuncunun yolu:**
1. Hastaları listeler (SELECT, WHERE).
2. Pastayı kontrol eder: pastayı yiyip sağlam kalanlar var, hiç yemeyip hastalananlar da var. Yemek açıklaması tutmuyor.
3. `servis` tablosunu bulur: hangi masaya hangi tepsiden çatal bıçak gitti.
4. `bulasik_partileri` tablosuyla birleştirir (JOIN): hastaların hepsinin çatalı 3 numaralı makineden.
5. Laboratuvar sonucu: çatallardaki kalıntıda tanımlanamayan bir bileşik var, **K-7**.

**Yanıltıcı ipuçları (taslak):**
- Pastayı yiyip hastalanmayan biri (çatalı başka partiden).
- Pasta yemeyip hastalanan biri (aynı masada, çatalı 3. makineden).
- Aynı masada oturup farklı tepsilerden servis alan iki kişi.

**Rapor soruları (taslak):**
1. Zehirlenmenin kaynağı ne?
2. Kaç kişi etkilendi?
3. Hangi makine / parti sorumlu?

**Öğrettiği ders:** İlk bakılan tablo her zaman cevap değildir. Asıl bağlantı fark edilmeyen bir tabloda olabilir.
