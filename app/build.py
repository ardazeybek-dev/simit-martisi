"""Build the store app's web content (app/www) from docs/ without touching docs/.

    python app/build.py

Everything the game needs ships inside the app, so it starts offline and never loads
from a browser or CDN: three.js and the Baloo 2 font come from platform/vendor/.
The service worker is dropped (the app is updated through the store); the shared
leaderboard stays on (Supabase over HTTPS). Then: cd app && npx cap sync
"""
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "platform"))
sys.path.append(str(ROOT / "app"))  # last: this file and platform/build.py share a name
import money  # noqa: E402  (ads and purchases switch)
from build import FONT_CSS, THREE_CDN, VENDOR, sub1  # noqa: E402  (same vendor files and font as the portal copy)

DOCS = ROOT / "docs"
OUT = ROOT / "app" / "www"
# outside addresses the app may still contain: leaderboard server, share/invite links to the web version, SVG namespaces
ALLOWED = ("https://policies.google.com/", "https://sznwlsoyssseckgljulb.supabase.co", "https://ardazeybek-dev.github.io/", "http://www.w3.org/", "https://www.w3.org/", "https://github.com/ardazeybek-dev/", "https://play.google.com/store/apps/details?id=com.simitmartisi.game")


def patch_html(html):
    html = re.sub(r'<link rel="(manifest|preconnect)"[^>]*>\n', "", html)
    html = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>\n', "", html)
    html = re.sub(r'<meta name="(apple-mobile-web-app[^"]*|mobile-web-app-capable)"[^>]*>\n', "", html)
    html = sub1(html, f'<link rel="modulepreload" href="{THREE_CDN}" crossorigin>', '<link rel="modulepreload" href="js/three.module.min.js">', "modulepreload")
    html = sub1(html, THREE_CDN, "./js/three.module.min.js", "import map")
    html = sub1(html, '<script type="module" src="js/main.js" onerror="simitRetry()"></script>', '<script src="js/native.js"></script>\n<script type="module" src="js/main.js" onerror="simitRetry()"></script>', "native glue")
    html = sub1(html, "if ('serviceWorker' in navigator && location.protocol === 'https:') {", "if (false) { // uygulama: güncelleme mağazadan gelir, service worker yok", "service worker")
    return html


def check_urls(out):
    for p in out.rglob("*"):
        if p.suffix not in (".html", ".css", ".js") or p.name == "three.module.min.js":
            continue
        text = p.read_text("utf-8")
        left = [u for u in re.findall(r'https?://[^"\'\s)`<>]+', text) if not u.startswith(ALLOWED)]
        if left:
            raise SystemExit(f"outside URL left in {p.relative_to(out)}: {sorted(set(left))[:6]}")


def main():
    pay = money.state()  # stops here when a block was opened by hand and is half open
    if OUT.exists():  # only the contents: a test server running inside www holds the folder itself on Windows
        for p in OUT.iterdir():
            shutil.rmtree(p) if p.is_dir() else p.unlink()
    shutil.copytree(DOCS, OUT, dirs_exist_ok=True, ignore=shutil.ignore_patterns("sw.js", "get.html", "manifest.webmanifest", "app-update.json", "_mock", "og.png", "preview.png", "*.map"))
    (OUT / "fonts").mkdir(exist_ok=True)
    for f in VENDOR.glob("*.woff2"):
        shutil.copy2(f, OUT / "fonts" / f.name)
    shutil.copy2(VENDOR / "OFL-Baloo2.txt", OUT / "fonts" / "OFL-Baloo2.txt")
    shutil.copy2(VENDOR / "three.module.min.js", OUT / "js" / "three.module.min.js")
    shutil.copy2(ROOT / "app" / "native.js", OUT / "js" / "native.js")
    (OUT / "style.css").write_text(FONT_CSS + (DOCS / "style.css").read_text("utf-8"), "utf-8")
    # uygulamanın adresi https://localhost (iOS: capacitor://localhost): oyun kendini yerel test sanmasın,
    # yoksa sıralama/hediye/sunucu saati kapanır ve yalnız-localhost test bağlantıları açılır
    for name, old, label in (("net.js", r"/^(localhost|127\.|\[::1\])/.test(location.hostname)", "net LOCAL"),
                             ("main.js", r"/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)", "main QS"),
                             ("weather.js", r"/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)", "weather FORCE")):
        f = OUT / "js" / name
        f.write_text(sub1(f.read_text("utf-8"), old, "false", label), "utf-8")
    left = [p.name for p in (OUT / "js").glob("*.js") if "location.hostname" in p.read_text("utf-8")]
    if left:
        raise SystemExit(f"localhost check left in app copy: {left}")
    html = patch_html((DOCS / "index.html").read_text("utf-8"))
    if pay:  # ads / purchases on: the adapter loads before main.js, with the ids from app/money.json
        cfg = json.loads((ROOT / "app" / "money.json").read_text("utf-8"))
        money.put_ids(cfg)  # ids changed after the switch reach the manifests too
        js = sub1((ROOT / "app" / "monetize.js").read_text("utf-8"), "__MONEY__", json.dumps(cfg), "money config")
        (OUT / "js" / "monetize.js").write_text(js, "utf-8")
        html = sub1(html, '<script src="js/native.js"></script>\n', '<script src="js/native.js"></script>\n<script src="js/monetize.js"></script>\n', "monetize")
        print("ON: " + " + ".join(sorted(pay)))
        for w in money.problems(pay, cfg):
            print("! " + w)
    (OUT / "index.html").write_text(html, "utf-8")
    check_urls(OUT)
    # mağaza sürüm adı = oyunun sürümü (index.html app-version); versionCode ondan türer (3.11.1 → 31101), her sürümde büyür
    ver = re.search(r'name="app-version" content="([^"]+)"', (DOCS / "index.html").read_text("utf-8")).group(1)
    major, minor, patch = (int(x) for x in ver.split("."))
    assert minor < 100 and patch < 100, ver
    code = major * 10000 + minor * 100 + patch
    gradle = ROOT / "app" / "android" / "app" / "build.gradle"
    for f, pat, rep in ((gradle, r'versionName "[^"]*"', f'versionName "{ver}"'),
                        (gradle, r'versionCode \d+', f'versionCode {code}'),
                        (ROOT / "app" / "package.json", r'"version": "[^"]*"', f'"version": "{ver}"')):
        s = f.read_text("utf-8"); n = re.sub(pat, rep, s, count=1)
        if n != s: f.write_text(n, "utf-8")
    # iOS: aynı sürüm adı ve derleme numarası (Debug ve Release ayarlarının ikisi de)
    pbx = ROOT / "app" / "ios" / "App" / "App.xcodeproj" / "project.pbxproj"
    s = pbx.read_text("utf-8")
    n = re.sub(r"MARKETING_VERSION = [^;]+;", f"MARKETING_VERSION = {ver};", s)
    n = re.sub(r"CURRENT_PROJECT_VERSION = [^;]+;", f"CURRENT_PROJECT_VERSION = {code};", n)
    if n != s: pbx.write_text(n, "utf-8")
    print(f"version {ver} (versionCode {code})")
    files = [p for p in OUT.rglob("*") if p.is_file()]
    print(f"app/www: {len(files)} files, {sum(p.stat().st_size for p in files) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
