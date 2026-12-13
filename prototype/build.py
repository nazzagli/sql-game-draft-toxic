"""Prototipi oluşturur: veritabanını base64 olarak şablonun içine gömer.

Çalıştırma: python3 prototype/build.py [vaka no]  →  prototype/vakaN.html (varsayılan: 1)
"""
import base64
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
n = sys.argv[1] if len(sys.argv) > 1 else "1"
db = (ROOT.parent / "data" / f"vaka{n}.sqlite").read_bytes()
html = (ROOT / f"vaka{n}.template.html").read_text(encoding="utf-8")
out = ROOT / f"vaka{n}.html"
out.write_text(html.replace("__DB_B64__", base64.b64encode(db).decode()), encoding="utf-8")
print("Yazıldı:", out)
