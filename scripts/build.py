#!/usr/bin/env python3
"""Menggabungkan src/ menjadi index.html, lalu menguji soal dan sintaks JavaScript-nya."""
import pathlib
import shutil
import subprocess
import sys
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent

files = sorted((ROOT / "src/data").glob("*.js"), key=lambda p: int(p.name.split("-")[0]))
data = "\n".join(p.read_text(encoding="utf-8") for p in files)
template = (ROOT / "src/app.html").read_text(encoding="utf-8")
html = template.replace("/*__DATA__*/", data)

if shutil.which("node"):
    if subprocess.run(["node", str(ROOT / "scripts/uji.js")]).returncode != 0:
        sys.exit("Build dibatalkan: ada soal yang bermasalah.")
    script = html.rsplit("<script>", 1)[1].rsplit("</script>", 1)[0]
    with tempfile.TemporaryDirectory() as tmp:
        check = pathlib.Path(tmp) / "check.js"
        check.write_text(script, encoding="utf-8")
        if subprocess.run(["node", "--check", str(check)]).returncode != 0:
            sys.exit("Build dibatalkan: ada kesalahan sintaks.")
else:
    print("Node.js tidak ditemukan, pengujian dilewati.")

(ROOT / "index.html").write_text(html, encoding="utf-8", newline="")
print("index.html berhasil dibuat.")
