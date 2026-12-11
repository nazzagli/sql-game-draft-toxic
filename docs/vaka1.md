# Vaka 1 — Düğün Pastası

> ⚠️ Bu dosya çözümü içerir.

Veri: `data/vaka1.sqlite` dosyasında. `python3 generators/vaka1_dugun.py` komutuyla yeniden üretilir (tohum: 1907).

## Olay raporu (oyuncunun okuduğu metin)

> **14 Kasım 2026, Cumartesi.** Bir düğün salonunda 120 kişilik bir düğün yapıldı. Gece 23:30'dan itibaren misafirler mide bulantısı, kusma ve boğazda yanma şikâyetiyle hastaneye başvurmaya başladı.
>
> Salon yönetimi ve aileler düğün pastasından şüpheleniyor. Pastanenin adı sosyal medyada çoktan dolaşmaya başladı.
>
> Hastaneden başvuru kayıtları, salondan misafir listesi, menü ve servis kayıtları sana iletildi. **Zehirlenmenin kaynağını bul.**

## Tablolar

| Tablo | İçerik |
|---|---|
| `misafirler` | misafir_id, ad, soyad, yas, taraf (gelin/damat), masa_no |
| `masalar` | masa_no, konum, garson_id (masanın sorumlu garsonu) |
| `garsonlar` | garson_id, ad |
| `menu` | yemek_id, yemek, tur |
| `siparisler` | misafir_id, yemek_id (kim neyi yedi) |
| `servis` | servis_id, misafir_id, esya (çatal/bıçak/kaşık), garson_id (eşyayı getiren garson), saat |
| `hastane_basvurulari` | basvuru_id, misafir_id, basvuru_saati, belirtiler, siddet |
| `lab_sonuclari` | numune_id, numune, sonuc |

## Gizli gerçek
Garson **Yusuf** temiz çatallar bitince depodaki bir kutudan çatal almış. Kutunun üstüne bir temizlik kimyasalı devrilmiş ve Yusuf bunu fark etmemiş. **Yusuf'un getirdiği çatalı kullanan herkes zehirlenmiş, başka kimse zehirlenmemiş.**

- Yusuf'un kendi masaları olan **7, 8 ve 9** numaralı masalarda çatal alan herkes hasta.
- **10 numaralı masanın** sorumlusu Hande. Ama Hande yoğun olduğu için masanın yarısına (5 kişi) çatalı Yusuf getirmiş. O 5 kişi hasta, diğer 5 kişi sağlam.
- Toplam **32 kişi** zehirlenmiş.

Yusuf'un masalarında sağlam kalan 3 kişi var. Bunlar ipucu:
- **2 çocuk:** Çocuklara çatal değil sadece kaşık verilmiş.
- **1 misafir yemekten önce ayrılmış:** Sipariş ve servis kaydı yok.

## Çözüm yolu

**1. Kimler hasta?** (SELECT, ORDER BY)
```sql
SELECT * FROM hastane_basvurulari ORDER BY basvuru_saati;
```
32 başvuru var, belirtiler birbirine benziyor.

**2. Pasta suçlu mu?** (JOIN, WHERE, alt sorgu)
```sql
SELECT COUNT(*)
FROM hastane_basvurulari
WHERE misafir_id NOT IN (SELECT misafir_id FROM siparisler WHERE yemek_id = 7);
```
Hastaların 10'u hiç pasta yememiş. Pasta yiyen 89 kişiden 67'si de sağlam. **Pasta açıklama değil.** Laboratuvar da yemeklerin hepsini temiz bulmuş.

**3. Hastalar nerede oturuyor?** (JOIN, GROUP BY)
```sql
SELECT m.masa_no, COUNT(*) AS hasta
FROM hastane_basvurulari h
JOIN misafirler m ON m.misafir_id = h.misafir_id
GROUP BY m.masa_no;
```
Hastalar sadece 7, 8, 9 ve 10 numaralı masalarda. 7, 8 ve 9'un garsonu Yusuf. Ama 10'un garsonu Hande ve orada sadece 5 kişi hasta. **Garson tek başına açıklama değil gibi görünüyor.**

**4. Servis kaydına bak** (çoklu JOIN)
```sql
SELECT g.ad, s.esya, COUNT(*) AS kisi, COUNT(h.basvuru_id) AS hasta
FROM servis s
JOIN garsonlar g ON g.garson_id = s.garson_id
LEFT JOIN hastane_basvurulari h ON h.misafir_id = s.misafir_id
GROUP BY g.ad, s.esya;
```
**Yusuf'un getirdiği çatalı alan 32 kişinin 32'si hasta.** Yusuf'un getirdiği başka bir şey yok. 10 numaralı masada hasta olan 5 kişinin çatalını da Yusuf getirmiş.

## Rapor soruları ve cevap anahtarı
| # | Soru | Cevap |
|---|---|---|
| 1 | Zehirlenmenin kaynağı ne? | Çatallar (pasta değil) |
| 2 | Çatalları hangi garson dağıttı? | Yusuf |
| 3 | Kaç kişi zehirlendi? | 32 |

## Neden işe yaradı? (çözümden sonra gösterilecek açıklama)
- **Hastaların çoğunun pasta yemiş olması pastayı suçlu yapmaz.** Misafirlerin çoğu pasta yemiş. Hasta olanlarla olmayanlarda pasta yeme oranı neredeyse aynı. Bir şeyin suçlu olması için **onu yapanlarda belirgin şekilde daha sık** görülmesi gerekir.
- **`masalar` tablosu yarım bir hikaye anlatıyordu.** Masanın sorumlu garsonu, o masaya her şeyi getiren kişi olmayabilir. Gerçek, daha ayrıntılı olan `servis` tablosundaydı.
- **İstisnalar ipucudur.** Yusuf'un masalarında sağlam kalan çocuklar çatal almamıştı. Bu, kaynağın çatal olduğunu doğruluyor.

## Tasarım notları
- Bulaşık makineleri çıkarıldı. Bakım tarihleri ipucunu fazla kolay veriyordu.
- Zehirli çatalı alan herkes hastalanıyor, başka kimse hastalanmıyor. Gürültü (ilgisiz başvuru) yok. İlk vaka olduğu için kesin ve çözülebilir olması önemli.
- 10 numaralı masa tasarımın kilidi: oyuncuyu `masalar` tablosundan `servis` tablosuna geçmeye zorluyor.
