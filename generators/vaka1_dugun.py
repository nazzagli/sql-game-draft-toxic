"""Vaka 1 — Düğün Pastası: veri üreteci.

Gizli gerçek: Tatlı servisinde garson Yusuf'un temiz tatlı çatalları
bitmiş. Depodan, üstüne temizlik kimyasalı devrilmiş bir kutudan çatal
almış. Kutudaki çatallar 7 ve 8 numaralı masalara ve 9 numaralı masanın
yarısına yetmiş. Kutu bitince Yusuf mutfaktan temiz çatal getirip 9 numaralı
masanın kalanına onları vermiş.

Zehirli çatalı alıp pastayı o çatalla yiyenler zehirleniyor. Zehirli çatalı
alıp pasta yemeyenler (çatalı hiç kullanmayanlar) sağlam kalıyor.
Pasta kendisi temiz.

Çalıştırma:  python3 generators/vaka1_dugun.py
Çıktı:       data/vaka1.sqlite
"""

import random
import sqlite3
from pathlib import Path

SEED = 1907
OUT = Path(__file__).resolve().parent.parent / "data" / "vaka1.sqlite"

MISAFIR_SAYISI = 120
MASA_SAYISI = 12
KISI_PER_MASA = 10

GARSONLAR = ["Serdar", "Nilay", "Yusuf", "Hande"]
SUCLU_GARSON = 3                  # Yusuf
ZEHIRLI_TAM_MASALAR = [7, 8]      # kutudaki çatallar bu masalara yetti
YARIM_MASA = 9                    # ilk 5 kişiye kutudan, kalanlara temiz çatal
PASTA_YEMEYENLER = {(7, 6), (8, 2), (9, 4)}   # zehirli çatalı alıp pasta yemeyen (masa, koltuk)

ADLAR = ["Ayşe", "Mehmet", "Zeynep", "Ali", "Elif", "Mustafa", "Fatma", "Ahmet", "Emine", "Hüseyin",
         "Merve", "Hasan", "Selin", "Murat", "Deniz", "Burak", "Esra", "Emre", "Gizem", "Can",
         "Ece", "Kerem", "Buse", "Onur", "İrem", "Serkan", "Derya", "Tolga", "Gül", "Okan",
         "Nur", "Cem", "Pınar", "Barış", "Sibel", "Uğur", "Tuğba", "Volkan", "Aslı", "Kaan"]
SOYADLAR = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Yıldırım", "Öztürk", "Aydın", "Özdemir",
            "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Özkan", "Şimşek"]

MENU = [
    ("Mercimek çorbası", "çorba"),
    ("Humus", "meze"),
    ("Haydari", "meze"),
    ("Tavuk şiş", "ana yemek"),
    ("Etli pilav", "ana yemek"),
    ("Sebzeli güveç", "ana yemek"),
    ("Düğün pastası", "tatlı"),
    ("Meyve tabağı", "tatlı"),
    ("Ayran", "içecek"),
    ("Limonata", "içecek"),
]
PASTA_ID = 7

ZEHIR_BELIRTILERI = ["mide bulantısı", "kusma", "boğazda yanma", "karın ağrısı"]


