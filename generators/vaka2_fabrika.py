"""Vaka 2 — Sessiz Fabrika: veritabanını üretir.

Çalıştırma: python3 generators/vaka2_fabrika.py  →  data/vaka2.sqlite

Gerçek (spoiler): Boya bölümünde kullanılan B-17 partisi bozuk. 2. hatta iki gün,
3. hatta bir gün kullanılıyor. O vardiyalarda maskesiz çalışan herkes hastalanıyor.
İlk hastalanan, 2. hattın gündüz vardiyasında varilleri açıp boyayı karıştıran işçi.

Gürültü yok: başka hiçbir partide, başka hiçbir bölümde hasta yok.
"""
import random
import sqlite3
from datetime import date, timedelta
from pathlib import Path

SEED = 2210
OUT = Path(__file__).resolve().parent.parent / "data" / "vaka2.sqlite"

ADLAR = ["Ahmet", "Mehmet", "Ayşe", "Fatma", "Ali", "Zeynep", "Emre", "Elif", "Murat", "Hatice",
         "Hüseyin", "Selin", "Burak", "Esra", "Hakan", "Derya", "Serkan", "Gül", "Okan", "Sibel",
         "Cem", "Nur", "Tolga", "Pınar", "Volkan", "Merve", "Can", "Ebru", "Kerem", "Aslı",
         "Barış", "Gizem", "Uğur", "Dilek", "Onur", "Sevgi", "Tuncay", "Filiz", "Erkan", "Melek"]
SOYADLAR = ["Yılmaz", "Kaya", "Demir", "Şahin", "Çelik", "Yıldız", "Öztürk", "Aydın", "Özdemir",
            "Arslan", "Doğan", "Kılıç", "Aslan", "Çetin", "Kara", "Koç", "Kurt", "Özkan", "Şimşek", "Polat"]

ILK_HASTA = ("Kemal", "Aksoy")
BELIRTILER = ["baş dönmesi", "bulantı", "baş ağrısı", "gözlerde yanma", "nefes darlığı"]


def is_gunleri(baslangic, adet):
    gun, gunler = baslangic, []
    while len(gunler) < adet:
        if gun.weekday() < 5:
            gunler.append(gun)
        gun += timedelta(days=1)
    return gunler


GUNLER = is_gunleri(date(2026, 10, 5), 10)  # 5–16 Ekim 2026, hafta içi

# Her hattın her gün kullandığı boya partisi (gün sırası 0–9)
PARTI = {
    1: ["B-15"] * 4 + ["B-16"] * 3 + ["B-18"] * 3,
    2: ["B-16"] * 2 + ["B-17"] * 2 + ["B-18"] * 6,
    3: ["B-15"] * 4 + ["B-17"] + ["B-16"] * 2 + ["B-18"] * 3,
}


