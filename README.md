# Simit Martısı

A one-finger 3D endless flyer for phones and desktop browsers.
You are an Istanbul seagull gliding over ferries at sunset, snatching *simit* from passengers' hands
while dodging funnels, flag masts, kites and rival gulls.

**Play:** https://ardazeybek-dev.github.io/simit-martisi/ (installable, works offline after the first visit)

![Flying through Istanbul, Antalya and Rize](docs/preview.png)

## Controls

| Device | Steer | Other |
|---|---|---|
| Phone | Drag anywhere left / right: the gull moves by how far you drag, never jumps to where you touch, and stays put when you let go; dragging about two thirds of the screen width takes the gull from one rail to the other, pushing past the edge is not counted so turning back starts at once, a second finger never steals the steering, and the slider knob at the bottom shows where you are steering | Pause button top right |
| Desktop | Move the mouse, or ← → / A D | `P` / `Esc` pause, `M` sound on/off, `Space` start |

The game pauses itself when the tab or app goes to the background and resumes with a 3-2-1 countdown, then speeds up from half speed over 1.6 s (no shield: pausing must not be a free one). A freeze over 0.7 s in flight also starts the countdown.

## The game in short

- Fly from pier to pier through 35 cities in 10 countries. Catch simits in a row for a higher multiplier.
- Dodge chimneys, masts, kites and rival gulls. Every city adds hazards of its own, and the flight gets faster with distance.
- Weekly and all-time leaderboards, a daily flight that is the same for everyone, outfits and power-ups.
- 20 languages, no sign-up, playable offline.

All rules, cities and tuning values are in [GAMEPLAY.md](GAMEPLAY.md).

## Testing

