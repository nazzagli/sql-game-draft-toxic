# Yol haritası

Bu dosya projenin planını ve ilerlemesini tutar. Her çalışma oturumundan sonra **İlerleme günlüğü** bölümü güncellenir.

## İlke
Önce tek bir vakayı (Düğün Pastası) uçtan uca oynanır hale getir. Motor ortaya çıkınca diğer vakalar sadece yeni veri ve yeni hikaye olacak.

## Adımlar

### 1. Hikaye defteri
- [x] Ana fikir: toksikolog, zehirlenme vakaları
- [x] Vaka listesi ve öğrettiği SQL konuları
- [x] Vaka 1'in ana fikri: suçlu pasta değil, garson Yusuf'un dağıttığı zehirli tatlı çatalları
- [x] Vakalar birbirine bağlı değil, her biri ayrı bir olay
- [ ] Tekrar eden karakterler (vakaları veren amir, laboratuvar arkadaşı) — sonra

### 2. Vaka 1 — Düğün Pastası: veri
- [x] Şema: 6 tablo (bkz. docs/vaka1.md)
- [x] Python veri üreteci: `generators/vaka1_dugun.py` → `data/vaka1.sqlite`
- [x] Olay raporu metni
- [x] Cevap anahtarı ve rapor soruları (taslak)
- [x] "Bu sorgu neden işe yaradı?" açıklamaları (taslak)
- [ ] Veriyi bir kez elle oynayıp zorluğu kontrol et

### 3. Vaka ekranı
- [x] Hızlı prototip: `prototype/vaka1.html` (tek dosya, sql.js, veritabanı içine gömülü; `python3 prototype/build.py` ile oluşturulur)
- [x] React + Vite + sql.js kurulumu (`web/`, `npm run dev` / `npm run build`)
- [x] Vaka dosyası, şema görünümü, sorgu editörü, sonuç tablosu
- [ ] Not defteri (ipuçlarını sabitleme)
- [x] Rapor formu ve XP (vakalar arasında taşınıyor, tarayıcıda saklanıyor)
- [x] Yeni başlayanlar için Türkçe hata mesajları

### 4. Oyun testi
- [ ] 2–3 kişiye oynat: nerede takıldılar, ne kadar sürdü, sıkıldılar mı?
- [ ] Bulgulara göre düzelt

### 5. Genişletme
- [x] Vaka listesi sayfası, XP ve rütbeler
- [x] Vaka 2: Sessiz Fabrika — veri üreteci, çözüm belgesi, prototip (`prototype/vaka2.html`)
- [ ] Vaka 3–6
- [ ] Yayınlama (GitHub Pages ya da Vercel)

## Kararlar
| Tarih | Karar |
|---|---|
| 2026-12-11 | Tema: bilim insanı / zehirlenme. Dedektif türünden ayrışmak için seçildi. |
| 2026-12-11 | Yapı: SQL Noir gibi bağımsız vaka dosyaları. "Her gün yeni veri" yapısı kafa karıştırdığı için bırakıldı. |
| 2026-12-11 | Kilitler XP ile açılır, ücret yok. |
| 2026-12-11 | Vaka 1'in kaynağı pasta değil, 3 numaralı makinede kötü yıkanan çatallar. |
| 2026-12-11 | Vaka 1 değişti: bulaşık makineleri çıkarıldı (ipucunu fazla kolay veriyordu). Kaynak garson Yusuf'un dağıttığı çatallar. Sadece onun çatalını alanlar hastalanıyor, gürültü yok. |
| 2026-12-11 | Vaka 1 güncellendi: Hande çıkarıldı. Yusuf'un kutusundaki zehirli çatallar 7, 8 ve 9'un yarısına yetiyor, sonra temiz çatal veriyor. Zehirli çatalı alıp pasta yemeyenler sağlam. |
| 2026-12-11 | Vaka 1 sadeleştirildi: seçim yok, `siparisler` ve `lab_sonuclari` kaldırıldı, `servis` misafir başına iki satır (yemek + eşya). Kaynak sorusu açık uçlu, garson sorusu devam sorusu. |
| 2026-12-13 | Vaka 2 "Kuyu" yerine "Sessiz Fabrika" oldu: GROUP BY + HAVING + MIN. Kaynak tabloda duran bir değer (B-17 boya partisi); havalandırma gibi tahmin gerektiren kaynaklar elendi. İlk hastayı bulmak devam sorusu. |
| 2026-12-13 | Site tasarımı karanlık ve gerilimli. Vaka 2 için Vaka 1 çözülmüş olmalı (50 XP). Maske sorusu isteğe bağlı ekstra soru (+20 XP). |
| 2026-12-11 | Vakalar arasında ortak hikaye (K-7) yok. Her vaka ayrı. Şimdilik sadece Vaka 1'e odaklanılıyor. |

