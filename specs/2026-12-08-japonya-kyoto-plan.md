# Japonya Faz 2: Kyoto — uygulama planı

> Tokyo planının (`specs/2026-12-08-japonya-tokyo-plan.md`) aynı kalıbı. Bölge motoru hazır; burada yalnız Kyoto'nun parçaları kurulur.

**Goal:** Tokyo'yu bitirene Kyoto açılır. Kyoto'da deniz rotasının ortasında iki uzun yolculuk (Torii kapıları yolu, Bambu ormanı) ve iki kısa parça (Geyikler, Kiraz rüzgârı) vardır. Osaka ve Sapporo haritada kilitli kalır.

**Spec:** `specs/2026-12-08-japonya.md`

## Rota
Kyoto kentinin denizi yok. Rota Kyoto ilinin Japon Denizi kıyısıdır (Tango kıyısı, gerçek yer adları). Yolculuklar kıyıdan içeri, tapınak yoluna ve bambu ormanına uzanır.

`Higashi-Maizuru 0 · Nishi-Maizuru 600 · Yura 1300 · Kurita 2100 · Miyazu 3000 · Amanohashidate 4100 · Ine 5300 · Kamanyu 6600 · Taiza 8000 · Amino 9500 · Hamazume 11900 · Kumihama 16300`

## Global Constraints
- Tokyo planındaki bütün kurallar geçerli (kontrol, simit, takılma yok, marka yok, `vcMat`/shader kuralları, `tr()` her dilde, web + OTA).
- Kyoto Tokyo'dan bir tık zor: `mult: 2.0` (sunucu `cm` ile aynı, `supabase/schema.sql` zaten 2.0), `hard: 5.2`, `hunger: 4.0`. `cityRank` 10.
- Bölge yoğunluğu `ZONE_EASE` ile (motor zaten yapıyor).
- Her yeni geometri `japanJobs` + `japanWarm` listesine girer. Önbellekli (`once`).
- Yaprak/parçacık malzemesi yalnız mevcut `steam` / `streakMat` kalıbıyla (yeni shader yok).

## Tasks

### Task 1: Kyoto modelleri (`docs/js/japan.js`)
- `toriiGeo(w)` — kırmızı iki direk + siyah üst kiriş (kasagi) + alt kiriş (nuki). `w`: açıklık genişliği (çeşit: 9.2 geniş, 3.6 dar). Yükseklik martının üstünde (kiriş ≈ FLY_Y + 2.6).
- `toriiFenceGeo(side, w)` — dar kapının yanını kapatan taş duvar + çit (engel görünümü).
- `stoneLanternGeo()`, `foxStatueGeo()` — yol ortasında engel.
- `hillPathGeo(len)` — taş basamaklı yol + iki yanda yamaç (yeşil, akçaağaç kümeleri).
- `bambooWallGeo(seed)` — yan duvar: sık bambu sapları, üstte yaprak kümeleri (20 birim boy).
- `bambooClumpGeo(seed)` — yol içindeki bambu öbeği (engel).
- `bambooPoleGeo(len)` — yatay devrilmiş bambu (martı boyunda kiriş engel).
- `rickshawGeo()` — çekçek (üstünde simit taşır, çarpmaz; taksi kalıbı).
- `deerGeo()` + `deerHeadGeo()` — Nara geyiği; baş ayrı (selam verir).
- Test: `zones.cjs` "geometry stable" listesine eklenir.
- Commit: `Kyoto models: torii gates, stone lanterns, bamboo, rickshaw, deer`

### Task 2: Torii kapıları yolu (`ZONE_KINDS.torii`)
- `groundY = 1.0`, `light` 0.9. Giriş: denizden taş basamaklı iskele + büyük torii. Çıkış: büyük torii, arkası deniz.
- `seg` türleri: `tunnel` (sık kapılar, 4.5 birimde bir, simit yılan gibi), `narrow` (dar kapılar; açıklık şerit içinde sağa-sola kayar, yanları duvar engel `kapıya`), `lanterns` (yolda taş fener / tilki heykeli engeli `fenere`, aralarda simit).
- Yaprak: bölgede pembe `steam` kıvılcımları yavaşça düşer.
- Commit: `Kyoto torii path journey: gate tunnels, narrow gates, stone lanterns`

### Task 3: Bambu ormanı (`ZONE_KINDS.bambu`)
- `groundY = 0.5`, `light` 0.8 (gölge). İki yanda bambu duvarı. Giriş/çıkış: bambu kemer.
- `seg` türleri: `grove` (yolda bambu öbekleri, aralardan geç, `bambuya`), `poles` (devrilmiş yatay bambular, iki yükseklik değil tek: açıklık sağda veya solda, `bambuya`), `rickshaw` (yavaş giden çekçekler, üstlerinde simit; neon `traffic` kalıbı, çarpma yok).
- Commit: `Kyoto bamboo forest journey: bamboo clumps, fallen poles, rickshaws`

### Task 4: Kyoto şehri ve kısa parçalar
- `cities.js`: Kyoto girişi (yukarıdaki rota, `zones: [{ kind: 'torii', m: 1420, len: 560 }, { kind: 'bambu', m: 3160, len: 760 }]`, `geyik: true`, `sakura: true`).
- **Kiraz rüzgârı** (`city.sakura`, `?sakura`): imbat kalıbı, beyaz çizgiler yerine pembe yaprak çizgileri ve uçuşan yapraklar. İlk ~0,6 km.
- **Geyikler** (`city.geyik`, `?geyik`): flamingo kalıbı. Kıyı sığlığında geyik sürüsü; martı yaklaşınca geyik başını eğip selam verir. Selam veren geyiğin yanından geçen bonus alır. İlk ~1,1 km.
- İkisi de bölgeye denk gelirse bölge sonrasına kayar (`zoneNear`).
- `scene.js`: `buildKyoto` (pagodalar, yeşil dağlar, Amanohashidate kum dili, uzakta tapınak çatıları) + `kyoto` renkleri (ilkbahar sabahı, açık pembe-mavi).
- `i18n.js` + `lang/*.js`: yolculuk adları, ipucu kartları, açılış ve bitiş metinleri.
- Test: `smoke.cjs`, `passable.cjs 3 25 kyoto`, `zones.cjs` (Kyoto sabit yerleri, kısa parçalar bölge dışında).
- Commit: `Kyoto: Tango coast route with deer and cherry wind, Osaka/Sapporo still coming soon`

### Task 5: Dünya haritası
- Kyoto `soon` kalkar: harita dioraması zaten var (`mapsets.js kyoto()`), Tokyo → Kyoto deniz yolu ve odak kontrol edilir.
- Commit: `World map: Kyoto opens after Tokyo`

### Task 6: Doğrulama ve yayın
- Bütün web testleri tek tek (`smoke`, `layout`, `resume`, `wheel`, `costumes`, `offline-score`, `clock`, `egg18`, `score-flash`, `delete-account`, `passable`, `zones`).
- `jank.cjs` PHONE=low ve mid, `?city=kyoto&at=1300` ve `&at=3050`, 2'şer ölçüm.
- Sürüm 3.13.42 (`index.html`, `sw.js`), `test-merkezi.html`, README Cities satırı.
- `arda` → `main` → push → `python app/ota.py` → push → `arda`'yı eşitle. Mağaza yok.