def main():
    rnd = random.Random(SEED)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    if OUT.exists():
        OUT.unlink()
    db = sqlite3.connect(OUT)
    c = db.cursor()

    c.executescript("""
    CREATE TABLE garsonlar (
        garson_id INTEGER PRIMARY KEY,
        ad TEXT NOT NULL
    );
    CREATE TABLE masalar (
        masa_no INTEGER PRIMARY KEY,
        konum TEXT NOT NULL,
        garson_id INTEGER REFERENCES garsonlar(garson_id)   -- masanın sorumlu garsonu
    );
    CREATE TABLE misafirler (
        misafir_id INTEGER PRIMARY KEY,
        ad TEXT NOT NULL,
        soyad TEXT NOT NULL,
        yas INTEGER,
        taraf TEXT,               -- 'gelin' ya da 'damat'
        masa_no INTEGER REFERENCES masalar(masa_no)
    );
    CREATE TABLE menu (
        yemek_id INTEGER PRIMARY KEY,
        yemek TEXT NOT NULL,
        tur TEXT NOT NULL
    );
    CREATE TABLE siparisler (
        misafir_id INTEGER REFERENCES misafirler(misafir_id),
        yemek_id INTEGER REFERENCES menu(yemek_id)
    );
    CREATE TABLE servis (
        servis_id INTEGER PRIMARY KEY,
        misafir_id INTEGER REFERENCES misafirler(misafir_id),
        esya TEXT,                -- 'çatal', 'bıçak', 'kaşık'
        garson_id INTEGER REFERENCES garsonlar(garson_id),  -- eşyayı getiren garson
        saat TEXT                 -- HH:MM
    );
    CREATE TABLE hastane_basvurulari (
        basvuru_id INTEGER PRIMARY KEY,
        misafir_id INTEGER REFERENCES misafirler(misafir_id),
        basvuru_saati TEXT,       -- YYYY-MM-DD HH:MM
        belirtiler TEXT,
        siddet TEXT               -- 'hafif', 'orta', 'ağır'
    );
    CREATE TABLE lab_sonuclari (
        numune_id INTEGER PRIMARY KEY,
        numune TEXT,
        sonuc TEXT
    );
    """)

    # Garsonlar ve masalar: her garsonun 3 masası var
    c.executemany("INSERT INTO garsonlar VALUES (?,?)", list(enumerate(GARSONLAR, 1)))
    masa_garson = {1: 1, 2: 1, 3: 1, 4: 2, 5: 2, 6: 2, 7: 3, 8: 3, 9: 3, 10: 4, 11: 4, 12: 4}
    konumlar = ["sahne önü", "sahne önü", "sahne önü", "orta", "orta", "orta",
                "pencere kenarı", "pencere kenarı", "pencere kenarı", "bahçe kapısı", "bahçe kapısı", "bahçe kapısı"]
    c.executemany("INSERT INTO masalar VALUES (?,?,?)",
                  [(m, konumlar[m - 1], masa_garson[m]) for m in range(1, MASA_SAYISI + 1)])

    # Misafirler. Bazı masalara bilerek çocuk konur: çocuklara çatal değil kaşık verilir.
    cocuk_koltuklari = {(2, 9), (5, 4), (7, 3), (8, 10), (11, 6)}
    misafirler = []
    for i in range(1, MISAFIR_SAYISI + 1):
        masa = (i - 1) // KISI_PER_MASA + 1
        koltuk = (i - 1) % KISI_PER_MASA + 1
        yas = rnd.randint(5, 9) if (masa, koltuk) in cocuk_koltuklari else rnd.randint(18, 78)
        misafirler.append((i, rnd.choice(ADLAR), rnd.choice(SOYADLAR), yas,
                           "gelin" if masa <= 6 else "damat", masa))
    c.executemany("INSERT INTO misafirler VALUES (?,?,?,?,?,?)", misafirler)
    masa_of = {m[0]: m[5] for m in misafirler}
    yas_of = {m[0]: m[3] for m in misafirler}

    # Yemekten önce ayrılan bir misafir (Yusuf'un masasında): ne sipariş ne servis kaydı var
    erken_ayrilan = next(m[0] for m in misafirler if m[5] == 8 and m[3] >= 18)

    # Menü ve siparişler
    c.executemany("INSERT INTO menu VALUES (?,?,?)", [(i, y, t) for i, (y, t) in enumerate(MENU, 1)])
    yedikleri = {}
    for m in misafirler:
        mid = m[0]
        if mid == erken_ayrilan:
            continue
        secim = set()
        if rnd.random() < 0.6:
            secim.add(1)
        secim.update(rnd.sample([2, 3], rnd.randint(0, 2)))
        secim.add(rnd.choice([4, 5, 6]))
        koltuk = (mid - 1) % KISI_PER_MASA + 1
        zehirli_koltuk = m[5] in ZEHIRLI_TAM_MASALAR or (m[5] == YARIM_MASA and koltuk <= 5)
        if zehirli_koltuk and m[3] >= 10:
            # zehirli çatalı alacak yetişkinler: 3 kişi hariç hepsi pasta yer
            if (m[5], koltuk) not in PASTA_YEMEYENLER:
                secim.add(PASTA_ID)
        elif rnd.random() < 0.72:
            secim.add(PASTA_ID)   # çoğu kişi pasta yer, bu yüzden şüpheli görünür
        if rnd.random() < 0.35:
            secim.add(8)
        secim.add(rnd.choice([9, 10]))
        yedikleri[mid] = secim
    c.executemany("INSERT INTO siparisler VALUES (?,?)",
                  [(mid, y) for mid, s in yedikleri.items() for y in sorted(s)])

    # Servis.
    # Ana yemek (20:xx): yetişkinlere çatal, bıçak, kaşık; çocuklara kaşık. Masanın garsonu getirir.
    # Tatlı (22:xx): yetişkinlere tatlı çatalı, çocuklara tatlı kaşığı. Masanın garsonu getirir.
    servis = []
    zehirli_catal = set()
    for m in misafirler:
        mid, masa = m[0], m[5]
        if mid == erken_ayrilan:
            continue
        g = masa_garson[masa]
        koltuk = (mid - 1) % KISI_PER_MASA + 1
        cocuk = yas_of[mid] < 10
        saat = f"20:{(masa * 3 + rnd.randint(0, 4)):02d}"
        if cocuk:
            servis.append((mid, "kaşık", g, saat))
        else:
            for esya in ("çatal", "bıçak", "kaşık"):
                servis.append((mid, esya, g, saat))
        # tatlı servisi
        if masa in ZEHIRLI_TAM_MASALAR or (masa == YARIM_MASA and koltuk <= 5):
            tsaat = f"22:{2 + (masa - 7) * 5 + koltuk // 4:02d}"     # kutudan, erken
            if not cocuk:
                zehirli_catal.add(mid)
        elif masa == YARIM_MASA:
            tsaat = f"22:{31 + koltuk // 3:02d}"                    # kutu bitti, temiz çatal, geç
        else:
            tsaat = f"22:{(masa * 2 + rnd.randint(0, 6)) % 25:02d}"
        servis.append((mid, "tatlı kaşığı" if cocuk else "tatlı çatalı", g, tsaat))
    servis.sort(key=lambda s: (s[3], s[0]))
    c.executemany("INSERT INTO servis (misafir_id, esya, garson_id, saat) VALUES (?,?,?,?)", servis)

    # Hastalananlar: zehirli tatlı çatalını alıp pasta yiyenler
    hasta_ids = sorted(mid for mid in zehirli_catal if PASTA_ID in yedikleri.get(mid, set()))
    basvurular = []
    for mid in hasta_ids:
        dakika = rnd.randint(0, 150)
        toplam = 23 * 60 + 30 + dakika
        gun = "2026-11-14" if toplam < 24 * 60 else "2026-11-15"
        toplam %= 24 * 60
        belirtiler = ", ".join(rnd.sample(ZEHIR_BELIRTILERI, rnd.randint(2, 3)))
        siddet = rnd.choices(["hafif", "orta", "ağır"], [0.45, 0.4, 0.15])[0]
        basvurular.append((mid, f"{gun} {toplam // 60:02d}:{toplam % 60:02d}", belirtiler, siddet))
    basvurular.sort(key=lambda b: b[1])
    c.executemany("INSERT INTO hastane_basvurulari (misafir_id, basvuru_saati, belirtiler, siddet) VALUES (?,?,?,?)",
                  basvurular)

    # Laboratuvar: sadece yemekler incelenmiş, hepsi temiz
    c.executemany("INSERT INTO lab_sonuclari (numune, sonuc) VALUES (?,?)", [
        ("Düğün pastası", "Bakteri ve toksin tespit edilmedi"),
        ("Tavuk şiş", "Bakteri ve toksin tespit edilmedi"),
        ("Etli pilav", "Bakteri ve toksin tespit edilmedi"),
        ("Haydari", "Bakteri ve toksin tespit edilmedi"),
        ("Ayran", "Bakteri ve toksin tespit edilmedi"),
    ])
    db.commit()

    # Özet ve tutarlılık kontrolleri
    hasta = set(hasta_ids)
    pasta = {mid for mid, s in yedikleri.items() if PASTA_ID in s}
    print(f"Zehirli tatlı çatalı alan: {len(zehirli_catal)}, hastalanan: {len(hasta)}")
    for masa in range(1, MASA_SAYISI + 1):
        kisiler = [m[0] for m in misafirler if m[5] == masa]
        h = sum(1 for k in kisiler if k in hasta)
        if h:
            print(f"  masa {masa:2d}: {h}/{len(kisiler)} hasta")
    pasta_yemeyen = sorted(zehirli_catal - pasta)
    print(f"Zehirli çatalı alıp pasta yemeyen (sağlam): {len(pasta_yemeyen)}")
    print(f"Pasta yiyip sağlam kalan: {len(pasta - hasta)}")
    assert hasta <= pasta
    assert len(pasta_yemeyen) >= 3, "zehirli çatalı alıp pasta yemeyen en az 3 kişi olmalı"
    db.close()
    print(f"Yazıldı: {OUT}")


if __name__ == "__main__":
    main()
