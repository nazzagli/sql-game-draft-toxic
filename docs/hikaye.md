# Hikaye defteri

## Ana fikir
Oyuncu bir **toksikolog**. Halk sağlığı biriminde çalışıyor. Her vaka bir zehirlenme olayı: oyuncu kayıtları sorgulayarak kaynağı buluyor ve bir rapor yazıyor.

**Vakalar birbirine bağlı değil.** Her biri kendi başına bir olay, kendi veritabanı ve kendi çözümü var. Ortak bir kötü adam ya da gizli bir bileşik yok.

> Şu an sadece Vaka 1 üzerinde çalışılıyor. Diğer vakalar fikir olarak duruyor, ayrıntılandırılmadı.

## Vakalar
| Seviye | Vaka | Hikaye | SQL | XP |
|---|---|---|---|---|
| Başlangıç | Düğün Pastası | Bir düğünden sonra misafirler hastalanıyor. | SELECT, WHERE, ORDER BY, ilk JOIN | 50 |
| Başlangıç | Kuyu | Bir köyde hastalar haritada kümeleniyor. Hangi su kaynağı? | GROUP BY, COUNT | 100 |
| Orta | Sessiz Fabrika | İşçiler hastalanıyor, ama sadece bazı vardiyalarda. | JOIN, tarih işlemleri, HAVING | 200 |
| Orta | Hatalı Parti | Kirlenmiş bir ilaç partisini depodan eczaneye kadar izle. | çoklu JOIN, alt sorgu, CTE | 300 |
| İleri | Deneme | Bir ilaç toplamda iyi görünüyor, gruplara ayırınca ölümcül çıkıyor (Simpson paradoksu). | çok sütunlu GROUP BY, CASE | 500 |
| İleri | Sıfırıncı Hasta | Laboratuvar kayıtları sonradan değiştirilmiş. Bozuk kayıtları bul ve düzelt. | window (LAG), UPDATE, transaction / ROLLBACK | 1000 |

Rütbeler: Stajyer → Araştırmacı → Uzman → Baş Toksikolog.

## Vaka 1 — Düğün Pastası

**Olay:** Bir düğünden sonraki gece onlarca misafir mide bulantısı ve kusmayla hastaneye başvuruyor. Herkes düğün pastasından şüpheleniyor.

**Gerçek:** Suçlu pasta değil, **garson Yusuf'un tatlı çatalları.** Temiz çatallar bitince depodan, üstüne temizlik kimyasalı devrilmiş bir kutudan çatal almış. Kutu 7 ve 8 numaralı masalara ve 9 numaralı masanın yarısına yetmiş, sonra temiz çatal vermiş. Zehirli çatalla pasta yiyenler hastalanıyor, çatalı alıp pasta yemeyenler sağlam kalıyor.

Ayrıntılı tasarım ve çözüm: [vaka1.md](vaka1.md) (⚠️ spoiler)
