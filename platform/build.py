"""Build portal copies of the game from docs/ without touching docs/.

    python platform/build.py                      # all targets
    python platform/build.py crazygames
    python platform/build.py --zip <out_dir>      # also write <target>.zip files

Output: platform/<target>/ (index.html, style.css, platform.js, js/, fonts/, icons/).
three.js and the Baloo 2 font come from platform/vendor/ instead of a CDN: portals
reject absolute URLs. The service worker, manifest, share button and absolute links are
dropped: portals serve the game inside their own iframe and do not allow a PWA or links
to other sites.
"""
import argparse
import pathlib
import re
import shutil
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"
SRC = ROOT / "platform" / "src"
VENDOR = ROOT / "platform" / "vendor"
ADS_ON = False
THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"

SDK_TAG = {
    # https://docs.crazygames.com/sdk/intro/
    "crazygames": '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>',
}
# docs.crazygames.com/requirements/ads/ : no ads during gameplay or behind menu buttons
ALLOWED_URLS = ("https://sdk.crazygames.com/", "http://www.w3.org/", "https://www.w3.org/")

# Baloo 2 variable font, latin + latin-ext (Turkish letters), same ranges as @fontsource-variable/baloo-2
FONT_CSS = """@font-face {
  font-family: "Baloo 2"; font-style: normal; font-display: swap; font-weight: 400 800;
  src: url(fonts/baloo-2-latin-ext-wght-normal.woff2) format("woff2");
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF;
}
@font-face {
  font-family: "Baloo 2"; font-style: normal; font-display: swap; font-weight: 400 800;
  src: url(fonts/baloo-2-latin-wght-normal.woff2) format("woff2");
  unicode-range: U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD;
}
"""


def sub1(text, old, new, label):
    n = text.count(old)
    if n != 1:
        raise SystemExit(f"patch '{label}': expected 1 match, found {n}. docs/ changed, update build.py")
    return text.replace(old, new)


def patch_main(js):
    # translation helper and the portal hooks, available to the whole module
    js = sub1(js, "import { audio, sfx } from './audio.js';\n",
              "import { audio, sfx } from './audio.js';\n"
              "const PF = window.PF, T = (s) => PF.t(s);\n"
              "let adLock = false;\n"
              "PF.bind({ mute(on) { audio.setForced(on); }, pauseInput(on) { adLock = !!on; } });\n", "helpers")

    # gameplay events
    js = sub1(js, "function showTitle() {\n", "function showTitle() {\n  PF.gameplayStop();\n", "home event")
    js = sub1(js, "function startGame() {\n", "function startGame() {\n  if (adLock) return;\n", "start lock")
    js = sub1(js, "back ? back.dist : AT_M); state = 'play';\n", "back ? back.dist : AT_M); state = 'play'; PF.gameplayStart();\n", "start event")
    js = sub1(js, "  state = 'dead'; cause = why;", "  PF.gameplayStop();\n  state = 'dead'; cause = why;", "stop event")
    # CrazyGames: no gameplayStop when the tab is hidden, only for a real pause
    js = sub1(js, "function pause() {\n  if (state !== 'play' && state !== 'countdown') return;\n",
              "function pause() {\n  if (state !== 'play' && state !== 'countdown') return;\n"
              "  if (!document.hidden && document.hasFocus()) PF.gameplayStop();\n", "pause event")
    js = sub1(js, "if (countdown <= 0) { state = 'play'; show('countdown', false); sfx.go(); }",
              "if (countdown <= 0) { state = 'play'; show('countdown', false); sfx.go(); PF.gameplayStart(); }", "resume event")
    js = sub1(js, "  if (isBest) { best = final; store.set(KEY_BEST, best); }",
              "  if (isBest) { if (best > 0) PF.happy(); best = final; store.set(KEY_BEST, best); }", "happytime")
    js = sub1(js, "if (firstFrame) { firstFrame = false;", "if (firstFrame) { firstFrame = false; PF.loaded();", "loaded")

    # first minute (CrazyGames: new users land in gameplay immediately): a new player skips the menu
    js = sub1(js, "if (firstFrame) { firstFrame = false; PF.loaded();",
              "if (firstFrame) { firstFrame = false; PF.loaded(); if (tutorialPending) setTimeout(() => { if (state === 'title' && !menuModal()) { window.focus(); startGame(); } }, 0);", "auto start")
    # first impression: the first flight is always in clear weather
    js = sub1(js, "(ruleOn('fog') ? 'fog' : 'clear') : pickWeather(city.wx);", "(ruleOn('fog') ? 'fog' : 'clear') : tutorialPending ? 'clear' : pickWeather(city.wx);", "first weather")
    # no menu tap any more, so sound is unlocked by the first key or finger lift (touch pointerdown is no user gesture)
    js = sub1(js, "  keys[e.code] = true;\n", "  keys[e.code] = true; if (state !== 'paused') audio.unlock();\n", "key unlock")
    js = sub1(js, "addEventListener('pointerup', padUp);",
              "addEventListener('pointerup', e => { padUp(e); if (state !== 'paused') audio.unlock(); });", "touch unlock")
    # one free continue in each of the first 3 flights, when no rewarded ad can be offered.
    # the flight is counted for the missions here: showOver skips flights that were continued
    js = sub1(js, "if (state === 'dead' && crashT > 1.4) showOver();",
              "if (state === 'dead' && crashT > 1.4) { if (!daily && !revives && (ach.st.runs || 0) < 3 && !PF.canReward())"
              " { countMission('runs'); revive(); } else showOver(); }", "free continue")

    # ad break only on "play again" after game over: CrazyGames forbids ads on menu buttons.
    # startGame is blocked while the ad runs
    # leaveOver may first play the record celebration; the ad comes after it, right before the new flight
    js = sub1(js, "else if (state === 'over' && overLock <= 0) { e.preventDefault(); leaveOver(replay); }",
              "else if (state === 'over' && overLock <= 0) { e.preventDefault(); leaveOver(() => PF.adBreak(replay)); }", "key ad")
    js = sub1(js, "onBtn('againBtn', () => leaveOver(replay));",
              "onBtn('againBtn', () => leaveOver(() => PF.adBreak(replay)));", "again ad")
    # share link (the share button is hidden on the portal): no store or site URL in the portal copy
    js = re.sub(r"^const shareBase = \(\) => .*$", "const shareBase = () => location.href.split('#')[0].split('?')[0];", js, count=1, flags=re.M)
    js = sub1(js, "const SITE = 'https://ardazeybek-dev.github.io/simit-martisi/';", "const SITE = '';", "invite link")
    return js


