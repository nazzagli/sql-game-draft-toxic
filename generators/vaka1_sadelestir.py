"""Vaka 1 verisini sadeleştirir. `vaka1_dugun.py`'den sonra çalıştırılır.

Çalıştırma:
    python3 generators/vaka1_dugun.py
    python3 generators/vaka1_sadelestir.py

Yaptıkları:
- Seçim yok: herkese aynı ana yemek gelir, tatlıda pasta bazılarına gelir.
- `servis` tablosu misafir başına iki satır olur: ana yemek + çatal, tatlı + tatlı çatalı.
  Pastası gelmeyenlerde `yemek` NULL kalır. Bıçak, kaşık ve tatlı kaşığı satırları çıkar.
- `siparisler` tablosu kaldırılır (kim ne yedi artık `servis` tablosunda).
- `lab_sonuclari` tablosu kaldırılır (iki yemeği de temiz göstermesi cevabı ele veriyordu).
- `menu` sadece "Ana yemek" ve "Düğün pastası" olur.

Bulmacanın cevabı değişmez: 19 hasta, kaynak Yusuf'un dağıttığı tatlı çatalları.
"""
import sqlite3
from pathlib import Path

DB = Path(__file__).resolve().parent.parent / "data" / "vaka1.sqlite"
PASTA_ID = 7


def main():
    db = sqlite3.connect(DB)
    if not db.execute("SELECT 1 FROM sqlite_master WHERE name='siparisler'").fetchone():
        raise SystemExit("Veri zaten sadeleştirilmiş. Önce vaka1_dugun.py'yi çalıştır.")
    db.executescript(f"""
    CREATE TEMP TABLE pasta AS SELECT misafir_id FROM siparisler WHERE yemek_id = {PASTA_ID};
    CREATE TEMP TABLE ana AS
      SELECT misafir_id, MIN(garson_id) AS g, MIN(saat) AS s FROM servis
      WHERE esya IN ('çatal', 'bıçak', 'kaşık') GROUP BY misafir_id;
    CREATE TEMP TABLE tat AS
      SELECT misafir_id, garson_id AS g, saat AS s FROM servis WHERE esya LIKE 'tatlı%';
    CREATE TEMP TABLE yeni AS
      SELECT misafir_id, 'Ana yemek' AS yemek, 'çatal' AS esya, g AS garson_id, s AS saat FROM ana
      UNION ALL
      SELECT misafir_id,
             CASE WHEN misafir_id IN (SELECT misafir_id FROM pasta) THEN 'Düğün pastası' END,
             'tatlı çatalı', g, s
      FROM tat;
    DROP TABLE servis;
    DROP TABLE siparisler;
    DROP TABLE lab_sonuclari;
    CREATE TABLE servis (
        servis_id INTEGER PRIMARY KEY,
        misafir_id INTEGER REFERENCES misafirler(misafir_id),
        yemek TEXT,               -- getirilen yemek; NULL ise yemek gelmedi
        esya TEXT,                -- 'çatal' ya da 'tatlı çatalı'
        garson_id INTEGER REFERENCES garsonlar(garson_id),  -- servisi yapan garson
        saat TEXT                 -- HH:MM
    );
    INSERT INTO servis (misafir_id, yemek, esya, garson_id, saat)
      SELECT * FROM yeni ORDER BY saat, misafir_id;
    DELETE FROM menu WHERE yemek_id NOT IN (5, {PASTA_ID});
    UPDATE menu SET yemek_id = 1, yemek = 'Ana yemek' WHERE yemek_id = 5;
    UPDATE menu SET yemek_id = 2 WHERE yemek_id = {PASTA_ID};
    """)
    db.commit()

    # Tutarlılık kontrolleri
    q = lambda s: db.execute(s).fetchone()[0]
    hasta = "(SELECT misafir_id FROM hastane_basvurulari)"
    assert q(f"SELECT COUNT(*) FROM servis WHERE misafir_id IN {hasta} AND yemek = 'Düğün pastası' AND garson_id = 3") == 19
    assert q("SELECT COUNT(*) FROM servis WHERE yemek = 'Düğün pastası'") == 92
    print("servis:", q("SELECT COUNT(*) FROM servis"), "satır")
    db.execute("VACUUM")
    db.close()
    print(f"Yazıldı: {DB}")


if __name__ == "__main__":
    main()
