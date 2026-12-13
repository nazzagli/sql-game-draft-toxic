# Vaka 2 — Sessiz Fabrika

> ⚠️ Bu dosya çözümü içerir.

Veri: `data/vaka2.sqlite`. Yeniden üretmek için `python3 generators/vaka2_fabrika.py` (tohum: 2210), prototip için `python3 prototype/build.py 2`.

Öğrettiği SQL: `GROUP BY`, `HAVING`, `COUNT(DISTINCT …)`, `MIN` / `ORDER BY … LIMIT 1`.

## Olay raporu (oyuncunun okuduğu metin)

> **16 Ekim 2026, Cuma.** Bir tekstil fabrikasında bu hafta işçiler baş dönmesi, bulantı ve gözlerde yanma şikâyetiyle revire gitmeye başladı. Fabrika iki vardiya çalışıyor: gündüz (08–16) ve gece (16–24).
>
> Revir kayıtları, işçi listesi, vardiya planı ve puantaj sana iletildi. **Zehirlenmenin kaynağını bul.**

## Tablolar

| Tablo | İçerik |
|---|---|
| `isciler` | isci_id, ad, soyad, bolum, gorev, hat (sadece boya: 1–3), vardiya — 80 işçi |
| `vardiyalar` | vardiya_id, tarih, vardiya, hat, boya_partisi — 10 iş günü x 3 hat x 2 vardiya = 60 satır |
| `puantaj` | vardiya_id, isci_id, maske (evet/hayır) — boya işçilerinin hangi vardiyada çalıştığı |
| `revir` | revir_id, isci_id, vardiya_id (o sırada çalıştığı vardiya), revir_saati, belirtiler |

## Gizli gerçek
Boya partisi **B-17** tedarikçiden bozuk gelmiş. 2. hatta 7 ve 8 Ekim'de, 3. hatta 9 Ekim'de kullanılmış. O vardiyalarda maskesiz çalışan herkes hastalanıyor. Başka hiçbir partide, başka hiçbir bölümde hasta yok (gürültü yok).

- İlk hasta **Kemal Aksoy**: 2. hat gündüz, boya karıştırma. 7 Ekim 09:10'da revire geliyor, ertesi gün 08:40'ta tekrar geliyor.
- 18 revir kaydı, **17 hasta**.
- Boya bölümünde 30 işçi var, 13'ü sağlam. 1. hatta hiç hasta yok.

İstisnalar:
- 2. hat gece ve 3. hat gündüz ekibinden birer işçi her zaman maske takıyor → sağlam.
- 3. hat gece ekibinden biri 9 Ekim'de izinli → sağlam.
- 2. hat gece ekibinden biri 7 Ekim'de izinli → 8 Ekim'de hastalanıyor (o vardiyada tek hasta).
- 1. hatta da maske takan biri var, ilgisi yok. Birkaç sıradan izin daha var, onların da ilgisi yok.

## Oyuncunun yolu
1. `COUNT(DISTINCT isci_id)` → 17 kişi (18 kayıt).
2. `GROUP BY bolum` → hepsi boya. Herkesin şüphesi doğru gibi.
3. Boya bölümünde hat/vardiya bazında işçi ve hasta sayısı → bölümün tamamı etkilenmemiş, 1. hat temiz.
4. `revir JOIN vardiyalar … GROUP BY boya_partisi HAVING COUNT(DISTINCT isci_id) >= 3` → sadece B-17.
5. `ORDER BY revir_saati LIMIT 1` → Kemal Aksoy.

## Rapor
1. Kaç işçi zehirlendi? → **17**
2. Kaynak ne? (serbest metin, "B-17" geçmesi yeterli) → **B-17 boya partisi**
3. Devam sorusu, kaynak doğruysa açılır: İlk hastalanan kim? ("Kemal" ya da "Aksoy" yeterli) → **Kemal Aksoy**
4. Ekstra soru, vaka çözülünce açılır, isteğe bağlı (+20 XP): B-17 vardiyalarında çalışıp hastalanmayanları ne korudu? ("maske" geçmesi yeterli) → **Maske**
