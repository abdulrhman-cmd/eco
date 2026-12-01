"""Build dist/: copy site/ and inline the JSON data files into index.html.

Browsers do not load `src` on <script type="application/json">, and the app reads
each data block's textContent, so the data must be inlined for static hosting.
Run: python3 tools/bundle.py
"""
import pathlib, re, shutil

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE, DIST = ROOT / "site", ROOT / "dist"

def main():
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(SITE, DIST, ignore=shutil.ignore_patterns("*.json"))
    html = (SITE / "index.html").read_text(encoding="utf-8")

    def inline(m):
        attrs, src = m.group(1), m.group(2)
        data = (SITE / src).read_text(encoding="utf-8").replace("</", "<\\/")
        attrs = re.sub(r'\s*src="[^"]*"', "", attrs)
        return f"<script{attrs}>{data}</script>"

    html = re.sub(r'<script([^>]*?type="application/json"[^>]*?)\ssrc="([^"]+)"([^>]*)></script>',
                  lambda m: inline(m), html)
    (DIST / "index.html").write_text(html, encoding="utf-8")
    print("dist/index.html", len(html.encode()), "bytes")

if __name__ == "__main__":
    main()
