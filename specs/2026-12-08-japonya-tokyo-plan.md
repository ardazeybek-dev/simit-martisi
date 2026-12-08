# Japonya Faz 1: Bölge sistemi + Tokyo — uygulama planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Mersin'i bitirene Tokyo açılır. Tokyo'da deniz rotasının ortasında iki uzun yolculuk (Neon cadde, Shinkansen rayı) ve iki kısa parça (Gökkuşağı Köprüsü, Tokyo Kulesi) vardır. Kyoto, Osaka ve Sapporo haritada kilitli görünür.

**Architecture:** Uzun yolculuk, yol üreticisinde (`generateIn`, `docs/js/main.js`) yeni bir parça türüdür: `city.zones` listesi rotada sabit metrelere yerleşir. Bölge kendi zeminini suyun üstüne serer, kendi araçlarını mevcut `obstacles` / `simits` / `addRival` dizilerine ekler ve kendi kenar binalarıyla kıyı manzarasını örter. Japonya modelleri yeni `docs/js/japan.js` dosyasında, `models.js` desenleriyle (vertex renkli, birleştirilmiş, önbellekli geometri, `vcMat`) kurulur.

**Tech Stack:** three.js 0.160 ES modülleri (build yok), Playwright testleri (`tests/*.cjs`), Supabase SQL (`supabase/schema.sql`), OTA `app/ota.py`.

**Spec:** `specs/2026-12-08-japonya.md`

## Global Constraints

- Kontrol değişmez: yalnız sağa-sola yönlendirme. Yeni tuş yok.
- Yem ve cüzdan simit. Oyunun adı, martı ve deniz zemini değişmez.
- Uzun yolculuk 500–1000 m. İlk 1000 m'de yolculuk yok. Giriş ve çıkış görünür bir geçişle olur.
- Tokyo Mersin'den bir tık zor: `mult: 1.9`, `hard: 4.8`, `hunger: 4.2`. Şehir hızı basamağı `CITY_SPD` ve `CITY_HEAT` aynen işler (`cityRank` 9).
- Yolculuk içi, aynı şehrin denizinden biraz kolay: bölge yoğunluk çarpanı `ZONE_EASE = 0.85`.
- Telefonda takılma yok: tüm Japonya modelleri `preBuild` / `kitJob` ile önceden kurulur ve ısınma bloğunda bir kez çizilir. `tests/jank.cjs` PHONE=low ve mid, giriş-çıkış dahil, 3.13.40 ile 2'şer ölçümde aynı aralıkta kalır.
- Gerçek marka, logo ve yazı yok (taksi, tren, tabelalar genel görünür; tabelalar Japonca benzeri şekiller, gerçek ad değil).
- Yeni malzemeler bükülmeyi bozmaz: yalnız `vcMat` / `softMat` ya da README "Shader traps" kurallarına uyan malzeme.
- Depoya giden dosyalarda AI ifadesi yok. Metinler `tr()` ile tüm dillere çevrilir.
- Yayın: web + OTA. Mağaza yok.

## Review Focus

1. Yolculuğun içinde ölüp devam etmek ya da yarım uçuşa geri dönmek (`resumeRun`): martı aynı bölgede, zemin ve kenar binaları yerinde olmalı. Test: Task 1 `zones.cjs` "resume inside zone".
2. `?at=` / `warpTo` ile bir bölgenin ortasına atlamak: bölge yarıdan doğru kurulmalı, suda araba uçmamalı. Test: Task 1 "warp into zone".
3. Bölge bir virajla, iskeleyle ya da başka özel parçayla çakışmamalı. Test: Task 1 "no overlap" (3 tohum, 25 km).
4. Son iskeleden sonra (16 km+) yolculukların sırayla tekrar gelmesi ve uzun uçuşta bellek artmaması (`renderer.info.memory.geometries` sabit). Test: Task 1 "repeat after last stop" + Task 4 "geometry stable".
5. Yolculuktaki her engelin geçilebilir olması (en hızlı oyuncu da geçebilmeli). Test: `tests/passable.cjs` Tokyo ile, Task 3 ve 4.

