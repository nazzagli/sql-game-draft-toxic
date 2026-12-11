# Zehir — SQL ile zehirlenme vakaları çöz

> Taslak aşamasında.

**Zehir**, SQL öğreten hikayeli bir tarayıcı oyunu. Oyuncu bir toksikolog. Her vakada bir zehirlenme olayının kaynağını, elindeki veritabanını sorgulayarak buluyor. Vakaların hepsinde aynı tanımlanamayan bileşik, **K-7**, çıkıyor. Son vakada bunun nereden geldiği ortaya çıkıyor.

## Neden farklı
- Çoğu SQL oyunu dedektif/cinayet temalı. Zehir bilim ve salgın araştırması üzerine.
- Vakalar XP ile açılıyor (ücret yok). Rütbeler: Stajyer → Araştırmacı → Uzman → Baş Toksikolog.
- Her vakanın kartında hangi SQL konusunu öğrettiği yazıyor.
- Cevap tek bir isim değil, kısa bir rapor. Çözümden sonra sorgunun neden işe yaradığı açıklanıyor.
- Final vakasında oyuncu ilk kez veriyi değiştiriyor: UPDATE, transaction ve ROLLBACK.
- Vaka verileri, gizli bir "gerçek kaynaktan" tutarlı veri üreten betiklerle oluşturuluyor.

## Teknoloji (plan)
React + Vite + [sql.js](https://sql.js.org) (tarayıcıda SQLite). Sunucu yok, statik site olarak yayınlanacak. Veri üreteçleri Python ile yazılacak.

## Belgeler
- [PLAN.md](PLAN.md): yol haritası ve ilerleme günlüğü
- [docs/hikaye.md](docs/hikaye.md): hikaye defteri, K-7 ve vakalar
