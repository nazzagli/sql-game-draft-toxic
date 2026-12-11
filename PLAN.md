# Yol haritası

Bu dosya projenin planını ve ilerlemesini tutar. Her çalışma oturumundan sonra **İlerleme günlüğü** bölümü güncellenir.

## İlke
Önce tek bir vakayı (Düğün Pastası) uçtan uca oynanır hale getir. Motor ortaya çıkınca diğer vakalar sadece yeni veri ve yeni hikaye olacak.

## Adımlar

### 1. Hikaye defteri
- [x] Ana fikir: toksikolog, zehirlenme vakaları
- [x] Vaka listesi ve öğrettiği SQL konuları
- [x] Vaka 1'in ana fikri: suçlu pasta değil, kötü yıkanmış çatallar
- [x] Vakalar birbirine bağlı değil, her biri ayrı bir olay
- [ ] Tekrar eden karakterler (vakaları veren amir, laboratuvar arkadaşı) — sonra

### 2. Vaka 1 — Düğün Pastası: veri
- [ ] Şema: `misafirler`, `masalar`, `menu`, `siparisler`, `servis`, `bulasik_partileri`, `semptomlar`, `lab_sonuclari`
- [ ] Python veri üreteci (gizli kaynak → tutarlı veri, yanıltıcı ipuçları)
- [ ] Cevap anahtarı ve rapor soruları
- [ ] "Bu sorgu neden işe yaradı?" açıklamaları

### 3. Vaka ekranı
- [ ] React + Vite + sql.js kurulumu
- [ ] Vaka dosyası, şema görünümü, sorgu editörü, sonuç tablosu
- [ ] Not defteri (ipuçlarını sabitleme)
- [ ] Rapor formu ve XP
- [ ] Yeni başlayanlar için Türkçe hata mesajları

### 4. Oyun testi
- [ ] 2–3 kişiye oynat: nerede takıldılar, ne kadar sürdü, sıkıldılar mı?
- [ ] Bulgulara göre düzelt

### 5. Genişletme
- [ ] Vaka listesi sayfası, XP ve rütbeler
- [ ] Vaka 2: Kuyu
- [ ] Vaka 3–6
- [ ] Yayınlama (GitHub Pages ya da Vercel)

## Kararlar
| Tarih | Karar |
|---|---|
| 2026-12-11 | Tema: bilim insanı / zehirlenme. Dedektif türünden ayrışmak için seçildi. |
| 2026-12-11 | Yapı: SQL Noir gibi bağımsız vaka dosyaları. "Her gün yeni veri" yapısı kafa karıştırdığı için bırakıldı. |
| 2026-12-11 | Kilitler XP ile açılır, ücret yok. |
| 2026-12-11 | Vaka 1'in kaynağı pasta değil, 3 numaralı makinede kötü yıkanan çatallar. |
| 2026-12-11 | Vakalar arasında ortak hikaye (K-7) yok. Her vaka ayrı. Şimdilik sadece Vaka 1'e odaklanılıyor. |

## İlerleme günlüğü
### 2026-12-11
- Rakip SQL oyunları incelendi (SQL Murder Mystery, SQL Noir, SQL Island, Lost at SQL, Query the Murder…). Bulunan boşluklar: tür tekdüzeliği, veri değiştirmenin hiç olmaması, açıklama eksikliği.
- Zehir fikri ve vaka yapısı belirlendi.
- Repo kuruldu.
- K-7 fikri bırakıldı: vakalar birbirinden bağımsız olacak.
