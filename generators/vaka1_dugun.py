"""Vaka 1 — Düğün Pastası: veri üreteci.

Gizli gerçek: 3 numaralı bulaşık makinesinin durulama adımı arızalı.
Bu makinede yıkanan tepsilerden çatal bıçak alan misafirler deterjan
kalıntısından zehirleniyor. Pasta masum ama çoğu kişi yediği için
şüpheli görünüyor.

Çalıştırma:  python3 generators/vaka1_dugun.py
Çıktı:       data/vaka1.sqlite
"""

import random
import sqlite3
from pathlib import Path

SEED = 1907
OUT = Path(__file__).resolve().parent.parent / "data" / "vaka1.sqlite"

ZEHIRLI_MAKINE = 3
MISAFIR_SAYISI = 120
MASA_SAYISI = 12
TEPSI_SAYISI = 15
HASTALANMA_ORANI = 0.85  # zehirli çatalı alanların hastalanma olasılığı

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
        garson_id INTEGER REFERENCES garsonlar(garson_id)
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
    CREATE TABLE makineler (
        makine_no INTEGER PRIMARY KEY,
        model TEXT,
        son_bakim TEXT            -- YYYY-MM-DD
    );
    CREATE TABLE bulasik_partileri (
        tepsi_no INTEGER PRIMARY KEY,
        makine_no INTEGER REFERENCES makineler(makine_no),
        yikama_saati TEXT,        -- HH:MM
        gorevli TEXT
    );
    CREATE TABLE servis (
        misafir_id INTEGER REFERENCES misafirler(misafir_id),
        tepsi_no INTEGER REFERENCES bulasik_partileri(tepsi_no)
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

    # Garsonlar ve masalar
    garsonlar = ["Serdar", "Nilay", "Yusuf", "Hande"]
    c.executemany("INSERT INTO garsonlar VALUES (?,?)", list(enumerate(garsonlar, 1)))
    konumlar = ["sahne önü", "sahne önü", "sahne önü", "orta", "orta", "orta",
                "orta", "pencere kenarı", "pencere kenarı", "pencere kenarı", "bahçe kapısı", "bahçe kapısı"]
    c.executemany("INSERT INTO masalar VALUES (?,?,?)",
                  [(m, konumlar[m - 1], (m - 1) // 3 + 1) for m in range(1, MASA_SAYISI + 1)])

    # Misafirler
    misafirler = []
    for i in range(1, MISAFIR_SAYISI + 1):
        masa = (i - 1) // 10 + 1
        misafirler.append((i, rnd.choice(ADLAR), rnd.choice(SOYADLAR), rnd.randint(8, 78),
                           "gelin" if masa <= 6 else "damat", masa))
    c.executemany("INSERT INTO misafirler VALUES (?,?,?,?,?,?)", misafirler)

    # Menü ve siparişler
    c.executemany("INSERT INTO menu VALUES (?,?,?)", [(i, y, t) for i, (y, t) in enumerate(MENU, 1)])
    yedikleri = {}
    for m in misafirler:
        secim = set()
        secim.add(1) if rnd.random() < 0.6 else None
        secim.update(rnd.sample([2, 3], rnd.randint(0, 2)))
        secim.add(rnd.choice([4, 5, 6]))
        if rnd.random() < 0.72:
            secim.add(7)  # pasta: çoğu kişi yer, bu yüzden şüpheli görünür
        if rnd.random() < 0.35:
            secim.add(8)
        secim.add(rnd.choice([9, 10]))
        yedikleri[m[0]] = secim
    c.executemany("INSERT INTO siparisler VALUES (?,?)",
                  [(mid, y) for mid, s in yedikleri.items() for y in sorted(s)])

    # Makineler ve bulaşık partileri
    c.executemany("INSERT INTO makineler VALUES (?,?,?)", [
        (1, "Hobart AM15", "2026-10-02"),
        (2, "Hobart AM15", "2026-09-18"),
        (3, "Winterhalter PT-M", "2026-03-11"),  # bakımı aylardır yapılmamış
    ])
    gorevliler = ["Tülay", "Sinan", "Rukiye"]
    partiler = []
    for t in range(1, TEPSI_SAYISI + 1):
        makine = [1, 2, 3][(t - 1) % 3]
        saat = f"{17 + (t - 1) // 5:02d}:{((t - 1) % 5) * 10 + 5:02d}"
        partiler.append((t, makine, saat, gorevliler[(t - 1) % 3]))
    c.executemany("INSERT INTO bulasik_partileri VALUES (?,?,?,?)", partiler)
    zehirli_tepsiler = {t for t, mk, _, _ in partiler if mk == ZEHIRLI_MAKINE}

    # Servis: her tepsi ~8 kişiye gider; garsonlar tepsileri masalar arasında karıştırır,
    # böylece aynı masada farklı tepsilerden servis alanlar olur.
    sirali = [m[0] for m in misafirler]
    rnd.shuffle(sirali)
    servis = {mid: (k % TEPSI_SAYISI) + 1 for k, mid in enumerate(sirali)}
    c.executemany("INSERT INTO servis VALUES (?,?)", sorted(servis.items()))

    # Hastalananlar
    basvurular = []
    hasta_ids = []
    for mid, tepsi in sorted(servis.items()):
        if tepsi in zehirli_tepsiler and rnd.random() < HASTALANMA_ORANI:
            hasta_ids.append(mid)
    for mid in hasta_ids:
        dakika = rnd.randint(0, 150)
        saat = 23 + (30 + dakika) // 60
        gun = "2026-11-14" if saat < 24 else "2026-11-15"
        saat %= 24
        belirtiler = ", ".join(rnd.sample(ZEHIR_BELIRTILERI, rnd.randint(2, 3)))
        siddet = rnd.choices(["hafif", "orta", "ağır"], [0.45, 0.4, 0.15])[0]
        basvurular.append((mid, f"{gun} {saat:02d}:{(30 + dakika) % 60:02d}", belirtiler, siddet))

    # Gürültü: zehirlenmeyle ilgisi olmayan iki başvuru
    temiz = [m for m in servis if servis[m] not in zehirli_tepsiler]
    alkol, alerji = rnd.sample(temiz, 2)
    basvurular.append((alkol, "2026-11-15 03:40", "baş ağrısı, baş dönmesi", "hafif"))
    basvurular.append((alerji, "2026-11-14 21:15", "ciltte kızarıklık, kaşıntı", "hafif"))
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
    pasta = {mid for mid, s in yedikleri.items() if 7 in s}
    hasta = set(hasta_ids)
    print(f"Misafir: {MISAFIR_SAYISI}, zehirli tepsiler: {sorted(zehirli_tepsiler)}")
    print(f"Zehirli çatal alan: {sum(1 for t in servis.values() if t in zehirli_tepsiler)}, hastalanan: {len(hasta)}")
    print(f"Hasta ve pasta yemiş: {len(hasta & pasta)}, hasta ama pasta yememiş: {len(hasta - pasta)}")
    print(f"Pasta yiyip sağlam kalan: {len(pasta - hasta)}")
    assert len(hasta - pasta) >= 2, "pasta şüphesini çürütecek en az 2 kişi olmalı"
    karisik_masa = sum(1 for m in range(1, MASA_SAYISI + 1)
                       if len({servis[x[0]] in zehirli_tepsiler for x in misafirler if x[5] == m}) == 2)
    print(f"Hem zehirli hem temiz tepsiden servis alan masa sayısı: {karisik_masa}")
    db.close()
    print(f"Yazıldı: {OUT}")


if __name__ == "__main__":
    main()