## İlerleme günlüğü
### 2026-12-11
- Rakip SQL oyunları incelendi (SQL Murder Mystery, SQL Noir, SQL Island, Lost at SQL, Query the Murder…). Bulunan boşluklar: tür tekdüzeliği, veri değiştirmenin hiç olmaması, açıklama eksikliği.
- Zehir fikri ve vaka yapısı belirlendi.
- Repo kuruldu.
- K-7 fikri bırakıldı: vakalar birbirinden bağımsız olacak.
- Vaka 1'in veri üreteci yazıldı. 120 misafir, 15 tepsi, 3 makine. 3. makineden çatal alan 40 kişiden 31'i hastalanıyor. Pasta yiyenlerle yemeyenlerde hastalanma oranı neredeyse aynı (%23 / %25). Araya ilgisiz 2 başvuru (alerji, alkol) gürültü olarak eklendi.
- Vaka 1 yeniden tasarlandı: makineler çıktı, suçlu garson Yusuf. 7, 8, 9 numaralı masalar tamamen, 10 numaralı masa yarı yarıya etkilendi. Toplam 32 hasta. Yusuf'un masalarında sağlam kalan 3 kişi ipucu: 2 çocuk (çatal yerine kaşık) ve yemekten önce ayrılan 1 kişi.
- Vaka 1 tekrar güncellendi: Hande çıktı. Kural artık "zehirli tatlı çatalı + pasta = hasta". 19 hasta. 9 numaralı masada çatallar saatle ayrışıyor (22:13'e kadar zehirli, 22:33'ten sonra temiz).
- İlk oynanabilir prototip yapıldı: olay raporu, tablolar, ipuçları, sorgu editörü, Türkçe hata mesajları, rapor formu ve XP.
- Prototip sadeleştirildi: `generators/vaka1_sadelestir.py` eklendi (bıçak/kaşık ve seçmeli yemekler çıktı, `siparisler` ve `lab_sonuclari` kaldırıldı). Tabloya tıklayınca tüm satırlar gösteriliyor. Rapor sırası: kaç kişi → kaynak (açık uçlu, "çatal" yeterli) → garson (devam sorusu). Olay raporundan "aileler pastadan şüpheleniyor" paragrafı çıkarıldı.
- Sıradaki: sitenin arayüzü.

### 2026-12-13
- Vaka 1'e aşamalı ipuçları ve boşluklu SQL taslakları eklendi.
- Vaka 2 tasarlandı: önce Kuyu, sonra HAVING için yemek festivali ve fabrika konuşuldu. Fabrika seçildi, kaynak sadeleştirildi (bozuk boya partisi B-17).
- `generators/vaka2_fabrika.py` → `data/vaka2.sqlite`: 80 işçi, 10 iş günü, 17 hasta, ilk hasta Kemal Aksoy. Çözüm: `docs/vaka2.md`.
- `prototype/vaka2.html` yapıldı, Naz oynayıp çözdü. `prototype/build.py` artık vaka numarası alıyor.
- Vaka 2'ye isteğe bağlı maske sorusu eklendi.
- Site kuruldu (`web/`, React + Vite): ana sayfa, vaka dosyaları (klasör kartları, kilitler, rütbeler), vaka ekranı. Karanlık tema. Vaka içerikleri `web/src/cases/vakaN.js` dosyalarında.
- Sıradaki: siteyi Naz'la birlikte gözden geçirmek, sonra yayınlamak (GitHub Pages).
