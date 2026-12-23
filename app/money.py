"""One switch for the rewarded ads and the in-app purchases of the store app.

    python app/money.py                 # what is on, what is still missing
    python app/money.py ads on|off      # rewarded ads (AdMob)
    python app/money.py iap on|off      # purchases (App Store / Google Play)
    python app/money.py all on|off      # or double-click money-on.bat / money-off.bat

The code is always in the repo, commented out. A block stands between two marker lines:

    // [ADS]                 off: every line of it starts with "//~ "
    //~ code
    // [/ADS]

    <!--[ADS]                off (HTML/XML/plist): the block is one comment; on: <!--[ADS]--> ... <!--[/ADS]-->
    [/ADS]-->

[ADS|IAP] is on when either is on. [!ADS] is the text shown only while ads are off. The switch also adds or removes the native
plugins (npm + `npx cap sync`), so a store build made while it is off carries no ad or billing library at all.
Ids live in app/money.json. Test ids are Google's public ones; real ones come from the AdMob console.
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys

APP = pathlib.Path(__file__).resolve().parent
ROOT = APP.parent
CFG = APP / "money.json"
JS = [APP / "monetize.js", ROOT / "docs" / "js" / "main.js"]
XML = [APP / "android/app/src/main/AndroidManifest.xml", APP / "ios/App/App/Info.plist", ROOT / "docs" / "gizlilik.html"]
PLUGIN = {"ADS": "@capacitor-community/admob@8.5.1", "IAP": "@capgo/native-purchases@8.11.2"}  # 9.x needs Capacitor 9
TEST_PUB = "3940256099942544"
JS_BLOCK = re.compile(r"(?m)^([ \t]*)// \[(ADS|IAP|ADS\|IAP)\][^\n]*\n(.*?)^[ \t]*// \[/\2\]", re.S)
XML_BLOCK = re.compile(r"<!--\[(!?(?:ADS|IAP|ADS\|IAP))\](-->)?(.*?)(?:<!--)?\[/\1\]-->", re.S)
OFF = "//~ "


def read(p):
    return p.read_bytes().decode("utf-8")


def write(p, s):
    p.write_bytes(s.encode("utf-8"))  # line endings stay as they are


def is_on(tag, on):
    return not is_on(tag[1:], on) if tag[0] == "!" else any(t in on for t in tag.split("|"))


def js_set(s, on):
    def line(ln, want):
        body = ln[len(OFF):] if ln.startswith(OFF) else ln[3:] if ln.startswith("//~") else ln
        return OFF + body if body.strip() and not want else body  # empty lines stay empty
    return JS_BLOCK.sub(lambda m: m.group(0).replace(m.group(3), "".join(line(x, is_on(m.group(2), on)) for x in m.group(3).splitlines(True)), 1) if m.group(3) else m.group(0), s)


def xml_set(s, on):
    def f(m):
        t = m.group(1)
        if not is_on(t, on) and "--" in m.group(3):
            raise SystemExit(f"'--' inside a [{t}] block: it cannot be commented out")
        return f"<!--[{t}]-->{m.group(3)}<!--[/{t}]-->" if is_on(t, on) else f"<!--[{t}]{m.group(3)}[/{t}]-->"
    return XML_BLOCK.sub(f, s)


def state():
    """What the sources say now: {'ADS', 'IAP'}. A half-open file stops the build."""
    s, on = read(JS[0]), set()
    for m in JS_BLOCK.finditer(s):
        if m.group(2) in PLUGIN and not m.group(3).startswith("//~"):
            on.add(m.group(2))
    for p in JS + XML:
        t = read(p)
        if (js_set if p in JS else xml_set)(t, on) != t:
            raise SystemExit(f"{p.relative_to(ROOT)}: a money block is half open. Run: python app/money.py all off (or on)")
    return on


def put_ids(cfg):
    """app ids go into the manifests also while the blocks are off, so switching on needs nothing else"""
    p = XML[0]
    write(p, re.sub(r'(APPLICATION_ID"\s+android:value=")[^"]*', lambda m: m.group(1) + cfg["ads"]["android"]["app"], read(p)))
    p = XML[1]
    write(p, re.sub(r"(<key>GADApplicationIdentifier</key>\s*<string>)[^<]*", lambda m: m.group(1) + cfg["ads"]["ios"]["app"], read(p)))


def problems(on, cfg):
    out = []
    have = json.loads(read(APP / "package.json"))["dependencies"]
    for t in sorted(PLUGIN):
        if (PLUGIN[t].rsplit("@", 1)[0] in have) != (t in on):
            out.append(f"{t}: the native plugin does not match the switch, run it once more without --files-only")
    if "ADS" in on:
        ids = [cfg["ads"][o][k] for o in ("android", "ios") for k in ("app", "rewarded")]
        if cfg["ads"]["test"] or any(TEST_PUB in i for i in ids):
            out.append("ads: test ids or \"test\": true in app/money.json, no money comes in (fine for trying, not for the store)")
        if not cfg["ads"]["test"] and any(TEST_PUB in i for i in ids):
            out.append("ads: \"test\" is false but an id is still Google's sample")
    return out


def sh(*a):
    exe = shutil.which(a[0])
    subprocess.run([exe, *a[1:]], cwd=APP, check=True)


def switch(on, native=True):
    cfg = json.loads(read(CFG))
    for p in JS + XML:
        t = read(p)
        n = (js_set if p in JS else xml_set)(t, on)
        if n != t:
            write(p, n)
            print("  " + p.relative_to(ROOT).as_posix())
    put_ids(cfg)
    if not native:
        return
    have = json.loads(read(APP / "package.json"))["dependencies"]
    name = lambda t: PLUGIN[t].rsplit("@", 1)[0]
    add = [PLUGIN[t] for t in sorted(on) if name(t) not in have]
    drop = [name(t) for t in PLUGIN if t not in on and name(t) in have]
    if add:
        sh("npm", "install", "--save-exact", "--no-audit", "--no-fund", *add)
    if drop:
        sh("npm", "uninstall", "--no-audit", "--no-fund", *drop)
    sh(sys.executable, "build.py")  # always: a run that stopped half way is repaired by running it again
    sh("npx", "cap", "sync")


def main():
    a = [x for x in sys.argv[1:] if x != "--files-only"]
    on = state() if len(a) < 2 or a[0] != "all" else set()
    if len(a) == 2 and a[0] in ("ads", "iap", "all") and a[1] in ("on", "off"):
        pick = set(PLUGIN) if a[0] == "all" else {a[0].upper()}
        on = on | pick if a[1] == "on" else on - pick
        switch(on, native="--files-only" not in sys.argv)
        assert state() == on
    elif a:
        raise SystemExit(__doc__)
    cfg = json.loads(read(CFG))
    print("ads: " + ("ON" if "ADS" in on else "off") + "   purchases: " + ("ON" if "IAP" in on else "off"))
    for p in problems(on, cfg):
        print("! " + p)
    if on:
        print("before the store build: README, \"Ads and purchases\" checklist (store forms, listing text, product ids)")


if __name__ == "__main__":
    main()
