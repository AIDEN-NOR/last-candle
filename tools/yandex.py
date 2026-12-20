"""Pack the offline HTML with Yandex Games SDK for a draft upload."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
html = (root / "index.html").read_text(encoding="utf-8")
if html.count("const platformBuild=false") != 1 or html.count("</head>") != 1:
    raise ValueError("Check platformBuild and the closing head tag in index.html")
html = html.replace("</head>", '<script src="/sdk.js"></script></head>')
html = html.replace("const platformBuild=false", "const platformBuild=true")
with ZipFile(root / "last-candle-yandex.zip", "w", ZIP_DEFLATED) as archive:
    archive.writestr("index.html", html)
