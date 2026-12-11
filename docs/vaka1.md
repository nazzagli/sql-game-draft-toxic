# Vaka 1 — Düğün Pastası

> ⚠️ Bu dosya çözümü içerir.

Veri: `data/vaka1.sqlite` dosyasında. Yeniden üretmek için sırayla `python3 generators/vaka1_dugun.py` (tohum: 1907) ve `python3 generators/vaka1_sadelestir.py` çalıştırılır.

## Olay raporu (oyuncunun okuduğu metin)

> **14 Kasım 2026, Cumartesi.** Bir düğün salonunda 120 kişilik bir düğün yapıldı. Gece 23:30'dan itibaren misafirler mide bulantısı, kusma ve boğazda yanma şikâyetiyle hastaneye başvurmaya başladı.
>
> Hastaneden başvuru kayıtları, salondan misafir listesi, menü ve servis kayıtları sana iletildi. **Zehirlenmenin kaynağını bul.**

## Tablolar

| Tablo | İçerik |
|---|---|
| `misafirler` | misafir_id, ad, soyad, yas, taraf (gelin/damat), masa_no |
| `masalar` | masa_no, konum, garson_id (masanın sorumlu garsonu) |
| `garsonlar` | garson_id, ad |
| `menu` | yemek_id, yemek, tur (sadece "Ana yemek" ve "Düğün pastası") |
| `servis` | servis_id, misafir_id, yemek (NULL ise yemek gelmedi), esya (çatal / tatlı çatalı), garson_id, saat |
| `hastane_basvurulari` | basvuru_id, misafir_id, basvuru_saati, belirtiler, siddet |

Kimse yemek seçmiyor: herkese aynı ana yemek geliyor, tatlıda pasta bazılarına geliyor. `servis` misafir başına iki satır (toplam 238). `siparisler` ve `lab_sonuclari` tabloları kaldırıldı.

## Gizli gerçek
Tatlı servisinde garson **Yusuf**'un temiz tatlı çatalları bitmiş. Depodan, üstüne temizlik kimyasalı devrilmiş bir kutudan çatal almış.

- Kutudaki çatallar **7 ve 8 numaralı masalara** ve **9 numaralı masanın ilk 5 kişisine** yetmiş (22:02–22:13).
- Kutu bitince Yusuf mutfaktan temiz çatal getirip 9 numaralı masanın kalanına onları vermiş (22:33–22:34).
- Zehirli çatalı alan **22 yetişkin** var. Bunlardan pastayı o çatalla yiyen **19 kişi** zehirlenmiş.
- **3 kişi** zehirli çatalı almış ama pastası gelmediği için çatalı hiç kullanmamış ve sağlam kalmış.
- Pasta kendisi temiz. Pasta yiyen 92 kişiden 73'ü sağlam.

## Çözüm yolu

**1. Kimler hasta?**
```sql
SELECT * FROM hastane_basvurulari ORDER BY basvuru_saati;
```

**2. Pasta suçlu mu?** Hastaların hepsi pasta yemiş. Pasta çok şüpheli görünüyor.
```sql
SELECT COUNT(*) FROM servis WHERE yemek = 'Düğün pastası';
```
Ama 92 kişi pasta yemiş ve sadece 19'u hasta. **Pasta gerekli ama yeterli değil.** Pastayla birlikte başka bir şey olmalı.

**3. Hastalar nerede oturuyor?**
```sql
SELECT m.masa_no, COUNT(*) AS hasta
FROM hastane_basvurulari h
JOIN misafirler m ON m.misafir_id = h.misafir_id
GROUP BY m.masa_no;
```
Sadece 7, 8 ve 9 numaralı masalar. Üçünün de garsonu Yusuf.

**4. Pastayla birlikte ne geldi?**
```sql
SELECT g.ad, s.esya, COUNT(*) AS kisi, COUNT(h.basvuru_id) AS hasta
FROM servis s
JOIN garsonlar g ON g.garson_id = s.garson_id
LEFT JOIN hastane_basvurulari h ON h.misafir_id = s.misafir_id
WHERE s.esya = 'tatlı çatalı'
GROUP BY g.ad;
```
Hastaların hepsi Yusuf'tan tatlı çatalı almış.

**5. 9 numaralı masada neden sadece bir kısmı hasta?**
```sql
SELECT m.ad, s.saat, h.basvuru_id IS NOT NULL AS hasta
FROM servis s
JOIN misafirler m ON m.misafir_id = s.misafir_id
LEFT JOIN hastane_basvurulari h ON h.misafir_id = s.misafir_id
WHERE m.masa_no = 9 AND s.esya = 'tatlı çatalı'
ORDER BY s.saat;
```
22:13'e kadar dağıtılan çatallarda hastalar var, 22:33'ten sonrakilerde hiç yok. **Yusuf'un elindeki çatallar bir noktada değişmiş.**

## Rapor soruları ve cevap anahtarı
| # | Soru | Cevap |
|---|---|---|
| 1 | Kaç kişi zehirlendi? | 19 |
| 2 | Zehirlenmenin kaynağı ne? (açık uçlu) | İçinde "çatal" geçen cevap ("ana yemek çatalı" hariç) |
| 3 | Bunu hangi garson servis etti? (devam sorusu, 2. soru doğru bilinince açılır) | Yusuf |

## Neden işe yaradı? (çözümden sonra gösterilecek açıklama)
- **Hastaların hepsinin pasta yemiş olması pastayı suçlu yapmaz.** Pasta yiyen 92 kişinin 73'ü sağlam. Pasta zehirlenmenin **yolu** oldu, **kaynağı** değil.
- **İki koşul birlikte aranmalı.** Zehirlenmek için hem Yusuf'un erken dağıttığı çatalı almak hem de pastayı onunla yemek gerekiyordu. Tatlı çatalı gelip pastası gelmeyen 3 kişi bunu kanıtlıyor.
- **Saat sütunu gizli bir ipucuydu.** 9 numaralı masada 22:13'ten önce ve 22:33'ten sonra dağıtılan çatallar farklı sonuç veriyor.

## Tasarım notları
- Bulaşık makineleri çıkarıldı. Bakım tarihleri ipucunu fazla kolay veriyordu.
- Kural kesin: zehirli çatal + pasta = hasta. Başka hiç kimse hasta değil. Gürültü (ilgisiz başvuru) yok.
- 9 numaralı masa tasarımın kilidi: oyuncuyu saat sütununa bakmaya zorluyor.
- Laboratuvar sonuçları kaldırıldı: menüde iki yemek kalınca ikisini de temiz göstermek cevabı ele veriyordu.
- Zehirli çatalı alıp pasta yemeyen 3 kişi sabit: (masa 7, koltuk 6), (8, 2), (9, 4).