---

### Task 1: Bölge motoru (yer tutucu zeminle)

**Files:**
- Modify: `docs/js/cities.js` (alan açıklaması + Tokyo girişi Task 5'te; burada yalnız yorum satırı `zones:`)
- Modify: `docs/js/main.js` — `resetWorld` (~2580), `warpTo` (~2614), `generateIn` (~2296), `planTurns` (~269), `spawnScenery` (~2163), `floorAt` (~2376), `clearWorld` (~2257), `cleanup` (~2340), `window.__game` (~5582)
- Create: `tests/zones.cjs`

**Interfaces:**
- Produces:
  - `city.zones: Array<{ kind: string, m: number, len: number }>` — `m` başlangıç metresi, `len` metre.
  - `const ZONE_KINDS = {}` (main.js): `ZONE_KINDS[kind] = { ground(z0, z1): THREE.Object3D, seg(zone): void, enter?(zone), exit?(zone), groundY: number, hideFar: boolean }`. `seg` bir parça üretir ve `genZ`'yi ilerletir (diğer `spawn*` gibi).
  - `let zones = []` — plan: `{ kind, z0, z1, built: false, obj: null }` (z birimi: `z = -2 * m`).
  - `function planZones(limit)` — rota sabit yerleri + son iskeleden sonra tekrar: ilk tekrar son iskele + `rand(1200, 1600)` m, sonra her `rand(1800, 2600)` m, türler `city.zones` sırasıyla döner.
  - `function zoneAt(z): zone | null`
  - `const ZONE_EASE = 0.85`; bölge içinde `heat()`/`cityG()` bu çarpanla çağrılır (`zoneEase()` yardımcı).
  - `?zone=<kind>` (yalnız localhost, `QS`): o tür ilk bölge 150 m sonra gelir.
  - `__game.zones` (getter: `[{kind, m0, m1}]`), `__game.zoneNow` (getter: martının bulunduğu bölge türü ya da `null`), `__game.floorAt(x, z)`.
- Davranış: `generateIn` sıradaki bölgeye 130 birimden az kalınca önü `spawnGap(false, genZ - z0)` ile düz su doldurur, sonra `ZONE_KINDS[kind].ground` kurulur ve `genZ > z1` olduğu sürece `seg` çağrılır. Bölge içinde viraj planlanmaz (`planTurns` bölge aralığını atlar), kıyı parçaları (`spawnScenery`) bölge aralığına konmaz. `floorAt` bölge içinde `groundY + 0.12` döner. Düşen martı bölgede su sıçraması yerine toz (`puff`) çıkarır. `hideFar` true ise kamera bölgedeyken `farShips` 0,6 sn'de söner, çıkışta geri gelir.
- Yer tutucu tür `test`: gri düz zemin, iki yanda düz duvar, `seg` = `spawnGap(false)`.

- [ ] **Step 1: `tests/zones.cjs` yaz** (desen: `tests/passable.cjs` sunucu ve `__game` kullanımı). Testler:
  - `fixed spots`: `?city=istanbul&zone=test` ile bölge 150 m'de başlar, `zoneNow === 'test'` uçuşta görülür.
  - `no overlap`: 3 tohum × 25 km, her bölge için `turns` aralıkları ve `STOPS` iskele kesitleri (`m ± 18`) bölge `[m0, m1]` ile kesişmez.
  - `repeat after last stop`: son iskeleden sonra en az 2 bölge, türler sırayla.
  - `warp into zone`: `?at=` bölgenin ortası → `zoneNow` dolu, `floorAt(0, gull.z)` = `groundY + 0.12`.
  - `resume inside zone`: bölgenin ortasında `__game.pause()` + yarım uçuş kaydı + sayfa yenile + devam → `zoneNow` aynı.
  - `first km empty`: hiçbir bölge `m0 < 1000` değil (`?zone` yokken).
- [ ] **Step 2:** `node tests/zones.cjs` → FAIL (`__game.zones` yok).
- [ ] **Step 3:** Motoru yukarıdaki arayüzle `main.js`'e yaz; `resetWorld` ve `warpTo` `planZones` çağırır; `clearWorld`/`cleanup` bölge nesnelerini kaldırır.
- [ ] **Step 4:** `node tests/zones.cjs` → hepsi OK; `node tests/smoke.cjs` → `SMOKE OK`; `node tests/passable.cjs 3 25` → temiz.
- [ ] **Step 5:** Commit: `Zones: long journey sections that replace the sea for 500-1000 m (engine with a test ground)`

### Task 2: Japonya modelleri (`docs/js/japan.js`)

**Files:**
- Create: `docs/js/japan.js`
- Modify: `docs/js/main.js` (import + ısınma bloğu + `preBuild` listesi `useCity` ~142)
- Test: `tests/zones.cjs` (yeni test)

**Interfaces:**
- Produces (hepsi önbellekli, `pureCall` deseniyle, aynı varyant ikinci kez yeni geometri üretmez):
  - `taxiGeo(colorIdx: 0..3)`, `busGeo()` — boy 4.2 / 9, genişlik 1.9 / 2.5, `top` 1.6 / 3.2.
  - `neonBlockGeo(seed: 0..5)` — kenar binası, 20 birim boy, 18–34 yükseklik; tabela yüzleri ayrı geometri `neonSignGeo(seed)` + paylaşılan `neonMat` (MeshBasic, `fog: true`, bükülme kuralına uygun).
  - `crowdGeo(n)` — Shibuya geçidi için `makePerson` kalıbından birleşik kalabalık şeridi.
  - `shinkansenGeo(cars: 1..8)` — beyaz gövde, mavi şerit, uzun burun; çatı yüksekliği `SHINK_TOP = 3.4`.
  - `railBedGeo(len)`, `catenaryGeo()` (iki direk + üst kiriş), `tunnelGeo(len)`, `portalGeo('tunnel' | 'neon')`.
  - `seaWallGeo(len)` — Shinkansen kıyı seti (sağda deniz görünür).
- [ ] **Step 1:** Test `geometry stable`: her geometri fonksiyonunu 50 kez çağır, `renderer.info.memory.geometries` artışı varyant sayısını geçmez.
- [ ] **Step 2:** Çalıştır → FAIL.
- [ ] **Step 3:** Modelleri yaz (renkler: taksi sarı/siyah/yeşil/kırmızı, neon pembe/camgöbeği/sarı/mor).
- [ ] **Step 4:** Test PASS. Gözle kontrol: `?city=istanbul&zone=test` yerine yer tutucu sahnede modelleri dizen yerel deneme `?japanshow` (yalnız localhost) ile tek ekran görüntüsü.
- [ ] **Step 5:** Commit: `Japan models: taxis, buses, neon blocks, bullet train, rails, tunnels`

### Task 3: Neon cadde yolculuğu

**Files:**
- Modify: `docs/js/main.js` — `ZONE_KINDS.neon`
- Modify: `docs/js/i18n.js` + `docs/js/lang/*.js` (giriş adı ve çarpma metinleri)
- Test: `tests/zones.cjs`, `tests/passable.cjs`

**Interfaces:**
- Consumes: Task 1 `ZONE_KINDS`, Task 2 modelleri.
- Kararlar:
  - `groundY = 0.6`, `hideFar = true`. Zemin: asfalt, şerit çizgileri, iki yanda kaldırım ve `neonBlockGeo` duvarı (x = ±14..±30), gece hissi için bölge içinde `duskLook` benzeri hafif karartma (tek uniform: `renderer.toneMappingExposure` 0.9; README kuralı).
  - Giriş: `portalGeo('neon')` kemer; denizden asfalta 30 birimlik rampa. Çıkış: aynı kemer, arkası deniz.
  - `seg` türleri (dönüşümlü, `pick` + ardışık tekrar yok): `traffic` (aynı yönde yavaş taksi/otobüs, kendi hızıyla +z'ye göre −4..−9 birim/sn; karşı yönde gelen tek otobüs; çarpma metni `taksiye` / `otobüse`), `crossing` (Shibuya: kalabalık yanlardan şeride yürür, `crossers` kalıbı, ortada simit dizisi; insanlar engel değil, simit kapmayı zorlaştıran yol açar — çarpma yok, yalnız altından geçilir), `signs` (kenarlardan şeride sarkan neon tabelalar, `top` FLY_Y üstü değil, kutu engel `tabelaya`, aralarından simit çizgisi). Simitler taksilerin üstünde (`top + 1.2`).
  - Girişte bir kez `popText` ile `tr('Neon cadde')`, ilk görüşte ipucu kartı (`hintSeen` deseni) `tr('Taksilere dikkat, tabelaların arasından geç!')`.
- [ ] **Step 1:** Test: `?city=istanbul&zone=neon` ile 700 m otopilot `god` uçuş: konsol hatası yok, `obsAll` içinde `taksiye` ve `tabelaya` var, simit toplanıyor.
- [ ] **Step 2:** FAIL. **Step 3:** Yaz. **Step 4:** `zones.cjs` + `passable.cjs 3 25 tokyo` (Task 5 sonrası tekrar) PASS; tek ekran görüntüsü ile görünüm kontrolü.
- [ ] **Step 5:** Commit: `Tokyo neon street journey: traffic, Shibuya crossing, hanging signs`

### Task 4: Shinkansen rayı yolculuğu

**Files:**
- Modify: `docs/js/main.js` — `ZONE_KINDS.shinkansen`, `floorAt`
- Modify: `docs/js/i18n.js` + `docs/js/lang/*.js`
- Test: `tests/zones.cjs`, `tests/passable.cjs`

**Interfaces:**
- Kararlar:
  - `groundY = 1.2` (set üstü), `hideFar = false` (sağ tarafta deniz ve uzak gemiler görünür). Giriş: denizden sete çıkan köprü; çıkış: tünelden denize.
  - Şeritte iki ray hattı (x = −2 ve +2). `seg` türleri: `ride` (aynı yönde, martıdan biraz yavaş giden tren; çatısında simit dizisi; vagonlar arası pantograf `catenary` üst kirişi engel `kirişe`, kirişlerin ortasında geçit), `pass` (karşı hattan hızlı gelen tren, 1,2 sn önce düdük `sfx` + rayda ışık; o hat tamamen engel `trene`), `tunnel` (80–140 m karanlık, `toneMappingExposure` 0.6'ya iner, tavanda lamba şeridi; içinde yalnız simit ve bir `pass`).
  - Tren üstü `floorAt`: çatı `SHINK_TOP + 0.12` (çarpan martı çatıya düşer).
  - Girişte `popText(tr('Shinkansen'))` ve ipucu kartı `tr('Trenin çatısındaki simitleri kap, karşıdan gelen trene dikkat!')`.
- [ ] **Step 1:** Test: `?zone=shinkansen` 800 m `god` uçuş hatasız; `trene` ve `kirişe` engelleri var; tünel içinde `toneMappingExposure < 0.8`, çıkışta 1'e döner.
- [ ] **Step 2:** FAIL. **Step 3:** Yaz. **Step 4:** PASS + `passable` + görüntü kontrolü.
- [ ] **Step 5:** Commit: `Tokyo bullet train journey: train roofs, oncoming trains, tunnels`

### Task 5: Tokyo şehri ve kısa parçalar

**Files:**
- Modify: `docs/js/cities.js` — Tokyo girişi; Kyoto, Osaka, Sapporo `soon: true`
- Modify: `docs/js/main.js` — kısa parçalar (`city.gokkusagi` → `spawnBridge` 1915 kalıbı; `city.tokyokule` → `spawnKule` kalıbı), `resetWorld`/`warpTo` z planları, `?gokkusagi` / `?tokyokule` bayrakları
- Modify: `docs/js/models.js` — `*tokyo()` ufuk silüeti (Tokyo Kulesi benzeri kırmızı-beyaz kafes kule, gökdelenler, uzakta karlı Fuji) + Gökkuşağı Köprüsü ve kule modelleri
- Modify: `docs/js/scene.js` — `setCityLook('tokyo')` renkleri (akşamüstü, mor-pembe ufuk)
- Modify: `supabase/schema.sql` — iki `cm` satırına `when 'tokyo' then 1.9 when 'kyoto' then 2.0 when 'osaka' then 2.1 when 'sapporo' then 2.2`
- Modify: `docs/js/i18n.js` + `docs/js/lang/*.js`
- Test: `tests/smoke.cjs` (şehir listesine tokyo), `tests/passable.cjs`

**Interfaces:**
- Tokyo girişi:
  ```js
  { id: 'tokyo', name: 'Tokyo', mult: 1.9, hard: 4.8, hunger: 4.2, rivK: 0.4, wx: [1, 1, 0.6, 0.3], routeKey: 'simit-martisi-route-tokyo', bait: 'simit',
    gokkusagi: true, tokyokule: true,
    zones: [{ kind: 'neon', m: 1420, len: 580 }, { kind: 'shinkansen', m: 3150, len: 800 }],
    opened: 'Tebrikler! Tokyo açıldı!', end: 'Tokyo Körfezi\'ni baştan sona uçtun!', after: "Mersin'i bitirince açılır",
    stops: [['Hinode', 0, "Hinode'ye", 0], ['Takeshiba', 600, "Takeshiba'ya", 70], ['Odaiba', 1300, "Odaiba'ya", 95], ['Shinagawa', 2100, "Shinagawa'ya", 120],
      ['Tennozu', 3000, "Tennozu'ya", 150], ['Haneda', 4100, "Haneda'ya", 185], ['Kawasaki', 5300, "Kawasaki'ye", 230], ['Toyosu', 6600, "Toyosu'ya", 280],
      ['Harumi', 8000, "Harumi'ye", 340], ['Tsukiji', 9500, "Tsukiji'ye", 415], ['Kasai', 11900, "Kasai'ye", 520], ['Maihama', 16000, "Maihama'ya", 2200]] }
  ```
  Kyoto / Osaka / Sapporo: `{ id, name, soon: true, after: "<önceki>'yu bitirince açılır", routeKey, stops: [[ad, 0, ...]] }` (menü ve harita kilitli gösterir).
- Kısa parça yerleri: Gökkuşağı Köprüsü ilk ~0,9 km (`bridgeZ = -rand(1700, 1900)`, Odaiba'dan önce; ikinci kez ~6 km), Tokyo Kulesi ilk ~2,6 km (`fallsZ = -rand(5100, 5300)`); ikisi de bölge aralığına düşerse bölge sonrasına kayar.
- **Sunucu:** `schema.sql` değişikliği oyun dosyalarından ÖNCE Supabase SQL Editor'de çalıştırılır (Chrome ile, Arda'nın açık oturumu), sonra `submit_score2` curl ile `p_city: 'tokyo'` sahte id → `unknown player` beklenir (README kuralı).
- [ ] **Step 1:** `smoke.cjs` şehir listesine `tokyo` ekle; `passable.cjs` CITY listesine `tokyo`. Çalıştır → FAIL (şehir yok).
- [ ] **Step 2:** Tokyo girişi, kısa parçalar, silüet, renkler, çeviriler.
- [ ] **Step 3:** `smoke.cjs` SMOKE OK; `passable.cjs 3 25 tokyo` temiz; `zones.cjs` Tokyo'da `fixed spots` (1420 ve 3150 m) PASS; `?city=tokyo&gokkusagi` ve `&tokyokule` gözle.
- [ ] **Step 4:** `layout.cjs` (yeni metinler 20 dilde taşmıyor).
- [ ] **Step 5:** Commit: `Tokyo: Tokyo Bay route with the Rainbow Bridge and the Tokyo tower, Kyoto/Osaka/Sapporo shown as coming soon`

### Task 6: Dünya haritasında Japonya

**Files:**
- Modify: `docs/js/worldmap.js` — `FAR` listesinden `japan` çıkar; Japonya adası (`at` [10, −16] civarı, Türkiye adası gibi çimen + kum) ve `CITY_POS` içine tokyo, kyoto, osaka, sapporo
- Modify: `docs/js/mapsets.js` — `DIORAMA.tokyo` (kule + gökdelen + Shinkansen), kilitli şehirler için basit sisli kaide (Türkiye kilitli şehir görünümüyle aynı)
- Modify: `docs/js/main.js` — haritada Mersin'den Tokyo'ya kesik deniz yolu (`buildPath` deseni) ve ada odaklama (`mapFocus`)

**Interfaces:**
- Seçili şehir Tokyo iken harita açılışta Japonya adasına odaklanır (`mapHome` yerine `mapFocus(x, z, D_HOME)`).
- [ ] **Step 1:** Test (`zones.cjs` içine `map japan`): haritayı aç, `map.pickables` içinde `tokyo` var, `japan` "Yakında" etiketi yok; Tokyo kilitliyken kart "Mersin'i bitirince açılır" yazar.
- [ ] **Step 2:** FAIL. **Step 3:** Yaz. **Step 4:** PASS + `layout.cjs` + tek ekran görüntüsü. Isınma: yeni dioramalar `warmMapStep` sırasına girer.
- [ ] **Step 5:** Commit: `World map: Japan island with Tokyo, Kyoto, Osaka and Sapporo`

### Task 7: Doğrulama ve yayın

**Files:**
- Modify: `docs/index.html`, `docs/sw.js` (sürüm 3.13.41), `tests/test-merkezi.html` (en üste giriş: `?city=tokyo&zone=neon`, `&zone=shinkansen`, `&gokkusagi`, `&tokyokule`, harita), `README.md` (Cities: Tokyo maddesi + test bayrakları; Pitfalls'a yalnız tekrarlanabilir bir ders çıkarsa)

- [ ] **Step 1:** Tüm web testleri tek tek: `smoke`, `layout`, `resume`, `wheel`, `costumes`, `offline-score`, `clock`, `egg18`, `score-flash`, `delete-account`, `passable`, `zones` → hepsi OK.
- [ ] **Step 2:** `PHONE=low` ve `PHONE=mid` `jank.cjs`, `?city=tokyo&at=1300` (neon girişi) ve `&at=3050` (Shinkansen girişi) 2'şer ölçüm; en kötü kare 3.13.40 ölçümünden (low 374 ms, mid 316 ms) belirgin kötü değil.
- [ ] **Step 3:** Supabase SQL'i çalıştır + curl doğrulaması (Task 5).
- [ ] **Step 4:** `arda` → `main` (git fetch, ff), push → Pages canlı; canlı sitede Tokyo kilitli görünür (Mersin bitmemiş profil).
- [ ] **Step 5:** `python app/ota.py` → commit `In-app update 3.13.41 for the store apps` → push; `arda`'yı `main`'e eşitle.
- [ ] **Step 6:** Hafıza dosyası `simit-acik-isler.md` güncelle: Tokyo canlı, Arda'nın denemesi bekleniyor, sıradaki Kyoto.