def patch_audio(js):
    # a forced mute (ad playing / portal setting) that the in-game toggles cannot override
    js = sub1(js, "const opts = { sfx: true, music: true, sfxVol: 1, musicVol: 0.8 };\n", "const opts = { sfx: true, music: true, sfxVol: 1, musicVol: 0.8 };\nlet forced = false;\n", "forced var")
    js = sub1(js, "master = AC.createGain(); master.gain.value = 0.65;", "master = AC.createGain(); master.gain.value = forced ? 0 : 0.65;", "init gain")
    js = sub1(js, "  suspend() {",
              "  setForced(v) { forced = !!v; if (master) master.gain.setTargetAtTime(forced ? 0 : 0.65, AC.currentTime, 0.02); },\n  suspend() {",
              "setForced")
    return js


def patch_html(html, target):
    html = re.sub(r'<link rel="(manifest|icon|apple-touch-icon|preconnect)"[^>]*>\n', "", html)
    html = re.sub(r'<meta (property="og:[^"]*"|name="twitter:[^"]*")[^>]*>\n', "", html)
    html = re.sub(r'<meta name="(apple-mobile-web-app[^"]*|mobile-web-app-capable)"[^>]*>\n', "", html)
    html = re.sub(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com[^>]*>\n', "", html)
    html = re.sub(r'<meta name="description"[^>]*>', '<meta name="description" content="Be an Istanbul seagull gliding over'
                  ' the ferries and snatching simits from passengers. A one-finger 3D endless flyer.">', html)
    html = sub1(html, "<title>Simit Martısı</title>", "<title>Simit Seagull</title>", "title")
    html = sub1(html, f'<link rel="modulepreload" href="{THREE_CDN}" crossorigin>',
                '<link rel="modulepreload" href="js/three.module.min.js">', "modulepreload")
    html = sub1(html, THREE_CDN, "./js/three.module.min.js", "import map")
    # end of body: the SDK appends to document.body during init
    html = sub1(html, '<script type="module" src="js/main.js" onerror="simitRetry()"></script>\n',
                SDK_TAG[target] + '\n<script src="platform.js"></script>\n'
                # main.js waits for the SDK: it preloads the save, which util.js reads on import
                "<script>PF.ready.then(function () { var s = document.createElement('script'); s.type = 'module'; s.src = 'js/main.js'; s.onerror = simitRetry;"
                " document.body.appendChild(s); });</script>\n", "scripts")
    html = sub1(html, '<button class="side-btn m-board" id="boardBtn">', '<button class="side-btn m-board" id="boardBtn" style="display:none">', "board")
    html = sub1(html, '<button class="btn ghost" id="shareBtn">', '<button class="btn ghost" id="shareBtn" style="display:none">', "share")
    # no leaderboard account on the portal, so nothing to delete and nobody to invite; the privacy page is an outside link
    html = sub1(html, '<button class="acc-open" id="accOpen"', '<button style="display:none" class="acc-open" id="accOpen"', "account fold")
    html = sub1(html, '<p class="prof-h">Arkadaşını davet et</p>', '<p class="prof-h" style="display:none">Arkadaşını davet et</p>', "invite head")
    html = sub1(html, '<div class="inv-box">', '<div class="inv-box" style="display:none">', "invite box")
    html = re.sub(r'<a class="link set-priv" href="https://[^"]*"', '<a class="link set-priv" style="display:none"', html, count=1)
    html = re.sub(r'(id="privLink" )href="https://[^"]*"', r'\1', html, count=1)
    sw = re.search(r"<script>\n  // modül yüklenemezse.*?</script>\n", html, re.S)
    if not sw:
        raise SystemExit("patch 'service worker': not found")
    html = html.replace(sw.group(0), (
        "<script>\n"
        "  PF.translateDom();\n"
        # desktop: keys and mouse instead of "slide your finger" (no words, so nothing to translate)
        "  if (!matchMedia('(pointer: coarse)').matches) document.querySelector('.tut-intro').innerHTML ="
        " '<b>&larr; &rarr; &nbsp; A D &nbsp; &#x1F5B1;&#xFE0F;</b>';\n"
        "  setTimeout(function () { var m = document.getElementById('loaderMsg'); if (m && document.getElementById('loader'))"
        " m.textContent = PF.t('Oyun yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'); }, 15000);\n"
        "</script>\n"))  # classic script: runs before the deferred main.js module
    return html


def patch_util(js):
    # the save goes through the portal's Data module (PF.storage, set before main.js loads); localStorage without the SDK
    n = js.count("localStorage")
    if n < 3:
        raise SystemExit(f"patch 'storage': expected localStorage calls in util.js, found {n}")
    return "const LS = (window.PF && window.PF.storage) || localStorage;\n" + re.sub(r"\blocalStorage\b", "LS", js)


def patch_net(js):
    # portals: no outside requests, so no shared leaderboard (net.js stays off, the board button is hidden)
    js = re.sub(r"^const SB_URL = '[^']*';", "const SB_URL = '';", js, count=1, flags=re.M)
    return re.sub(r"^const SB_KEY = '[^']*';", "const SB_KEY = '';", js, count=1, flags=re.M)


def check_urls(out):
    for p in out.rglob("*"):
        if p.suffix not in (".html", ".css", ".js"):
            continue
        left = [u for u in re.findall(r'https?://[^"\'\s)`]+', p.read_text("utf-8"))
                if not u.startswith(ALLOWED_URLS) and not (p.name == "three.module.min.js" and "threejs.org" in u)]
        if left:
            raise SystemExit(f"absolute URL left in {p.relative_to(out)}: {left[:5]}")


def build(target, zip_dir):
    out = ROOT / "platform" / target
    if out.exists():
        shutil.rmtree(out)
    (out / "js").mkdir(parents=True)
    (out / "fonts").mkdir()
    (out / "icons").mkdir()
    for f in VENDOR.glob("*.woff2"):
        shutil.copy2(f, out / "fonts" / f.name)
    shutil.copy2(VENDOR / "OFL-Baloo2.txt", out / "fonts" / "OFL-Baloo2.txt")
    shutil.copy2(VENDOR / "three.module.min.js", out / "js" / "three.module.min.js")
    shutil.copy2(DOCS / "icons" / "icon.svg", out / "icons" / "icon.svg")
    (out / "style.css").write_text(FONT_CSS + (DOCS / "style.css").read_text("utf-8"), "utf-8")
    (out / "js" / "lang").mkdir()
    for f in (DOCS / "js" / "lang").glob("*.js"):
        shutil.copy2(f, out / "js" / "lang" / f.name)
    for f in (DOCS / "js").glob("*.js"):
        js = f.read_text("utf-8")
        js = {"main.js": patch_main, "audio.js": patch_audio, "net.js": patch_net, "util.js": patch_util}.get(f.name, lambda s: s)(js)
        (out / "js" / f.name).write_text(js, "utf-8")
    (out / "index.html").write_text(patch_html((DOCS / "index.html").read_text("utf-8"), target), "utf-8")
    (out / "platform.js").write_text((SRC / "platform.js").read_text("utf-8").replace("__TARGET__", target).replace("__ADS__", "on" if ADS_ON else "off"), "utf-8")
    check_urls(out)
    files = sorted(p for p in out.rglob("*") if p.is_file())
    size = sum(p.stat().st_size for p in files)
    print(f"{target}: {len(files)} files, {size / 1024:.0f} KB -> {out.relative_to(ROOT)}")
    if zip_dir:
        zp = pathlib.Path(zip_dir) / f"simit-seagull-{target}.zip"
        zp.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
            for p in files:  # index.html at the zip root, as the portals expect
                z.write(p, p.relative_to(out).as_posix())
        print(f"  zip: {zp} ({zp.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("targets", nargs="*", default=list(SDK_TAG))
    ap.add_argument("--zip", default="")
    ap.add_argument("--ads", action="store_true", help="ads on (CrazyGames Full launch; Basic launch allows no ads)")
    a = ap.parse_args()
    ADS_ON = a.ads
    for t in a.targets:
        build(t, a.zip)
