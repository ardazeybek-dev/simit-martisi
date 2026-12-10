# Japonya Faz 4: Sapporo — uygulama planı

> Osaka planının (`specs/2026-12-09-japonya-osaka-plan.md`) kalıbı. Bölge motoru hazır; burada yalnız Sapporo'nun parçaları kurulur.

**Goal:** Osaka'yı bitirene Sapporo açılır. Sapporo'da iki uzun yolculuk (Kar festivali, Kayak atlama) ve iki kısa parça (Buz heykelleri, Kar fırtınası) vardır. Japonya'nın son şehri: haritada kilitli şehir kalmaz.

## Rota
Ishikari Körfezi kıyısı (Otaru → Rumoi), gerçek yer adları:
`Shukutsu 0 · Takashima 600 · Temiya 1300 · Otaru 2100 · Asari 3000 · Zenibako 4100 · Hoshioki 5300 · Ishikari 6600 · Atsuta 8000 · Hamamasu 9500 · Mashike 11900 · Rumoi 16900`

## Global Constraints
- Önceki Japonya planlarının bütün kuralları geçerli (kontrol, simit, takılma yok, marka yok, `vcMat`, `tr()` her dilde, web + OTA).
- Sapporo Osaka'dan yalnız bir tık zor: `mult: 2.2` (sunucu `cm` zaten 2.2), `hard: 4.9`, `hunger: 4.0`.
- Kar havası ısınma (`warmth`) ve "Donup düştün" getirir: `wx` kar payı Osaka gibi düşük kalır. Karlı görünüm yolculukların kar tanesi süsünden ve kar fırtınasından gelir.
- Buz saydam malzeme değildir: açık mavi vertex rengi (`vcMat`, tek çizim).
- Yolculuk zemini düzdür (`groundY` sabit). Kayak rampası girişte süstür; yolculuk iniş pistinin üstünde geçer.

## Tasks
1. **Modeller (`japan.js`)**: kar caddesi zemini (`snowAveGeo`), kar heykelleri yan süs (`snowSculptGeo`), kardan adam (`snowmanGeo`), kızak (`sledGeo`), buz duvarı (`iceWallGeo`), kar kapısı (`snowGateGeo`), iniş pisti zemini (`skiHillGeo`), atlama rampası (`jumpRampGeo`), uçan kayakçı (`jumperGeo`), slalom bayrağı (`flagPoleGeo`), karlı çam (`snowPineGeo`), buz heykeli kapısı (`iceArchGeo`). `sapporoJobs` / `sapporoWarm`.
2. **Kar festivali (`ZONE_KINDS.snowfest`)**: `snowmen` (yolda kardan adamlar, üç şeritten biri hep boş: `kardan adama`), `sleds` (aynı yöne kayan kızaklar, üstünde simit, çarpmaz), `icewall` (buz duvarları, açıklık sağa-sola kayar: `buz duvarına`). Kar taneleri yağar.
3. **Kayak atlama (`ZONE_KINDS.skijump`)**: girişte solda dev rampa (martı iniş pistinin üstünde uçar), `jumpers` (aynı yöne uçan kayakçılar, üstünde simit, çarpmaz), `gates` (slalom bayrak çiftleri, simit aradan: `bayrağa`), `pines` (pistte karlı çamlar: `çama`).
4. **Sapporo şehri**: `cities.js` girişi (`buz`, `kar`, `zones`), Japonca iskele adları; buz heykeli = Truva kalıbı (`horseZ`, kamera kaldırma dışında), kar fırtınası = kiraz rüzgârı kalıbı (`imbatZ`, beyaz çizgiler, kar taneleri, kıyıda karlı çamlar). İkisine de `zoneNear` koruması. `scene.js buildSapporo` (karlı dağlar, TV kulesi, Okurayama rampası, Otaru depoları) + kış paleti. Çeviriler (`i18n.js` + `lang/*.js`).
5. **Harita**: `soon` kalkar.
6. **Testler + 3.13.47 + OTA.**
