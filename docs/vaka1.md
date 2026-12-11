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
| `masalar` | masa_no, konum, garson_id |
| `garsonlar` | garson_id, ad |
| `menu` | yemek_id, yemek, tur |
| `siparisler` | misafir_id, yemek_id (kim neyi yedi) |
| `servis` | misafir_id, tepsi_no (kimin çatal bıçağı hangi tepsiden geldi) |
| `bulasik_partileri` | tepsi_no, makine_no, yikama_saati, gorevli |
| `makineler` | makine_no, model, son_bakim |
| `hastane_basvurulari` | basvuru_id, misafir_id, basvuru_saati, belirtiler, siddet |
| `lab_sonuclari` | numune_id, numune, sonuc |

## Gizli gerçek
3 numaralı bulaşık makinesinin (Winterhalter PT-M) durulama adımı arızalı. Son bakımı 11 Mart 2026'da yapılmış, yani 8 aydır bakım görmemiş. Bu makinede yıkanan 3, 6, 9, 12 ve 15 numaralı tepsilerdeki çatal bıçaklarda deterjan kalıntısı kalmış. Bu tepsilerden servis alan 40 kişiden 31'i zehirlenmiş.

## Çözüm yolu

**1. Kimler hasta?** (SELECT, ORDER BY)
```sql
SELECT * FROM hastane_basvurulari ORDER BY basvuru_saati;
```
33 başvuru var. Dikkatli bakınca 2 tanesi diğerlerinden farklı:
- 21:15'te "ciltte kızarıklık, kaşıntı": yemekten önce, alerji.
- 03:40'ta "baş ağrısı, baş dönmesi": büyük ihtimalle alkol.

Geriye kalan **31 kişi** zehirlenme vakası.

**2. Pasta suçlu mu?** (JOIN, WHERE)
```sql
SELECT m.ad, m.soyad
FROM hastane_basvurulari h
JOIN misafirler m ON m.misafir_id = h.misafir_id
WHERE h.misafir_id NOT IN (SELECT misafir_id FROM siparisler WHERE yemek_id = 7);
```
Hastaların 10'u hiç pasta yememiş. Pasta yiyen 88 kişiden 67'si de sağlam. **Pasta açıklama değil.** Laboratuvar da yemeklerin hepsini temiz bulmuş.

**3. Başka ortak nokta ne?** Oyuncu `servis` ve `bulasik_partileri` tablolarını fark eder.
```sql
SELECT b.makine_no, COUNT(*) AS hasta_sayisi
FROM hastane_basvurulari h
JOIN servis s ON s.misafir_id = h.misafir_id
JOIN bulasik_partileri b ON b.tepsi_no = s.tepsi_no
GROUP BY b.makine_no;
```
Hastaların hepsi (gürültü olan 2 kişi hariç) **3 numaralı makineden** çatal almış.

**4. Doğrulama**
```sql
SELECT * FROM makineler;
```
3 numaralı makinenin son bakımı 2026-03-11. Diğerleri Eylül ve Ekim'de bakım görmüş.

## Rapor soruları ve cevap anahtarı
| # | Soru | Cevap |
|---|---|---|
| 1 | Zehirlenmenin kaynağı ne? | Çatal bıçaklardaki deterjan kalıntısı (pasta değil) |
| 2 | Hangi bulaşık makinesi sorumlu? | 3 |
| 3 | Kaç kişi zehirlendi? | 31 |

## Neden işe yaradı? (çözümden sonra gösterilecek açıklama)
- **Hastaların çoğunun pasta yemiş olması pastayı suçlu yapmaz.** Misafirlerin %73'ü pasta yemiş. Hasta olanlarla olmayanlarda pasta yeme oranı neredeyse aynı. Bir şeyin suçlu olması için **onu yapanlarda belirgin şekilde daha sık** görülmesi gerekir.
- **JOIN gizli bağlantıyı ortaya çıkardı.** Hasta listesi tek başına bir şey söylemiyordu. `servis` ve `bulasik_partileri` tablolarıyla birleşince ortak nokta göründü.
- **Veriyi temizlemek de işin parçası.** Aynı tabloda olan her başvuru aynı olaya ait değil. Saat ve belirtiler farklı olan kayıtları ayırmak gerekiyordu.

## Tasarım notları
- Aynı masada hem zehirli hem temiz tepsiden servis alan misafirler var (12 masanın hepsinde). Böylece "masa" ya da "garson" da yanlış bir iz oluyor.
- Zehirli çatalı alanların %85'i hastalanıyor, hepsi değil. Gerçek hayattaki gibi.
