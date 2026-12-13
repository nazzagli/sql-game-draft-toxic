# Hikaye defteri

## Ana fikir
Oyuncu bir **toksikolog**. Halk sağlığı biriminde çalışıyor. Her vaka bir zehirlenme olayı: oyuncu kayıtları sorgulayarak kaynağı buluyor ve bir rapor yazıyor.

**Vakalar birbirine bağlı değil.** Her biri kendi başına bir olay, kendi veritabanı ve kendi çözümü var. Ortak bir kötü adam ya da gizli bir bileşik yok.

> Vaka 1 ve Vaka 2 oynanabilir prototip olarak hazır. Diğer vakalar fikir olarak duruyor, ayrıntılandırılmadı.

## Vakalar
| Seviye | Vaka | Hikaye | SQL | XP |
|---|---|---|---|---|
| Başlangıç | Düğün Pastası | Bir düğünden sonra misafirler hastalanıyor. | SELECT, WHERE, ORDER BY, ilk JOIN | 50 |
| Başlangıç | Sessiz Fabrika | İşçiler hastalanıyor, herkes boya bölümünden şüpheleniyor. Asıl kaynak bozuk bir boya partisi. | GROUP BY, HAVING, MIN | 100 |
| Orta | Hatalı Parti | Kirlenmiş bir ilaç partisini depodan eczaneye kadar izle. | çoklu JOIN, alt sorgu, CTE | 300 |
| İleri | Deneme | Bir ilaç toplamda iyi görünüyor, gruplara ayırınca ölümcül çıkıyor (Simpson paradoksu). | çok sütunlu GROUP BY, CASE | 500 |
| İleri | Sıfırıncı Hasta | Laboratuvar kayıtları sonradan değiştirilmiş. Bozuk kayıtları bul ve düzelt. | window (LAG), UPDATE, transaction / ROLLBACK | 1000 |

Rütbeler: Stajyer → Araştırmacı → Uzman → Baş Toksikolog.

## Vaka 1 — Düğün Pastası

**Olay:** Bir düğünden sonraki gece onlarca misafir mide bulantısı ve kusmayla hastaneye başvuruyor. Herkes düğün pastasından şüpheleniyor.

**Gerçek:** Suçlu pasta değil, **garson Yusuf'un tatlı çatalları.** Temiz çatallar bitince depodan, üstüne temizlik kimyasalı devrilmiş bir kutudan çatal almış. Kutu 7 ve 8 numaralı masalara ve 9 numaralı masanın yarısına yetmiş, sonra temiz çatal vermiş. Zehirli çatalla pasta yiyenler hastalanıyor, çatalı alıp pasta yemeyenler sağlam kalıyor.

Ayrıntılı tasarım ve çözüm: [vaka1.md](vaka1.md) (⚠️ spoiler)

## Vaka 2 — Sessiz Fabrika

**Olay:** Bir tekstil fabrikasında işçiler baş dönmesi ve bulantıyla revire gidiyor. Hastaların hepsi boya bölümünden.

**Gerçek:** Suçlu bölümün tamamı değil, **bozuk gelen B-17 boya partisi.** Bu parti kullanılan vardiyalarda maskesiz çalışan herkes hastalanıyor. İlk hasta varilleri açıp boyayı karıştıran işçi.

Ayrıntılı tasarım ve çözüm: [vaka2.md](vaka2.md) (⚠️ spoiler)