def main():
    rnd = random.Random(SEED)
    OUT.parent.mkdir(exist_ok=True)
    OUT.unlink(missing_ok=True)
    db = sqlite3.connect(OUT)
    db.executescript("""
    CREATE TABLE isciler (
        isci_id INTEGER PRIMARY KEY,
        ad TEXT NOT NULL,
        soyad TEXT NOT NULL,
        bolum TEXT NOT NULL,      -- 'boya', 'dokuma', 'kesim', 'paketleme', 'depo'
        gorev TEXT,
        hat INTEGER,              -- sadece boya bölümü: 1, 2 ya da 3
        vardiya TEXT              -- 'gündüz' (08–16) ya da 'gece' (16–24)
    );
    CREATE TABLE vardiyalar (
        vardiya_id INTEGER PRIMARY KEY,
        tarih TEXT,               -- YYYY-MM-DD
        vardiya TEXT,
        hat INTEGER,
        boya_partisi TEXT         -- o vardiyada hatta kullanılan boya partisi
    );
    CREATE TABLE puantaj (
        vardiya_id INTEGER REFERENCES vardiyalar(vardiya_id),
        isci_id INTEGER REFERENCES isciler(isci_id),
        maske TEXT                -- 'evet' ya da 'hayır'
    );
    CREATE TABLE revir (
        revir_id INTEGER PRIMARY KEY,
        isci_id INTEGER REFERENCES isciler(isci_id),
        vardiya_id INTEGER REFERENCES vardiyalar(vardiya_id),  -- işçinin o sırada çalıştığı vardiya
        revir_saati TEXT,         -- YYYY-MM-DD HH:MM
        belirtiler TEXT
    );
    """)

    kullanilan = {ILK_HASTA}

    def isim():
        while True:
            a = (rnd.choice(ADLAR), rnd.choice(SOYADLAR))
            if a not in kullanilan:
                kullanilan.add(a)
                return a

    # İşçiler: boya bölümü 3 hat x 2 vardiya x 5 kişi, diğer bölümler hat/vardiya kaydı olmadan
    isciler = []
    for hat in (1, 2, 3):
        for vardiya in ("gündüz", "gece"):
            for k in range(5):
                gorev = "boya karıştırma" if k == 0 else ("ustabaşı" if k == 1 else "hat operatörü")
                ad = ILK_HASTA if (hat, vardiya, k) == (2, "gündüz", 0) else isim()
                isciler.append((*ad, "boya", gorev, hat, vardiya))
    for bolum, adet, gorev in (("dokuma", 20, "dokuma operatörü"), ("kesim", 14, "kesimci"),
                               ("paketleme", 10, "paketleme"), ("depo", 6, "depo görevlisi")):
        for _ in range(adet):
            isciler.append((*isim(), bolum, gorev, None, rnd.choice(["gündüz", "gece"])))
    rnd.shuffle(isciler)
    for i, row in enumerate(isciler, 1):
        db.execute("INSERT INTO isciler VALUES (?,?,?,?,?,?,?)", (i, *row))
    boya = db.execute("SELECT isci_id, ad, soyad, hat, vardiya, gorev FROM isciler WHERE bolum='boya'").fetchall()
    ekip = {}
    for iid, ad, soyad, hat, vardiya, gorev in boya:
        ekip.setdefault((hat, vardiya), []).append((iid, ad, soyad, gorev))

    # İstisnalar (spoiler): iki maskeli işçi B-17 vardiyalarında, bir maskeli 1. hatta;
    # 3. hattın gece ekibinden biri B-17 günü izinli; 2. hattan biri ilk B-17 günü izinli.
    def sec(hat, vardiya, gorev="hat operatörü", n=0):
        return [p for p in ekip[(hat, vardiya)] if p[3] == gorev][n][0]

    maskeli = {sec(2, "gece"), sec(3, "gündüz"), sec(1, "gündüz")}
    izin = {(sec(3, "gece", n=1), 4), (sec(2, "gece", n=2), 2)}  # (işçi, gün sırası)
    for iid, gun_sira in [(sec(1, "gece", n=1), 6), (sec(3, "gündüz", n=2), 1), (sec(1, "gündüz", "ustabaşı"), 8)]:
        izin.add((iid, gun_sira))  # B-17 ile ilgisi olmayan sıradan izinler

    # Vardiyalar ve puantaj
    vid = 0
    vardiya_id = {}
    for g, gun in enumerate(GUNLER):
        for hat in (1, 2, 3):
            for vardiya in ("gündüz", "gece"):
                vid += 1
                vardiya_id[(g, hat, vardiya)] = vid
                db.execute("INSERT INTO vardiyalar VALUES (?,?,?,?,?)",
                           (vid, gun.isoformat(), vardiya, hat, PARTI[hat][g]))
                for iid, *_ in ekip[(hat, vardiya)]:
                    if (iid, g) in izin:
                        continue
                    db.execute("INSERT INTO puantaj VALUES (?,?,?)",
                               (vid, iid, "evet" if iid in maskeli else "hayır"))

    # Revir: B-17 kullanılan bir vardiyada maskesiz çalışan herkes, ilk böyle vardiyasında
    ziyaretler = []
    for (hat, vardiya), uyeler in ekip.items():
        for iid, ad, soyad, gorev in uyeler:
            if iid in maskeli:
                continue
            for g in range(len(GUNLER)):
                if PARTI[hat][g] == "B-17" and (iid, g) not in izin:
                    gun = GUNLER[g]
                    if (ad, soyad) == ILK_HASTA:
                        saat = "09:10"
                    elif vardiya == "gündüz":
                        saat = f"{rnd.randint(10, 15):02d}:{rnd.randint(0, 59):02d}"
                    else:
                        saat = f"{rnd.randint(17, 23):02d}:{rnd.randint(0, 59):02d}"
                    ziyaretler.append((iid, vardiya_id[(g, hat, vardiya)], f"{gun} {saat}",
                                       ", ".join(rnd.sample(BELIRTILER, rnd.randint(2, 3)))))
                    if (ad, soyad) == ILK_HASTA:  # ertesi gün tekrar geliyor (DISTINCT dersi)
                        ziyaretler.append((iid, vardiya_id[(g + 1, hat, vardiya)],
                                           f"{GUNLER[g + 1]} 08:40", "baş ağrısı, baş dönmesi"))
                    break
    ziyaretler.sort(key=lambda z: z[2])
    for i, z in enumerate(ziyaretler, 1):
        db.execute("INSERT INTO revir VALUES (?,?,?,?,?)", (i, *z))
    db.commit()

    hasta = db.execute("SELECT COUNT(DISTINCT isci_id) FROM revir").fetchone()[0]
    ilk = db.execute("""SELECT i.ad, i.soyad, r.revir_saati FROM revir r JOIN isciler i USING (isci_id)
                        ORDER BY r.revir_saati LIMIT 1""").fetchone()
    partiler = db.execute("""SELECT v.boya_partisi, COUNT(DISTINCT r.isci_id) FROM revir r
                             JOIN vardiyalar v USING (vardiya_id) GROUP BY 1""").fetchall()
    print(f"Yazıldı: {OUT}\nHasta: {hasta}, revir kaydı: {len(ziyaretler)}\nİlk hasta: {ilk}\nPartiler: {partiler}")


if __name__ == "__main__":
    main()