[![Tests](https://github.com/ardazeybek-dev/simit-martisi/actions/workflows/tests.yml/badge.svg)](https://github.com/ardazeybek-dev/simit-martisi/actions/workflows/tests.yml)

The tests drive the real game in a browser or on an Android emulator. These run in GitHub Actions on every change:

| Check | What it proves |
|---|---|
| `smoke.cjs` | every menu panel opens and closes, the game flies on autopilot, no page or console error |
| `passable.cjs` | a simulated perfect player gets through every route, so no stretch is impossible |
| `runway.cjs` | Rize: no boat, buoy or turn runs into the airport fill beside the lane |
| `power-gap.cjs` | power-ups never overlap: after one ends a random 1 to 30 s pass before the next bubble (fast fake clock, about a minute) |
| `layout.cjs` | no text or button sticks out on small phones, sideways phones and desktop, in several languages |
| `offline-score.cjs` | a flight without internet keeps its score and sends it when the network returns |
| `delete-account.cjs` | a deleted account is not created again until the player asks for one |
| `retry.cjs` | the page recovers when a game file fails to download, and stops after three tries |
| `sound.cjs`, `names.cjs` | the generated sound has no clicks or holes, the name filter refuses and accepts the right names |

The emulator tests run by hand before a store release: the back button, the display cutout, sharing, and an
over-the-air update that is broken on purpose (the app must return to the old version and keep the player's data).

## Releases

```mermaid
flowchart LR
    web["docs/"] -->|push to main| pages["GitHub Pages"]
    web -->|build.py| app["Capacitor app"]
    app -->|gradlew bundleRelease| play["Google Play"]
    app -->|"ios.yml: build, sign"| tf["TestFlight"]
    tf -->|"Apple approves, ios-release.yml"| store["App Store"]
    web -->|ota.py| ota["Over-the-air update"] --> phones["Installed apps"]
```

The iOS app is built and signed on a macOS runner, so no Mac is needed. `ios-release.yml` releases a version only when
Apple has approved it. Details are in [Store app](#store-app-capacitor).

## Tech

- Plain ES modules under `docs/`, no build step; [three.js](https://threejs.org/) 0.160 from jsDelivr via an import map
- All models are generated in code and merged into vertex-coloured meshes. Every visible mesh drawn with the shared vertex-colour or gold material is drawn from a shared pool (`pool.js`, filled by `syncBatches` in `models.js`): all vertices live in a few big buffers, the matrices go up in one small texture per frame, one multi-draw per buffer and material: the objects keep living in the scene for gameplay but sit on a camera-hidden layer, and each frame their world matrices are copied (frustum-culled, mirrored meshes excluded). With the shadow map on (top quality), with `?pool=0`, or when the background self test finds a wrong picture, it falls back to one InstancedMesh per geometry. Crowds (cruise ship, Maiden's Tower) go into the pool person by person; textured shared pieces (flag, arrow board: no vertex colour) stay one InstancedMesh per geometry; smoke puffs are one instanced draw (`fx.js`). `tests/pool.cjs` compares both paths and a one by one picture pixel by pixel; `tests/frames.cjs` measures every frame of a flight. In the flight HUD, animate only whole elements (`transform` on its own layer): animating a path inside an SVG repaints the HUD every frame. Never read `innerWidth`, `offsetWidth` or a computed style in flight: the browser lays out the whole page first (up to 30 ms on a slow phone); the screen size is kept in `view` (`util.js`), text widths are measured in the menu (`warmPop`). Long journeys: nothing beyond the fog plus `FOG_CUT` (`models.js`) is drawn
- Soft pastel sunset sky over clear turquoise water, custom GPU wave shader with fresnel and sun glitter (waves calm down with distance into a hazy far sea), gradient sky dome, a colourful Istanbul skyline (pastel houses with tiled roofs, cream mosques with lead domes, Galata Tower with its dark cone, Bosphorus Bridge, Maiden's Tower, green hills, ships with coloured hulls and containers) that fades into the haze with distance and in bad weather
- Off-lane scenery: ferries, container ships and tankers cruising past in the outer lanes, big cargo ships and tankers lying at anchor in the haze further out, parallel to the lane so they never poke into the shipping lanes, ship silhouettes (cargo, tanker, ferry, cruise ship) drifting along the horizon in evenly spaced rows and on the side horizons, never overlapping and only wrapping around while off screen, flocks of gulls in V formation high in the sky (one instanced mesh, never in your way), anchored fishing boats, sailboats and small yachts whose crews jump and wave as you pass, orange lifebuoys on the hulls, a big cruise ship with a jumping crowd on its top deck and terraces (instanced, a few draw calls), and every 1-2 km a close pass by the Maiden's Tower: a rocky islet with a railed terrace of waving visitors, striped umbrellas, a simit cart, a small lighthouse and a wooden jetty with a moored boat (never on the same bank as a nearby cruise ship)
- Pooled instanced particles, smoke sprites, speed lines, camera shake, hit-stop
- Music and all sound effects are synthesized with the Web Audio API, no audio files: a Hicaz tune with plucked saz strings (Karplus-Strong), kanun tremolo, a ney in the middle section and darbuka in maqsum rhythm; cymbals and fills join in as the flight speeds up
- Adaptive quality: pixel ratio steps down automatically on slow devices; turning shadows off recompiles every shader, so that switch waits for the menu or the game-over screen instead of freezing a flight. Phones start at medium quality with MSAA (cheap on tile-based phone GPUs) and without shadow maps (the gull keeps its blob shadow); their steps are 1.75, 1.6, 1.5 and 1.2. A phone still under 40 fps at the lowest step for 5 s goes on: if game code takes less than half of the frame time the GPU is the limit and the pixel ratio drops to 1; otherwise, or if that was not enough, the flight is capped at a steady 30 fps (an even 30 looks smoother than a rate jumping between 60 and 30). Every flight starts uncapped unless the last two both ended capped, and that memory lasts a day (`slowStep`, `capStart`, `capEnd` in `main.js`, test `tests/slowphone.cjs`). The audio uses a larger buffer, a longer scheduling window and pre-built saz strings. The audio graph is built while the title screen idles (the context starts suspended) and the first tap only resumes it; building it on that tap froze the take-off frame for about 150 ms
- PWA: web app manifest + service worker (network-first for game files, cache-first for the pinned three.js build)

## Run locally

Serve the `docs/` folder over HTTP (ES modules do not load from `file://`):

```
python serve.py
```

Then open http://localhost:8765. An internet connection is needed the first time to load three.js and the font.
`serve.py` sends `Cache-Control: no-store`; a plain `python -m http.server` sends no cache headers, so the browser can keep old modules after an edit and you test an older build without noticing. The service worker only registers on https.

`node tests/sound.cjs` renders the generated sound offline and fails on clicks, cut effects or holes in the music.

`node tests/smoke.cjs` is the smoke test: it serves the game on 8765 (or uses the running server), blocks every Supabase request, opens and closes each menu panel on a 390x844 phone window, flies ~20 s on autopilot in all three cities and exits with code 1 on any page or console error, otherwise prints `SMOKE OK`. It runs headless on the GPU and muted, so no window or sound appears. It loads Playwright from the global `@playwright/cli` install (`%APPDATA%/npm/node_modules/@playwright/cli`); without it, run `npm i -g playwright` and `npx playwright install chromium`.

`node tests/layout.cjs` opens every panel, the pause card and the game over card at 320, 360, 390 and 412 px, on a sideways phone and on desktop in all 20 languages (`LANGS=tr,de` for a few) and fails when something sticks out of its card or a volume label is cut. Run it after any change to `style.css`, panel HTML or translations.

`node tests/chase.cjs` checks the leaderboard players in flight (gulls with a name tag): each comes closer as the score nears that player's score and is passed only after it. `CITY=tokyo` picks the city, `SHOTS=<folder>` saves pictures.

`node tests/wheel.cjs [folder]` checks that the lucky wheel does not pay, its prizes and the outfit set rows.

`node tests/retry.cjs` blocks game files one by one: the page must reload itself and open, and stop after three tries when a file never arrives.

`node tests/costumes.cjs [shot.png]` checks that every costume has an icon, a perk with a real effect, its size entry and a name/perk translation in all 20 languages, then wears the newest pieces in the browser and flies a few seconds (optional wardrobe screenshot).

`node tests/android-notch.cjs` (emulator running, debug APK installed) turns on the emulator's tall display cutout, checks that the top buttons sit below it on the title screen and in flight, then turns the cutout off. On WebView below 140 Capacitor pads the whole view below the cutout (`env(safe-area-inset-top)` reads 0); from 140 on the inset reaches the page and the CSS `env()` padding takes over.

`node tests/passable.cjs [runs] [km] [cities]` checks that no stretch is impossible: it builds whole routes (default 3 per city, 25 km) and sweeps them with a perfect player who steers at most 17 units/s sideways, through chimneys, masts, salon glass, race dinghies, crossing sailboats and pirate boats (an obstacle of kind `yelkene` is taken for a moving crossing sailboat and skipped as a static box, so a sail that stands still needs `fix: true`) (rivals and kites move with time and are left out). It needs the game served on 8765 and exits with code 1 when it finds a stretch nobody can pass; `VLAT=0` must report failures (sanity check). Run it after changing obstacle spacing or speed.

**Test hub:** with `serve.py` running, http://localhost:8765/test (`tests/test-merkezi.html`, never published) lists every recent change with links that jump straight to it, a done / problem mark and a note per item (kept in the browser), and *Copy my notes*. Every new change gets an entry there (newest on top). `?hepsi` opens every city (wallet untouched); `?zor=0` turns off the gentle extra crowding after 2 km (heat +0.4 by 6 km) for comparison.

These test addresses work only on localhost (`QS` in `main.js`, `FORCE` in `weather.js`); on the live site they are ignored so a locked city or short route cannot be opened from a link. `?stop=0.02` puts the piers even closer than `?stop`. Append `?turn=0` to fly a straight Bosphorus without turns, `?throw=0` for the old floating simits instead of thrown ones, or `?pal=old` for the earlier deep sunset colours, `?weather=rain|snow|fog|clear` to force the weather, `?bridge` to meet the Galata Bridge right away, `?imbat`, `?balon`, `?regatta`, `?flamingo` (İzmir), `?pirate`, `?duden`, `?beach` or `?parasut` (Antalya), or the Muğla/Çanakkale/Trabzon/Samsun flags listed under *Cities*, to meet that city feature right away (with `&city=izmir` or `&city=antalya`), `?salon` to give every ferry a glass salon, `?stop` to put the piers very close together (handy for comparing), `?at=20000` to start at that metre (every retry too) and `?go` to skip the title and fly at once, `?tut` to replay the tutorial, the dodge lesson and every new-mechanic card (nothing is saved for the hint cards), `?rule=gold|wind|fog|fast|fish` to force the daily flight's rule of the day.

Append `?q=0`, `?q=1` or `?q=2` to the URL to lock the quality level (low / medium / high) and turn off automatic adjustment.

No environment variables are needed: the leaderboard backend address and its publishable key sit in `docs/js/net.js` (`SB_URL`, `SB_KEY`).

## Leaderboard backend (Supabase)

A free Supabase project holds the tables `players`, `scores`, `runs` and `transfers` (move codes) among others. All are closed to the client (RLS on, no policies, privileges revoked); the game only calls these `security definer` functions over `POST /rest/v1/rpc/<name>` with the publishable key:

| function | does |
|---|---|
| `register(p_name, p_cc)` | creates a player, returns `{ id, secret, name }` (kept in localStorage `simit-martisi-profile`) |
| `rename(p_id, p_secret, p_name)` | changes the name |
| `set_cc(p_id, p_secret, p_cc)` | changes the country (flag), picked in the profile from the drawn flags in `board.js` (`COUNTRIES`) |
| `start_run(p_id, p_secret)` | called when a flight starts, returns a run id (one per 2 s per player) |
| `submit_score(p_id, p_secret, p_run, p_score, p_dist, p_city)` | keeps the best (stored per week), returns the all-time rank |
| `submit_score2(p_id, p_secret, p_run, p_score, p_dist, p_city, p_secs, p_ago)` | used by the game since 3.13.28 (`submit_score` stays for old clients): also takes offline flights; the score waits on the device (`simit-martisi-pending`) until the network is back. Must be live in Supabase before the game files are released |
| `claim_best(p_id, p_secret, p_score)` | once per player created before 2 Nov 2026: stores the device record (≤ 12,000) |
| `run_mark(p_id, p_secret, p_run, p_dist)` | flight checkpoint every 400 m: at most 40·Δt + 40 m since the last one, ignored if under 10 s apart; `submit_score` rejects more than 1,500 m (or over 40 m/s) past the last checkpoint |
| `claim_gifts3(p_id, p_secret)` | once per page load: returns `{simit, fish, notes}` of the player's unclaimed gifts (weekly prize notes `week:N`) and marks them claimed; the game keeps them waiting on the device and opens a collection screen on the menu, *Topla* adds them to the wallet (`claim_gifts` stays for old clients) |
| `transfer_make(p_id, p_secret, p_data)` | *Profile → Move your account to another device*: stores a raw copy of the device's `simit-martisi*` keys (not the profile, pending score, unclaimed gifts, settings or reset marks) under an 8-character code, valid 15 minutes, single use |
| `transfer_claim(p_code, p_old_id, p_old_secret)` | returns `{ id, secret, name, cc, data }` and deletes the code; the new device replaces its progress with `data`, takes over the id and reloads. Rejected ('device has score') if the new device already has a score, so the board never gets a second line; the game only offers code entry on a device with no record, and only the code button on one that has flown |
| `delete_player(p_id, p_secret)` | *Profile → Delete my account* (required by both stores): deletes the player row; scores, weekly scores, runs, gifts and transfer codes go with it by cascade, plus the daily streak key. Returns `false` for an unknown id/secret (the client then clears its local profile anyway); any other error leaves the local profile in place |
| `get_board(p_id)` | `{ total, top[500], me }` ranked by each player's best ever (`week`, `ends`, `prev` stay null for old clients) |

On `localhost` the game never talks to the server (no player, scores or board), so local test sessions cannot add fake players; append `?net=1` to the URL to test the online parts locally.

To hide a cheater from the board without deleting the account: `update players set hidden = true where id = '<id>';`.

To give a player simits: find the id with `select id, name from players where name ilike '%name%'`, then `insert into gifts(player_id, amount) values ('<id>', 5000);` in the SQL Editor. The player gets them the next time the game opens. With a message on the gift screen: `insert into gifts(player_id, amount, fish, note) values ('<id>', 31, 1, 'msg:Text');` (only game 3.13.29+ collects those, through `claim_gifts3`; older clients use `claim_gifts2` and leave them waiting).

Cheat and name guards (server side, so a hand-made request cannot skip them):
- A score is checked against the seconds `t` since its run started: distance ≤ 40·t + 100 m (top speed with the sling is about 29 m/s) and, after dividing the score by the city multiplier (İzmir 1.1 … Samsun 1.6; the SQL `cm` case must list every city with `mult` > 1 or its scores are rejected), score minus distance/10 ≤ 600·t + 1500 and ≤ 12·distance + 1500 (real flights top out near 6.7 points per metre). An invincible autopilot averages about 90 points/s, but the 2x power-up with a x5 combo pushes real flights past 200/s, so keep the cap well above that. A flight without a valid run id (started offline, sent after a day, or connection lost mid-flight) goes through `submit_score2`: same limits against the reported flight time, which must fit into the time since the player's last run id. Such rows have `offline = true`; look there first for suspicious scores.
- Names: 2-16 characters, and a blocklist (Turkish, English, German, Spanish) checked after folding `ı→i`, `0→o`, `@→a`, dropping non-letters and repeated letters, so `0r0spu` or `F.U.C.K` are caught; vowel-swapped and glued forms (`purna`, `pirno`, `aposiken`, `apoziken`), `g`/`q` written for `k` (`sigenler`) and vowelless `skenler` are caught too; `i` before the root keeps `Işıkım`, `İskender` allowed. Racial slurs have their own rule (`SLUR*` in `net.js`, `sm_slur` in the schema) that spares `Nigar`, `Nigeria`, `Shinigami`, `zincir`; `node tests/names.cjs` checks both lists of examples. The same list and folding live in `docs/js/net.js` (`BAD`, `norm`) to warn the player at once; change both together.

To set up a new project: run `supabase/schema.sql` in the SQL Editor (it can be run again after edits; existing data stays), then put the project URL and the publishable key into `docs/js/net.js`. The secret / service_role key never goes into the client or the repo.

- A function added to `schema.sql` does nothing until the file is run again in the SQL Editor: the client treats the missing-function 404 (`PGRST202`) as a rejection and keeps retrying silently (the country picker never reached the server this way) → after each schema edit, call every RPC with curl and a dummy id; `unknown player` means it exists.

- A free project that gets no requests for about a week is paused by Supabase → `.github/workflows/keepalive.yml` calls `get_board` once a day. GitHub turns scheduled workflows off after 60 days without commits; if the board ever says "No connection" for everyone, restore the project from the dashboard and re-enable the workflow.
- To remove a cheating or rude player: `delete from players where id = '...';` in the SQL Editor (their scores and runs go with it).

Day-gated rewards (free wheel spin, daily limits, missions) read the day from `nowMs()` in `net.js`: the server time from the last response's `Date` header, advanced with `performance.now()`, so moving the phone's clock does nothing. A stored day that lies in the future counts as already used (a spin taken with the clock moved ahead is taken from that day, never added).

## Portal build (CrazyGames)

`platform/build.py` writes a portal copy to `platform/crazygames/` without touching `docs/`:

```
python platform/build.py                 # platform/crazygames/
python platform/build.py --zip <out_dir> # also simit-seagull-crazygames.zip, index.html at the zip root (the portal wants the folder, not the zip)
python platform/build.py --ads           # ads on: only after CrazyGames moves the game to Full launch (Basic launch allows no ads)
python platform/covers.py <out_dir>      # 1920x1080, 800x1200 and 800x800 covers (needs Playwright)
python tests/portal-crazygames.py        # plays the portal copy: one ad break on "play again", no outside requests
```

The portal copy:
- loads three.js and the Baloo 2 font from `platform/vendor/` (portals reject absolute URLs),
- drops the service worker, manifest, social meta tags, the share button and the leaderboard (no outside requests: `net.js` gets an empty backend address, the board button is hidden),
- calls the CrazyGames SDK v3: loading and gameplay events, `happytime` on a new best, a rewarded ad for the second chance (granted only on `adFinished`; on error the player sees "No ad available"), a midgame ad on "play again" after 60 s of play (never on the title screen: no ads behind menu buttons; skipped when a second chance was just offered), audio muted during ads and when the portal asks for it.

- saves progress through the SDK Data module (`PF.storage`; `util.js` uses it instead of `localStorage`, `main.js` loads after the SDK init so the save is there; a save already in the browser is copied over once). In the submission form pick "Yes, using the Data Module", otherwise the module stays off.

Without the SDK (ad blocker, local run) every portal call is a no-op, the save stays in `localStorage` and the game plays normally.
`?pf_minplay=0` shows the ad break on the first restart, for testing.

The build patches `docs/` source by exact string match and stops with `patch '<name>': expected 1 match` when the game code changed. Update the matching line in `build.py` then.
New game features need no new patch: call portal functions as `window.PF && PF.x ? ... : fallback`, never declare `PF` or `T` in `main.js` (the build injects them), and wrap new texts in `tr()` and add them to the `EN` table in `docs/js/i18n.js` (shared by both builds; static HTML texts are translated once at load).

## Store app (Capacitor)

`app/` wraps the game as an Android and iOS app. All game files ship inside the app (three.js and the font from `platform/vendor/`), so it starts offline and never opens a browser; the leaderboard still talks to Supabase.

Needs Node 22+, JDK 21 (`JAVA_HOME`) and the Android SDK (platform 36, path in `app/android/local.properties` as `sdk.dir=C:/...` with forward slashes). iOS needs a Mac with Xcode.

```
cd app
npm install
python build.py            # docs/ -> app/www (no service worker, no CDN, adds native.js)
npx cap sync
cd android && gradlew bundleRelease   # signed .aab for Play (app/build/outputs/bundle/release)
npx cap open ios                      # on the Mac: archive and upload from Xcode
```

iOS without a Mac: GitHub Actions → **iOS build** → Run workflow (`.github/workflows/ios.yml`) builds the app on a macOS runner and uploads it to TestFlight. Secrets: `ASC_KEY_P8`, `ASC_KEY_ID`, `ASC_ISSUER_ID` (App Store Connect Team API key) and `APPLE_TEAM_ID`. The archive is unsigned and the export signs for App Store distribution: archiving with automatic signing asks for a development profile, which fails with "Your team has no devices".

After approval (manual release): GitHub Actions → **iOS release** with the version string (`.github/workflows/ios-release.yml`) releases it; it acts only when the version is `PENDING_DEVELOPER_RELEASE`. **iOS status** (`ios-status.yml`) only reads the review state and latest reviews.

- `app/native.js`: Android back button (pause in flight, close the open panel, else send the app to the background) and pause when the app leaves the screen.
- Release signing reads `app/android/keystore.properties` (`storeFile`, `storePassword`, `keyAlias`, `keyPassword`); it and the `.jks` are never committed.
- Icons and splash: `app/assets/` (square, opaque 1024 icon; Android adaptive background scaled to 85% so the wing tips stay inside the mask), regenerate with `npx capacitor-assets generate --android --ios`.
- Version: `build.py` copies the game's `app-version` into `versionName` (`build.gradle`) and `package.json` and derives `versionCode` from it (3.13.0 -> 31300), so every Play upload needs a new game version. The same version goes into the iOS project (`MARKETING_VERSION`, `CURRENT_PROJECT_VERSION`).
- The app is served from `https://localhost` (iOS `capacitor://localhost`), so `build.py` replaces the localhost checks in `net.js`, `main.js` and `weather.js` with `false` in `app/www`; otherwise the app thinks it is a local test session and the leaderboard, gifts and server clock stay off. The build stops if a check changes shape or a new `location.hostname` appears.
- iOS builds are iPhone-only (`TARGETED_DEVICE_FAMILY = 1`): iPads run the iPhone app and App Store Connect asks for no iPad screenshots. The status and gesture bar areas use the game's dark background (`game_bg` in `res/values/game_colors.xml`, `SystemBars.style: DARK`).
- Vibration: the Android app has no `VIBRATE` permission of its own and iOS WebViews have no `navigator.vibrate`, so `native.js` replaces `navigator.vibrate` with `@capacitor/haptics` (iOS: light/medium/heavy impact by length; Android: the exact duration; patterns play in order). Check on the emulator with `adb shell dumpsys vibrator_manager | grep simitmartisi` after a crash (60 ms + 90 ms).
- Release builds run R8 (`minifyEnabled`, `shrinkResources`); after touching plugins install the release APK on the emulator once and check the back button and a crash vibration. iOS ships `App/PrivacyInfo.xcprivacy` (no tracking; user id, player name and scores for app functionality; UserDefaults CA92.1). `allowBackup` stays on on purpose: Android's backup brings the save and the leaderboard identity back on a new phone.
- Share: Android WebViews have no `navigator.share`, so `native.js` routes it to `@capacitor/share` (the score card PNG is written to the cache with `@capacitor/filesystem`); shared links in the app always point at the site, not `localhost`.
- In-app update (game files without a store review), self-hosted `@capgo/capacitor-updater` with no Capgo cloud or stats (`statsUrl`/`updateUrl`/`channelUrl` empty in `capacitor.config.json`). After a web release is verified: `python app/ota.py` (builds `app/www`, uploads `bundle-<version>.zip` as GitHub release `ota-<version>`, writes `docs/app-update.json`), then commit and push main. The app downloads a newer bundle on the menu (checked at launch, on return after 2 minutes, and every 10 minutes) and opens it right there when no panel is open, else on the next background/launch; a bundle that never reaches the title rolls back by itself and is not downloaded again. When a release adds or changes a native plugin, raise `MIN_NATIVE` in `ota.py` to that store build's versionCode: older store apps then show an Update card that opens the store.
- Play's pre-launch robots (Firebase Test Lab, `firebase.test.lab=true`) never reach the leaderboard: native `TestLabPlugin` + a fetch guard in `native.js`.
- Emulator tests (debug APK installed, emulator started with `-dns-server 8.8.8.8`, network on: the AVD can boot with Wi-Fi and data off, then downloads fail silently — `adb shell svc wifi enable` and `adb shell svc data enable`): `node tests/android-back.cjs`, `android-share.cjs`, `android-testlab.cjs`, and `android-ota.cjs` (needs test bundles from `python app/ota.py --test 3.13.99` and `--test 3.13.100 --broken`, passed as `OTA_GOOD`/`OTA_BAD`; delete them afterwards with `gh release delete <tag> --cleanup-tag`). Jank scan on the web build: `PORT=8777 node tests/jank.cjs` (`PHONE=low|mid|high`: budget phone 10x slower CPU, Redmi Note 12 6x, flagship 2.5x; load time is listed, not judged).
### Ads and purchases (switched off)

Rewarded ads (AdMob) and in-app purchases are written but commented out: every line stands behind `//~ `, between `// [ADS]` / `// [IAP]` markers (HTML, XML and plist: inside one comment). One command opens or closes all of it and adds or removes the native plugins, so a build made while it is off holds no ad or billing library:

```
python app/money.py              # what is on
python app/money.py ads on       # or: iap on, all on, all off (double-click: app/money-on.bat, app/money-off.bat)
node tests/money.cjs             # fake ads and a fake store, 56 checks on a throw-away copy (PART=ads|android|ios|off|fit)
```

- Code: `app/monetize.js` (plugins) and the marked blocks in `docs/js/main.js` (shop cards, `iapGrant`). They meet only in `window.PF`, so the website and store apps without the plugins show no cards.
- Ads are only the ones a player asks for: "watch an ad, fly on" (once per flight, 250+ points and 40% of the best) and 120 simits in the shop, 3 a day. Always non-personalised, nothing is asked or loaded before the first finished flight, never loaded in flight.
- Packs: `starter_pack`, `world_pack` (one time, come back with *Restore purchases*), `simit_5000`, `simit_15000` (used up). Prices are set in the stores and shown as the store writes them. Fish are not for sale: a fish is a second chance, the leaderboard must not be bought.
- A purchase is closed at the store only after the goods are in the save; delivered ones are remembered in `simit-martisi-iap`, so a crash in between loses nothing and gives nothing twice. The plugin's own auto-finish is off in `capacitor.config.json`: it would close paid purchases before the game has started. There is no receipt check on a server: fine for costumes and simits, add one before selling anything that counts on the leaderboard.

Before a store build with it on: 1) AdMob app + rewarded unit for each system into `app/money.json`, `"test": false`; publish the European consent message (AdMob, Privacy & messaging) and try once with the real app id: without a message the consent call can fail and then no ad loads; add Google's current `SKAdNetworkItems` list to `Info.plist`; 2) create the four products with these ids in Play Console and App Store Connect (paid apps agreement, bank and tax forms done by the account owner); 3) new game version, then `python app/money.py all on`; 4) Play: "contains ads", Data safety and advertising ID forms; App Store: App Privacy; 5) take the "no ads, no purchases" lines out of `app/store/listing.md` and the store pages; 6) publish `app-ads.txt` on the developer site; 7) when that version is out, `"live": ["ADS", "IAP"]` in `app/money.json`: `app/ota.py` refuses an update that does not match the live store version or still has test ads.

- Privacy policy: `docs/gizlilik.html` (live at `/gizlilik.html`).
- Store listing: `app/store/listing.md` (texts in Turkish and English, data safety, content rating), `icon-512.png`, `feature-1024x500.png`, phone screenshots `phone-*.png` (1080x1920). Retake them with `serve.py 8777` running and `node app/store/shots.cjs` (clear weather, Istanbul set worn; `CITIES=`, `LANG_CODE=en-US`).

## Project structure

```
docs/
  index.html            markup, meta tags, import map
  style.css             UI (HUD, screens, animations)
  js/i18n.js            language table and translation (classic script, loads before main.js)
  js/lang/<code>.js     the other 16 languages (fr it pt nl pl ro az id vi el ru uk hi ja ko zh); only the chosen one is loaded
  js/main.js            game state, input, spawning, collisions, main loop
  js/scene.js           renderer, camera, lights, sky, per-city skyline and colours, water shader
  js/worldmap.js        world map: own scene on the shared renderer, pan/zoom, city progress layer, far islands
  js/mapsets.js         world map dioramas (one per city, built from the game's models) and island decor
  js/models.js          seagull, outfits, simit, passengers, ferry types, Maiden's Tower, simit carts, kite, power-ups
  js/pool.js            shared model pool (all models in a few draw calls)
  js/fx.js              particles, sparkles, smoke, speed lines, floating texts
  js/shiplights.js      ship lights (windows, masthead, sidelights) as one weather-dependent Points draw
  js/audio.js           synthesized music and sound effects
  js/cities.js          cities: pier lines, save keys, pickup type and city-only features (bridges, imbat, pirate boat, falls, beach)
  js/board.js           flags, local weekly best
  js/net.js             leaderboard client: name, score submit, board fetch (Supabase RPC, 5 s timeout, offline-safe)
  js/util.js            helpers, mesh merging, safe localStorage
  sw.js                 service worker (bump VERSION on every release)
  manifest.webmanifest  PWA manifest
  icons/                app icons (SVG source + rendered PNGs)
  og.png, preview.png   social preview and README image
serve.py                no-cache local server for docs/
supabase/schema.sql     leaderboard tables, RPC functions, cheat and name guards
.github/workflows/      keepalive.yml: daily request so the free Supabase project is not paused
platform/
  build.py              portal copy of docs/ (see above)
  covers.py             cover images rendered from the title scene
  src/platform.js       portal adapter: SDK calls, ad breaks
  vendor/               three.module.min.js r160, Baloo 2 woff2 + OFL licence
```

## Pitfalls

- `renderer.info.memory.geometries` keeps climbing during long runs when spawns build new geometry/materials (removing from the scene does not free GPU buffers) → cache them per variant (ferry type and length, gull type, passenger look, decor per city bait) and reuse. Cache builders that draw random numbers only on a miss shift a seeded route (the daily flight differed between the first and later flights) → builders run on the native RNG (`pureCall` in `models.js`). Parking far groups with `matrixWorldAutoUpdate = false` does nothing while the scene auto-updates its own matrix (that forces every child) → `scene.matrixAutoUpdate = false`. A set piece longer than ~75 units runs into the next turn, because the generator only sees a turn 75 units ahead (the Rize tower's steam arcs and Mersin's colonnade landed inside turns) → start long pieces with `turnAhead(len)` and lay open water first. A vehicle that drives the gull's way (its z follows the gull at rate `r`) looks `len / (1 − r)` long to the player, and two side by side leave a crack the point-sized gull passes in code but not on screen (Tokyo's bus walls) → export the gull-frame length to `passable.cjs`, widen vehicle boxes there (`WIDE`) and keep one lane free (`busOk`).
- Script order breaks loading: a `<link rel="modulepreload">` before the import map makes Firefox ignore the map ("bare specifier" error), and the CrazyGames SDK initialised from `<head>` throws `Cannot read properties of null (reading 'appendChild')` → import map first, SDK and adapter at the end of `<body>`; paths must stay relative (`./`, `sw.js`, `icons/...`) since Pages serves from `/simit-martisi/`. `app/build.py` matches the `main.js` script line of `index.html` exactly → change both together, or the in-app update is not packed.
- Geometry and colour traps: two surfaces on the same plane flicker → inside one `Kit` model flat faces are moved apart by `liftFaces` (`util.js`; `node tests/coplanar.cjs` lists what is left, slanted faces are not covered), on far scenery keep them at least 0.5 apart, for a journey's ground use `ZONE_BOX` + `groundMat` (`buildZone` also lowers it by `GROUND_DROP`; the polygon offset alone blinks on some phones, check with `tests/ground.cjs`); touching `ShapeGeometry` pieces on far scenery (a snow cap on a ridge) never draw → earcut can't triangulate zero-area edges, so build those quads as plain `BufferGeometry`; a top-level geometry in `models.js` that colours with `vert`/`mixHex`/`fbm` throws on load (they are `const`s defined at the end of the file) → build it lazily (`shoalGeo()`, `chuteGeo()`); merged geometry coloured per triangle by height gives zebra stripes on tall faces → build each colour band as its own extrusion; a colour mixed in by hand after `fog_fragment` in a ShaderMaterial comes out dark and salmon (it is linear, the output is sRGB) → wrap it in `linearToOutputTexel`. Ship models point their bows different ways (ferry −z, cargo and tanker +z; an extruded shape turned with `rotateX(-π/2)` puts shape y=−L/2 at z=+L/2) → set a moving ship's heading per model, or it sails stern first.
- Headless browsers render WebGL with SwiftShader at a low frame rate (gameplay in slow motion), and a headed test window that sits behind other windows or is minimised is throttled to ~1 frame/s (the smoke test then stalls in `dead`) → run headless on the GPU (`--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`) and `--mute-audio`; Playwright WebKit on Windows also stops showing the canvas after any canvas resize → test WebKit with `?q=1`. A sideways finger drag inside a scrollable `.modal` fires `pointercancel` (`touch-action` resets at scroll containers) → give such a modal `touch-action: none` and test drags with CDP `Input.dispatchTouchEvent`. Playwright `fill()` in a mobile-emulated context can cut the text at a `-` (`beforeinput` carries all of it, `input` only part) → type codes with `pressSequentially`.
- Shader traps: `renderer.compile()` is not enough, drivers finish a shader at its first draw (a dropped frame in flight) → add the model to the warm-up block in `main.js`, which renders once before the first frame (an overlay scene such as the world map: `compileAsync` still leaves the first upload and draw, so draw it hidden in the menu a few meshes per frame, `warmMapStep`); bending the world in eye space with a downward-pitched camera lifts far water above the skyline in turns → bend in world axes (`uLevel` = full camera rotation, lateral origin the lane centre via `uBend2.w`); a frame that keeps the camera's yaw makes long far ships stretch and shrink with every steer; toggling shadows recompiles every material (seconds of freeze on phones) → never toggle mid-flight; a full-screen white DOM overlay animated over the canvas stutters phones on every flash → flash the scene through `renderer.toneMappingExposure` (one uniform, no recompile); `sin()` of world coordinates in the thousands turns the water grainy on phone GPUs far along the route → feed local coordinates (`uOrigin`) and phases wrapped to 2π on the CPU. A transparent `DoubleSide` material is drawn in two passes that each set `needsUpdate`, so three.js re-picks its shader every frame → give it `forceSinglePass: true`. Points or meshes drawn with your own `ShaderMaterial`, or with any built-in material set to `fog: false` (the gold-simit sparkles), float off their ships in turns, because the world bend lives in `project_vertex` behind `USE_FOG` → set `fog: true`, merge `UniformsLib.fog` and use `#include <project_vertex>`. A material with its own `onBeforeCompile` (gold simit) replaces the shared hook that binds `uBend`/`uLevel`, so it stays straight in turns and pops up on the horizon off the course → call `THREE.Material.prototype.onBeforeCompile.call(this, sh)` first.
