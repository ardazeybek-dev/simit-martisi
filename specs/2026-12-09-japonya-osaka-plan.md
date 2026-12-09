# Japonya Faz 3: Osaka — uygulama planı

> Kyoto planının (`specs/2026-12-08-japonya-kyoto-plan.md`) kalıbı. Bölge motoru hazır; burada yalnız Osaka'nın parçaları kurulur.

**Goal:** Kyoto'yu bitirene Osaka açılır. Osaka'da iki uzun yolculuk (Dev sushi bandı, Dotonbori kanalı) ve iki kısa parça (Dev yengeç tabelası, Takoyaki teknesi) vardır. Sapporo haritada kilitli kalır.

## Rota
Osaka Körfezi kıyısı, gerçek yer adları:
`Tempozan 0 · Sakurajima 600 · Bentencho 1300 · Kujo 2100 · Nakanoshima 3000 · Namba 4100 · Shinsekai 5300 · Sumiyoshi 6600 · Sakai 8000 · Takaishi 9500 · Kishiwada 11900 · Rinku 16600`

## Global Constraints
- Tokyo/Kyoto planlarının bütün kuralları geçerli (kontrol, simit, takılma yok, marka yok, `vcMat`, `tr()` her dilde, web + OTA).
- Osaka Kyoto'dan yalnız bir tık zor: `mult: 2.1` (sunucu `cm` zaten 2.1), `hard: 4.8`, `hunger: 4.1`.
- Yengeç tabelası markasız: yazı yok, genel kırmızı yengeç.
- Engeller saate bağlı değil: ya sabit ya da `r` ile martıya göre yürür (zoneCars kalıbı). Engel tepesi (`top`) kameraya bilerek seçilir.

## Tasks
1. **Modeller (`japan.js`)**: sushi bandı zemini (`beltGeo`), tabak + sushi (`plateGeo`), aşçı bıçağı (`knifeGeo`), wasabi / soya şişesi (`wasabiGeo`), noren kapısı (`norenGeo`), kanal zemini (`canalGeo`), gezi teknesi (`cruiseGeo`), kağıt fener (`chochinGeo`), kanal köprüsü (`canalBridgeGeo`), dev yengeç (`crabGeo` + `crabClawGeo`), takoyaki teknesi (`takoBoatGeo`) + top (`takoyakiGeo`). `osakaJobs` / `osakaWarm`.
2. **Dev sushi bandı (`ZONE_KINDS.sushi`)**: `plates` (aynı yöne kayan tabaklar, üstünde simit), `knives` (tahtaya saplanmış bıçaklar, bir yandan uzanır, açıklık öbür yanda: `bıçağa`), `wasabi` (bantta wasabi / soya şişesi, üç şeritten biri hep boş: `wasabiye`).
3. **Dotonbori kanalı (`ZONE_KINDS.dotonbori`)**: iki yanda neon bloklar (Tokyo maketleri), `cruise` (aynı yöne gezi tekneleri simitli, karşıdan tek tente teknesi engel `tekneye`, `busOk` kalıbı), `lanterns` (dev kağıt fenerler: `kağıt fenere`), `bridge` (köprü ayakları: `köprü ayağına`, köprüde kalabalık).
4. **Osaka şehri**: `cities.js` girişi (`yengec`, `takoyaki`, `zones`), Japonca iskele adları; yengeç = Truva kalıbı (`horseZ`), takoyaki = hamsi kalıbı (`hamsiZ`), ikisine de `zoneNear` koruması. `scene.js buildOsaka` + renkler. Çeviriler (`i18n.js` + `lang/*.js`).
5. **Harita**: `soon` kalkar.
6. **Testler + 3.13.45 + OTA.**
