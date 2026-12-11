"""Prototipi oluşturur: veritabanını base64 olarak şablonun içine gömer.

Çalıştırma: python3 prototype/build.py  →  prototype/vaka1.html
"""
import base64
from pathlib import Path

ROOT = Path(__file__).resolve().parent
db = (ROOT.parent / "data" / "vaka1.sqlite").read_bytes()
html = (ROOT / "vaka1.template.html").read_text(encoding="utf-8")
(ROOT / "vaka1.html").write_text(html.replace("__DB_B64__", base64.b64encode(db).decode()), encoding="utf-8")
print("Yazıldı:", ROOT / "vaka1.html")
