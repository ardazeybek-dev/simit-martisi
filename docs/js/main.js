import * as THREE from 'three';
import { Kit, rand, pick, clamp, damp, store, vcMat, softMat, canvasTex, seeded, hash, kitLazy, kitStep, kitJob, stepJob, kitIdle, view, readView } from './util.js';
import { MOBILE, renderer, scene, camera, sky, far, farShips, FAR_SHIP_W, updateWater, waveAt, placeSun, sunLight, BEND, BEND2, LEVEL, setHeading, applyWeather, setCityLook, tickFar, duskLook, PAL } from './scene.js';
import { CITIES, cityOf, JP_NAMES } from './cities.js';
import { pickWeather, weatherOk, setWeatherFx, updateWeatherFx } from './weather.js';
import { initShipLights, addShipLights, tickShipLights, tickLamps } from './shiplights.js';
import { giftBoxGeo, commonGeoJobs, regattaGeo, setHeldSimit, syncBatches, setPooled, checkPool, goldMat, makeGull, RIVAL_POP, setKiteGlow, flapGull, makeSimit, makePerson, ferryGeo, FERRY_TYPES, pickFerryType, ferryTypesFor, MAST, FLAG, flagMat, makeKite, BUOY, makeChevron, makeSimitBoat, makeSimitPiece, makeFishingBoat, makeSailboat, makeYacht, makeCruise, cargoGeo, tankerGeo, animCrowd, makeMaiden, BENCH, DOLPHIN, BRIDGE, BRIDGE_Y, bridgeMat, ROD_TIP, FISHERS, FLINE, flineMat, BOBBER, FISH, BIN, BIN_LID, CRATES, ROPE, CAT, SALON_LEN, SALON_GAP, SALON_TOP, salonGeo, glassMat, makePowerUp, makeShieldOrb, POWER, ICON_SVG, DECK, GEO, COSTUMES, COSTUME_SVG, dressGull, paintGull, PIER, LIGHTHOUSE, makeStopGate, warmPeople, setBait, TITLE_SETS, SIMITCI_LOOK, makeSimitCart, makeSimitStand, makePirateShip, PIRATE_GATE, PIRATE_GAP, makeFalls, makeDiveSite, makeWindmill, CUP_JIB, fallsMat, BEACH_COLS, umbrellaGeo, SUNBED, makeBeach, makeRegattaBoat, REGATTA_COLS, REGATTA_BOX, MARK, BALLOONS, BALLOON_COLS, KORDON, MARINA, FLAMINGO, FLAMINGO_FLY, flamingoWing, shoalGeo, SPEEDBOAT, chuteGeo, ROPE_UNIT, ropeMat, PENNANT, makeCarFerry, FERRY_GATE, FERRY_GAP, bridge15Geo, cradleGeo, rope15Geo, BR15_RZ, CRADLE_HW, ROPE15_HW, truvaGeo, TRUVA_LEGS, TRUVA_LEG_R, TRUVA_TOP, WAVE_GATE, WAVE_GAP, makeWave, telLineGeo, cabinGeo, basketGeo, TEL_Y, TEL_SLOPE, TEL_HANG, TEL_PX, BASKET_Y, HORON_LEN, HORON_DECK, horonBoatGeo, horonDancerGeo, MENDIL_ARM, makeHoronThrower, makeKemenceci, KEMENCE, girgirGeo, GIRGIR_RING, hamsiGeo, BANDIRMA_GATE, BANDIRMA_GAP, BANDIRMA_DECK, makeBandirma, deltaBird, reedbedGeo, IRMAK_LEN, riverBankGeo, driftGeo, VINC_PX, VINC_Y, VINC_JIB, CONT_Y, CONT_HOOK, vincGeo, trolleyGeo, containerGeo, CONT_COLS, makeDocker, turtleGeo, TURTLE_FLIP, hivesGeo, HONEY, BEE, gliderGeo, MAVNA_DECK, MAVNA_GATE, MAVNA_GAP, makeMavna, makeKule, KULE_H, KULE_QR, KULE_RING_TEX, KULE_CHASE_TEX, kuleRingMat, kuleLedMat, runwayGeo, RUNWAY_LEN, RUNWAY_X, planeGeo, PLANE_LEN, PLANE_EXH, planeGlowMat, PLANE_GLOW, kaleGeo, kaleFadeMats, KALE_HZ, KALE_FLOOR, KALE_TOP, KALE_MERLON, KALE_GATE, KALE_T, colGeo, colonnadeGeo, COL_FALL, COL_SLOT, COL_SLOTS, COL_X, COL_R, COL_PIV, COL_FL, NAR_COLS, narBoatGeo, crateStackGeo, citrusRingGeo, NAR_LOOKS } from './models.js';
import { snowAveGeo, snowSculptGeo, snowmanGeo, sledGeo, iceWallGeo, snowGateGeo, skiHillGeo, jumpRampGeo, jumperGeo, flagPoleGeo, snowPineGeo, iceArchGeo, snowIsletGeo, AVE_HW, SNOWMAN, ICE_WALL_H, FLAG_POLE, PINE, ICE_LEGS, ICE_BY, beltGeo, plateGeo, knifeGeo, wasabiGeo, norenGeo, canalGeo, cruiseGeo, chochinGeo, wireGeo, canalBridgeGeo, crabGeo, crabClawGeo, takoBoatGeo, takoyakiGeo, BELT_HW, PLATE, KNIFE_H, WASABI, CRUISE, CHOCHIN, BPIER, BRIDGE_DECK, BRIDGE_PIERS, CRAB_LEGS, CRAB_CLAW, TAKO_PAN, cherryTreeGeo, toriiGeo, fenceGeo, stoneLanternGeo, hillPathGeo, forestPathGeo, bambooWallGeo, bambooClumpGeo, bambooPoleGeo, rickshawGeo, deerGeo, deerHeadGeo, DEER_NECK, PATH_HW, TORII_X, TORII_H, FENCE_H, LANTERN, CLUMP_R, POLE_Y, RICK, rainbowGeo, makeTokyoTower, maxTrainGeo, gantryGeo, GANTRY, SHINK_X, SHINK_W, SHINK_CAR, SHINK_TOP, SHINK_TALL, CAT_MAST_X, neonMat, neonSignGeo, japanJobs, japanWarm, streetGeo, zebraGeo, hangSignGeo, STREET_LANES, BLOCK_X, HANG, TAXI, BUS, TAXI_COLS, neonBlockH, taxiGeo, busGeo, neonBlockGeo, crowdGeo, shinkansenGeo, railBedGeo, catenaryGeo, tunnelGeo, portalGeo, seaWallGeo, dragonGeo, DRAGON, signalBoxGeo, SIGNAL, miniToriiGeo, MINI_TORII, bottleGeo, BOTTLE, geyserGeo, foamGeo, GEYSER, snowballGeo, SNOWBALL } from './japan.js';
import { VCANAL_HW, FOND_Y, vCanalGeo, PAL_W, palazzoGeo, gondolaGeo, VAPOR, vaporettoGeo, BRICC, bricolaGeo, canalGateGeo, PIAZZA_HW, piazzaGeo, ARC_W, arcadeGeo, campanileGeo, CAFE, cafeGeo, PIGEONS, pigeonsGeo, MAST3, piazzaMastGeo, maskerGeo, piazzaGateGeo, PONTE_LEGS, ponteGeo, buranoIsletGeo, italyJobs, italyWarm, VICO_HW, VICO_W, vicoGeo, vicoBlockGeo, CLOTHES, laundryLineGeo, clothesGeo, OVEN, ovenGeo, scooterGeo, vicoGateGeo, GROVE_HW, terraceGeo, LTREE, lemonTreeGeo, PERG, pergolaPostGeo, apeGeo, groveGateGeo, ashIsletGeo, LAVA, lavaRockGeo, GROTTA, grottaC, grottaHW, grottaGeo, grottaWaterGeo, VIA_HW, viaGeo, CYP, cypressGeo, OLDCOL, oldColGeo, RUIN, ruinArchGeo, cartGeo, viaGateGeo, ARENA_HW, arenaGeo, CHAR, chariotGeo, STAT, statueGeo, BRAZ, brazierGeo, arenaGateGeo, AQ_STEP, AQ_N, AQ_R, AQ_BY, aqueductGeo, FOUNT_LEN, fountRimGeo, fountMouthGeo, JET, jetGeo, jetCapGeo, BORGO_HW, BORGO_W, borgoGeo, borgoBlockGeo, CUMBA, cumbaGeo, TRENO, trenoGeo, flatcarGeo, crossingGeo, barcaGeo, borgoGateGeo, ULI_L, uliGeo, OLIVE, oliveGeo, RAILO, railX, railoGeo, cremaGeo, MAC, macinaGeo, macinaArmGeo, macinaStoneGeo, uliGateGeo, BELL, torreGeo, bellGeo, STACK, stackGeo, FANALE_Y, fanaleGeo } from './italy.js';
import * as EG from './egypt.js';
import * as BR from './brazil.js';
import * as US from './usa.js';
import * as FR from './france.js';
import * as GB from './england.js';
import * as ES from './spain.js';
import * as DE from './germany.js';
import * as EV from './events.js';
import { chunks, flats, sparkle, sparkPts, puff, updateSpeedLines, updateFx, clearFx, popText, warmPop } from './fx.js';
import { audio, sfx } from './audio.js';
import { map, bindMapInput, mapDraw, mapHome, mapZoom, buildCities, mapSelect, mapState, mapReveal, mapNew, buildFar, landTag } from './worldmap.js';
import { flag, recordRun, COUNTRIES } from './board.js';
import { netOn, myName, shownName, setName, setCountry, validName, rudeName, oddName, ccOf, onGift, sync, startRun, resumeRun, runTicket, markRun, submitScore, stashScore, fetchBoard, dailyRpc, fishDayRpc, nowMs, makeMoveCode, claimMoveCode, fmtCode, deleteAccount, setInvite, pendingInvite, inviteInfo, useInvite, cleanInvite, profile } from './net.js';

const $ = id => document.getElementById(id);
// çeviri: js/i18n.js (window.I18N); portal kopyasında reklam köprüsü window.PF ayrıca gelir
const tr = s => window.I18N.t(s);
const SIMIT_VIEW = 140; // telefonda bundan uzaktaki simitler çizilmez
const FLY_Y = 5.15, LANE = 4.6, EDGE = 3.85, COMBO_T = 2.5, SPEED_MAX = 43;
// şerit vapur kadar geniş (gövde ±4, küpeştenin biraz dışı). Çarpışma payları: engeller affedici (kutu görünenden dar),
// simit ve güçlendirme cömert (yakından geçmek yeter)
const HIT = { obs: 0.08, near: 1.1, rival: 0.48, kiteX: 0.45, kiteZ: 0.38, simX: 1.6, simZ: 1.7, simY: 2.0, power: 2.1 };
const KEY_BEST = 'simit-martisi-best', KEY_TUT = 'simit-martisi-tut', KEY_SET = 'simit-martisi-settings';
const KEY_WALLET = 'simit-martisi-wallet', KEY_LOOK = 'simit-martisi-look', KEY_MIS = 'simit-martisi-missions', KEY_DAILY = 'simit-martisi-daily', KEY_DAILY_AUTO = 'simit-martisi-daily-auto', KEY_UP = 'simit-martisi-upgrades', KEY_CITY = 'simit-martisi-city', KEY_ACH = 'simit-martisi-ach', KEY_DEAL = 'simit-martisi-deal', KEY_FISH = 'simit-martisi-fish';

// ---------------- ayarlar ----------------
// sfx / music: sessize alma (M tuşu, ses düğmesi); sfxVol / musicVol: Ayarlar'daki kaydırıcılar (0-1)
const settings = Object.assign({ sfx: true, music: true, vibe: true, sfxVol: 1, musicVol: 0.8 }, store.get(KEY_SET, {}));
const soundOpts = () => ({ sfx: settings.sfx, music: settings.music, sfxVol: settings.sfxVol, musicVol: settings.musicVol });
audio.set(soundOpts());
const vibrate = ms => { if (settings.vibe && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} };

// ---------------- oyuncu ----------------
const gull = makeGull();
gull.scale.setScalar(0.95);
scene.add(gull);
const shieldOrb = makeShieldOrb(); shieldOrb.visible = false; gull.add(shieldOrb);
const outfit = dressGull(gull);
// sürpriz: Gece martısı giyiliyken saat gerçekten 03:xx ise gözler abartılı parlar: çekirdek, üç kat nabız atan hale, ileri ışın;
// her biri tek InstancedMesh (gece 3 dışında görünmez, çizim çağrısı eklemez). Gövdeye bağlı: tombul kuralında da gözde kalır
const eyeGlow = new THREE.Group(); eyeGlow.visible = false;
{
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, toneMapped: false };
  const core = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffe0, fog: false, toneMapped: false }), 2);
  const halo = new THREE.InstancedMesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd23a, opacity: 0.6, ...add }), 6);
  // ışın: gözden ileri fışkıran, uca doğru genişleyen sarı hüzme (arkadan uçarken de görünsün)
  const bg = new THREE.CylinderGeometry(0.03, 0.32, 4, 10, 1, true); bg.translate(0, 2, 0); bg.rotateX(-Math.PI / 2);
  const beam = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: 0xffe04a, opacity: 0.4, side: THREE.DoubleSide, ...add }), 2);
  const m = new THREE.Matrix4(), sc = new THREE.Matrix4(), rot = new THREE.Matrix4();
  for (const i of [0, 1]) {
    const x = (i ? 1 : -1) * 0.19; m.makeTranslation(x, 0.28, -0.865);
    core.setMatrixAt(i, m);
    [1, 2.6, 4.8].forEach((k, n) => halo.setMatrixAt(i + n * 2, m.clone().multiply(sc.makeScale(k, k, k)))); // iç, orta, dev dış hale
    beam.setMatrixAt(i, m.clone().multiply(rot.makeRotationY(-x * 0.9))); // ışınlar hafif dışa açılır
  }
  for (const o of [core, halo, beam]) o.frustumCulled = false;
  halo.renderOrder = beam.renderOrder = 2;
  eyeGlow.add(core, halo, beam); eyeGlow.userData.halo = halo; eyeGlow.userData.beam = beam; gull.userData.body.add(eyeGlow);
}
let eyeHourAt = -1e9, eyeHour = -1;
function tickEyeGlow() {
  const now = performance.now();
  if (now - eyeHourAt > 5000) { eyeHourAt = now; eyeHour = window.__eggHour ?? (QS.has('gece3') ? 3 : new Date().getHours()); } // test: __eggHour = 3
  eyeGlow.visible = eyeHour === 3 && gull.userData.paint === 'night';
  if (eyeGlow.visible) { const p = Math.sin(now / 200); eyeGlow.userData.halo.material.opacity = 0.65 + 0.3 * p; eyeGlow.userData.beam.material.opacity = 0.32 + 0.2 * Math.sin(now / 90) + 0.1 * p; } // nabız + titreşen ışın
}
const blob = new THREE.Mesh(GEO.blob, new THREE.MeshBasicMaterial({ color: 0x0a1020, transparent: true, opacity: 0.3, depthWrite: false }));
blob.rotation.x = -Math.PI / 2; blob.renderOrder = 2; scene.add(blob);

// ---------------- dünya ----------------
// deneme adresleri (?city ?stop ?rule ?turn ...) yalnız bilgisayardaki sunucuda çalışır: canlıda kilitli şehir ya da kısa hat açılmasın
const QS = new URLSearchParams(/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) ? location.search : '');
// arkadaş daveti linki (?davet=KOD): canlıda da okunur. Kod saklanır, ilk 400 m'lik uçuştan sonra kullanılır (net.js); adres temizlenir
try { const dv = new URLSearchParams(location.search).get('davet'); if (dv) { setInvite(dv); history.replaceState(null, '', location.pathname + location.hash); } } catch (e) {}
// menüdeki cüzdan: 100 binden sonra kısa yazılır (123,5 B · 1,2 Mn; dilin kendi kısaltması), rekor ortada kalsın. Tam sayı mağazada görünür
const walletTxt = () => (wallet >= 1e6 ? new Intl.NumberFormat(window.I18N.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(wallet) : fmt(wallet));
// v3.3: hatlar uzadı, araya iskele girdi. Kayıtlı sıra numarası eski adla eşleşip yeni sıraya taşınır (bir kez, önce yedeklenir)
if (!store.get('simit-martisi-route-v2', false)) {
  const bk = 'simit-martisi-route-backup-v2';
  if (!store.get(bk, null)) store.set(bk, Object.fromEntries(CITIES.filter(c => c.routeKey).map(c => [c.routeKey, store.get(c.routeKey, null)])));
  // başarım "Bir uçuşta {n} m": eskiden varılan iskelenin ESKİ metresi kayda geçer (yeni metreler uçulmadan bedava basamak vermesin)
  const a = store.get(KEY_ACH, {}) || {}; a.st = a.st || {}; let far = 0;
  for (const c of CITIES) if (c.was) { const i = +store.get(c.routeKey, 0) || 0, [n, m] = c.was[clamp(i, 0, c.was.length - 1)];
    if (i > 0) { store.set(c.routeKey, Math.max(0, c.stops.findIndex(s => s[0] === n))); far = Math.max(far, m); } }
  if (far > (a.st.maxDist || 0)) { a.st.maxDist = far; store.set(KEY_ACH, a); }
  store.set('simit-martisi-route-v2', true);
}
if (QS.has('hepsi')) for (const c of CITIES) store.set(c.routeKey, c.stops.length - 1); // deneme (yalnız yerelde, test merkezi): ?hepsi → bütün şehirler açık (cüzdana dokunmaz)
if (QS.has('hediye')) { store.set('simit-martisi-gift', 3000); store.set('simit-martisi-gift-fish', 3); store.set('simit-martisi-gift-week', 1); } // deneme (yalnız yerelde): ?hediye → ödül toplama ekranı (1. sıra örneği)
if (QS.has('davetodul')) { store.set('simit-martisi-gift', 1000); store.set('simit-martisi-gift-fish', 2); store.set('simit-martisi-gift-inv', QS.get('davetodul') || 'Penguu'); } // deneme (yalnız yerelde): ?davetodul=Ad → davet eden ekranı (?davetodul=* kod kullanan)
if (QS.has('seri') || QS.has('kopuk')) { const k = QS.has('kopuk'), d = new Date(); d.setDate(d.getDate() - (k ? 3 : 1)); store.set(KEY_DAILY, { last: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, streak: Math.max(1, +QS.get(k ? 'kopuk' : 'seri') || 1) }); } // deneme (yalnız yerelde): ?seri=13 → dün 13. gün alınmış; ?kopuk=9 → 9 günlük seri 2 gün önce kopmuş
const REC_TEST = QS.has('rekor'); // deneme (yalnız yerelde): ?rekor → her uçuş sonunda rekor ekranı çıkar, gerçek rekora dokunmaz
const AT_M = Math.max(0, +QS.get('at') || 0); // deneme: ?at=10000 → uçuş o metreden başlar (warpTo; tekrar uçunca yine oradan)
let srvDaily = null, dailyBusy = false; // günlük ödülün sunucu durumu (dailyState)
let lessonOn = false, lessonK = 1, lessonDir = 0, lessonWait = 0, hintT = 0, arriveAt = -1e9; // ilk uçuş dersi ve yeni mekanik ipuçları
let ferries = [], obstacles = [], simits = [], rivals = [], kites = [], powerups = [], people = [], decor = [], smokes = [], boats = [], crossers = [], dolphins = [], fishes = [], bridges = [], bins = [], cats = [], piers = [];
let bridgeZ = 0;
let convoy = false, longSea = false;
let genZ = 0, segCount = 0, sceneryZ = 0, maidenZ = 0, cruiseZ = 0, anchorZ = 0, land = [];
// şehir zorluğu (cities.js hard): ilk 500 m her şehirde aynı; sonra İzmir/Antalya tavana daha erken varır, geç oyun tavanı da yüksek
const HARD = () => (city && city.hard) || 0;
const difficulty = () => clamp(-genZ / 650 + HARD() * 0.3 * Math.max(0, -genZ - 1000) / 650, 0, 5);
// heat: tavandan sonra da sürüp giden sıklaşma (hız tavana vardıktan sonra da engel artar). İstanbul 600 m'den başlar, 6,6 km'de 3;
// İzmir ilk metreden ısınır (≤3.75), Antalya en sert başlar ve en yükseğe çıkar (≤4.5)
// şehrin son 3 iskelesi (İstanbul Rumeli Hisarı → Karadeniz, İzmir Alsancak → Bostanlı, Antalya Falez → Kundu): sıklık kademe kademe
// artar (bölge başında 1, son iskelede 3): kırmızı/mavi rakip, camlı salon, konvoy, ek uçurtma/rakip daha sık. Açık su zaten dolu (rakiplerin
// ~%35'i aralık kuralına sığmıyor), o yüzden sayı değil nitelik artar. Son iskeleden sonra 500 m'de eski hâline döner. Hız ve baca aralığı aynı: imkânsız yer çıkmaz
const endBm = m => { const n = STOPS ? STOPS.length : 0; if (n < 4) return 0; const a = STOPS[n - 4].m, z = STOPS[n - 1].m;
  return m <= a ? 0 : m <= z ? 1 + 2 * (m - a) / (z - a) : Math.max(0, 3 - (m - z) / 170); };
const endB = () => endBm(-genZ / 2), END_SPD = 0.02; // hız da kademe başına +%2 (son iskelede +%6): bölge dolu, asıl hissedilen kaldıraç bu
// zamanla hafif kalabalık: 2 km'den sonra kalabalık biraz daha artar (6 km'de +0,4 tavan; Arda 6 km'de denedi, beğendi). ?zor=0 → eski hâl (yalnız yerelde, karşılaştırma)
const ZOR = QS.get('zor') !== '0', zorG = () => (ZOR ? clamp((-genZ / 2 - 2000) / 10000, 0, 0.4) : 0);
const heat = () => clamp((-genZ - 1200 + HARD() * 1600) / 4000, 0, 3) * (1 + HARD() * 0.25) + endB() * 0.3 + tierG() * 0.35 + zorG() + cityG();
const late = () => clamp((-genZ - 3250 + HARD() * 1000) / 3000, 0, 1) * (1 + HARD() * 0.3); // difficulty tavana vurduktan sonra yavaşça 0 → 1 (İzmir 1.3, Antalya 1.6)
// geç oyun rampası: 6,5 km'den sonra sertleşir (0 → 10 km'de 0,5 → 13,5 km'de 1 → 20,5 km'de 2) ve orada DURUR: 10 km nadir, 20 km çok zor
// ama hiçbir yer imkânsız değil (tavan hız ~57, iki engel arası medyan ~0,3 sn; 24 km'de 60 hız / 0,26 sn ölçüldü, insan tepkisinin sınırı → kesildi).
// m: uçulan metre (hız için dist, üretim için -genZ/2)
const overAt = m => clamp((m - 6500) / 7000, 0, 2), overG = () => overAt(-genZ / 2);
// hız 10 km'de durur (9 Aralık, Arda: 20 km'ye kadar hızlanması çok fazlaydı). Tavan 10 km'de ~46; yoğunluk rampası (overG) sürer.
// SPD_T: zamanla artan payın da durduğu saniye (İstanbul 10 km'ye ~540 sn'de varır). SPD_CEIL: şehir ve basamak dahil hiçbir yerde aşılmayan hız (tempo hariç)
const SPD_STOP = 10000, SPD_T = 540, SPD_CEIL = 56;
const spdCap = m => SPEED_MAX * (1 + 0.16 * Math.min(1.3, overAt(Math.min(m, SPD_STOP))));
// zorluk basamakları: 5 ve 10 km'de belirgin sıçrama (300 m'de oturur, girerken vites efekti): basamak başına hız +%3, sıklık artar.
// 15 km basamağı kalktı: hız 10 km'den sonra artmaz (Arda). Baca aralığı hızla açılır: geçilebilirlik bozulmaz
const TIER_M = [5000, 10000], TIER_SPD = 0.03;
const tierAt = m => TIER_M.reduce((s, t) => s + clamp((m - t) / 300, 0, 1), 0), tierG = () => tierAt(-genZ / 2);
// o metrede beklenen uçuş hızı (birim/sn, tempo hariç): hız formülü 100 m'lik tabloya bir kez işlenir. Engel aralığını saniyeyle kurmak için
const SPD_TAB = (() => { const a = []; let t = 0, d = 0; while (d < 30000) { const v = Math.min(spdCap(d), 15 + 14 * (1 - Math.exp(-t / 75)) + Math.min(t, SPD_T) * 0.032); if (d >= a.length * 100) a.push(v); d += v / 2 / 30; t += 1 / 30; } return a; })();
// şehir hızı: her yeni açılan şehir öncekinden zor (Arda). Sıra başına +%4 hız (9 Aralık: +%6'dan indi, Arda Mersin'i hızlı buldu); 0,5 km'den sonra girer, 6 km'de tam.
// Engel aralıkları (spdAt) TABAN hızla kurulur: martı daha hızlı geldiği için tepki süresi gerçekten kısalır (aralık da büyüseydi fark sıfırlanıyordu).
// Geçilebilirlik tests/passable.cjs ile ölçülür (orada martı şehir hızında). Günlük yarışta yok (herkese aynı). passable.cjs CITY_SPD ile aynı kalmalı
const CITY_SPD = 0.04;
// hız basamağı Çanakkale'ye kadar tam (+%16), sonra yarım: Mersin +%24, Tokyo +%26, Kyoto +%28. Kalabalık (cityG) da aynı basamakla büyür
// 9 Aralık: Çanakkale'den sonra her şehir yarım basamak (Mersin 6, Tokyo 6,5, Kyoto 7; eskiden 7, 8, 9). Arda Mersin'i hızlı buldu, Japonya bir tık üstünde kalsın
const RANK_MAX = 16; // Cinque Terre: sonraki ülkelerde hız ve kalabalık artık artmaz, yenilik parçalardan gelir (şehir şehir hızlanınca oyun oynanmaz oluyordu)
const cityRank = () => Math.min(RANK_MAX, Math.max(0, CITIES.indexOf(city))), cityIdx = () => Math.min(4, cityRank()) + 0.5 * Math.max(0, cityRank() - 4),
  cityBand = m => clamp((m - 500) / 1000, 0, 1) * clamp((14000 - m) / 6000, 0, 1);
const SPD_IDX_MAX = 6.5; // 15 Aralık (Arda, Sapporo 8,7 km): Tokyo'dan sonraki şehirler daha hızlı olmaz (Sapporo ×1,32 → ×1,26); kalabalık (cityG) eskisi gibi büyür
const cityKAt = m => 1 + CITY_SPD * Math.min(SPD_IDX_MAX, cityIdx()) * clamp((m - 500) / 5500, 0, 1); // 6 km'ye yayılır (4 km'de bitince Mersin 2 → 4 km'de 38'den 51'e fırlıyordu) ve söner değil kalır: tavanı SPD_CEIL tutar // şehir hızı 4 km'ye yayılır (2. km'de Samsun İstanbul'un 8. km'si gibiydi); kalabalık (cityBand) 1,5 km'de tam
// şehir baskısı: aynı bantta heat'e sıra başına ek (özel bölgeler seyrek kaldığı için İzmir zamanla bakınca İstanbul'dan kolaydı: daha çok rakip, kısa açık su, sık yelkenli)
const CITY_HEAT = 0.6, cityG = () => CITY_HEAT * cityIdx() * cityBand(-genZ / 2);
const spdAt = m => SPD_TAB[clamp(Math.round(m / 100), 0, SPD_TAB.length - 1)];
// ---------------- hat: şehrin iskeleleri (m = uçuşun başından metre). Varmak uçuşu bitirmez, sıradaki durağa devam edilir ----------------
// Şehirler cities.js'te; sıradaki şehir öncekinin son iskelesine varınca açılır
const HIZ_MAX = QS.has('hizmax'); // deneme (yalnız yerelde): ?hizmax → uçuş tavan hızla başlar (?at=10000 ile birlikte gerçek tavan)
const STOP_K = QS.has('stop') ? (+QS.get('stop') || 0.15) : 1; // ?stop → duraklar çok yakın, ?stop=0.02 daha da yakın (deneme için)
const routeOf = c => clamp(+store.get(c.routeKey, 0) || 0, 0, c.stops.length - 1); // o şehirde şimdiye dek varılan en uzak iskele
const cityOpen = c => { const i = CITIES.indexOf(c); return !c.soon && (i <= 0 || routeOf(CITIES[i - 1]) === CITIES[i - 1].stops.length - 1); };
const KALE_OFF_ALL = [-2.4, -1.8, 1.8, 2.4]; // Kızkalesi arka kapısının kayması (çeşit başına bir maket)
let city, STOPS, farStop;
function useCity(c, lazy = false) { // lazy: haritadan seçim, ufuk silüeti kare kare kurulur (kitStep)
  city = c; farStop = routeOf(c);
  STOPS = c.stops.map(([name, m, to, gift]) => ({ name, m: Math.round(m * STOP_K), to, gift }));
  const job = setCityLook(c.id, lazy); if (job) kitJob(job);
  setBait(c.bait);
  // hediye kutusunun ve balığın yazısı uçuşta ilk kez çıkınca ~60 ms takılıyordu (yavaş telefon taklidi): menüde en önce ölçülür
  preBuild([() => { if (xmSeason()) { giftBoxGeo(); warmPop(`🎁 ${fmt(1)}/${fmt(XM_GOAL)}`, 'shout cheer'); } }, () => { warmPop(tr(c.hamsi ? 'Hamsi!' : 'Balık!'), 'shout cheer'); warmPop(tr('Kaçtı!'), 'shout'); }]);
  if (c.country === 'jp') preBuild(japanJobs(c.id)); else if (c.country === 'it') preBuild(italyJobs(c.id)); else if (c.country === 'eg') preBuild(EG.egyptJobs(c.id)); else if (c.country === 'br') preBuild(BR.brazilJobs(c.id)); else if (c.country === 'us') preBuild(US.usaJobs(c.id)); else if (c.country === 'fr') preBuild(FR.franceJobs(c.id)); else if (c.country === 'gb') preBuild(GB.englandJobs(c.id)); else if (c.country === 'es') preBuild(ES.spainJobs(c.id)); else if (c.country === 'de') preBuild(DE.germanyJobs(c.id)); if (c.country !== 'jp') preBuild(EV.eventJobs(c.country)); // Japonya: uzun yolculuk maketleri (taksi, neon blok, tren, ray, tünel) boşta önceden
  preBuild(['shout', 'shout cheer'].flatMap(k => Array.from({ length: 24 }, (_, i) => () => { const s = cityLines(c, k === 'shout')[i]; if (s) warmPop(s, k); })));
  if (c.sutun || c.kale) preBuild([...COL_FALL.map((_, i) => () => colonnadeGeo(i)), ...KALE_OFF_ALL.map(o => () => kaleGeo(o))]);
  // iskele tabelası (yazılı doku) ve yarış tekneleri de uçuşun ortasında ilk kez kurulunca takılıyordu: boşta önceden
  preBuild([...STOPS.slice(1).map(st => () => makeStopGate(st.name, JP_NAMES[st.name], pierLoc(c))), ...(c.regatta || c.cup ? [0, 1, 2, 3].flatMap(ci => [-1, 1].map(sd => () => regattaGeo(ci, sd, !!c.cup))) : [])]);
}
// şehre özgü maket çeşitleri uçuşta ilk çıktıklarında kurulursa telefonda 60-90 ms takılır: şehir seçilince boş anlarda birer birer önceden kurulur (önbellekte kalır)
const preQ = []; let preStep = null; // preStep: yarım kalan uzun maketin adımı
function preBuild(list) {
  preQ.push(...list);
  const run = () => {
    if (!preStep) { const f = preQ.shift(); if (!f) return; if (!f.steps) { f(); next(); return; } preStep = stepJob(f); }
    for (const end = performance.now() + 25; preStep && performance.now() < end;) if (preStep()) preStep = null;
    next();
  };
  const next = () => (window.requestIdleCallback ? requestIdleCallback(run, { timeout: 150 }) : setTimeout(run, 60));
  if (preQ.length === list.length) next();
}
// meydan okuma: paylaşılan link #c=puan-metre-şehir taşır. Açan kişi başlıkta hedefi görür, o şehirde arkadaşının düştüğü metrede
// suda mavi bayraklı bir şamandıra durur. Geçilene kadar saklanır; yeni link eskisinin yerini alır.
const KEY_VS = 'simit-martisi-vs';
let vs = null, vsNew = false;
{ const v = store.get(KEY_VS, null);
  if (v && v.s > 0) vs = { s: Math.min(9999999, v.s | 0), d: Math.min(99999, v.d | 0), city: cityOf(v.city).id, won: !!v.won };
  const m = /^#c=(\d{1,7})-(\d{1,6})-([a-z]{2,12})$/.exec(location.hash);
  if (m && +m[1] > 0) {
    const c = cityOf(m[3]), ok = c.id === m[3] && cityOpen(c);
    vs = { s: +m[1], d: ok ? +m[2] : 0, city: ok ? c.id : 'istanbul', won: false }; vsNew = ok; store.set(KEY_VS, vs);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  }
}
{ // ?city=izmir → kilit olsa da o şehir (deneme için)
  const q = cityOf(QS.get('city') || (vsNew && vs.city) || store.get(KEY_CITY, 'istanbul'));
  useCity(cityOpen(q) || QS.has('city') ? q : CITIES[0]);
}
let newStop = 0; // bu uçuşta ilk kez varılan en uzak iskele (oyun sonu için)
let slowT = 0; const GATE_FW_Y = 15;
let markAt = 400; // sıradaki uçuş kontrol noktası (m)
let opened = null; // bu uçuşta açılan şehir (menüye dönünce o seçilir)
let stopI = 1, pierI = 1, stopM = STOPS.map(s => s.m); // stopI: sıradaki varış, pierI: sıradaki kurulacak iskele, stopM: bu uçuşta kapıların gerçek metresi
const PIER_HALF = 36; // iskele kesiti: kapıdan önce ve sonra bu kadar boş su

// ---------------- günün uçuşu ----------------
// Her gün herkese aynı rota (İstanbul) ve bir günlük kural. Rota tarih tohumlu: dünya üretimi her kesit/viraj için tohumdan yeniden
// başlar, oyuncunun hareketi (kenara yapışma vb.) bir kesiti değiştirse bile sonrakiler aynı kalır. Haftalık sıralamaya ve rekora girmez.
// Ayar: RULES (kural listesi), dayGift (gün serisi ödülü)
const KEY_DAYRUN = 'simit-martisi-dayrun';
const RULES = [
  { id: 'gold', name: 'Altın saat', text: 'Altın simitler iki kat sık, her virajın tepesinde bir altın.', icon: 'i-simit' },
  { id: 'fast', name: 'Hızlı vapurlar', text: 'Her şey daha hızlı akar.', icon: 'i-bolt' },
  { id: 'chubby', name: 'Tombul martı', text: 'Martı simitleri fazla kaçırdı: kocaman, hantal ama simit kapmada usta.', icon: 'i-simit' },
  { id: 'giant', name: 'Dev simitler', text: 'Simitler kocaman: her biri iki simit sayılır.', icon: 'i-simit' },
  { id: 'hiccup', name: 'Hıçkıran martı', text: 'Martı hıçkırık tuttu: arada bir yana sıçrar, toparla.', icon: 'i-bolt' },
  { id: 'wind', name: 'Poyraz', text: 'Sert rüzgâr martıyı yana iter, karşı koy.', icon: 'i-fog' },
  { id: 'fog', name: 'Sisli sabah', text: 'Boğaz sisli: engeller geç görünür.', icon: 'i-fog' },
  { id: 'fish', name: 'Balık bereketi', text: 'Balıklar üç kat sık zıplar.', icon: 'i-fish' },
];
const DAY_RUNS = 3; // her modun günlük hakkı (ikinci şans hak yemez)
let daily = false, daySeed = 0, dayRule = null, genN = 0, turnN = 0;
const R0 = Math.random;
const ruleOn = id => daily && dayRule && dayRule.id === id;
const RULE_Q = RULES.find(r => r.id === QS.get('rule')); // ?rule=gold|fast|chubby|giant|hiccup → o kural (deneme için)
const todayRule = () => RULE_Q || RULES[hash('rule', dayKey()) % RULES.length];
function seedAt(...k) { Math.random = daily ? seeded(hash(daySeed, ...k)) : R0; } // günün uçuşunda üretim tohumdan
const dayGift = n => 15 + 5 * Math.min(n - 1, 6); // gün serisi: 15 → 45 simit
// Modlar: Klasik dışında her kural ayrı bir mod. Her modun günde DAY_RUNS hakkı ve günlük en iyisi var; uçuş seçili şehirde,
// gün + mod + şehir tohumlu (aynı gün aynı modu aynı şehirde uçan herkes aynı rotayı görür). Skor gerçek: rekor, sıralama, görev, başarım.
// Kayıt: { day, streak, paid, runs: { modId: n }, best: { modId: puan } } (eski kayıt: runs/best tek sayı → o günün kuralına yazılır)
const ruleOf = id => RULES.find(r => r.id === id);
function dayRun(id) {
  const d = store.get(KEY_DAYRUN, {}) || {}, today = dayKey(), y = new Date(nowMs()); y.setDate(y.getDate() - 1);
  const done = d.day === today || ahead(d.day), streak = done ? d.streak || 1 : d.day === dayKey(y) ? (d.streak || 0) + 1 : 1;
  const per = k => (!done ? {} : typeof d[k] === 'number' ? { [todayRule().id]: d[k] } : { ...(d[k] || {}) });
  const runs = per('runs'), best = per('best');
  return { done, streak, runsAll: runs, bestAll: best, runs: id ? runs[id] || 0 : 0, best: id ? best[id] || 0 : 0, paid: done ? d.paid ?? true : false }; // paid: seri ödülü bugün verildi
}
function dayRunSet(id, f) { // f(kayıt) → değişiklik; gün dönmüşse sıfırdan
  const d = dayRun(id), o = { day: dayKey(), streak: d.streak, paid: d.paid, runs: d.runsAll, best: d.bestAll };
  f(o); store.set(KEY_DAYRUN, o);
}
const dayLeft = id => Math.max(0, DAY_RUNS - dayRun(id).runs);
// kostüm özellikleri: yalnızca giyili parça işler (panelde önizleme işlemez). Küçük tutuldu: cüzdana etkisi uçuş başı 1-2 simit
const PERKS = { crown: 'Altın simit %20 daha sık çıkar', simitcrown: 'Simit kapma alanı %6 daha geniş', tophat: 'Güçlendirmeler +%8 süre', nazar: 'Kalkan daha sık çıkar', scarf: 'Karda %30 yavaş üşür', golden: 'Yakaladığın simitler cüzdana +%12', kurye: 'Görev ödülleri +%10', taksi: 'Kıl payı puanı x2',
  fes: 'Simit puanı +%4', beanie: 'Karda %15 yavaş üşür', noelbaba: 'Karda %15 yavaş üşür', chef: 'Çay molası +%12 süre', captain: 'Mıknatıs +%12 süre', tray: 'Görev ödülleri +%12', glasses: 'Kalkan +%10 süre', hearts: 'Kombo süresi +%8', bigglasses: 'Kıl payı alanı %15 daha geniş', mustache: 'Kıl payı puanı +%20', pacifier: 'Dirilince kalkan +%20 süre', bowtie: 'Yunus bonusu +%40', pink: 'Simit puanı +%5', night: 'Yağmurda rüzgâr %15 az iter', mint: 'Baca dumanı öksürtmez', sunset: 'Mesafeden cüzdana +%10', ice: 'Karda %50 yavaş üşür', durum: 'Açlık %18 yavaş bastırır',
  fisher: 'Balık yakalama şansı +%25', buoy: 'Açlık %20 yavaş bastırır', pirate: 'Altın simitler %33 daha değerli',
  ari: 'Mıknatıs daha sık çıkar', snorkel: 'Dirilmek yarı balık ister', medal: 'Rekorda cüzdan bonusu +%25', cini: '2x Puan +%12 süre',
  samuray: 'Simit kapma alanı %5 daha geniş', can: 'Altın simit %10 daha sık çıkar', gondol: 'Yağmurda rüzgâr %10 az iter', maske: 'Dirilince kalkan +%15 süre', firavun: 'Mesafeden cüzdana +%8', yaka: 'Rekorda cüzdan bonusu +%15', tuytac: 'Kombo süresi +%6', cicekk: 'Açlık %12 yavaş bastırır', kovboy: 'Güçlendirmeler +%5 süre', fular: 'Karda %10 yavaş üşür', ressamb: 'Yakaladığın simitler cüzdana +%5', baget: 'Açlık %8 yavaş bastırır', melon: 'Görev ödülleri +%8', monokl: 'Kıl payı alanı %8 daha geniş', montera: 'Balık yakalama şansı +%15', gul: 'Kombo süresi +%5', tirol: 'Açlık %8 yavaş bastırır', kalpk: 'Görev ödülleri +%8' };
// aynı şeyi iyileştiren parçalar (açlık, üşüme, görev ödülü) toplanmaz: giyililerin en güçlüsü işler
// kostüm setleri: üç parçası birlikte giyilince set bonusu işler (perk yoksa simit puanı +%10; aynı işi yapan parça bonusuyla toplanmaz, set geçer). Her sette bir şapka var: aynı anda tek set tamamlanır
const SETS = [
  { name: 'Kış seti', ids: ['beanie', 'scarf', 'ice'] },
  { name: 'Beyefendi seti', ids: ['tophat', 'bowtie', 'mustache'] },
  { name: 'İstanbul seti', ids: ['fes', 'nazar', 'cini'] },
  { name: 'Denizci seti', ids: ['captain', 'buoy', 'snorkel'] },
  { name: 'Altın seti', ids: ['crown', 'medal', 'golden'] },
  // kendi bonusu olan setler (k): puana değil uçuşun rahatına işler, sıralama satın alınmasın
  { name: 'Aşçı seti', ids: ['chef', 'mustache', 'durum'], k: 'chef', perk: 'Açlık %30 yavaş bastırır' },
  { name: 'Simitçi seti', ids: ['tray', 'bowtie', 'kurye'], k: 'tray', perk: 'Görev ödülleri +%20' },
  { name: 'Sevgili seti', ids: ['simitcrown', 'hearts', 'pink'], k: 'love', perk: 'Kombo süresi +%15' },
  { name: 'Korsan seti', ids: ['pirate', 'bigglasses', 'night'], k: 'pirate', perk: 'Altın simit %20 daha sık çıkar' },
  { name: 'Balıkçı seti', ids: ['fisher', 'scarf', 'sunset'], k: 'fisher', perk: 'Balık yakalama şansı +%40' },
  { name: 'Japonya seti', ids: ['samuray', 'can', 'pink'], k: 'jp', perk: 'Altın simit %20 daha sık çıkar' },
  { name: 'İtalya seti', ids: ['gondol', 'maske', 'mustache'], k: 'it', perk: 'Simit kapma alanı %10 daha geniş' },
  { name: 'Mısır seti', ids: ['firavun', 'yaka', 'sunset'], k: 'eg', perk: 'Mesafeden cüzdana +%20' },
  { name: 'Brezilya seti', ids: ['tuytac', 'cicekk', 'mint'], k: 'br', perk: 'Kombo süresi +%15' },
  { name: 'Amerika seti', ids: ['kovboy', 'fular', 'taksi'], k: 'us', perk: 'Güçlendirmeler +%15 süre' },
  { name: 'Fransa seti', ids: ['ressamb', 'baget', 'mustache'], k: 'fr', perk: 'Yakaladığın simitler cüzdana +%20' },
  { name: 'İngiltere seti', ids: ['melon', 'monokl', 'bowtie'], k: 'gb', perk: 'Görev ödülleri +%20' },
  { name: 'İspanya seti', ids: ['montera', 'gul', 'sunset'], k: 'es', perk: 'Balık yakalama şansı +%40' },
  { name: 'Almanya seti', ids: ['tirol', 'kalpk', 'glasses'], k: 'de', perk: 'Açlık %30 yavaş bastırır' },
];
const SET_PERK = 'Simit puanı +%10';
const setOf = ids => SETS.find(st => st.ids.every(id => ids.includes(id)));
const setOn = () => { try { const st = setOf(look.on); return !!st && !st.k; } catch (e) { return false; } };
const setPerk = st => st.perk || SET_PERK;
const setIs = k => SETS.find(st => st.k === k).ids.every(perk);
const misK = () => (setIs('tray') || setIs('gb') ? 1.2 : perk('tray') ? 1.12 : perk('kurye') ? 1.1 : perk('melon') || perk('kalpk') ? 1.08 : 1); // görev ödülü çarpanı
const fishK = () => (setIs('fisher') || setIs('es') ? 1.4 : perk('fisher') ? 1.25 : perk('montera') ? 1.15 : 1);
const perk = id => { try { return look.on.includes(id); } catch (e) { return false; } };
const comboT0 = () => COMBO_T * (setIs('love') || setIs('br') ? 1.15 : perk('hearts') ? 1.08 : perk('tuytac') ? 1.06 : perk('gul') ? 1.05 : 1); // Kalpli gözlük: kombo süresi +%8
const PW_PERK = { magnet: 'captain', tea: 'chef', shield: 'glasses', double: 'cini' }; // bu kostümler o gücü +%12 uzatır (Güneş gözlüğü kalkanı +%10) // açılışta look henüz yoksa (dünya üretimi) özellik yok
// mod boyları: Tombul martı iri ve hantal, Hıçkıran martı hıçkırınca bir an şişer
const gullBase = () => (ruleOn('chubby') ? 1.2 : 0.95);
let catchK = 1, obsK = HIT.obs, nearK = 1; // simit kapma alanı çarpanı, engel çarpma payı (moda göre)
function gullSize(puff = 0) {
  gull.scale.setScalar(gullBase() * (1 + puff * 0.18));
  const fat = ruleOn('chubby'); // tombul: kanatlar aynı, gövde (ve üstündeki kostümler) şişko
  if (fat !== gull.userData.fat) { gull.userData.fat = fat; for (const m of [gull.userData.body, ...Object.values(outfit)]) m.scale.set(fat ? 1.45 : 1, fat ? 1.35 : 1, fat ? 1.15 : 1); }
  catchK = (ruleOn('chubby') ? 1.35 : ruleOn('giant') ? 1.3 : 1) * (setIs('it') ? 1.1 : perk('simitcrown') ? 1.06 : perk('samuray') ? 1.05 : 1); nearK = perk('bigglasses') ? 1.15 : perk('monokl') ? 1.08 : 1; obsK = HIT.obs + (ruleOn('chubby') ? 0.25 : 0);
}

// ---------------- virajlar ----------------
// Mantık düz koridorda kalır, viraj yalnızca çizimde yay olur (scene.js). Virajda martı dışa savrulur;
// simitler içe kıvrılan yarış çizgisine dizilir, çizginin çoğunu kapan sapan gibi fırlar.
// Ayar: TURN_ANG (dönüş açısı, rad), TURN_LEN (viraj boyu), TURN_GAP (iki viraj arası), PUSH (savrulma).
const TURNS_ON = QS.get('turn') !== '0'; // ?turn=0 → düz Boğaz (karşılaştırma için)
const TURN_ANG = [0.34, 0.52], TURN_LEN = [48, 70], /* kısa, keskin virajlar: uzun boş dönüş yok */ TURN_GAP = [340, 520], S_CHANCE = 0.3, PUSH = 0.75;
let turns = [], turnZ = 0, planYaw = 0, heading = 0, lean = 0, push = 0, sling = 0, slingV = 0, bendOn = 0;
function planTurns(limit) {
  if (!TURNS_ON) return;
  while (turnZ > limit) {
    // ilk viraj kalkıştan ~5 sn sonra; S-viraj: hemen ters yöne
    seedAt('t', turnN++);
    const last = turns[turns.length - 1], ess = !!last && !last.ess && Math.random() < S_CHANCE;
    let z0 = turnZ - (ess ? rand(14, 22) : last ? rand(...TURN_GAP) : rand(150, 190));
    const len = rand(...TURN_LEN), ang = rand(...TURN_ANG);
    for (let k = 0; k < 3; k++) {
      if (city.fener && z0 - len < -1190 && z0 > -1850) z0 = -1850; // ilk fenerin yeri (600-925 m) virajsız: viraj araya girince fener 5 km'ye kalıyordu
      if (city.buz && z0 - len < -1890 && z0 > -2560) z0 = -2560; // Sapporo'nun ilk buz heykeli (945-1280 m) için de aynısı
      for (const u of zones) if (z0 - len < u.z0 + ZONE_LEAD && z0 > u.z1 - ZONE_LEAD) z0 = u.z1 - ZONE_LEAD; // uzun yolculuğun içi ve önündeki dolgu virajsız
      for (const s of STOPS) { const sz = -2 * s.m; if (s.m && z0 + PIER_HALF + 20 > sz && z0 - len - PIER_HALF - 150 < sz) z0 = sz - PIER_HALF - 25; } // virajı iskelenin ötesine at: iskele önündeki 130 m düz dolgu da virajsız (dolgu virajı görmez, üretim geri sarıp vapuru dolgunun yelkenlisine basıyordu)
    }
    const dir = ess ? -last.dir : Math.abs(planYaw) > 0.5 ? -Math.sign(planYaw) : pick([-1, 1]);
    planYaw += dir * ang;
    turns.push({ z0, z1: z0 - len, dir, k: (dir * ang) / len, ess, total: 0, got: 0, built: false, entered: false, done: false });
    if (turnLog.length < 400) turnLog.push([z0, z0 - len]); // deneme (__game.turnsPlanned)
    turnZ = z0 - len;
  }
}

// ---------------- kombo kanat izi ----------------
// x2'den itibaren kanat uçlarından ince iz akar; çarpan büyüdükçe belirginleşip altına döner, kombo süresi azalınca solar
// (HUD'a bakmadan "simit yakala" uyarısı). İki iz tek gövdede: tek çizim çağrısı. Ayar: TRAIL_N (iz uzunluğu, kare), TRAIL_W
const TRAIL_N = 22, TRAIL_W = 0.09;
const trailPos = new Float32Array(2 * TRAIL_N * 2 * 3), trailCol = new Float32Array(2 * TRAIL_N * 2 * 4), trailHist = [[], []];
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3).setUsage(THREE.DynamicDrawUsage));
trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 4).setUsage(THREE.DynamicDrawUsage));
{
  const idx = [];
  for (let w = 0; w < 2; w++) for (let i = 0; i < TRAIL_N - 1; i++) { const a = (w * TRAIL_N + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  trailGeo.setIndex(idx);
}
const trail = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, fog: false }));
trail.frustumCulled = false; trail.visible = false; scene.add(trail);
let trailK = 0;
const _tip = new THREE.Vector3(), _tc = new THREE.Color(), TRAIL_WHITE = new THREE.Color(0xffffff), TRAIL_GOLD = new THREE.Color(0xffe2a8);
function trailTick(dt, on, m, life) {
  // hedef görünürlük: x2'de hafif, x5'te biraz daha belirgin ama göz yormaz; kombo süresinin son yarısında söner
  const want = on && m >= 2 ? (0.34 + (m - 2) * 0.055) * Math.min(1, life * 2) : 0;
  trailK = damp(trailK, want, want > trailK ? 4 : 8, dt);
  if (trailK < 0.01) { trail.visible = false; trailHist[0].length = trailHist[1].length = 0; return; }
  trail.visible = true;
  // soluk krem-altına yarı yarıya döner; altın martı kostümünde beyaz kalır (tüylerle karışmasın)
  _tc.copy(TRAIL_WHITE).lerp(TRAIL_GOLD, look.on.includes('golden') ? 0 : clamp((m - 2) / 3, 0, 1) * 0.6);
  gull.updateMatrixWorld(true);
  gull.userData.wings.forEach((w, wi) => {
    const h = trailHist[wi];
    w.hand.localToWorld(_tip.set(0.95, 0, 0));
    if (h.length && h[0].distanceToSquared(_tip) > 400) h.length = 0; // yeni uçuş / ışınlanma: eski iz sürüklenmesin
    h.unshift((h.length >= TRAIL_N ? h.pop() : new THREE.Vector3()).copy(_tip)); // en eski nokta yeniden kullanılır
    for (let i = 0; i < TRAIL_N; i++) {
      const q = h[Math.min(i, h.length - 1)], u = i / (TRAIL_N - 1), wd = TRAIL_W * (1 - u * 0.7), v = (wi * TRAIL_N + i) * 2;
      const p = v * 3, c = v * 4; // dizi üretmeden yaz: kare başına onlarca geçici dizi çöp toplamayı tetikliyordu
      trailPos[p] = q.x - wd; trailPos[p + 3] = q.x + wd; trailPos[p + 1] = trailPos[p + 4] = q.y; trailPos[p + 2] = trailPos[p + 5] = q.z;
      const a = trailK * (1 - u) * (1 - u) * (i < h.length ? 1 : 0);
      trailCol[c] = trailCol[c + 4] = _tc.r; trailCol[c + 1] = trailCol[c + 5] = _tc.g; trailCol[c + 2] = trailCol[c + 6] = _tc.b; trailCol[c + 3] = trailCol[c + 7] = a;
    }
  });
  trailGeo.attributes.position.needsUpdate = trailGeo.attributes.color.needsUpdate = true;
}

// ---------------- altın simit ışıltısı ----------------
// Altın simit yakına gelince yıldız gibi parlar (uzakta değil: sisin içinden ufukta kayan ışık gibi görünüyordu). Hepsi tek Points: tek çizim çağrısı
const GLINT_NEAR = 34; // m: bundan uzaktaki altın simidin parıltısı çizilmez
const GLINT_MAX = 12, glintPos = new Float32Array(GLINT_MAX * 3);
const glintGeo = new THREE.BufferGeometry(); glintGeo.setAttribute('position', new THREE.BufferAttribute(glintPos, 3).setUsage(THREE.DynamicDrawUsage));
const glintMat = new THREE.PointsMaterial({
  color: 0xffe7a0, size: 1.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
  map: canvasTex(64, 64, (g) => {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.18, 'rgba(255,240,190,.75)'); r.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,250,225,.9)'; // dört kollu yıldız
    g.beginPath(); g.moveTo(32, 1); g.lineTo(35, 29); g.lineTo(63, 32); g.lineTo(35, 35); g.lineTo(32, 63); g.lineTo(29, 35); g.lineTo(1, 32); g.lineTo(29, 29); g.closePath(); g.fill();
  }),
});
const glint = new THREE.Points(glintGeo, glintMat); glint.frustumCulled = false; scene.add(glint);
initShipLights(scene);
let glintPh = 0;
function glintTick(dt, list, gz) {
  let n = 0;
  for (const s of list) {
    if (n >= GLINT_MAX) break;
    if (!s.gold || s.taken || s.pulled || !s.mesh.visible || !s.mesh.parent) continue;
    s.mesh.getWorldPosition(_tip); if (_tip.z > gz + 1 || _tip.z < gz - GLINT_NEAR) continue;
    glintPos.set([_tip.x, _tip.y + 0.05, _tip.z + 0.2], n * 3); n++;
  }
  glintGeo.setDrawRange(0, n); glint.visible = n > 0;
  if (!n) return;
  glintGeo.attributes.position.needsUpdate = true;
  glintPh += dt * (4.3 + Math.sin(glintPh * 0.37) * 1.4); // düzensiz nabız: tekdüze yanıp sönmez
  glintMat.size = 1.4 + Math.sin(glintPh) * 0.3 + Math.sin(glintPh * 2.71) * 0.15;
}

const wakeMat = new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false,
  map: canvasTex(64, 128, (g) => {
    const img = g.createImageData(64, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) {
      const side = 1 - Math.abs(x - 31.5) / 32, fade = 1 - y / 128;
      img.data.set([255, 255, 255, Math.pow(side, 1.4) * fade * (0.55 + 0.45 * Math.random()) * 210], (y * 64 + x) * 4);
    }
    g.putImageData(img, 0, 0);
  }),
});
const WAKE = new THREE.PlaneGeometry(6.5, 26);

// altın simit nadir: rastgele altın çıkan her yer bu oranla çarpılır (iskele kapısı ve şelale tepesi her zaman altın)
const GOLD_RATE = 0.35, goldRoll = p => Math.random() < p * GOLD_RATE * (ruleOn('gold') ? 2 : 1) * (perk('crown') || setIs('pirate') || setIs('jp') ? 1.2 : perk('can') ? 1.1 : 1); // Altın taç: +%20
let genLog = null; // deneme: __game.genLog(true) → üretilen simit/rakip konumları
// 16 Aralık (Arda: yeni şehir aynı mesafede öncekinden az puan veriyordu): yolculuk bölgelerinde km başına simit denizin yarısı kadar (ölçüm: deniz ~270/km).
// Simit eklemek engel düzenini bozar; onun yerine bölgedeki simit eksik kalan kadar çok puan ve seri sayar. Yeni bölge türü eklenince ölç ve buraya yaz.
const ZONE_SIM_K = { neon: 1.35, shinkansen: 1.15, torii: 1, bambu: 2.1, sushi: 1.95, dotonbori: 1.45, snowfest: 1.4, skijump: 2.2, canal: 2.15, piazza: 2.45, pizza: 1.9, limoni: 2.15, via: 1.85, arena: 2.2, borgo: 1.3, uliveto: 1.8, kutup: 1.75, batik: 2.25, carsi: 1.45, piramit: 2.05, karnak: 1.8, vadi: 2.2, nubya: 1.6, abu: 2.35, samba: 1.7, stad: 2.15, orman: 1.85, opera: 2.55, kelebek: 1.9, selale: 2.3, yokus: 1.95, asansor: 2.4, cadde: 2.05, santiye: 2.5, caz: 2.05, bataklik: 2.7, kizil: 2, tyokus: 2.05, lavyol: 1.95, luau: 2.3, ressam: 1.9, yaris: 2, gelgit: 1.95, surici: 2.2, lavanta: 1.8, festival: 2.35, satranc: 1.9, metro: 1.95, mozaik: 1.85, fiesta: 2.35, noel: 1.95, guguk: 2.5 };
// Aynı mesafede her şehir öncekinden biraz fazla puan versin: şehirlerin km başına simit değeri farklı (tests/zk.cjs, N=15). Bu tablo değeri Tokyo'nunkine (en yüksek) eşitler,
// fark yalnız görünen şehir çarpanından gelir. Hiçbir şehir 1'in altına inmez; İstanbul taban kalır. Şehir/bölge değişince zk.cjs ile yeniden ölç.
const CITY_SIM_V = { istanbul: 1, izmir: 1.07, antalya: 1.01, mugla: 1, canakkale: 1.07, trabzon: 1.12, samsun: 1.06, rize: 1, mersin: 1.09, tokyo: 1, kyoto: 1.04, osaka: 1.04, sapporo: 1.02, venedik: 1.06, napoli: 1.05, roma: 1.07, cinqueterre: 1.12, iskenderiye: 1.08, kahire: 1.03, luksor: 1.06, asvan: 1.01, rio: 1.06, manaus: 1.13, iguacu: 1.09, salvador: 1.15, newyork: 1.14, neworleans: 1.14, sanfrancisco: 1.11, hawaii: 1.15, paris: 1.14, saintmichel: 1.14, nice: 1.13, londra: 1.14, barselona: 1.14, hamburg: 1.14 };
function addSimit(x, y, z, gold, piece = false) {
  if (genLog) genLog.push(`s${x.toFixed(2)},${z.toFixed(1)}${gold ? 'g' : ''}`);
  const m = piece ? makeSimitPiece(gold) : makeSimit(gold); m.position.set(x, y, z); m.rotation.x = 0.25; if (ruleOn('giant')) m.scale.multiplyScalar(2); scene.add(m);
  const u = zones.length ? zoneAt(z) : null, s = { mesh: m, x, y, z, free: true, gold, piece, zk: (u && ZONE_SIM_K[u.kind]) || 1 };
  simits.push(s); return s;
}

// ---------------- fırlatılan simitler ----------------
// Açık suda simitler havada asılı durmaz: kenardaki simitçi, simidini bölüp parçalarını martıya atar. Atış martının uzaklığına göre
// zamanlanır; simit kavis çizip yakalama noktasına martıyla aynı anda iner, kaçarsa denize düşer. İniş yeri önceden görünmez.
// Ayar: THROW_T (uçuş süresi, sn), THROW_H (kavis yüksekliği). ?throw=0 → eski, havada duran simitler.
const sideX = (a, b) => pick([-1, 1]) * rand(a, b); // kapılar/geçitler ortada değil bir yana yakın
const SALON_EDGE_X = 2.25, SALON_EDGE_G = 1.35; // camlı salonun kenar geçidi: merkez ve yarı genişlik (geçit 0,9..3,6)
const THROW_ON = QS.get('throw') !== '0';
const BRIDGE_SOON = QS.has('bridge'), SALON_ALL = QS.has('salon'); // ?bridge → ilk köprü hemen gelir (deneme için)
// Çanakkale (city.kopru): 1915 Çanakkale Köprüsü, Galata kalıbı; balıkçı yerine tabliyeden bakım halatları (ucunda boya kovası) ve boyacı iskeleleri sarkar.
// İskele geniştir (CRADLE_HW): boşluklar halatların kenarından ölçülür. Tek köprü: bir rotada bir iki kez geçilir. ?kopru1915 → hemen gelir
const KOPRU_SOON = QS.has('kopru1915');
// Tokyo (city.gokkusagi): Gökkuşağı Köprüsü, aynı kalıp (halat + boyacı iskelesi), beyaz iki katlı gövde (japan.js rainbowGeo). İlki ~0,9 km, ikincisi ~6 km. ?gokkusagi → hemen gelir
const GOKKUSAGI_SOON = QS.has('gokkusagi');
const THROW_T = [1.05, 1.35], THROW_H = [2.4, 3.6], THROW_X = EDGE - 1; // THROW_X: atılan parça şeridin ortasına yakın iner, ekran kenarına kaçmaz (her şehir, her atıcı)
const RING = new THREE.RingGeometry(0.5, 0.72, 20);
const thrownStat = { caught: 0, missed: 0 };
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false });
function throwVolleys(z0, len, first, dense) {
  const end = z0 - len + 5;
  let z = z0 - (first ? 24 : 7), x = rand(-2, 2), side = pick([-1, 1]);
  while (z > end) {
    const n = dense ? pick([3, 4, 4, 5]) : pick([2, 3, 4]), bz = z - (n - 1) * 1.7 + rand(-2, 2); // kimi iki parça atar, kimi dört (tek parça az geliyordu)
    if (padSide(bz) === side) side = -side; // Rize: havalimanı dolgusunun üstüne kayık konmaz
    const b = makeSimitBoat(side); b.g.position.set(side * rand(9.5, 11), 0, bz); b.g.rotation.y = rand(-0.3, 0.3); scene.add(b.g); addShipLights(b.g, 'simitboat');
    const bt = { ...b, z: bz, hand: 0, thrown: 0 };
    boats.push(bt); decor.push({ mesh: b.g, z: bz, ph: Math.random() * 6 });
    for (let i = 0; i < n && z > end; i++) {
      addThrown(bt, x, z, !first && goldRoll(0.035));
      z -= rand(2.8, 4.2);
      x = clamp(x + rand(-2, 2), -THROW_X, THROW_X);
    }
    z -= dense ? rand(2, 4) : rand(4, 9); side = -side;
  }
}
function addThrown(bt, cx, cz, gold, ry) { // ry: halkanın yüksekliği (vapur güvertesi); yoksa dalgada
  cx = clamp(cx, -THROW_X, THROW_X);
  // altın parça da atılır (eskiden yerinde asılı kalıyordu): kavisle gelir, yakalanırsa altın sayılır
  if (genLog) genLog.push(`t${cx.toFixed(2)},${cz.toFixed(1)}${gold ? 'g' : ''}`);
  bt.left = (bt.left || 0) + 1; // atılacak parça sayısı: hepsi atılınca eli boşalır
  const m = makeSimitPiece(gold); m.visible = false; m.position.set(cx, FLY_Y, cz); if (ruleOn('giant')) m.scale.multiplyScalar(2); scene.add(m);
  const ring = new THREE.Mesh(RING, ringMat); ring.rotation.x = -Math.PI / 2; ring.position.set(cx, 0.2, cz); ring.visible = false; scene.add(ring); // iniş yeri sürpriz: halka hiçbir şehirde görünmez
  simits.push({ mesh: m, x: cx, y: FLY_Y, z: cz, free: true, gold, piece: true, th: { bt, cx, cz, T: rand(...THROW_T), H: rand(...THROW_H), u: -1, p0: new THREE.Vector3(), ring, ry } });
}
function dropThrown(s) { if (s.th) scene.remove(s.th.ring); }
function flySimits(dt) {
  const g = gull.position;
  for (const s of simits) {
    const th = s.th;
    if (!th) continue;
    if (s.taken || s.pulled) { if (th.ring.parent) scene.remove(th.ring); continue; }
    if (th.u < 0) {
      th.ring.position.y = th.ry ?? waveAt(th.cx, th.cz, t) + 0.12;
      if (g.z - th.cz > speed * th.T || (state !== 'play' && state !== 'title')) continue;
      th.u = 0; th.bt.person.simit.getWorldPosition(th.p0); th.bt.hand = 0.45; th.bt.left--;
      const tray = th.bt.tray.find(m => m.visible); if (tray && ++th.bt.thrown % 3 === 0) tray.visible = false; // her simitten üç parça
      s.mesh.visible = true; s.mesh.rotation.set(rand(0, 6), rand(0, 6), 0);
    }
    th.u += dt / th.T;
    const u = th.u;
    if (u <= 1) {
      const h = 1 - (1 - u) * (1 - u); // yatayda yavaşlar → yakalama noktasına dik iner
      s.x = th.p0.x + (th.cx - th.p0.x) * h; s.z = th.p0.z + (th.cz - th.p0.z) * h;
      s.y = th.p0.y + (FLY_Y - th.p0.y) * u + th.H * Math.sin(Math.PI * u);
    } else {
      const k = (u - 1) * th.T, v0 = (FLY_Y - th.p0.y - th.H * Math.PI) / th.T;
      s.y = FLY_Y + v0 * k - 7 * k * k;
      const w = th.ry ?? waveAt(s.x, s.z, t); // güverteye atılan parça tahtaya düşer
      if (s.y < w) {
        s.taken = true; scene.remove(s.mesh); scene.remove(th.ring); thrownStat.missed++; // denize düşmek ayrıca bozmaz: martının yanından kaçtıysa yukarıdaki kontrol zaten saydı, uzaktaki parça seriyi kesmez
        chunks.emit(tmp.set(s.x, w + 0.1, s.z), 6, { speed: 2.5, up: 1, life: 0.6, size: 0.09, color: [0xffffff, 0xcfe9f2], gravity: 12, spin: 0.3 });
        continue;
      }
    }
    th.ring.position.y = th.ry ?? waveAt(th.cx, th.cz, t) + 0.12; th.ring.scale.setScalar(1 - Math.min(u, 1) * 0.35);
    s.mesh.position.set(s.x, s.y, s.z);
    s.mesh.rotation.x += dt * 7; s.mesh.rotation.z += dt * 4;
  }
  for (const b of boats) {
    if (b.hand <= 0) continue;
    b.hand -= dt;
    b.person.mesh.rotation.z = (b.side || (b.g.position.x > 0 ? 1 : -1)) * Math.sin(Math.max(0, b.hand) / 0.45 * Math.PI) * 0.3; // atış hamlesi
    b.person.simit.visible = b.hand < 0.1 && b.left > 0 && b.tray.some(m => m.visible); // son parçayı atan yolcunun elinde simit kalmaz
  }
}

// yelkenli: yelkenler gövdenin bir yanına uzanır. Martının teknenin tabanına göre yüksekliği h'de yelkenin yandaki kesiti (ölçüldü,
// h 4.6..5.7): iç kenar -0.04 + 0.39·(h-5.15), dış kenar 2.05 - 0.51·(h-5.15) m. Tekne dalgayla ±0.5 m inip kalktığından kutu her
// kare o anki yüksekliğe göre kurulur; sabit kutu en geniş hâle göre 0.43 m fazla tutuyordu. Pay 0.17 + obsK 0.08 = martı gövdesinin yarı eni.
const SAIL_OFF = 1.0, SAIL_HW = 1.35, SAIL_PAD = 0.17;
// kayan yelkenlinin x'i (çizim ve çarpışma kutusu aynı formül): martı geldiğinde xa'da. En fazla 9 m açıkta bekler —
// uzakken 15-45 m dışarı çıkıp kenardaki tekne ve gemilerin içinden geçiyordu
const sailX = (c, gz) => c.xa + c.side * clamp((gz - c.z) * c.k, -6, 9);
function sailBox(c, cx, gy) {
  const h = clamp(gy - c.mesh.position.y - 5.15, -1.5, 2), a = -0.04 + h * 0.39 - SAIL_PAD, b = 2.05 - h * 0.51 + SAIL_PAD;
  c.o.x = cx + c.side * (a + b) / 2; c.o.hw = Math.max(0.3, (b - a) / 2);
}
// açık su türleri: mix (eski karışık), rain (simit teknesi yağmuru, rakipsiz), pod (iki yunus sürüsü), flock (rakip sürüsü), kites (uçurtma dizisi).
// Sakin su bölgesinde yalnız rain/pod. quiet: konvoy vapurları arasındaki kısa ara (yalnız simit).
let lastGap = '';
function gapKind(first, quiet, z0, d) {
  if (first) return 'mix';
  if (quiet) { if (genLog) genLog.push('Gquiet'); return 'quiet'; }
  const tz = tempoAt(z0 - 20), calm = tz && tz.kind === 'calm';
  const pool = calm ? ['rain', 'pod'] : ['mix', 'mix', 'rain'].concat(heat() > 0.8 ? ['mix'] : [], heat() > 1.6 ? ['mix', 'flock'] : [], d > 0.6 ? ['pod'] : [], d > 1.6 ? ['flock'] : [], d > 1.3 ? ['kites'] : []);
  const k = pick(pool.filter(k => k === 'mix' || k !== lastGap));
  lastGap = k; if (genLog) genLog.push('G' + k); return k;
}
let lastPw = '';
const pickPw = arr => { const a = arr.filter(x => x !== lastPw), k = pick(a.length ? a : [null]); if (k) lastPw = k; return k; }; // aynı güç art arda çıkmaz
// güçler arka arkaya gelmesin: önde tek baloncuk durur, güç bittikten sonra PW_REST kadar (rastgele, tahmin edilemesin) güçsüz uçulur, sonraki ilk açık suda yenisi çıkar.
// Eskiden her açık suda sabit şanstı: yükseltilmiş güçlerle 4 km'den sonra uçuşun %95'i güçle geçiyordu. Ölçüm: tests/power-gap.cjs
const PW_REST = [1, 30], PW_DAY = 20; // PW_DAY: günün uçuşunda güç süresi herkes için bu sayılır (yer, oyuncunun yükseltmesine bağlı olmasın)
let pwWait = 0, pwZ = 0; // pwWait: kalan ara (sn, güç sürerken ve baloncuk öndeyken durur), pwZ: günün uçuşunda sıradaki baloncuğun en erken yeri
const pwLeft = () => Math.max(pw.magnet, pw.shield, pw.double, pw.tea), pwAhead = () => powerups.some(p => !p.taken && p.z < gull.position.z);
const pwReady = z => (daily ? z < pwZ : !pwAhead() && (gull.position.z - z) / Math.max(speed, 15) > pwLeft() + pwWait);
// İzmir'den sonraki şehirlerde özel parçalar sık (açık suyun yerini alır): kalan açık suda ara sıra bir rakip daha, 10 km'deki rakip sayısı eskisiyle aynı kalsın
const SPECIAL_RIV = () => (difficulty() < 0.6 ? 0 : city.rivK || 0); // oran cities.js rivK
function spawnGap(first, fixLen, quiet) {
  const d = difficulty();
  let len = fixLen || (first ? (tutorialPending ? 130 : 50) : rand(32, Math.max(36, 56 - late() * 10 - heat() * 3 - overG() * 4 - cityG() * 8)));
  const z0 = genZ, kind = gapKind(first, quiet, z0, d);
  if (!fixLen && (kind === 'pod' || kind === 'rain')) len = Math.max(len, 46);
  const ph = Math.random() * 6, amp = rand(1.2, 3.4);
  if (first && tutorialPending && !fixLen) { // ilk uçuşun dersi: önce sağda, sonra solda bir rakip; simitler kaçılacak tarafta. Rakip yaklaşınca el yönü gösterir (lessonTick)
    for (let z = z0 - 7; z > z0 - 34; z -= 3.4) addSimit(0, FLY_Y, z, false);
    for (const [rz, safe] of [[62, -1], [108, 1]]) {
      for (let z = z0 - rz + 24; z > z0 - rz - 8; z -= 3.4) addSimit(safe * 2.4, FLY_Y, z, false);
      const n = rivals.length; addRival(z0 - rz, -safe * 2.4, 0.15, 'grey');
      if (rivals.length > n) { rivals[n].lesson = safe; lessonOn = true; }
    }
  }
  else if (THROW_ON && !(first && tutorialPending)) throwVolleys(z0, len, first, kind === 'rain');
  else for (let z = z0 - 7; z > z0 - len + 5; z -= 3.4) {
    const x = clamp(Math.sin((z0 - z) * 0.09 + ph) * amp, -LANE + 0.5, LANE - 0.5);
    addSimit(x, FLY_Y, z, !first && goldRoll(0.035));
  }
  if (!first) {
    const camp = campT > 3 ? campSide : 0;
    // engeller birbirine karışmasın: yelkenli gelen açıklık yalnızca onundur (rakip, uçurtma yok);
    // öbür açıklıklarda rakip ve uçurtmalar boyca en az 13 m arayla dizilir, aralarından geçilebilsin
    const sail = kind === 'mix' && d > 0.7 && len > 32 && Math.random() < 0.3 + d * 0.05 + heat() * 0.08; // yelkenli sık: asıl çarpılan engel o. Uçurtma açıklığını almaz (2.81'de alıyordu, uçurtma %25 azalmıştı)
    const longX = Math.max(0, Math.floor((len - 56) / 28)); // iskele öncesi uzun dolgu (130'a kadar): engel sayısı boyla artsın, upuzun boş su kalmasın
    const used = [], freeZ = (lo, hi) => { for (let t = 0; t < 8; t++) { const z = z0 - rand(lo, hi); if (used.every(u => Math.abs(u - z) >= 13 - Math.min(heat(), 2) * 1.2)) { used.push(z); return z; } } return null; };
    if (sail) { // yelkenli koridoru yandan keser: martıya yaklaştıkça karşıya geçer, direği ve yelkeni engel
      const two = len > 44 && Math.random() < heat() * 0.25 + (len > 80 ? 0.6 : 0), s0 = pick([-1, 1]); // iskele öncesi uzun dolgu (80+) çoğunlukla iki yelkenli // geç oyunda uzun açıklıkta ikinci yelkenli karşı yönden
      for (let j = 0; j < (two ? 2 : 1); j++) {
      let side = j ? -s0 : s0; const z = two ? z0 - (j ? rand(len * 0.6, len - 10) : rand(12, len * 0.4)) : z0 - rand(14, len - 12), xa = rand(-2.7, 2.7), k = rand(0.12, 0.18); // yavaş kayar: martı gelirken okunabilsin
      if (imbats.some(m => m.bank && -m.dir === side && Math.abs(z - m.bank.position.z) < 66)) side = -side; // Samsun ırmak kıyısının içinde beklemesin: öbür yandan gelsin
      if (padSide(z) === side) side = -side; // Rize: havalimanı dolgusunun içinden geçmesin, açık denizden gelsin
      const b = makeSailboat(); b.rotation.y = -side * Math.PI / 2; scene.add(b); addShipLights(b, 'sail');
      const o = { x: xa + side * SAIL_OFF, z, hw: SAIL_HW, hd: 0.45, top: FLY_Y + 4, kind: 'yelkene', passed: false }; // martı boyunda yelkenler gövdenin bir yanına uzanır: kutu yelkenlerin üstünde
      obstacles.push(o); crossers.push({ mesh: b, o, xa, side, k, z, ph: Math.random() * 6 });
      }
    } else {
      const n = kind === 'flock' ? 2 + (d > 3 && Math.random() < 0.4 ? 1 : 0) : kind !== 'mix' ? (camp && d >= 0.6 && kind !== 'quiet' && !(tempoAt(z0 - 20)?.kind === 'calm') ? 1 : 0) : camp && d >= 0.6 ? 2 : d < 0.6 ? 0 : d < 1.6 ? (Math.random() < 0.55 ? 1 : 0) : d < 3 ? 1 + (Math.random() < 0.25 ? 1 : 0) : 1 + (Math.random() < 0.6 ? 1 : 0) + (Math.random() < late() * 0.25 ? 1 : 0); // rakipler seyrek: tek tek gelir, okunabilsin
      for (let i = 0, nn = n + (kind === 'mix' || kind === 'flock' ? (Math.random() < heat() * 0.3 ? 1 : 0) + (Math.random() < (heat() - 1.8) * 0.3 ? 1 : 0) + (Math.random() < overG() * 0.35 ? 1 : 0) + (Math.random() < endB() * 0.3 ? 1 : 0) + (Math.random() < tierG() * 0.15 ? 1 : 0) + (Math.random() < SPECIAL_RIV() ? 1 : 0) + (Math.random() < cityG() * 0.6 ? 1 : 0) : 0) + (kind !== 'quiet' && kind !== 'rain' && kind !== 'pod' ? longX : 0); i < nn; i++) { const z = freeZ(10, len - 6); if (z !== null) addRival(z, camp && i === 0 ? camp * rand(2.9, 3.4) : Math.random() < 0.5 ? rand(-0.9, 0.9) : rand(-3, 3), rand(0.6, 1.6), undefined, z0 - 4); } // yarısı ortadan gelir // kendi açık suyunda kalır, önceki vapura (salona) dalmaz
      if (kind === 'kites' || (kind === 'mix' && d > 1.1 && Math.random() < 0.22 + d * 0.04 + heat() * 0.05)) {
        const nk = (kind === 'kites' ? 2 + (d > 3 && Math.random() < 0.4 ? 1 : 0) : d > 3 && Math.random() < 0.4 ? 2 : 1) + longX + (Math.random() < endB() * 0.15 ? 1 : 0); // son 3 iskelede ara sıra bir uçurtma daha
        for (let i = 0; i < nk; i++) {
          const z = freeZ(10, len - 8); if (z === null) continue;
          addKite(Math.random() < 0.6 ? rand(-0.8, 0.8) : rand(-2.6, 2.6), z, rand(1, 2)); // çoğu şeridin ortasında: ortada kıpırdamadan uçulmasın
        }
      }
    }
    // yunus sürüsü: önce suda yalnız yüzgeçleri görünür; martı yaklaşınca sırayla koridoru yandan atlayarak keser.
    // Tepe noktası martının geçeceği ana denk gelir: tam üstünden geçen "Yunus!" bonusu alır, kombo süresi tazelenir. Çarpmak yok.
    const pods = kind === 'pod' ? 2 : kind !== 'quiet' && d > 0.15 && len > 30 && Math.random() < 0.38 ? 1 : 0;
    for (let k = 0; k < pods; k++) {
      const dir = pods === 2 ? (k ? -1 : 1) * (len % 2 < 1 ? 1 : -1) : pick([-1, 1]), z = pods === 2 ? z0 - len * (k ? 0.74 : 0.32) : z0 - rand(12, len - 10), ps = padSide(z), ax = ps ? ps * rand(-2.4, 0) : rand(-2.4, 2.4), n = (pods === 2 ? 3 : 2) + (Math.random() < 0.45 ? 1 : 0);
      for (let i = 0, dz = 0; i < n; i++, dz += rand(1.6, 2.8)) {
        const m = new THREE.Mesh(DOLPHIN, vcMat); m.castShadow = true; m.rotation.y = dir > 0 ? 0 : Math.PI; scene.add(m);
        dolphins.push({ mesh: m, dir, ax: ax + rand(-0.9, 0.9), z: z - dz, w: rand(4.2, 5.6), T: rand(0.95, 1.25), lag: rand(-0.08, 0.14), u: -1, got: false, ph: Math.random() * 6 });
      }
    }
    // zıplayan balık (nadir): önce suda çırpınır, martı gelince martının yüksekliğine sıçrar.
    // Değersen ya yakalarsın (balık cüzdana) ya da elinden kayar: "Kaçtı!"
    if (d > 0.15 && len > 30 && -z0 / 2 > FISH_MIN_M && !fishRun && !fishEarly && fishToday() < FISH_DAY && (Math.random() < (fishSpawn + fishTry++ * 0.05) * (ruleOn('fish') ? 3 : 1))) { // balık nadir: uçuş başına en çok bir balık zıplar; balıksız geçen her açık suda şans +%5 (kimine hiç çıkmamasın)
      fishEarly = true;
      const dir = pick([-1, 1]), m = new THREE.Mesh(FISH, vcMat); m.visible = false; m.scale.setScalar(1.35); scene.add(m);
      fishes.push({ mesh: m, dir, ax: rand(-LANE + 1.2, LANE - 1.2), z: z0 - rand(12, len - 8), w: rand(2.8, 3.8), T: rand(0.75, 0.95), lag: rand(-0.06, 0.1), u: -1, done: false, spin: 0, splT: 0 });
    }
    seedAt('gf', genN); // balık atılıp atılmamasından bağımsız: günün uçuşunda güç ve şamandıralar herkes için aynı
    if (segCount > 4 && pwReady(z0 - len * 0.5)) { // güçlendirme: ilk birkaç açık suda yok, sonra ara dolunca
      const z = z0 - len * 0.5;
      const kind = pickPw(['magnet', 'double', 'shield', 'tea'].concat(perk('nazar') ? ['shield'] : [], perk('ari') ? ['magnet'] : [], city.id === 'rize' ? ['tea', 'tea'] : []).filter(k => k !== 'shield' || -z / 2 > 1500)); // kalkan tek pay ve ilk 1,5 km'de yok (geç oyunda iki paydı) // Nazar: kalkan daha sık // Rize: çay üç pay
      if (kind) {
      const x = clamp(Math.sin((z0 - z) * 0.09 + ph + 1.6) * amp, -LANE + 0.6, LANE - 0.6);
      const p = makePowerUp(kind); p.position.set(x, FLY_Y, z); scene.add(p);
      powerups.push({ g: p, kind, x, y: FLY_Y, z });
      pwWait = rand(...PW_REST); pwZ = z - (PW_DAY + pwWait) * spdAt(-z / 2) * cityKAt(-z / 2);
      }
    }
    for (let i = 0; i < (THROW_ON ? 1 : 2); i++) {
      const b = new THREE.Mesh(BUOY, vcMat); b.position.set(pick([-1, 1]) * rand(7, 11), 0, z0 - rand(5, len)); if (padSide(b.position.z) * b.position.x > 0) b.position.x *= -1; // Rize: şamandıra dolgunun içinde durmaz
      scene.add(b); decor.push({ mesh: b, z: b.position.z, ph: Math.random() * 6 });
    }
  }
  genZ -= len;
}

// rakip simit yoluna konmaz: martıyla karşılaşacağı yerde (gri/mavi yaklaşırken ~7 m öne kayar, kırmızı dalarak tam z'ye gelir)
// simidin tam üstünden geçen martı rakibin salınımına değmesin. Kenara kaydırılır; yer yoksa mavi griye döner, salınım daralır, yine yoksa gelmez.
function rivalClear(z, bx, sw, kind) {
  const zm = kind === 'red' ? z : z + 7, segs = [];
  for (const s of simits) {
    if (s.taken || Math.abs(s.z - zm) > 7) continue;
    const x2 = s.vx ? clamp(s.x + s.vx * 2, -LANE, LANE) : s.x; // imbatta savrulan gevrek bir aralık süpürür
    segs.push([Math.min(s.x, x2), Math.max(s.x, x2)]);
  }
  if (!segs.length) return { bx, sw, kind };
  const fits = (x, w) => segs.every(([a, b]) => x + w < a - 1.25 || x - w > b + 1.25);
  const xs = [];
  for (let x = -LANE + 0.6; x <= LANE - 0.6; x += 0.1) xs.push(x);
  xs.sort((a, b) => Math.abs(a - bx) - Math.abs(b - bx));
  const tries = kind === 'blue' ? [['blue', 2, sw], ['grey', sw, sw], ['grey', 0.3, 0.3]] : kind === 'red' ? [['red', 0.5, sw]] : [['grey', sw, sw], ['grey', 0.3, 0.3]];
  for (const [k, w, s] of tries) { const x = xs.find(x => fits(x, w)); if (x !== undefined) return { bx: x, sw: s, kind: k }; }
  return null;
}
// rakip martı: rengi davranışını söyler. Gri süzülür; kırmızı hızla üstüne dalar (erken görünür, düz gelir);
// mavi düzensiz zikzak çizer (her an yön değiştirebilir). Zorluk arttıkça renkliler çoğalır.
function addRival(z, bx, sw, kind, zMax = Infinity) {
  const d = difficulty();
  const L = late() + overG() * 0.4 + endB() * 0.3; // son 3 iskelede kırmızı/mavi daha sık
  kind = kind || (d > 1.6 && Math.random() < 0.25 + L * 0.2 ? 'red' : d > 2.2 && Math.random() < 0.3 + L * 0.2 ? 'blue' : 'grey'); // renkliler Beşiktaş'tan sonra
  const c = rivalClear(z, bx, sw, kind);
  if (!c) return; // simit yolunda yer yok: bu rakip gelmez
  ({ bx, sw, kind } = c);
  if (kind === 'red') z -= 18; // hızlı gelir: daha uzaktan başlar
  const r = makeGull(kind); r.scale.setScalar(0.72); r.rotation.y = Math.PI; // oyuncudan küçük ama uzaktan seçilsin (çarpma yarıçapı aynı: görüntü biraz bağışlayıcı)
  r.position.set(bx, FLY_Y, z); scene.add(r);
  if (genLog) genLog.push(`r${kind}${bx.toFixed(2)},${z.toFixed(1)}`);
  rivals.push({ mesh: r, kind, bx, z, zMax, ph: Math.random() * 6, sw, hit: false, spin: 0, tx: bx, zt: 0, dive: 15 + L * 4 });
}
// viraj: açık deniz; simitler dıştan girip içe kıvrılan yarış çizgisinde, tepede altın simit; dış kenarda ok tabelaları
function spawnTurn(tn) {
  if (genLog) genLog.push('T');
  const z0 = genZ, end = tn.z1 - 6, len = tn.z0 - tn.z1;
  const lineX = z => tn.dir * (-1.2 + 3.8 * Math.sin(Math.PI * clamp((tn.z0 - z) / len, 0, 1)));
  let apex = Math.random() < 0.5 && !ruleOn('gold'); // tepe altını her virajda değil: yarısında (Altın saat: hepsinde)
  for (let z = z0 - 3; z > end + 3; z -= 3.2) {
    const u = (tn.z0 - z) / len, gold = !apex && u > 0.5;
    if (gold) apex = true;
    addSimit(lineX(z), FLY_Y, z, gold, THROW_ON); // açık denizde bütün simit yok: parçalar
    if (u > 0 && u < 1) { simits[simits.length - 1].turn = tn; tn.total++; }
  }
  for (let z = Math.min(z0, tn.z0 + 30); z > tn.z1; z -= 13) {
    const c = makeChevron(tn.dir); c.position.set(-tn.dir * rand(8.5, 9.5), 0, z); c.rotation.y = rand(-0.08, 0.08);
    scene.add(c); decor.push({ mesh: c, z, ph: Math.random() * 6 });
  }
  const d = difficulty();
  // viraj boş geçmesin: dış kenarda bir rakip ya da uçurtma (simit çizgisinden 2.6 m uzakta, çizgiyi izleyen geçer)
  if (d > 0.6 && Math.random() < 0.45 + d * 0.1) {
    const z = tn.z0 - len * rand(0.3, 0.7), x = clamp(lineX(z) + pick([-1, 1]) * 2.6, -LANE + 0.6, LANE - 0.6);
    if (d > 1.4 && Math.random() < 0.4 && addKite(x, z, rand(0.6, 1))) { /* uçurtma */ }
    else addRival(z, x, rand(0.4, 0.8), 'grey');
  }
  tn.built = true; genZ = end;
}

// Galata Köprüsü: tabliyenin iki yanındaki balıkçıların misinaları suya sarkar (ön sıra, arka sıra), aralıklar düzensiz.
// Martı iplerin arasından geçer, ipe değerse oltaya takılır. Simitler iki sıradaki boşlukları birleştiren yolu gösterir.
// Arka sırayı da geçince "Köprü altı!" bonusu. Arada bir (bridgeZ), açık su yerine gelir.
// ---------------- imbat (İzmir) ----------------
// Körfezin ikindi rüzgârı: suda yana kayan rüzgâr çizgileri uzaktan görünür. Şeridin içinde martı rüzgârın estiği yana itilir,
// gevrekler de rüzgârla savrulur: rüzgârla birlikte yatan yakalar, karşı koyan kaçırır. Köprünün İstanbul'daki yerini alır.
// Ayar: IMBAT_PUSH (şeritte itiş), IMBAT_LEN (şerit boyu), imbatZ aralığı. ?imbat → ilk şerit hemen gelir (deneme için)
// Muğla (city.mill): aynı şerit, rüzgârüstü kıyıda 2-3 yel değirmeni. Rüzgâr düzensiz nefeslerle gelir (b.gust): güçlü nefes ve durgunluk, süreleri rastgele.
// Kanatlar, rüzgâr çizgileri, savrulan simitler ve martıya itiş aynı nefesle hızlanır: kanat hızlanınca itiş geliyor demektir. ?degirmen → hemen gelir
// Çanakkale (city.akinti): Boğaz akıntısı, aynı itiş kalıbı ama suda; şerit daha uzun (AKINTI_LEN), ortasında dönen bir girdap var ve akıntı orada yön değiştirir:
// köpük çizgileri ve savrulan simitler girdabın iki yanında ters akar, martı iki kez karşı dümen tutar. ?akinti → hemen gelir
// Samsun (city.irmak): Kızılırmak ağzı. Rüzgârüstü kıyıda sazlıklı delta, ortasından ırmak açılır; kızıl kahve, çamurlu su denizin mavisine yelpaze gibi yayılır
// (kenarı köpüklü, uçta düzensiz), üstünde saz demetleri sürüklenir. İtiş ırmak kıyısında en güçlü, karşı kenara doğru söner (irProf): kıyıya yakın uçan sert
// itilir, ortadan ve uzaktan geçen hafif. Akıntı düzensiz kabarır (değirmen nefesi gibi rastgele güç ve süre): köpük ve saz hızlanınca itiş geliyor. ?irmak → hemen gelir
const IMBAT_SOON = QS.has('imbat'), MILL_SOON = QS.has('degirmen'), AKINTI_SOON = QS.has('akinti'), IRMAK_SOON = QS.has('irmak');
const IMBAT_PUSH = 2.4, IMBAT_LEN = 70, AKINTI_LEN = 112;
// Kyoto (city.sakura): kiraz rüzgârı, aynı şerit. Rüzgârüstü kıyıda kayalık adacıklarda çiçekli kiraz ağaçları; çizgiler pembe, rüzgârla kiraz yaprakları uçuşur. ?sakura → hemen gelir
const SAKURA_SOON = QS.has('sakura');
// Sapporo (city.kar): kar fırtınası, aynı şerit. Rüzgârüstü kıyıda karlı kayalık adacıklarda çamlar; çizgiler buz mavisi, kar taneleri rüzgârla şeridi yatay geçer. ?kar → hemen gelir
const KAR_SOON = QS.has('kar');
// Venedik (city.konfeti): karnaval rüzgârı, aynı şerit. Rüzgârüstü kıyıda renkli balıkçı evli adacıklar; çizgiler altın sarısı, konfeti rüzgârla şeridi geçer. ?konfeti → hemen gelir
const KONF_SOON = QS.has('konfeti'), CONFETTI = [0xff4a6a, 0xffd23a, 0x3ac8ff, 0x6ad84a, 0xc86aff, 0xffffff];
const STREAK = new THREE.PlaneGeometry(5, 0.42).rotateX(-Math.PI / 2);
const streakMat = new THREE.MeshBasicMaterial({ map: canvasTex(64, 4, g => { const r = g.createLinearGradient(0, 0, 64, 0); r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(0.65, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 4); }), transparent: true, opacity: 0.8, depthWrite: false });
const sakuraStreakMat = streakMat.clone(); sakuraStreakMat.color.set(0xffa8c4); // kiraz rüzgârı: aynı doku, pembe
const karStreakMat = streakMat.clone(); karStreakMat.color.set(0xdff2ff); // kar fırtınası: aynı doku, buz mavisi
const konfStreakMat = streakMat.clone(); konfStreakMat.color.set(0xffe08a); // karnaval rüzgârı: altın sarısı
// girdap: köpük kolları sarmal çizen saydam disk (bir kez kurulur, her akıntıda aynı malzeme)
const SWIRL = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
const swirlMat = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, g => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(4,30,46,0.8)'); r.addColorStop(0.55, 'rgba(10,60,84,0.38)'); r.addColorStop(1, 'rgba(14,70,92,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.lineCap = 'round';
  for (let k = 0; k < 4; k++) for (let i = 1; i <= 36; i++) {
    const p = u => { const a = k * Math.PI / 2 + u * 4.4, rr = 5 + u * 56; return [64 + Math.cos(a) * rr, 64 + Math.sin(a) * rr]; }, u0 = (i - 1) / 36, u1 = i / 36, [ax, ay] = p(u0), [bx, by] = p(u1);
    g.globalAlpha = Math.sin(Math.PI * Math.min(1, u1 * 1.15)); g.lineWidth = 3 + 6 * u1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
  }
}), transparent: true, depthWrite: false });
// ırmak suyu: kıyıdan (u=1) karşıya yelpaze gibi açılan kızıl kahve leke; ağızda (v ortası) daha uzağa uzanır, kenarı düzensiz ve köpüklü, uçları söner.
// Tek doku, tek malzeme; yüzey ızgarası dalgaya oturur (PLUME ortak: aynı anda tek ırmak görünür)
const smooth01 = (a, b, v) => { const q = clamp((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
const plumeMat = new THREE.MeshBasicMaterial({ map: canvasTex(128, 256, (g, w, h) => {
  const im = g.createImageData(w, h), d = im.data, nz = v => Math.sin(v * 23.1) * 0.5 + Math.sin(v * 57.7 + 1.3) * 0.3 + Math.sin(v * 131 + 4.1) * 0.2;
  for (let j = 0; j < h; j++) {
    const v = j / (h - 1), reach = 0.56 + 0.3 * Math.exp(-(((v - 0.5) / 0.2) ** 2)) + 0.07 * nz(v), ends = smooth01(0, 0.14 + 0.05 * nz(v + 3), v) * smooth01(0, 0.14 + 0.05 * nz(v + 7), 1 - v);
    for (let i = 0; i < w; i++) {
      const u = i / (w - 1), dd = 1 - u, band = 0.5 + 0.5 * Math.sin(dd * 40 + nz(v * 1.7) * 3), k = (j * w + i) * 4;
      const a = (0.62 + 0.14 * band) * (1 - smooth01(reach - 0.14, reach, dd)) * ends, foam = Math.exp(-(((dd - reach + 0.035) / 0.022) ** 2)) * (0.5 + 0.5 * nz(v * 2.3 + dd)) * ends;
      d[k] = 132 - 18 * band + 120 * foam; d[k + 1] = 82 - 12 * band + 170 * foam; d[k + 2] = 52 - 8 * band + 200 * foam; d[k + 3] = 255 * Math.min(1, a + foam * 0.7);
    }
  }
  g.putImageData(im, 0, 0);
}), transparent: true, depthWrite: false });
const PLUME_W = 26, PLUME = new THREE.PlaneGeometry(PLUME_W, IRMAK_LEN + 10, 16, 30).rotateX(-Math.PI / 2), PLUME_XZ = PLUME.attributes.position.array.slice();
// itiş profili: ırmak kıyısında güçlü, karşıya doğru söner (bank: kıyının yanı, -dir)
const irProf = (b, x) => 0.3 + 1.05 * smooth01(-EDGE - 2, EDGE + 1, -b.dir * x);
let imbats = [], imbatZ = 0, imbatW = 0;
function spawnImbat() {
  if (city.ucak) { spawnUcak(); return; }
  if (city.lav) { spawnLav(); return; }
  if (city.zones && zoneNear(genZ, 200)) { spawnGap(false); return; } // uzun yolculuğa denk geldi: yolculuktan sonraya kayar
  const ak = !!city.akinti, ir = !!city.irmak, len = ak ? AKINTI_LEN : ir ? IRMAK_LEN : IMBAT_LEN, z0 = genZ, z1 = z0 - len, zm = (z0 + z1) / 2, dir = pick([-1, 1]);
  const flow = z => (ak && z < zm ? -dir : dir); // akıntıda girdabın ötesinde yön tersine döner
  const g = new THREE.Group(); scene.add(g);
  const mills = [];
  if (city.mill) { // rüzgârüstü kıyıda değirmenler (kanat göbeği şeride bakar), aralıkları düzensiz
    const sd = -dir;
    decor = decor.filter(d => (d.z < z0 + 12 && d.z > z1 - 12 && d.mesh.position.x * sd > 5.5 ? (scene.remove(d.mesh), false) : true)); // değirmen kayalığının içine düşen kıyı dekoru
    for (let z = z0 - rand(6, 14), n = 0; z > z1 + 4 && n < 3; z -= rand(20, 30), n++) {
      const m = makeWindmill(); m.position.set(sd * (LANE + rand(5.8, 7.2)), 0, z); m.rotation.y = (sd < 0 ? Math.PI : 0) + sd * rand(0.55, 0.85); g.add(m); mills.push(m.userData.sails); // kanatlar şeride ve gelen martıya dönük (yandan bıçak gibi görünmesin)
    }
  }
  if (city.sakura) { // rüzgârüstü kıyıda kiraz ağaçları (kayalık adacıklarda), aralıkları düzensiz
    const sd = -dir;
    decor = decor.filter(d => (d.z < z0 + 12 && d.z > z1 - 12 && d.mesh.position.x * sd > 5.5 ? (scene.remove(d.mesh), false) : true));
    for (let z = z0 - rand(6, 14), n = 0; z > z1 + 4 && n < 3; z -= rand(20, 30), n++) { const m = new THREE.Mesh(cherryTreeGeo(n % 2), vcMat); m.position.set(sd * (LANE + rand(5.5, 7)), 0, z); m.rotation.y = rand(0, 6); m.castShadow = true; g.add(m); }
  }
  if (city.kar) { // rüzgârüstü kıyıda karlı adacıklar (çamlı), aralıkları düzensiz
    const sd = -dir;
    decor = decor.filter(d => (d.z < z0 + 12 && d.z > z1 - 12 && d.mesh.position.x * sd > 5.5 ? (scene.remove(d.mesh), false) : true));
    for (let z = z0 - rand(6, 14), n = 0; z > z1 + 4 && n < 3; z -= rand(20, 30), n++) { const m = new THREE.Mesh(snowIsletGeo(n % 2), vcMat); m.position.set(sd * (LANE + rand(5.5, 7)), 0, z); m.rotation.y = rand(0, 6); m.castShadow = true; g.add(m); }
  }
  if (city.konfeti) { // rüzgârüstü kıyıda renkli evli adacıklar, aralıkları düzensiz
    const sd = -dir;
    decor = decor.filter(d => (d.z < z0 + 12 && d.z > z1 - 12 && d.mesh.position.x * sd > 5.5 ? (scene.remove(d.mesh), false) : true));
    for (let z = z0 - rand(6, 14), n = 0; z > z1 + 4 && n < 3; z -= rand(20, 30), n++) { const m = new THREE.Mesh(buranoIsletGeo(n % 2), vcMat); m.position.set(sd * (LANE + rand(5.5, 7)), 0, z); m.rotation.y = sd < 0 ? 0 : Math.PI; m.castShadow = true; g.add(m); }
  }
  let bank = null, plume = null;
  const drifts = [];
  if (ir) { // ırmak kıyısı rüzgârüstünde (değirmenlerin yeri): delta kıyısı, ağızdan yayılan kızıl su, sürüklenen saz demetleri
    const sd = -dir;
    decor = decor.filter(d => (d.z < z0 + 26 && d.z > z1 - 26 && d.mesh.position.x * sd > 5.5 ? (scene.remove(d.mesh), false) : true)); // delta kıyısının içine düşen kıyı dekoru
    bank = new THREE.Mesh(riverBankGeo(), vcMat); bank.position.set(sd * (LANE + 5.4), 0, zm + rand(-6, 6)); if (sd < 0) bank.rotation.y = Math.PI; bank.receiveShadow = true; g.add(bank);
    crossers = crossers.filter(c => c.side === sd && Math.abs(c.z - bank.position.z) < 66 ? (scene.remove(c.mesh), obstacles = obstacles.filter(o => o !== c.o), false) : true); // kıyı tarafında bekleyen yelkenli kumun içinden çıkmasın
    plume = new THREE.Mesh(PLUME, plumeMat); plume.position.set(sd * (LANE + 6 - PLUME_W / 2), 0, bank.position.z); if (sd < 0) plume.rotation.y = Math.PI; plume.renderOrder = 1; g.add(plume);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(driftGeo(), vcMat); m.position.set(rand(-10, 10), 0, rand(z1 + 6, z0 - 6)); m.rotation.y = rand(0, 6); g.add(m); drifts.push({ m, v: rand(2.2, 3.4), spin: rand(-0.6, 0.6) }); }
  }
  const streaks = [];
  for (let i = 0; i < (ir ? 30 : 70); i++) {
    const m = new THREE.Mesh(STREAK, city.sakura ? sakuraStreakMat : city.kar ? karStreakMat : city.konfeti ? konfStreakMat : streakMat); m.position.set(rand(-16, 16), 0.5, rand(z1 - 4, z0 + 4)); m.scale.set(rand(0.6, 1.6) * (ir ? 0.7 : 1), 1, rand(0.7, 1.3));
    const sd = flow(m.position.z);
    if (sd < 0) m.rotation.y = Math.PI;
    g.add(m); streaks.push({ m, v: rand(7, 12), sd });
  }
  let swirl = null;
  if (ak) { swirl = new THREE.Mesh(SWIRL, swirlMat); swirl.position.set(rand(-1.2, 1.2), 0.45, zm); swirl.scale.setScalar(rand(6.6, 7.6)); swirl.renderOrder = 1; g.add(swirl); }
  // girişte iki gevrek; içeridekiler rüzgârüstü kenardan başlar, martı yaklaşınca rüzgârla savrulur
  const sims = [], x = rand(-1.5, 1.5);
  for (const dz of [6, 9.4]) addSimit(x, FLY_Y, z0 - dz, false);
  for (let z = z0 - 16; z > z1 + 8; z -= rand(5.5, 8)) {
    if (ak && Math.abs(z - zm) < 4) continue; // girdabın üstü boş: yön değişimi okunsun
    const sd = flow(z), s = addSimit(clamp(-sd * rand(0.5, 3.4), -LANE + 0.6, LANE - 0.6), FLY_Y, z, goldRoll(0.06));
    s.vx = sd * rand(2.6, 4); s.spin = sd * rand(3, 6); sims.push(s);
  }
  if (difficulty() > 0.8) addRival(z0 - (ak ? rand(20, len / 2 - 12) : rand(26, IMBAT_LEN - 18)), dir * rand(2.2, 3.2), rand(0.4, 0.9), undefined, z0 - 4); // rüzgâraltında bekleyen martı
  imbats.push({ g, z0, z1, dir, streaks, sims, felt: false, sakura: !!city.sakura, kar: !!city.kar, konf: !!city.konfeti, mills, gust: city.mill || ir ? { k: 0.4, to: 0.4, hold: 0, hit: false } : null, zm: ak ? zm : null, swirl, flipped: false, bank, plume, drifts });
  imbatZ = z1 - (city.sakura || city.kar || city.konfeti ? rand(1500, 2000) : ak || ir ? rand(900, 1300) : rand(700, 1100)) * (city.oldK || 1); // kiraz rüzgârı ~0,75-1 km'de bir
  genZ = z1;
}
function updateImbat(dt, gz) {
  let on = 0, gk = 1, jw = 0, jd = 0;
  for (const b of imbats) {
    if (b.jet) { // Rize: uçağın jet rüzgârı (uçak kalkıp gidene kadar güncellenir)
      if (b.z0 < gz - 320 || (!b.jet.plane.visible && b.z1 > gz)) continue;
      const w = ucakTick(b, dt, gz);
      for (const s of b.sims) if (!s.taken && !s.pulled && gz - s.z < 60) { const k2 = jetAt(b.jet, s.x, s.z); if (k2 > 0.02) { s.x = clamp(s.x + b.dir * 4.4 * k2 * dt, -EDGE + 0.4, EDGE - 0.4); s.mesh.position.x = s.x; s.mesh.rotation.z += s.spin * k2 * dt; } } // jetin değdiği simit karşıya savrulur
      if (w > 0.08 && !b.felt && state === 'play') { b.felt = true; sfx.gust(); vibrate(25); }
      if (w > jw) { jw = w; jd = b.dir; }
      continue;
    }
    if (b.z1 > gz + 30 || b.z0 < gz - 260) continue; // geride kaldı ya da henüz uzakta
    let k = 1;
    const u = b.gust;
    if (u) { // değirmen rüzgârı: nefes bitince yenisi (durgunluktan sonra çoğunlukla güçlü nefes), gücü ve süresi rastgele: düz sinüs değil
      if ((u.hold -= dt) <= 0) { const strong = Math.random() < (u.to < 0.9 ? 0.8 : 0.3); u.to = strong ? rand(1.15, 1.55) : rand(0.2, 0.6); u.hold = strong ? rand(0.5, 1.3) : rand(0.3, 0.9); u.hit = strong; }
      u.k = damp(u.k, u.to, u.to > u.k ? 5 : 2.5, dt); k = u.k;
      for (const sl of b.mills) sl.rotation.x -= b.dir * dt * (0.5 + 2.8 * k);
    }
    const pf = b.bank ? x => irProf(b, x) : () => 1; // ırmakta köpük, saz ve simit kıyıya yakınken hızlı, karşıda yavaş akar
    for (const s of b.streaks) { const p = s.m.position; p.x += s.sd * s.v * k * pf(p.x) * dt; if (p.x * s.sd > 17) p.x -= s.sd * 34; p.y = waveAt(p.x, p.z, t) + 0.18; } // dalgaya oturur
    if (b.bank) plumeTick(b, k, gz, dt);
    if (b.sakura && gz < b.z0 + 90 && gz > b.z1 - 10 && Math.random() < dt * 22) steam(-b.dir * rand(4, 12), rand(5, 9), gz - rand(4, 40), b.dir * rand(5, 8) * k, -rand(0.4, 0.9), 0, rand(0.1, 0.17), rand(1.6, 2.4), pick(PETALS)); // kiraz yaprakları rüzgârla şeridi geçer
    if (b.kar && gz < b.z0 + 90 && gz > b.z1 - 10 && Math.random() < dt * 34) steam(-b.dir * rand(4, 12), rand(3, 9), gz - rand(4, 40), b.dir * rand(8, 12) * k, -rand(0.6, 1.2), 0, rand(0.08, 0.14), rand(1.2, 1.8), pick(SNOWFLAKES)); // kar taneleri rüzgârla şeridi yatay geçer
    if (b.konf && gz < b.z0 + 90 && gz > b.z1 - 10 && Math.random() < dt * 30) steam(-b.dir * rand(4, 12), rand(3, 9), gz - rand(4, 40), b.dir * rand(6, 10) * k, -rand(0.5, 1.0), 0, rand(0.1, 0.16), rand(1.4, 2.0), pick(CONFETTI)); // konfeti rüzgârla
    if (b.swirl) { const w = b.swirl; w.rotation.y += b.dir * dt * 2.2; w.position.y = waveAt(w.position.x, w.position.z, t) + 0.24; } // girdap döner, dalgayla kalkıp iner
    for (const s of b.sims) if (!s.taken && !s.pulled && gz - s.z < 30) { s.x = clamp(s.x + s.vx * k * pf(s.x) * dt, -EDGE + 0.4, EDGE - 0.4); s.mesh.position.x = s.x; // rüzgâraltı kenarda durur: şeridin dışına savrulup yakalanamaz olmasın
      s.mesh.rotation.z += s.spin * dt; }
    if (gz <= b.z0 && gz >= b.z1) {
      const fl = b.zm !== null && gz < b.zm; // girdabı geçti: akıntı ters
      on = fl ? -b.dir : b.dir; gk = k * pf(gull.position.x);
      if (!b.felt && state === 'play') { b.felt = true; if (b.swirl || b.bank) sfx.splash(); else sfx.gust(); vibrate(25); if (u) u.hit = false; }
      else if (fl && !b.flipped && state === 'play') { b.flipped = true; sfx.splash(); vibrate([20, 30, 20]); }
      else if (u && u.hit && state === 'play') { u.hit = false; if (b.bank) sfx.splash(); else sfx.gust(); vibrate(15); } // her güçlü nefeste (ırmakta kabarmada) ses ve titreşim
    } else if (u) u.hit = false;
  }
  if (jw > 0) imbatW = damp(imbatW, jd * JET_PUSH * jw, 5, dt); // jet: yelpazeye girince çabuk iter, çıkınca çabuk bırakır
  else imbatW = damp(imbatW, on * IMBAT_PUSH * gk, on ? (gk === 1 ? 3 : 4) : 2, dt);
}
// ırmak: kızıl su ızgarası dalgaya oturur (yalnız yakındayken), saz demetleri akıntıyla karşıya sürüklenir, kıyıdan yeniden çıkar
function plumeTick(b, k, gz, dt) {
  if (b.z1 > gz + 30 || b.z0 < gz - 160) return;
  const pm = b.plume, a = PLUME.attributes.position, arr = a.array, sx = pm.rotation.y ? -1 : 1, px = pm.position.x, pz = pm.position.z;
  for (let i = 0; i < arr.length; i += 3) arr[i + 1] = waveAt(px + sx * PLUME_XZ[i], pz + sx * PLUME_XZ[i + 2], t) + 0.12;
  a.needsUpdate = true;
  for (const d of b.drifts) {
    const p = d.m.position; p.x += b.dir * d.v * k * irProf(b, p.x) * dt; if (p.x * b.dir > 13) p.x = -b.dir * rand(8, 10);
    p.y = waveAt(p.x, p.z, t) + 0.04; d.m.rotation.y += d.spin * dt;
  }
}
// ---------------- buhar / egzoz bulutçukları (Rize) ----------------
// Kule buharı ve uçak egzozu için tek InstancedMesh (tek çizim): yumuşak top kümeleri yükselip büyür, söner. Renk örnek başına
const STEAM_N = 220, steamMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.68, depthWrite: false }), STEAM_N);
steamMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); steamMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(STEAM_N * 3), 3);
steamMesh.frustumCulled = false; steamMesh.count = 0; scene.add(steamMesh);
const steams = [], _so = new THREE.Object3D(), _sc = new THREE.Color();
function steam(x, y, z, vx, vy, vz, size, life, col = 0xffffff) {
  if (steams.length >= STEAM_N) steams.shift();
  steams.push({ x, y, z, vx, vy, vz, s: size, life, max: life, col });
}
function updateSteam(dt) {
  let n = 0;
  for (let i = steams.length - 1; i >= 0; i--) {
    const q = steams[i]; q.life -= dt;
    if (q.life <= 0) { steams.splice(i, 1); continue; }
    const u = 1 - q.life / q.max, d = Math.exp(-1.2 * dt);
    q.vx *= d; q.vz *= d; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
    _so.position.set(q.x, q.y, q.z); _so.rotation.set(q.x, q.z, 0); _so.scale.setScalar(q.s * (0.45 + u * 1.1) * Math.min(1, u * 6) * (1 - u * u));
    _so.updateMatrix(); steamMesh.setMatrixAt(n, _so.matrix); steamMesh.setColorAt(n, _sc.setHex(q.col)); n++;
  }
  steamMesh.count = n; steamMesh.instanceMatrix.needsUpdate = true; steamMesh.instanceColor.needsUpdate = true;
}

// ---------------- kalkan uçak / jet rüzgârı (Rize) ----------------
// İmbat kalıbının Rize hâli (city.ucak): Rize-Artvin Havalimanı denize doldurulmuş. Rüzgârüstü kıyıda (-dir) taş kıyılı dolgu, üstünde apron ve pist (runwayGeo).
// Taksi yolunda uçak kuyruğunu şeride verip açılı bekler. Martı yaklaşınca gaz açar (JET_SPOOL sn önceden): motor ağzı turuncu parlar, egzoz tüter, jet çizgileri
// kuyruktan şeride yelpaze gibi yayılır. Yelpazenin içindeki martı rüzgâraltına (dir) itilir: itiş yelpazenin ortasında ve motora yakın güçlü, kenarda ve uzakta söner
// (jetAt; yelpazenin çizgisi şeridi verevine keser, karşı kenara doğru uzaklaşır). Simitler yelpazenin değdiği yerde karşıya savrulur. Martı kuyruğun hizasına
// gelince frenler bırakılır: uçak pistte hızlanır, pistle hizalanır, kalkar ve denizin üstüne dönerek martının önünde tırmanır; yelpaze onunla gidip söner.
// Ayar: JET_PUSH (en çok itiş), JET_LEN (yelpaze boyu), JET_A (bekleyişteki açı), UCAK_ACC (kalkış ivmesi), imbatZ aralığı. ?ucak → hemen gelir
const UCAK_SOON = QS.has('ucak'), JET_PUSH = 2.8, JET_LEN = 70, JET_A = 0.35, JET_SPOOL = 1.6, UCAK_ACC = 44, UCAK_RISE = 52, PLANE_S = 1.5, JET_EXH = 1.3 * PLANE_S; // PLANE_S: uçağın ölçeği (martının yanında dev görünsün)
const CRUISE_PAD_X = 84; // dolgunun yanındaki yolcu gemisi en az bu kadar açıkta
const _jn = new THREE.Vector3();
function spawnUcak() {
  if (turnAhead(RUNWAY_LEN + 36)) { spawnGap(false); return; } // dolgunun tamamı düzlükte: virajda deniz kıvrılır, düz dolgu kıvrılmaz ve şeridin üstüne binerdi
  const z0 = genZ, dir = pick([-1, 1]), sd = -dir, srcZ = z0 - 66, zEnd = srcZ - 20;
  const g = new THREE.Group(); scene.add(g);
  const padZ = z0 - 4 - RUNWAY_LEN / 2; // dolgunun ortası: pist parçanın başından kalkış ucuna kadar uzanır (önceki parçanın kıyısına taşmaz)
  decor = decor.filter(d => (d.z < padZ + RUNWAY_LEN / 2 + 6 && d.z > padZ - RUNWAY_LEN / 2 - 6 && d.mesh.position.x * sd > 5.5 ? (scene.remove(d.mesh), false) : true)); // dolgunun içine düşen kıyı dekoru
  land = land.filter(l => { // kıyının büyükleri: Kız Kulesi dolguya düşerse kalkar, eğik yolcu gemisi açığa kayar (pruvası piste giriyordu)
    if (l.mesh.position.x * sd < 0 || Math.abs(l.z - padZ) > RUNWAY_LEN / 2 + 90) return true;
    if (Math.abs(l.mesh.position.x) < 50) { if (Math.abs(l.z - padZ) > RUNWAY_LEN / 2 + 14) return true; scene.remove(l.mesh); return false; }
    if (l.crowd) l.mesh.position.x = sd * Math.max(CRUISE_PAD_X, Math.abs(l.mesh.position.x));
    return true;
  });
  const pad = new THREE.Mesh(runwayGeo(), vcMat); pad.position.set(sd * (LANE + 2.6), 0, padZ); if (sd < 0) pad.rotation.y = Math.PI; pad.receiveShadow = true; g.add(pad);
  // uçak: burun (sd·sin a, -cos a) yönünde; kuyruk şeride yakın (LANE+4,5), motorların arkası (src) yelpazenin tepesi
  const a = JET_A, n = { x: sd * Math.sin(a), z: -Math.cos(a) };
  const cx = sd * (LANE + 4.2) + n.x * 6.5 * PLANE_S, cz = srcZ + JET_EXH * n.z; // kuyruk ucu şeride yakın, motorların arkası srcZ'de
  const plane = new THREE.Group(), body = new THREE.Mesh(planeGeo(), vcMat); body.castShadow = true; plane.add(body);
  const glow = new THREE.Mesh(PLANE_GLOW, planeGlowMat); glow.renderOrder = 2; plane.add(glow);
  plane.position.set(cx, 0.55, cz); plane.rotation.order = 'YXZ'; plane.rotation.y = -sd * a; plane.scale.setScalar(PLANE_S); g.add(plane);
  const streaks = [];
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(STREAK, streakMat); m.visible = false; g.add(m); streaks.push({ m, d: rand(2, JET_LEN), l: rand(-1, 1), v: rand(16, 26), sc: rand(0.7, 1.5) }); }
  // girişte iki simit; yelpazenin değeceği yerde rüzgârüstünden başlayan simitler savrulur
  const sims = [], x = rand(-1.5, 1.5);
  for (const dz of [6, 9.4]) addSimit(x, FLY_Y, z0 - dz, false);
  for (let z = z0 - 18; z > zEnd + 4; z -= rand(5, 7.5)) { const s = addSimit(clamp(sd * rand(0.6, 3.2), -LANE + 0.6, LANE - 0.6), FLY_Y, z, goldRoll(0.06)); s.vx = dir; s.spin = dir * rand(3, 6); sims.push(s); }
  if (difficulty() > 0.8) { addRival(srcZ + rand(30, 48), dir * rand(2.2, 3.2), rand(0.4, 0.9), undefined, z0 - 4); if (Math.random() < 0.35) addRival(srcZ + rand(-14, 6), rand(-2.6, 2.6), rand(0.6, 1.2), undefined, z0 - 4); addRival(z0 - rand(4, 10), rand(-2.4, 2.4), rand(0.6, 1.2), undefined, z0 - 2); } // rüzgâraltında bekleyen martı; çoğu kez jetin ardında bir rakip daha; yelpazeden önce girişte bir rakip
  imbats.push({ g, z0, z1: padZ - RUNWAY_LEN / 2, pz0: padZ + RUNWAY_LEN / 2, pz1: padZ - RUNWAY_LEN / 2, dir, streaks, sims, felt: false, mills: [], gust: null, zm: null, swirl: null, flipped: false, bank: null, plume: null, drifts: [],
    jet: { plane, glow, sd, a, x: cx, z: cz, y: 0.55, v: 0, vy: 0, roll: 0, phase: 0, srcZ, zEnd, spool: 0, puffT: 0, hit: false } });
  imbatZ = zEnd - rand(1300, 1700) * (city.oldK || 1); // ~0,65-0,85 km'de bir
  pirateZ = Math.min(pirateZ, padZ - RUNWAY_LEN / 2 - 6); fallsZ = Math.min(fallsZ, padZ - RUNWAY_LEN / 2 - 6); // mavnanın ucu ve kule dolgunun yanına düşmesin: dolgu bitene kadar beklerler
  genZ = zEnd;
}
// Rize: havalimanı dolgusu şeridin bir yanını kaplar; o yanda (dolgunun boyunca) iskele, kule ve simitçi kayığı kurulmaz. Döner: dolgunun yanı (yoksa 0)
const padSide = z => { for (const b of imbats) if (b.jet && z < b.pz0 + 10 && z > b.pz1 - 10) return -b.dir; return 0; };
// yelpazenin (x, z) noktasındaki gücü 0..1: motorların arkasından (src) jet yönünde d kadar, yanına l kadar
function jetAt(j, x, z) {
  if (j.spool < 0.01) return 0;
  const bx = -Math.sin(j.a) * j.sd, bz = Math.cos(j.a); // jet yönü: burnun tersi
  const ex = j.x + bx * JET_EXH, ez = j.z + bz * JET_EXH, dx = x - ex, dz = z - ez, d = dx * bx + dz * bz, l = Math.abs(dx * bz - dz * bx);
  if (d < 0.5 || d > JET_LEN) return 0;
  const w = 1.6 + d * 0.32, smooth = (a, b, v) => { const q = clamp((v - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
  return j.spool * smooth(0.5, 5, d) * (1 - smooth(JET_LEN * 0.5, JET_LEN, d)) * (1 - smooth(w * 0.5, w, l)) * (1 - smooth(1.5, 7, j.y - 0.55)); // havalanınca jet suya değmez
}
// uçak: bekler → gaz (martı JET_SPOOL sn uzaktayken) → martı kuyruğa gelince kalkış koşusu → tırmanış ve denize dönüş. Döner: martıya itiş (0..1, dir yönünde)
function ucakTick(b, dt, gz) {
  const j = b.jet, p = j.plane;
  if (j.phase === 0) {
    const lead = speed * JET_SPOOL;
    j.spool = state === 'play' || state === 'title' ? clamp(1 - (gz - (j.srcZ + 58)) / Math.max(1, lead), 0, 1) : 0;
    j.spool = j.spool * j.spool * (3 - 2 * j.spool);
    if (gz < j.srcZ + 6) { j.phase = 1; if (state === 'play' && Math.abs(gz - j.z) < 140) sfx.jet(); } // frenler bırakıldı
  } else {
    j.spool = 1;
    j.v = Math.min(j.v + UCAK_ACC * dt, 92);
    if (j.phase === 1) { j.a = damp(j.a, 0, 1.2, dt); if (j.v > UCAK_RISE) j.phase = 2; } // pistle hizalanır
    else { j.vy = Math.min(14, j.vy + dt * 14); j.y += j.vy * dt; if (j.y > 6) { j.a = damp(j.a, -0.9, 0.9, dt); j.roll = damp(j.roll, -0.55, 1.6, dt); } } // kalkar; yükselince denize (şeridin çok üstünden) döner
    j.x += j.sd * Math.sin(j.a) * j.v * dt; j.z -= Math.cos(j.a) * j.v * dt;
    if (j.y > 60 || gz - j.z > 600) p.visible = false;
  }
  p.position.set(j.x, j.y, j.z); p.rotation.y = -j.sd * j.a; p.rotation.x = j.phase === 2 ? Math.min(0.28, j.vy * 0.05) : 0; p.rotation.z = j.sd * j.roll;
  planeGlowMat.opacity = Math.max(planeGlowMat.opacity * (1 - dt * 3), 0.15 + 0.75 * j.spool * (0.85 + 0.15 * Math.sin(t * 37)));
  j.glow.scale.set(1, 1, 0.6 + j.spool * 1.2);
  // jet çizgileri yelpaze boyunca akar (dalgaya ya da dolguya oturur); egzoz tüter
  const s = Math.sin(j.a) * j.sd, c = Math.cos(j.a), bx = -s, bz = c, ex = j.x + bx * JET_EXH, ez = j.z + bz * JET_EXH, ry = Math.atan2(-bz, bx), padX = LANE + 2.6;
  for (const q of b.streaks) {
    q.m.visible = j.spool > 0.08 && j.y < 5;
    if (!q.m.visible) continue;
    q.d += q.v * j.spool * dt; if (q.d > JET_LEN) { q.d = rand(1.5, 5); q.l = rand(-1, 1); }
    const w = 1.6 + q.d * 0.32, x = ex + bx * q.d + bz * q.l * w * 0.8, z = ez + bz * q.d - bx * q.l * w * 0.8;
    q.m.position.set(x, x * j.sd > padX ? 0.62 : waveAt(x, z, t) + 0.22, z); q.m.rotation.y = ry;
    q.m.scale.set(q.sc * (1.2 - q.d / JET_LEN) * j.spool, 1, 1.3);
  }
  if (j.spool > 0.25 && j.y < 8 && Math.abs(gz - j.z) < 200 && (j.puffT -= dt) <= 0) {
    j.puffT = rand(0.05, 0.12) / j.spool;
    for (const [lx, ly, lz] of PLANE_EXH) { // yerel → dünya (yalnız y ekseninde dönük)
      const cy = Math.cos(p.rotation.y), sy = Math.sin(p.rotation.y), wx = j.x + (lx * cy + lz * sy) * PLANE_S, wz = j.z + (-lx * sy + lz * cy) * PLANE_S;
      steam(wx, j.y + ly * PLANE_S, wz, bx * 9 * j.spool, rand(0.2, 0.8), bz * 9 * j.spool, rand(0.35, 0.6), rand(0.5, 0.9), 0xd8d4cc);
    }
  }
  return jetAt(j, gull.position.x, gz);
}
// ---------------- korsan teknesi (Antalya) ----------------
// Turist korsan guleti şeridi yandan yavaşça keser; martı vardığında tekne hep aynı yerdedir (xa). Yelkenler ve kıç köşkü engel,
// iki yelken arasındaki boşluk kapı: güvertedeki turistler simit parçalarını tam o boşluğa fırlatır. Ayar: k (kayma hızı), pirateZ aralığı.
// ?pirate → ilk tekne hemen gelir (deneme için)
// Muğla (city.gulet): aynı kalıp, Mavi Yolculuk guleti (cilalı ahşap, beyaz yelken, mavi tente); turistler simiti aynı boşluğa atar. ?gulet → hemen gelir
// Çanakkale (city.feribot): aynı kalıp, Kilitbahir arabalı feribotu (beyaz, mavi bant, güvertede arabalar, açık pruva rampası). Kapı rampa portalıyla
// yolcu salonu arasındaki araba güvertesi (FERRY_GATE/FERRY_GAP); arabaların arasındaki yolcular simidi oraya atar. ?feribot → hemen gelir
// Trabzon (city.dalga): aynı kalıp, kırılan Karadeniz dalgası (WAVE_GATE/WAVE_GAP): iki yanda köpüklü tepe martı boyunun üstüne çıkar, ortada kırılmamış
// alçak sırt kapıdır. Atıcı yok: simit çizgisi kapının geleceği yere iner (ortadaki altın). Tepeden düzensiz serpinti savrulur, kapıdan geçene su sıçrar. ?dalga → hemen gelir
// Rize (city.mavna): aynı kalıp, çay çuvalı yüklü mavna (MAVNA_GATE/MAVNA_GAP): pruvada ve ortada martı boyunu aşan çuval yığınları, kıçta kaptan köşkü engel;
// ön iki yığının arasındaki güverte kapıdır, oradaki iki çay işçisi simidi kapıya atar (arada bir altın). Köşkün önündeki alçak yığının üstünden geçilir. ?mavna → hemen gelir
const PIRATE_SOON = QS.has('pirate'), GULET_SOON = QS.has('gulet'), FERRY_SOON = QS.has('feribot'), DALGA_SOON = QS.has('dalga'), MAVNA_SOON = QS.has('mavna');
let pirates = [], pirateZ = 0;
function spawnPirate() {
  const fe = !!city.feribot, dl = !!city.dalga, mv = !!city.mavna, GATE = dl ? WAVE_GATE : fe ? FERRY_GATE : mv ? MAVNA_GATE : PIRATE_GATE, GAP = dl ? WAVE_GAP : fe ? FERRY_GAP : mv ? MAVNA_GAP : PIRATE_GAP;
  const z0 = genZ, pz = z0 - 40, side = pick([-1, 1]), gapX = sideX(0.9, 1.9), xa = gapX - side * GAP; // kapı kenara yakın: ortada kalan martı kaçmak zorunda
  if (THROW_ON) throwVolleys(z0, 24, false);
  decor = decor.filter(d => (Math.abs(d.z - pz) < 22 && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true)); // kayarken yan teknelerin içinden geçmesin
  const gu = !!city.gulet, { g, throwers } = dl ? makeWave() : fe ? makeCarFerry() : mv ? makeMavna() : makePirateShip(gu);
  // pruva gidiş yönüne (-side) bakar; dalga simetrik, dönmez (yüzü gelen martıya)
  g.rotation.y = dl ? 0 : side * Math.PI / 2; scene.add(g); if (!dl) addShipLights(g, fe ? 'carferry' : mv ? 'mavna' : 'pirate');
  const os = GATE.map(([lz, hl, hb, top]) => {
    const o = { x: xa + side * lz, z: pz, hw: hl, hd: hb, top, kind: dl ? 'dalgaya' : fe ? 'feribota' : mv ? 'mavnaya' : gu ? 'gulete' : 'korsana', passed: false };
    obstacles.push(o); return { o, off: side * lz };
  });
  for (const [i, p] of throwers.entries()) {
    const bt = { g: p.mesh, side, person: p, tray: [{ visible: true }, { visible: true }], z: pz, hand: 0, thrown: 0 };
    boats.push(bt);
    addThrown(bt, gapX + rand(-0.3, 0.3), pz + (i ? -1.6 : 2.2), fe || mv ? i === 1 && goldRoll(0.4) : true); // korsan zengin: yalnız altın atar (atıcı başına bir tane, ekonomi şişmesin); feribot yolcusu simit atar, arada bir altın
  }
  if (dl) for (const dz of [9, 5.5, 0]) addSimit(gapX, FLY_Y, pz + dz, dz === 0, THROW_ON); // kapının geleceği yer: ortada altın
  pirates.push({ g, xa, side, k: rand(0.08, 0.12), z: pz, os, gapX, ph: Math.random() * 6, gulet: gu, ferry: fe, mavna: mv, wave: dl, spT: 0, done: false });
  if (mv && difficulty() > 0.8) addRival(z0 - rand(4, 12), rand(-2.8, 2.8), rand(0.5, 1.2), undefined, z0 - 2); // Rize: mavnanın önünde bir rakip (kapıya hizalanırken dikkat ister)
  pirateZ = pz - (mv ? rand(560, 800) : rand(700, 1000)) * (city.gulet ? city.oldK || 1 : 1);
  genZ = z0 - 58;
}
function updatePirates(gz, dt = 0) {
  for (const p of pirates) {
    const x = p.xa + p.side * Math.max(-40, gz - p.z) * p.k;
    p.g.position.set(x, waveAt(x, p.z, t) - 0.1, p.z); p.g.rotation.x = Math.sin(t * 1.1 + p.ph) * 0.04;
    for (const q of p.os) q.o.x = x + q.off;
    if (p.wave) { waveTick(p, x, gz, dt); continue; }
    if (Math.abs(p.z - gz) < 60) for (const c of p.g.userData.crew) { c.m.position.y = c.y + Math.max(0, Math.sin(t * 6.5 + c.ph)) * 0.35; c.m.rotation.z = Math.sin(t * 3 + c.ph) * 0.1; }
  }
}
// dalga: denizle hafifçe kalkıp iner (kutular yalnız x'te kayar), kırılan tepeden düzensiz aralıklarla serpinti, kapıdan geçince su sıçrar
function waveTick(p, x, gz, dt) {
  p.g.position.y = waveAt(x, p.z, t) * 0.3 - 0.2; p.g.rotation.x = Math.sin(t * 0.9 + p.ph) * 0.03 + Math.sin(t * 2.3 + p.ph * 2) * 0.012; p.g.scale.y = 1 + Math.sin(t * 1.7 + p.ph) * 0.035; // dalga kabarıp iner, öne devrilir gibi salınır (düzensiz)
  if (Math.abs(p.z - gz) > 140) return;
  if ((p.spT -= dt) <= 0) {
    p.spT = rand(0.07, 0.4);
    const px = x + pick([-1, 1]) * rand(2.8, 10.5), py = 7.4 + rand(0, 0.9);
    chunks.emit(tmp2.set(px, py, p.z + rand(-0.2, 0.7)), 5, { speed: 3.4, up: 3.2, life: 0.9, size: 0.15, color: [0xffffff, 0xd8eef2], gravity: 9, spin: 0.3 });
    if (Math.random() < 0.16) puff(px, py, p.z + 0.8, false, 1.6, 0.7, 3.4, 1.5);
  }
  if (!p.done && state === 'play' && gz < p.z) { p.done = true; splash(gull.position.x, p.z + 1.2, 16); sfx.splash(); vibrate(20); }
}
// ---------------- Düden şelalesi (Antalya) ----------------
// Şeridin bir yanında falezden denize dökülen şelale; serpintisi şeridin o yarısına taşar. Serpintiye giren martı yukarı kalkar
// ve şelaleden öte yana itilir. Yükseğe dizilmiş simit kavsine (tepede altın) yalnız serpintiye başından giren yetişir.
// Ayar: FALLS_LIFT (en çok yükselme), FALLS_PUSH (yana itiş), FALLS_LEN (serpinti boyu), fallsZ aralığı. ?duden → ilk şelale hemen gelir
// Muğla (city.diver): aynı kaldırma kalıbı, şelale yerine şeridin yanında demirli sünger dalgıcı teknesi; şeridin o yarısında yükselen kabarcıklar
// martıyı kaldırır (falez yok, yana itiş aynı). ?dalgic → hemen gelir
const FALLS_SOON = QS.has('duden'), DIVER_SOON = QS.has('dalgic');
const FALLS_LIFT = 3, FALLS_PUSH = 1.3, FALLS_LEN = 26;
let falls = [], fallsZ = 0, fallsLift = 0, fallsW = 0;
function spawnFalls() {
  if (city.kule || city.tokyokule) { spawnKule(); return; }
  const z0 = genZ, fz = z0 - 34, zA = fz + FALLS_LEN / 2, zB = fz - FALLS_LEN / 2, dir = pick([-1, 1]);
  if (THROW_ON) throwVolleys(z0, 16, false);
  decor = decor.filter(d => (Math.abs(d.z - fz) < 18 && Math.sign(d.mesh.position.x) === dir && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true)); // falezin içinde tekne kalmasın
  const dv = !!city.diver, g = dv ? makeDiveSite(LANE + 5.4) : makeFalls(); g.position.set(dir * (LANE + 5.4), 0, fz); if (dir < 0) g.rotation.y = Math.PI; scene.add(g);
  for (const dz of [6, 3]) addSimit(dir * 2.2, FLY_Y, zA + dz, false);
  // serpintide martının izleyeceği yol: hızla kalkar, tepede süzülür, çıkışta alçalır; aralıklar düzensiz, tepedeki altın
  const arc = [];
  for (let z = zA - rand(1, 2); z > zB - 6; z -= rand(2.6, 4.4)) {
    const s = zA - z, up = s < FALLS_LEN ? Math.min(1, s / 9) ** 0.7 : Math.max(0, 1 - (s - FALLS_LEN) / 7);
    arc.push(addSimit(dir * clamp(2.2 - s * 0.05 + rand(-0.35, 0.35), 0.6, 3), FLY_Y + FALLS_LIFT * up * rand(0.82, 0.95), z, false));
  }
  const top = arc.reduce((a, b) => (b.y > a.y ? b : a)); scene.remove(top.mesh); simits.splice(simits.indexOf(top), 1); addSimit(top.x, top.y, top.z, true);
  falls.push({ g, z: fz, zA, zB, dir, acc: 0, felt: false, diver: dv, ph: Math.random() * 6 });
  fallsZ = zB - rand(800, 1100) * (city.oldK || 1);
  genZ = zB - 4;
  spawnGap(false, Math.max(36, Math.round(speed * 1.3 + 8))); // şelaleden çıkan martı hâlâ havada: hemen ardından vapur gelirse bacanın/camın içinden geçerdi → önce vapursuz açık su (rakip, uçurtma, yelkenli olabilir)
}
function updateFalls(dt, gz) {
  let on = 0, kl = 0;
  fallsMat.map.offset.y = (fallsMat.map.offset.y + dt * 1.4) % 1;
  for (const f of falls) {
    if (f.kule) { if (gz < f.zA + 260 && gz > f.zB - 80) kl = Math.max(kl, kuleTick(f, dt, gz)); continue; }
    if (Math.abs(f.z - gz) > 110) continue;
    for (const q of f.g.userData.foam) q.m.scale.x = q.m.scale.z = q.s * (1 + Math.sin(t * 3 + q.ph) * 0.12);
    if (f.diver) { // tekne dalgada sallanır; kabarcıklar şeridin o yarısında dipten yükselir (martının boyunu aşar)
      const bt = f.g.userData.boat; bt.position.y = waveAt(f.dir * (LANE + 3.2), f.z, t) - 0.1; bt.rotation.z = Math.sin(t * 1.3 + f.ph) * 0.05; bt.rotation.x = Math.sin(t * 0.9 + f.ph) * 0.03;
      for (f.acc += dt * 80; f.acc > 1; f.acc--) { const u = Math.random(); puff(f.dir * (0.3 + 4.3 * u), rand(0.1, 0.6), rand(f.zB, f.zA), false, rand(-0.3, 0.3), rand(3.5, 6), rand(0.9, 1.8) * (1 - u * 0.3), rand(1.2, 1.8)); }
    } else for (f.acc += dt * 70; f.acc > 1; f.acc--) { const u = Math.random(); puff(f.dir * (0.3 + 7.5 * u * u), rand(0.3, 2) + (1 - u) * rand(0, 4), rand(f.zB, f.zA), false, rand(-0.5, 0.5), rand(1.4, 2.6), rand(3, 5), rand(1.3, 1.9)); } // serpinti şelaleye yakın yoğun, şeride doğru incelir
    if (gz <= f.zA && gz >= f.zB && gull.position.x * f.dir > 0.2) {
      on = f.dir;
      if (!f.felt && state === 'play') { f.felt = true; sfx.splash(); vibrate(20); }
    }
  }
  if (kl > 0) fallsLift = damp(fallsLift, kl, kl > fallsLift ? 7 : 2.6, dt); // kule buharı: hızla tırmanır (kavisler aynı hızla dizildi)
  else fallsLift = damp(fallsLift, on ? FALLS_LIFT : 0, on ? 3 : 2.6, dt); // çıkışta ~0,7 sn'de iner
  fallsW = damp(fallsW, -on * FALLS_PUSH, on ? 3 : 2, dt);
}
// ---------------- çay bardağı kule (Rize) ----------------
// Düden kalıbının yeni hâli (city.kule): şeridin yanında denize doldurulmuş yuvarlak rıhtımda dev çay bardağı (Rize-Artvin Havalimanı kulesi), gövdesi LED noktalı.
// Bardaktaki demli çaydan iki kez sıcak buhar fışkırır; buhar şeridin kule tarafındaki yarısında yükselir, o yarıdan geçen martıyı yukarı kaldırır ve yükseğe dizilmiş
// simit kavislerine taşır (ikincinin tepesinde altın). Zamanlamayı ışıklar söyler: her fışkırmadan önce parlak bir halka bardağın dibinden ağzına tırmanır (KULE_CUE sn);
// halka ağza varınca buhar gelir, fışkırma boyunca halkalar art arda koşar. Fışkırmalar martının konumuna (z) bağlı: hız değişse de kavisler martının kalkacağı yerde durur.
// Buharın dışında kalan düz uçar: öbür yarıda alçak simit çizgisi, arada rakip. Ayar: KULE_LIFT, KULE_CUE / KULE_BURST / KULE_GAP (sn), kuleZ aralığı. ?kule → hemen gelir
// Tokyo (city.tokyokule): aynı kalıpta Tokyo Kulesi (japan.js makeTokyoTower); buhar yerine ışık sütunu: renkli kıvılcımlar kalkar. ?tokyokule → hemen gelir
const TOKYOKULE_SOON = QS.has('tokyokule');
const KULE_SOON = QS.has('kule'), KULE_LIFT = 3.6, KULE_CUE = 1.25, KULE_BURST = 0.95, KULE_GAP = 1.35;
const kuleUp = (s, len) => KULE_LIFT * Math.min(1, s / (len * 0.4)) ** 0.7; // fışkırmanın s. biriminde martının hedef yüksekliği
function spawnKule() {
  const z0 = genZ, m = -z0 / 2, v = spdAt(m) * cityKAt(m); // martının o metredeki beklenen hızı (birim/sn)
  if (turnAhead(18 + v * (KULE_CUE + 2 * KULE_BURST + KULE_GAP) + 30)) { spawnGap(false); return; } // buhar kavisleri virajın içine taşmasın: kule virajdan sonra
  if (zoneNear(z0, Math.max(260, 90 + v * 5))) { spawnGap(false); return; } // uzun yolculuğa denk geldi: yolculuktan sonraya kayar (hızlıyken kule de uzar)
  let dir = pick([-1, 1]);
  const zc1 = z0 - 8, zA1 = zc1 - v * KULE_CUE, zB1 = zA1 - v * KULE_BURST, zA2 = zB1 - v * KULE_GAP, zB2 = zA2 - v * KULE_BURST, zEnd = zB2 - 10;
  const kz = (zA1 + zB2) / 2;
  if ([z0, kz, zEnd].some(z => padSide(z) === dir)) dir = -dir; // kule havalimanı dolgusunun karşı yakasında
  if (THROW_ON) throwVolleys(z0, 16, false);
  decor = decor.filter(d => (d.z < z0 + 10 && d.z > zEnd - 10 && Math.sign(d.mesh.position.x) === dir && Math.abs(d.mesh.position.x) > 6 ? (scene.remove(d.mesh), false) : true)); // rıhtımın çevresi boş
  const tk = !!city.tokyokule, g = tk ? makeTokyoTower() : makeKule(); g.position.set(dir * (LANE + KULE_QR + 1.6), 0, kz); g.rotation.y = rand(0, 6); scene.add(g);
  // kavisler: martı buhar yarısındaysa izleyeceği yükseklik (damp 7 ile hedefe tırmanır, fışkırma bitince 2,6 ile iner): aynı adımlarla önceden yürütülür
  const zs = [[zA1, zB1], [zA2, zB2]], target = z => { for (const [a, b] of zs) if (z <= a && z >= b) return kuleUp(a - z, a - b); return 0; };
  let y = 0, nextZ = zA1 - rand(1, 2), arcs = [];
  for (let z = zc1, step = v / 60; z > zEnd; z -= step) {
    const tg = target(z); y += (tg - y) * (1 - Math.exp(-(tg > y ? 7 : 2.6) / 60));
    if (z <= nextZ) { arcs.push([z, y]); nextZ -= rand(3.2, 4.4); }
  }
  let top = null, sx = dir * rand(1.6, 2.6);
  for (const [z, yy] of arcs) {
    if (yy < 0.35 && z < zB2) break; // ikinci fışkırmadan sonraki iniş: yarı yolda biter
    sx = clamp(sx + rand(-0.35, 0.35), dir > 0 ? 1.1 : -3, dir > 0 ? 3 : -1.1);
    const s = addSimit(sx, FLY_Y + yy * 0.96, z, false);
    if (z < zA2 && z > zB2 - 12 && (!top || yy > top.yy)) top = { s, yy };
  }
  if (top) { scene.remove(top.s.mesh); simits.splice(simits.indexOf(top.s), 1); addSimit(top.s.x, top.s.y, top.s.z, true); } // ikinci kavsin tepesinde altın
  for (let z = zc1 - 4; z > zEnd + 4; z -= rand(5.5, 7.5)) addSimit(-dir * rand(1.4, 2.6), FLY_Y, z, false); // buharsız yarıda alçak çizgi
  if (difficulty() > 0.8) for (const zz of [zA1 + rand(-4, 6), zB1 - rand(4, 14), zB2 + rand(-6, 6)]) addRival(zz, -dir * rand(1.8, 3.2), rand(0.3, 0.7), undefined, z0 - 4); // buharsız yarıda bekleyen rakipler: buhara binen onları aşar
  falls.push({ g, z: kz, zA: zA1, zB: zB2, dir, acc: 0, felt: false, kule: { zc: [zc1, zA2 + v * KULE_CUE], zs, ring: g.userData.ring, mat: g.userData.mat || kuleLedMat, top: g.userData.top || KULE_H, tk, burst: -1, cue: -1, idle: rand(0, 1), puffT: 0 }, ph: Math.random() * 6 });
  fallsZ = zEnd - rand(2300, 2900) * (city.oldK || 1); // ~1,2-1,45 km'de bir
  genZ = zEnd;
  spawnGap(false, Math.max(36, Math.round(speed * 1.3 + 8))); // kalkmış martı inerken vapur gelmesin
}
// kule: ışık halkası ve buhar martının z'sine göre; döner: kaldırma hedefi (buhar yarısındaysa), yoksa 0. Uzaktayken -1
const SPARKS = [0xffd6f0, 0xfff1b8, 0xc8f4ff, 0xffb3c8]; // Tokyo Kulesi ışık sütununun kıvılcımları
function kuleTick(f, dt, gz) {
  const k = f.kule, tex = k.ring.material.map, top = k.top + 0.3, kx = f.g.position.x, kz = f.z;
  let lift = 0, cue = -1, burst = -1;
  const ri = k.zc.findIndex((c, i) => gz <= c && gz > k.zs[i][0]); // işaret: halkası tırmanan fışkırma (yoksa -1)
  if (ri >= 0) cue = (k.zc[ri] - gz) / (k.zc[ri] - k.zs[ri][0]);
  for (const [i, [a, b]] of k.zs.entries()) if (gz <= a && gz >= b) { burst = i; if (gull.position.x * f.dir > 0.2) lift = kuleUp(a - gz, a - b); }
  // halka: tırmanırken tek halka (dipten ağza), fışkırırken art arda koşan halkalar, boşta yavaşça süzülen sönük halka
  if (burst >= 0) { if (k.ring.material.map !== KULE_CHASE_TEX) { k.ring.material.map = KULE_CHASE_TEX; } KULE_CHASE_TEX.repeat.y = 3; KULE_CHASE_TEX.offset.y -= dt * 2.6; }
  else { if (k.ring.material.map !== KULE_RING_TEX) k.ring.material.map = KULE_RING_TEX; const u = cue >= 0 ? cue : (k.idle = (k.idle + dt * 0.35) % 1.4); KULE_RING_TEX.offset.y = 0.5 - u * 1.04 + 0.02; }
  kuleRingMat.opacity = burst >= 0 ? 1 : cue >= 0 ? 0.85 + 0.15 * cue : 0.3;
  k.mat.color.setScalar(burst >= 0 ? 1 : cue >= 0 ? 0.72 + 0.28 * cue : 0.78); // bardak halka tırmanırken gittikçe parlar, fışkırınca tam parlak
  if (burst !== k.burst) { if (burst >= 0 && state === 'play') { if (k.tk) sfx.sling(); else sfx.steam(); vibrate(20); } k.burst = burst; }
  if (cue >= 0 && cue < 0.05 && k.cue !== ri && state === 'play') { k.cue = ri; sfx.chime(); }
  // buhar: fışkırırken bardağın ağzından kalkan kalın sütun ve şeridin kule yarısında sudan yükselen buhar
  if (burst >= 0) for (k.puffT += dt * 34; k.puffT > 1; k.puffT--) { // kare hızından bağımsız: saniyede ~34 kez
    if (k.tk) { for (let i = 0; i < 3; i++) steam(f.dir * rand(0.4, 4.4), rand(0.3, 3.5), gz - rand(-6, 34), rand(-0.2, 0.2), rand(5, 8), 0, rand(0.35, 0.7), rand(0.8, 1.2), pick(SPARKS)); continue; } // Tokyo Kulesi: şeridin kule yarısında renkli ışık kıvılcımları yükselir
    for (let i = 0; i < 2; i++) steam(kx + rand(-2, 2), top + rand(0, 1), kz + rand(-2, 2), -f.dir * rand(0.5, 2.5), rand(4, 7), rand(-1, 1), rand(1.6, 2.6), rand(1.2, 1.8));
    for (let i = 0; i < 2; i++) steam(f.dir * rand(0.4, 4.4), rand(0.3, 2.8), gz - rand(-6, 34), rand(-0.3, 0.3), rand(3.5, 5.5), 0, rand(1.1, 1.9), rand(0.9, 1.3), 0xfff6ec); // şeridin kule yarısında sudan kalkan buhar
  }
  if (burst < 0 && !k.tk && Math.abs(kz - gz) < 160 && (k.idleT = (k.idleT || 0) - dt) <= 0) { k.idleT = rand(0.25, 0.5); steam(kx + rand(-1.5, 1.5), top, kz + rand(-1.5, 1.5), 0, rand(1, 2), 0, rand(0.6, 1), rand(1.2, 2)); } // boşta ince tütsü
  return lift;
}
// ---------------- plaj şemsiyeleri (Antalya) ----------------
// Şeridin yanında kum dili; ön sıradaki renkli şemsiyelerin altındaki turistler simit parçası atar, renk şemsiyeden okunur (iniş yeri halkası yok).
// Atışlar ikişer gelir (iki ayrı renk, şeridin iki yarısına). Üç renk var; art arda iki çiftte mutlaka ortak bir renk olur.
// Aynı rengi çift çift izleyen seri yapar: ikinci çiftten itibaren bonus ve o renkte parıltı. Ayar: BEACH_LEN, beachZ aralığı. ?beach → hemen gelir
// Trabzon (city.horon): aynı kalıp, kum yerine şeridin yanında uzun şenlik teknesi; güvertede kol kola horon halayı. Atıcının başörtüsü ve yeleği izlenecek
// renktir, iki yanındaki oyuncu da aynı renkte (renk blok blok okunur). Halay aksak tartımla tepinir (updateHoron), ucunda kemençeci. ?horon → hemen gelir
const BEACH_SOON = QS.has('beach'), HORON_SOON = QS.has('horon'), NAR_SOON = QS.has('narenciye');
const BEACH_LEN = 80;
let beaches = [], beachZ = 0, beachId = 0, beachRun = { id: -1, pair: -1, c: -1, n: 0 };
function spawnBeach() {
  const hr = !!city.horon, nr = !!city.narenciye, z0 = genZ, bz = z0 - BEACH_LEN / 2, side = pick([-1, 1]), id = ++beachId;
  decor = decor.filter(d => (Math.abs(d.z - bz) < BEACH_LEN / 2 + 6 && d.mesh.position.x * side > 5.5 ? (scene.remove(d.mesh), false) : true)); // kumun (teknenin) üstüne düşen dekor
  const g = new THREE.Group(); scene.add(g);
  const put = (mesh, x, y, z, ry = 0) => { mesh.position.set(side * x, y, z); mesh.rotation.y = ry; mesh.castShadow = true; g.add(mesh); return mesh; };
  const dancers = [];
  if (nr) { // narenciye teknesi (kıçta kaptan köşkü)
    const boat = new THREE.Mesh(narBoatGeo(), vcMat); boat.position.set(side * 9.4, 0, bz); if (side < 0) boat.rotation.y = Math.PI; boat.castShadow = boat.receiveShadow = true; g.add(boat);
  } else if (hr) { // horon teknesi; kıç ucunda (son çiftin ötesinde) oturan kemençeci, kucağında kemençe
    const boat = new THREE.Mesh(horonBoatGeo(), vcMat); boat.position.set(side * 9.4, 0, bz); if (side < 0) boat.rotation.y = Math.PI; boat.castShadow = boat.receiveShadow = true; g.add(boat);
    const zk = bz - HORON_LEN / 2 + 3.4, km = makeKemenceci(); put(km.mesh, 9.4, HORON_DECK, zk, -side * Math.PI / 2);
    put(new THREE.Mesh(KEMENCE, vcMat), 8.95, HORON_DECK + 0.95, zk, -side * Math.PI / 2).rotation.z = side * 0.25;
  } else {
  const sand = makeBeach(BEACH_LEN); sand.position.set(side * 7.4, 0, bz); if (side < 0) sand.rotation.y = Math.PI; g.add(sand);
  // arka sıralar: hasır şemsiye, şezlong, güneşlenen
  for (let z = bz + BEACH_LEN / 2 - 9; z > bz - BEACH_LEN / 2 + 9; z -= rand(4.5, 7)) for (const x of [12.6, 16]) {
    if (Math.random() < 0.25) continue;
    const zz = z + rand(-1, 1);
    put(new THREE.Mesh(umbrellaGeo('straw'), vcMat), x, 0.35, zz);
    for (const dz of Math.random() < 0.6 ? [-0.6, 0.6] : [0.3]) {
      put(new THREE.Mesh(SUNBED, vcMat), x + 0.6, 0.3, zz + dz, side > 0 ? 0 : Math.PI).rotation.y += Math.PI / 2;
      if (Math.random() < 0.6) { const p = makePerson(false, undefined, 'sit'); put(p.mesh, x + 0.6, 0.62, zz + dz, -side * Math.PI / 2); p.mesh.scale.setScalar(0.85); }
    }
  }
  }
  // ön sıra: atış çiftleri
  const pairs = [];
  for (let i = 0, tz = z0 - 14; i < 5; i++, tz -= rand(9.5, 12.5)) {
    const a = (Math.random() * 3) | 0, b = (a + 1 + ((Math.random() * 2) | 0)) % 3, xs = Math.random() < 0.5 ? [rand(-2.8, -0.6), rand(0.6, 2.8)] : [rand(0.6, 2.8), rand(-2.8, -0.6)];
    const opts = [];
    for (const [j, c] of [a, b].entries()) {
      const uz = tz + 3 + j * (hr || nr ? 2.9 : 2.6); // horonda oyuncular iri: iki renk bloğu birbirine girmesin
      if (nr) put(new THREE.Mesh(crateStackGeo(c), vcMat), 9.75, HORON_DECK, uz - 0.2, side > 0 ? 0 : Math.PI);
      else if (!hr) put(new THREE.Mesh(umbrellaGeo(BEACH_COLS[c]), vcMat), 9.8, 0.3, uz - 0.4);
      // şeride ve gelen martıya döner; horonda tam şeride bakar, iki yanında aynı renkte kol kola iki oyuncu
      const p = hr ? makeHoronThrower(c) : nr ? makePerson(true, NAR_LOOKS[c]) : makePerson(true); put(p.mesh, hr || nr ? 8.7 : 8.9, hr || nr ? HORON_DECK : 0.3, uz, -side * (hr || nr ? Math.PI / 2 : Math.PI / 2 - 0.4)); p.mesh.scale.setScalar(nr ? 1.05 : 0.9);
      if (hr) {
        p.mesh.scale.setScalar(1.05); dancers.push({ m: p.mesh, lag: dancers.length * 0.012 });
        for (const dz of [-0.95, 0.95]) { const d = put(new THREE.Mesh(horonDancerGeo(c), vcMat), 8.7, HORON_DECK, uz + dz, -side * Math.PI / 2); d.scale.setScalar(1.08); dancers.push({ m: d, lag: dancers.length * 0.012, c }); }
      }
      const bt = { g: p.mesh, side, person: p, tray: [{ visible: true }, { visible: true }], z: uz, hand: 0, thrown: 0 };
      boats.push(bt);
      for (const dz of [0, 2.4]) {
        addThrown(bt, xs[j] + rand(-0.25, 0.25), tz - dz, false);
        const sm = simits[simits.length - 1]; sm.beach = { id, pair: i, c };
        if (nr) sm.mesh.add(new THREE.Mesh(citrusRingGeo(c), vcMat)); // parçanın çevresinde atıcının renginde kabuk halkası
      }
      opts.push({ c, x: +xs[j].toFixed(2) });
    }
    pairs.push({ z: tz, opts });
  }
  let mendil = null;
  if (hr) { // halay başı: martının ilk vardığı uçtaki oyuncu (en büyük z); dıştaki eli kolundan ayrı, mendil sallar (yerel +x dünyada side·z yönüne bakar)
    const ld = dancers.filter(d => d.c !== undefined).reduce((a, d) => (d.m.position.z > a.m.position.z ? d : a));
    ld.m.geometry = horonDancerGeo(ld.c, side);
    mendil = new THREE.Mesh(MENDIL_ARM, vcMat); mendil.position.set(side * 0.24, 1.6, 0.02); mendil.rotation.order = 'ZYX'; mendil.name = 'mendil'; mendil.castShadow = true; ld.m.add(mendil);
  }
  beaches.push({ g, z: bz, side, id, pairs, dancers: hr ? dancers : null, mendil });
  beachZ = bz - BEACH_LEN / 2 - (hr || nr ? rand(1000, 1400) : rand(800, 1200));
  genZ = z0 - BEACH_LEN;
}
// horon: 7/8'lik aksak tartım (2+2+3 birim): her vuruşta dizler kısa ve sert kırılır, uzun vuruşta omuzlar titrer (titreme),
// dört ölçüde bir halay hep birlikte çöküp kalkar. Oyuncular sırayla çok az gecikir: dalga gibi değil, kol kola tek gövde.
// Her vuruşta diz kırılınca ayak ucunda sekerler (HORON_HOP, uzun vuruşta biraz daha yüksek); halay başı mendili başının üstünde sallar
const HORON_U = 0.105, HORON_BAR = 7, HORON_HOP = 0.2;
function updateHoron(gz) {
  for (const b of beaches) {
    if (!b.dancers || b.z - HORON_LEN / 2 > gz + 40 || b.z + HORON_LEN / 2 < gz - 260) continue;
    for (const d of b.dancers) {
      const tt = t - d.lag, u = tt / HORON_U, bar = Math.floor(u / HORON_BAR), s = u - bar * HORON_BAR, k = s < 2 ? s : s < 4 ? s - 2 : s - 4;
      const dip = Math.exp(-k * 2.6) * (s >= 4 ? 0.2 : 0.12), squat = bar % 4 === 3 ? Math.min(1, s * 0.9, (HORON_BAR - s) * 0.6) * 0.3 : 0;
      const len = s < 4 ? 2 : 3, hop = HORON_HOP * (s >= 4 ? 1.35 : 1) * Math.sin(Math.PI * clamp((k - 0.3) / (len - 0.45), 0, 1)) * (squat ? 0.3 : 1);
      d.m.position.y = HORON_DECK - dip - squat + hop;
      d.m.rotation.x = s >= 4 ? Math.sin(tt * 44) * 0.05 : 0;
    }
    if (b.mendil) b.mendil.rotation.set(0, Math.sin(t * 7.5) * 0.7, -b.side * (0.4 + Math.sin(t * 4.2) * 0.25)); // kol dışa yatık; mendil başın üstünde bir yana bir yana çalkalanır (yüzü hep şeride dönük kalır)
  }
}
// plaj serisi: çiftin ilk yakalanan parçası rengi belirler; bir önceki çiftle aynı renkse seri büyür
function beachCatch(b, m) {
  if (b.id === beachRun.id && b.pair === beachRun.pair) return;
  const n = b.id === beachRun.id && b.pair === beachRun.pair + 1 && b.c === beachRun.c ? beachRun.n + 1 : 1;
  beachRun = { id: b.id, pair: b.pair, c: b.c, n };
  if (n < 2) return;
  points += 12 * n * m;
  sparkle(gull.position, 14 + n * 6, (city.narenciye ? NAR_COLS : BEACH_COLS)[b.c], 4 + n, 0.7, 0.3);
  if (n >= 3) sfx.gold(); vibrate(12 + n * 3);
}
// ---------------- yelken yarışı (İzmir) ----------------
// Körfezde Optimist regatası: küçük yelkenliler şeride arka arkaya dizilir, her biri dörtgen yelkenini bir yana açmıştır.
// Gevrek çizgisi yelkenlerin boş yanından kıvrılarak geçer (slalom); tekneler arası hızla açılır, dönüşe hep yetişilir.
// Çizginin çoğunu toplayan bitişte bonus alır. Tekne yerinde durur (geçilebilirlik denetimi onu sabit engel sayar: fix).
// Ayar: tekne sayısı, aralık (hızın 0,7 sn'si), regattaZ aralığı. ?regatta → hemen gelir
// Muğla (city.cup): Bodrum Cup, aynı slalom; Optimist yerine ahşap gulet yatları (uzun direk, büyük ana yelken, flok: flokun kendi kutusu var). ?bodrumcup → hemen gelir
const REGATTA_SOON = QS.has('regatta'), CUP_SOON = QS.has('bodrumcup');
let regattas = [], regattaZ = 0, beachMiss = 0; // beachMiss: seriyi bozan plaj simidi (deneme sayacı)
function spawnRegatta() {
  const z0 = genZ, d = difficulty(), n = 4 + (d > 2 && Math.random() < 0.6 ? 1 : 0), dz = Math.max(16, spdAt(-z0 / 2) * 0.7);
  const g = new THREE.Group(); scene.add(g);
  const r = { g, z0, z1: 0, total: 0, got: 0, done: false, boats: [] }, gates = [], cup = !!city.cup;
  const cols = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
  let sd = pick([-1, 1]);
  for (let i = 0; i < n; i++) {
    const z = z0 - 22 - i * dz, bx = sd * rand(0.3, 1.5), [ox, hw, oz, hd] = REGATTA_BOX;
    const b = makeRegattaBoat(cols[i % 4], sd, cup); b.position.set(bx, 0, z); g.add(b);
    obstacles.push({ x: bx + sd * ox, z: z + oz, hw, hd, top: FLY_Y + (cup ? 6 : 2), kind: 'yelkene', fix: true, passed: false });
    if (cup) { const [jx, jw, jz, jd] = CUP_JIB; obstacles.push({ x: bx + sd * jx, z: z + jz, hw: jw, hd: jd, top: FLY_Y + 6, kind: 'yelkene', fix: true, passed: false }); } // flok
    r.boats.push({ g: b, s: sd, ph: Math.random() * 6 });
    gates.push({ z: z + oz, x: clamp(bx - sd * rand(1.9, 2.4), -THROW_X, THROW_X) });
    if (Math.random() < 0.8 || i === 0) sd = -sd; // çoğunlukla sırayla iki yana, arada aynı yana iki tekne
  }
  const last = gates[gates.length - 1].z;
  const pathX = z => { // kapılar arasında yumuşak geçiş (kapının hizasında düz: yelkenin yanından düz geçer)
    if (z >= gates[0].z) return gates[0].x;
    for (let i = 1; i < gates.length; i++) if (z >= gates[i].z) { const u = (gates[i - 1].z - z) / (gates[i - 1].z - gates[i].z), h = u * u * (3 - 2 * u); return gates[i - 1].x + (gates[i].x - gates[i - 1].x) * h; }
    return gates[gates.length - 1].x;
  };
  const gi = 1 + ((Math.random() * (n - 1)) | 0); // altın: ortadaki bir kapının hizasında (her yarışta değil)
  let gold = goldRoll(0.5);
  for (let z = z0 - 6; z > last - 8; z -= 3.3) {
    const isG = gold && Math.abs(z - gates[gi].z) < 1.7; if (isG) gold = false;
    const sm = addSimit(pathX(z), FLY_Y, z, isG, THROW_ON); sm.reg = r; r.total++;
  }
  for (const [mz, mx] of [[z0 - 10, 7.6], [last - 6, 7.6]]) for (const sg of [-1, 1]) { const m = new THREE.Mesh(MARK, vcMat); m.position.set(sg * mx, 0, mz); m.castShadow = true; g.add(m); r.boats.push({ g: m, s: 0, ph: Math.random() * 6, mark: true }); }
  r.z1 = last - 4;
  regattas.push(r);
  regattaZ = last - rand(1600, 2100) * (city.oldK || 1); // 0,8-1,05 km (Arda: yeni şeyler daha sık çıksın)
  genZ = last - 12;
}
function updateRegattas(gz) {
  for (const r of regattas) {
    if (r.z1 > gz + 30 || r.z0 < gz - 300) continue;
    for (const b of r.boats) {
      const p = b.g.position; p.y = waveAt(p.x, p.z, t) - (b.mark ? 0.1 : 0.05);
      if (b.mark) { b.g.rotation.z = Math.sin(t * 1.4 + b.ph) * 0.06; continue; }
      b.g.rotation.z = -b.s * (0.05 + Math.sin(t * 1.3 + b.ph) * 0.02 + Math.sin(t * 2.9 + b.ph * 2) * 0.012); // rüzgârla yelken yanına yatar, düzensiz
      b.g.rotation.x = Math.sin(t * 1.7 + b.ph) * 0.03;
    }
    if (!r.done && state === 'play' && gz < r.z1) {
      r.done = true;
      if (r.got >= Math.ceil(r.total * 0.75)) { // yarışı bitirdin: çizginin çoğu
        points += 25 * mult();
        sfx.power(); vibrate(20); flashScore('dolph');
        sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 18, 0xffd23f, 4.5, 0.6);
      }
    }
  }
}
// ---------------- Truva Atı (Çanakkale) ----------------
// "Truva" filminin dev tahta atı salın üstünde şeritte durur (yandan döner, hafif çapraz). Dört bacağı engel (TRUVA_LEGS kutuları, tepesi martının çok üstünde),
// karnı kameranın da üstünde: martı bacakların arasından karnın altından geçer. Simit çizgisi atın boyuna ekseninde bacak çiftlerinin tam ortasından süzülür,
// karnın altında altın simit; bacakların arasından geçene bonus. At yerinde durur (fix: geçilebilirlik denetimi sabit engel sayar). Ayar: horseZ aralığı. ?truva → hemen gelir
const TRUVA_SOON = QS.has('truva');
// truvaCam: 0 → 1 Truva Atının altından geçerken kamera alçalır ve yataylaşır (karın 12,6 m'de; eskiden bacak kutularının üstüne çıkıp gövdenin içine giriyordu)
let horses = [], horseZ = -Infinity, truvaCam = 0;
// Samsun (city.bandirma): aynı kalıp, demirdeki Bandırma Vapuru. Boyu şeridi enine keser (±90°, hafif çapraz); pruva ve kıç istralyası, iki direk ve baca martı
// boyunda engel (BANDIRMA_GATE kutuları, fix), aralarındaki dört boşluk kapı. Ön direkle baca arasındaki güvertede iki tayfa simidi o boşluğa atar, simit çizgisi
// oradan geçer (ortada altın); o boşluktan geçene Truva'daki bonus. Kıçta bayrak dalgalanır, tayfa el sallar. ?bandirma → hemen gelir
const BANDIRMA_SOON = QS.has('bandirma');
function spawnBandirma() {
  const z0 = genZ, hz = z0 - 34, s = pick([-1, 1]), ry = s * Math.PI / 2 + pick([-1, 1]) * rand(0.05, 0.13), c = Math.cos(ry), sn = Math.sin(ry), sl = -c / sn;
  const gapX = sideX(0.8, 1.6), hx = gapX - BANDIRMA_GAP * sn, gz = hz + BANDIRMA_GAP * c;
  decor = decor.filter(d => (Math.abs(d.z - hz) < 14 && Math.abs(d.mesh.position.x) > 6 ? (scene.remove(d.mesh), false) : true)); // gövdenin içinde tekne kalmasın
  const { g, flag, throwers } = makeBandirma(-s); g.position.set(hx, 0, hz); g.rotation.y = ry; scene.add(g); // -s: atıcılar kameraya bakan küpeştede
  for (const [lz, hl, hb, top] of BANDIRMA_GATE) obstacles.push({ x: hx + lz * sn, z: hz + lz * c, hw: hl, hd: hb, top, kind: 'vapura', fix: true, passed: false });
  // simit çizgisi kapı boşluğundan (gövdeye dik) geçer, ortada altın; iki tayfa birer parça atar (Truva'daki dokuz simitle aynı)
  for (const dz of [10, 7.5, 5, -5, -7.5, -10]) addSimit(clamp(gapX + dz * sl, -THROW_X, THROW_X), FLY_Y, gz + dz, false, THROW_ON);
  addSimit(gapX, FLY_Y, gz, true, THROW_ON);
  for (const [i, p] of throwers.entries()) {
    const bt = { g: p.mesh, side: s, person: p, tray: [{ visible: true }, { visible: true }], z: hz, hand: 0, thrown: 0 };
    boats.push(bt);
    const dz = i ? -2.5 : 2.5;
    addThrown(bt, gapX + dz * sl + rand(-0.25, 0.25), gz + dz, false);
  }
  horses.push({ g, z: hz, x: hx, done: false, vapur: true, flag, gapX, c, sn, crew: g.userData.crew, ph: Math.random() * 6 });
  horseZ = hz - rand(1600, 2100);
  genZ = hz - 14;
}
// Mersin (city.kale): aynı kalıp, Kızkalesi. Denizdeki kale şeridin üstünde durur (kaleGeo): ön ve arka sur engel (fix), ortalarındaki kemerli kapılar
// birbirinden kaymış (off): martı ön kapıdan avluya girer, avlunun içinde kayıp arka kapıdan çıkar. Simit çizgisi iki kapıyı birleştirir, avlunun ortasında altın;
// kaleyi baştan sona geçene Truva'daki bonus. Burçlar ve yan surlar şeridin dışında. ?kizkalesi → hemen gelir
const KALE_SOON = QS.has('kizkalesi'), KALE_OFF = KALE_OFF_ALL;
function spawnKale() {
  const z0 = genZ, hz = z0 - 40, off = pick(KALE_OFF), gx = rand(Math.max(-2.2, -2.2 - off), Math.min(2.2, 2.2 - off)), gx2 = gx + off, zf = hz + KALE_HZ, zb = hz - KALE_HZ;
  decor = decor.filter(d => (Math.abs(d.z - hz) < KALE_HZ + 6 && Math.abs(d.mesh.position.x) < 16 ? (scene.remove(d.mesh), false) : true)); // adacığın üstünde tekne kalmasın
  const q = kaleGeo(off), g = new THREE.Group(), walls = [q.front, q.back].map(geo => { const m = new THREE.Mesh(geo, vcMat); m.castShadow = m.receiveShadow = true; g.add(m); return m; });
  const body = new THREE.Mesh(q.body, vcMat); body.castShadow = body.receiveShadow = true; g.add(body); g.position.set(gx, 0, hz); scene.add(g);
  for (const [z, x] of [[zf, gx], [zb, gx2]]) for (const [a, b] of [[-EDGE - 2, x - KALE_GATE + 0.05], [x + KALE_GATE - 0.05, EDGE + 2]])
    obstacles.push({ x: (a + b) / 2, z, hw: (b - a) / 2, hd: KALE_T / 2, top: KALE_TOP + KALE_MERLON, kind: 'kaleye', fix: true, passed: false });
  for (const dz of [21, 17.5, 14, 11]) addSimit(gx, FLY_Y, zf + dz, false);
  for (const u of [0.18, 0.5, 0.82]) addSimit(gx + off * u, FLY_Y, zf - 0.6 - u * (2 * KALE_HZ - 1.2), u === 0.5); // avlunun ortasında altın
  for (const dz of [3.5, 7]) addSimit(gx2, FLY_Y, zb - dz, false);
  horses.push({ g, z: hz, x: gx, kale: true, zf, zb, walls, fade: [1, 1], done: false });
  horseZ = hz - rand(1600, 2100);
  genZ = zb - 12;
  spawnGap(false, Math.max(30, Math.round(speed * 1.1))); // arka kapıdan çıkan martının önüne hemen vapur gelmesin
}
// Osaka (city.yengec): aynı kalıp, dev yengeç tabelası (japan.js crabGeo): salda markasız dev kırmızı yengeç, bacaklarında tabela ampulleri. Sekiz bacağının ucu
// engel (fix), karnı kameranın üstünde: martı bacakların arasından karnın altından geçer, simit çizgisi ortadan; geçene Truva'daki bonus. Kıskaçlar sallanır. ?yengec → hemen gelir
const YENGEC_SOON = QS.has('yengec');
function spawnCrab() {
  const z0 = genZ, hz = z0 - 34, hx = sideX(0.4, 0.9), ry = pick([-1, 1]) * rand(0.15, 0.3), c = Math.cos(ry), sn = Math.sin(ry), tn = Math.tan(ry);
  decor = decor.filter(d => (Math.abs(d.z - hz) < 12 && Math.abs(d.mesh.position.x) > 6 ? (scene.remove(d.mesh), false) : true)); // salın içinde tekne kalmasın
  const g = new THREE.Group(), body = new THREE.Mesh(crabGeo(), vcMat); body.castShadow = true; g.add(body);
  const claws = [1, -1].map(s => { const m = new THREE.Mesh(crabClawGeo(), vcMat); m.position.set(s * CRAB_CLAW[0], CRAB_CLAW[1], CRAB_CLAW[2]); m.scale.x = s; m.castShadow = true; g.add(m); return m; });
  g.position.set(hx, 0, hz); g.rotation.y = ry; scene.add(g);
  for (const [lx, lz] of CRAB_LEGS) obstacles.push({ x: hx + lx * c + lz * sn, z: hz - lx * sn + lz * c, hw: TRUVA_LEG_R, hd: TRUVA_LEG_R, top: TRUVA_TOP, kind: 'yengece', fix: true, passed: false });
  for (let dz = 10; dz >= -10; dz -= 2.5) addSimit(clamp(hx + dz * tn, -THROW_X, THROW_X), FLY_Y, hz + dz, dz === 0, THROW_ON); // karnın altındaki altın
  horses.push({ g, z: hz, x: hx, done: false, claws, ph: Math.random() * 6 });
  horseZ = hz - rand(1600, 2100);
  genZ = hz - 14;
}
// Sapporo (city.buz): aynı kalıp, buz heykeli (japan.js iceArchGeo): yüzen buz kütlesinde dev buz sarayı kapısı. Dört buz sütunu engel (fix), kemer ve saray
// kameranın üstünde: martı sütunların arasından kemerin altından geçer, simit çizgisi ortadan; geçene Truva'daki bonus. ?buz → hemen gelir
const BUZ_SOON = QS.has('buz');
function spawnIce() {
  const z0 = genZ, hz = z0 - 34, hx = sideX(0.4, 0.9), ry = pick([-1, 1]) * rand(0.15, 0.3), c = Math.cos(ry), sn = Math.sin(ry), tn = Math.tan(ry);
  decor = decor.filter(d => (Math.abs(d.z - hz) < 12 && Math.abs(d.mesh.position.x) > 6 ? (scene.remove(d.mesh), false) : true)); // buz kütlesinin içinde tekne kalmasın
  const g = new THREE.Group(), body = new THREE.Mesh(iceArchGeo(), vcMat); body.castShadow = true; g.add(body);
  g.position.set(hx, 0, hz); g.rotation.y = ry; scene.add(g);
  for (const [lx, lz] of ICE_LEGS) obstacles.push({ x: hx + lx * c + lz * sn, z: hz - lx * sn + lz * c, hw: TRUVA_LEG_R, hd: TRUVA_LEG_R, top: TRUVA_TOP, kind: 'buz heykeline', fix: true, passed: false });
  for (let dz = 10; dz >= -10; dz -= 2.5) addSimit(clamp(hx + dz * tn, -THROW_X, THROW_X), FLY_Y, hz + dz, dz === 0, THROW_ON); // kemerin altındaki altın
  horses.push({ g, z: hz, x: hx, done: false, ph: Math.random() * 6 });
  horseZ = hz - rand(1600, 2100);
  genZ = hz - 14;
}
// Venedik (city.ponte): aynı kalıp, taş köprü (italy.js ponteGeo): taş temel adacığında kemerli dükkânlı köprü. Dört ayak engel (fix), köprü gövdesi
// kameranın üstünde: martı ayakların arasından kemerin altından geçer, simit çizgisi ortadan; geçene Truva'daki bonus. ?ponte → hemen gelir
const PONTE_SOON = QS.has('ponte');
function spawnPonte() {
  const z0 = genZ, hz = z0 - 34, hx = sideX(0.4, 0.9), ry = pick([-1, 1]) * rand(0.15, 0.3), c = Math.cos(ry), sn = Math.sin(ry), tn = Math.tan(ry);
  decor = decor.filter(d => (Math.abs(d.z - hz) < 12 && Math.abs(d.mesh.position.x) > 6 ? (scene.remove(d.mesh), false) : true)); // köprünün içinde tekne kalmasın
  const g = new THREE.Group(), body = new THREE.Mesh(ponteGeo(), vcMat); body.castShadow = true; g.add(body);
  g.position.set(hx, 0, hz); g.rotation.y = ry; scene.add(g);
  for (const [lx, lz] of PONTE_LEGS) obstacles.push({ x: hx + lx * c + lz * sn, z: hz - lx * sn + lz * c, hw: TRUVA_LEG_R, hd: TRUVA_LEG_R, top: TRUVA_TOP, kind: 'taş köprüye', fix: true, passed: false });
  for (let dz = 10; dz >= -10; dz -= 2.5) addSimit(clamp(hx + dz * tn, -THROW_X, THROW_X), FLY_Y, hz + dz, dz === 0, THROW_ON); // kemerin altındaki altın
  horses.push({ g, z: hz, x: hx, done: false, ph: Math.random() * 6 });
  horseZ = hz - rand(1600, 2100);
  genZ = hz - 14;
}
// Roma (city.kemer): şeridi eğik kesen su kemeri (italy.js aqueductGeo). Ayaklar AQ_STEP aralıkla, kemerler martının ve kameranın üstünde; bir gözün altında altın. ?kemer → hemen gelir
const KEMER_SOON = QS.has('kemer');
function spawnKemer() {
  const z0 = genZ, hz = z0 - 30, ry = pick([-1, 1]) * rand(0.1, 0.25), c = Math.cos(ry), sn = Math.sin(ry), off = rand(-AQ_STEP / 2, AQ_STEP / 2);
  decor = decor.filter(d => (Math.abs(d.z - hz) < 16 ? (scene.remove(d.mesh), false) : true)); // kemerin içinde tekne kalmasın
  const g = new THREE.Mesh(aqueductGeo(), vcMat); g.position.set(off, 0, hz); g.rotation.y = ry; g.castShadow = true; scene.add(g);
  for (let i = -AQ_N; i <= AQ_N; i++) { const lx = i * AQ_STEP, x = off + lx * c; if (Math.abs(x) < EDGE + 2.5) obstacles.push({ x, z: hz - lx * sn, hw: AQ_R, hd: AQ_R + 0.2, top: AQ_BY + 3, kind: 'su kemerine', fix: true, passed: false }); }
  const gaps = []; for (let i = -AQ_N; i < AQ_N; i++) { const lx = (i + 0.5) * AQ_STEP, x = off + lx * c; if (Math.abs(x) < EDGE - 0.6) gaps.push({ x, z: hz - lx * sn }); }
  const gg = pick(gaps);
  for (let dz = 10; dz >= -10; dz -= 2.5) addSimit(gg.x, FLY_Y, gg.z + dz, dz === 0, THROW_ON); // gözün altındaki altın
  horses.push({ g, z: gg.z, x: gg.x, done: false });
  horseZ = hz - rand(1600, 2100);
  genZ = hz - 14;
}
function spawnHorse() {
  if (city.zones && zoneNear(genZ, 200) && !city.can) { spawnGap(false); return; } // uzun yolculuğa denk geldi: yolculuktan sonraya kayar (çan kulesi kendi boyuna bakar)
  if (city.buz) { spawnIce(); return; }
  if (city.ponte) { spawnPonte(); return; }
  if (city.kemer) { spawnKemer(); return; }
  if (city.can) { spawnCan(); return; }
  if (city.yengec) { spawnCrab(); return; }
  if (city.kale) { spawnKale(); return; }
  if (city.bandirma) { spawnBandirma(); return; }
  const z0 = genZ, hz = z0 - 34, hx = sideX(0.4, 0.9), ry = pick([-1, 1]) * rand(0.22, 0.4), c = Math.cos(ry), sn = Math.sin(ry), tn = Math.tan(ry);
  decor = decor.filter(d => (Math.abs(d.z - hz) < 12 && Math.abs(d.mesh.position.x) > 6 ? (scene.remove(d.mesh), false) : true)); // salın ve tekerleklerin içinde tekne kalmasın
  const g = new THREE.Mesh(truvaGeo(), vcMat); g.position.set(hx, 0, hz); g.rotation.y = ry; g.castShadow = true; scene.add(g);
  for (const [lx, lz] of TRUVA_LEGS) obstacles.push({ x: hx + lx * c + lz * sn, z: hz - lx * sn + lz * c, hw: TRUVA_LEG_R, hd: TRUVA_LEG_R, top: TRUVA_TOP, kind: 'truvaya', fix: true, passed: false });
  for (let dz = 10; dz >= -10; dz -= 2.5) addSimit(clamp(hx + dz * tn, -THROW_X, THROW_X), FLY_Y, hz + dz, dz === 0, THROW_ON); // karnın altındaki altın
  horses.push({ g, z: hz, x: hx, done: false });
  horseZ = hz - rand(1600, 2100);
  genZ = hz - 14;
}
function updateHorses(gz, dt = 1 / 60) {
  for (const h of horses) {
    if (Math.abs(h.z - gz) > 300) continue;
    if (h.kale) { // Kızkalesi yerinde durur; arka kapıdan sağ çıkana bonus. Kamerayla martının arasına giren sur saydamlaşır
      for (const [i, zw] of [h.zf, h.zb].entries()) {
        const on = camera.position.z > zw - 1 && gz < zw + 1 && gz > zw - 16, m = h.walls[i], fm = kaleFadeMats[i];
        h.fade[i] = damp(h.fade[i], on ? 0.22 : 1, on ? 9 : 3, dt);
        if (h.fade[i] < 0.98) { m.material = fm; fm.opacity = h.fade[i]; } else m.material = vcMat;
      }
      if (!h.done && state === 'play' && gz < h.zb - 0.8) { h.done = true; points += 20 * mult(); sfx.power(); vibrate(20); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 16, 0xffd23f, 4, 0.6); }
      continue;
    }
    h.g.position.y = waveAt(h.x, h.z, t) * 0.25 - 0.1; // sal dalgada hafifçe kalkıp iner (yalnız y: bacak kutuları yerinde kalır)
    if (h.vapur && Math.abs(h.z - gz) < 140) { // bayrak düzensiz dalgalanır, tayfa küpeştede zıplayıp el sallar
      h.flag.rotation.x = Math.sin(t * 6.1 + h.ph) * 0.07 + Math.sin(t * 13.7 + h.ph * 2) * 0.03; h.flag.rotation.y = Math.PI / 2 + Math.sin(t * 2.3 + h.ph) * 0.2 + Math.sin(t * 5.9) * 0.07;
      for (const c of h.crew) { c.m.position.y = c.y + Math.max(0, Math.sin(t * 6.5 + c.ph)) * 0.3; c.m.rotation.z = Math.sin(t * 3 + c.ph) * 0.1; }
    }
    if (h.claws && Math.abs(h.z - gz) < 160) for (const [i, m] of h.claws.entries()) { m.rotation.x = -0.2 + Math.sin(t * 2.6 + h.ph + i * 1.9) * 0.28; m.rotation.z = (i ? 1 : -1) * Math.sin(t * 1.7 + h.ph) * 0.12; } // yengeç kıskaçlarını sallar
    if (!h.done && state === 'play' && gz < h.z) {
      h.done = true;
      if (Math.abs(gull.position.x - (h.vapur ? h.gapX : h.x)) < (h.vapur ? 1.6 : 2.2)) { // karnın altından (vapurda tayfanın boşluğundan) geçti
        points += 20 * mult(); sfx.power(); vibrate(20);
        sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 16, 0xffd23f, 4, 0.6);
      }
    }
  }
}
// ---------------- hamsi sürüsü (Trabzon) ----------------
// Şeridin yanında gırgır teknesi ağını uzun bir halkaya çevirmiş; halkanın içinde sürü kaynar. Martı yaklaşınca hamsiler kümeler hâlinde ağdan kaçar:
// her biri zıplayan balık kalıbıyla (fishes, hamsi: true) halkadan şeridin üstünden karşıya kavis çizer, tepe noktası martının geçişine denk gelir (martıya süzülmez).
// Değdiğin hamsi küçük bonus, kombo süresi ve biraz tokluk verir; sürünün HAMSI_FISH kadarını (oran) yakalayana bir kez balık şansı (zıplayan balığın kilitleriyle:
// uçuş başına bir, günde FISH_DAY, ilk FISH_MIN_M'de yok). Yazı yok: parıltı, yükselen "tın", titreşim. Ayar: küme sayısı, hamsiZ aralığı. ?hamsi → hemen gelir
const HAMSI_SOON = QS.has('hamsi'), HAMSI_FISH = 0.6, HAMSI_LEN = 64;
let hamsiSets = [], hamsiZ = -Infinity;
// Osaka (city.takoyaki): aynı kalıp, takoyaki teknesi (japan.js takoBoatGeo). Ağ halkası yerine iç kenarda uzun döküm tava, kaynama yerine buhar;
// martı yaklaşınca takoyaki topları tavadan şeridin üstüne sıçrar. Yakalanan top aynı küçük bonus ve tokluk. ?takoyaki → hemen gelir
const TAKO_SOON = QS.has('takoyaki');
function spawnHamsi() {
  if (city.grotta) { spawnGrotta(); return; }
  if (city.zones && zoneNear(genZ, 200)) { spawnGap(false); return; } // uzun yolculuğa denk geldi: yolculuktan sonraya kayar
  const tako = !!city.takoyaki, z0 = genZ, hz = z0 - HAMSI_LEN / 2, side = pick([-1, 1]), bx = side * (LANE + 9);
  decor = decor.filter(d => (Math.abs(d.z - hz) < HAMSI_LEN / 2 + 6 && d.mesh.position.x * side > 5 ? (scene.remove(d.mesh), false) : true)); // teknenin ve ağın içine düşen dekor
  const boat = new THREE.Mesh(tako ? takoBoatGeo() : girgirGeo(), vcMat); boat.position.set(bx, 0, hz); if (side < 0) boat.rotation.y = Math.PI; boat.castShadow = true; scene.add(boat);
  const set = { boat, z: hz, z0, z1: z0 - HAMSI_LEN, side, ringX: bx + side * (tako ? TAKO_PAN : GIRGIR_RING[0]), tako, n: 0, total: 0, rolled: false, boilT: 0, ph: Math.random() * 6 };
  // kümeler halka boyunca düzensiz; her kümenin tepe noktası şeridin başka bir yerinde: düz uçan birkaçını kapar, kümeden kümeye dümen kıran sürünün çoğunu
  const nc = 3 + (Math.random() < 0.5 ? 1 : 0);
  for (let c = 0; c < nc; c++) {
    const cz = hz + 12 - (24 * (c + rand(0.15, 0.85))) / nc, cax = rand(-2.8, 2.8);
    for (let i = 0, n = 4 + ((Math.random() * 3) | 0); i < n; i++) {
      const ax = clamp(cax + rand(-1, 1), -EDGE + 0.3, EDGE - 0.3), w = 2 * (rand(5.6, 7.4) - side * ax);
      const m = new THREE.Mesh(tako ? takoyakiGeo() : hamsiGeo(), vcMat); m.visible = false; m.scale.setScalar(rand(0.85, 1.05)); scene.add(m);
      fishes.push({ mesh: m, dir: -side, ax, z: cz + rand(-1.3, 1.3), w, T: 0.3 + w * 0.065, lag: rand(-0.08, 0.12), u: -1, done: false, spin: 0, splT: rand(0.4, 1.2), hamsi: set, H: FLY_Y + rand(-0.5, 0.8) });
      set.total++;
    }
  }
  hamsiSets.push(set);
  hamsiZ = z0 - HAMSI_LEN - rand(1700, 2300); // 0,85-1,15 km
  genZ = z0 - HAMSI_LEN;
}
function updateHamsi(dt, gz) {
  for (const s of hamsiSets) {
    if (s.z1 > gz + 40 || s.z0 < gz - 300) continue;
    s.boat.position.y = waveAt(s.boat.position.x, s.z, t) * 0.4 - 0.05; s.boat.rotation.z = Math.sin(t * 1.2 + s.ph) * 0.025;
    if ((s.boilT -= dt) <= 0 && gz - s.z1 > -10) { // halkanın içinde sürü kaynar (düzensiz)
      s.boilT = rand(0.04, 0.18);
      if (s.tako) steam(s.ringX + rand(-1.2, 1.2), 1.9, s.z + rand(-11, 11), 0, rand(0.8, 1.4), 0, rand(0.25, 0.4), rand(0.8, 1.3), 0xf4f0e6); // tavadan buhar
      else splash(s.ringX + rand(-2.4, 2.4), s.z + rand(-12, 12), 3);
    }
  }
}
// hamsi yakalandı: küçük bonus, kombo süresi, biraz tokluk; sürünün HAMSI_FISH oranı yakalanınca bir kez balık şansı (yazısız)
function hamsiCatch(f) {
  const s = f.hamsi; f.u = 2; f.mesh.visible = false; s.n++;
  points += 4 * mult(); if (combo > 0) comboT = comboT0();
  full = Math.min(1, full + 0.04); // altı hamsi bir simit kadar doyurur
  sfx.catch(s.n); vibrate(10); flashScore('dolph');
  sparkle(tmp2.set(f.mesh.position.x, f.mesh.position.y, f.z), 10, 0xcfe3ee, 3, 0.5, 0.3);
  if (!s.rolled && s.n >= Math.ceil(s.total * HAMSI_FISH)) { s.rolled = true; if (!fishRun && dist >= FISH_MIN_M && fishToday() < FISH_DAY && Math.random() < fishCatch * fishK()) catchFish(f, true); }
}
// ---------------- Kordon balonları (İzmir) ----------------
// Kordon'daki balonacı bir demet balonu salar: her balonun ipinde bir gevrek asılı. Balonlar martı gelirken şeride süzülür,
// gevrek tam martının boyunda yakalanır (kapınca balon patlar); geç kalırsan balon gevreğiyle yükselip gider. Demetin hepsini
// patlatana bonus. Ayar: balon sayısı, T (süzülme süresi), balloonZ aralığı. ?balon → hemen gelir
// Muğla (city.marina): aynı balonlar, Kordon yerine Bodrum marinasının beyaz badanalı, mavi korkuluklu, begonvilli rıhtımında
const BALLOON_SOON = QS.has('balon');
let balloonSets = [], balloonZ = 0;
function spawnBalloons() {
  const z0 = genZ, side = pick([-1, 1]), n = 5 + ((Math.random() * 3) | 0), len = 22 + n * 3.8, qz = z0 - len * 0.45;
  decor = decor.filter(d => (Math.abs(d.z - qz) < 14 && d.mesh.position.x * side > 5.5 ? (scene.remove(d.mesh), false) : true)); // rıhtımın içine düşen kıyı dekoru
  const g = new THREE.Group(); scene.add(g);
  const quay = new THREE.Mesh(city.marina ? MARINA : KORDON, vcMat); quay.position.set(side * (LANE + 4.4), 0, qz); if (side < 0) quay.rotation.y = Math.PI; quay.castShadow = quay.receiveShadow = true; g.add(quay);
  const seller = makePerson(false); seller.mesh.position.set(side * (LANE + 5.6), 1.0, qz); seller.mesh.rotation.y = -side * Math.PI / 2; g.add(seller.mesh);
  const set = { g, side, z: qz, z1: z0 - len, n, got: 0, done: false, list: [] };
  let x = rand(-2, 2), z = z0 - 20;
  for (let i = 0; i < n; i++) {
    const s = addSimit(x, FLY_Y, z, i === n - 1 && goldRoll(0.3));
    const p0 = new THREE.Vector3(side * (LANE + 5.3) + rand(-0.7, 0.7), rand(3.2, 4.6), qz + rand(-0.9, 0.9));
    const c = (Math.random() * BALLOONS.length) | 0, m = new THREE.Mesh(BALLOONS[c], vcMat); m.position.copy(p0); g.add(m);
    s.mesh.position.copy(p0);
    s.bal = { u: -1, T: rand(1.9, 2.5), p0, cx: x, cz: z, m, c, set, popped: false, ph: Math.random() * 6, f1: rand(1.5, 2.3), f2: rand(3.1, 4.4), vx: rand(-0.6, 0.6) };
    set.list.push(s);
    z -= rand(3.4, 4.4); x = clamp(x + rand(-2.2, 2.2), -THROW_X, THROW_X);
  }
  if (difficulty() > 0.8) addRival(z0 - rand(18, len - 8), -side * rand(1.5, 3), rand(0.4, 0.9), undefined, z0 - 4); // balonların arasında bir rakip (rivalClear gevrek yolundan uzak tutar)
  balloonSets.push(set);
  balloonZ = z0 - len - rand(1400, 1900); // 0,7-0,95 km
  genZ = z0 - len;
}
function updateBalloons(dt, gz) {
  for (const set of balloonSets) {
    if (set.z1 > gz + 40 || set.z < gz - 320) continue;
    for (const s of set.list) {
      const b = s.bal;
      if (b.popped) continue;
      if (s.taken || s.pulled) { // gevreği kaptı (ya da mıknatıs çekti): balon patlar
        b.popped = true; set.g.remove(b.m); set.got++;
        if (state === 'play') {
          sparkle(tmp2.set(b.m.position.x, b.m.position.y + 1.5, b.m.position.z), 12, BALLOON_COLS[b.c], 4, 0.45, 0.3); sfx.click();
          if (set.got === set.n && !set.done) { // demetin hepsi
            set.done = true; points += 20 * mult();
            sfx.power(); vibrate(18); flashScore('dolph');
            chunks.emit(gull.position, 16, { speed: 5, life: 0.9, size: 0.12, color: BALLOON_COLS, gravity: 6 });
          }
        }
        continue;
      }
      let x, y, z;
      if (b.u < 0) { // demette: rıhtımda sallanır
        const w = Math.sin(t * b.f1 + b.ph) * 0.12 + Math.sin(t * b.f2 + b.ph) * 0.05;
        x = b.p0.x + w; y = b.p0.y + w * 0.5; z = b.p0.z;
        if (gz - b.cz < speed * b.T && (state === 'play' || state === 'title')) b.u = 0;
      } else {
        b.u += dt / b.T;
        const u = Math.min(1, b.u), h = 1 - (1 - u) * (1 - u), wob = (Math.sin(t * b.f1 + b.ph) * 0.3 + Math.sin(t * b.f2 + b.ph * 2) * 0.12) * (1 - u); // salınım yakalama anında söner
        x = b.p0.x + (b.cx - b.p0.x) * h + wob; z = b.p0.z + (b.cz - b.p0.z) * h;
        y = b.p0.y + (FLY_Y - b.p0.y) * (1 - (1 - u) ** 3);
        if (b.u > 1) { const k = b.u - 1; x = b.cx + b.vx * k * b.T; y = FLY_Y + k * b.T * 1.6 + (k * b.T) ** 2 * 0.5; } // kaçırılan balon gevreğiyle yükselir
        s.x = x; s.y = y; s.z = z;
        if (y > 40) { b.popped = true; set.g.remove(b.m); s.taken = true; scene.remove(s.mesh); continue; }
      }
      b.m.position.set(x, y, z); s.mesh.position.set(x, y, z); s.mesh.rotation.y += dt * 1.5;
    }
  }
}
// ---------------- flamingo sürüsü (İzmir, Kuş Cenneti) ----------------
// Şeridin iki yanına yayılmış sığlıkta pembe sürü durur; martı yaklaşınca sırayla havalanır, martının yolundan dışa ve yukarı kaçar.
// Havalanan flamingonun yanından (aynı boyda) geçen bonus alır, kombo süresi tazelenir; çarpmak yok. Gevrek çizgisi sürünün
// içinden geçer. Ayar: kuş sayısı, kalkış öne alma (lead), flamingoZ aralığı. ?flamingo → hemen gelir
// Samsun (city.delta): aynı kalıp, Kızılırmak deltası. Sığlık yerine sazlık öbekleri; sürü leylek (beyaz, kara uçuş tüyü, uzun kırmızı gaga) ve gri balıkçıl.
// Leylek kalkınca birkaç kez çırpar, sonra kanatlarını açıp süzülür (çırpma ve süzülme süreleri rastgele); balıkçıl ağır ve derin çırpar. Bonus flamingodaki gibi. ?delta → hemen gelir
const FLAMINGO_SOON = QS.has('flamingo'), DELTA_SOON = QS.has('delta');
// Kyoto (city.geyik): aynı kalıp, Nara geyikleri. Kumsal adacıklarda geyik sürüsü otlar; martı yaklaşınca geyik başını eğip selam verir.
// Selam verirken yanından geçen bonus alır (flamingodaki gibi), kombo süresi tazelenir; çarpmak yok. ?geyik → hemen gelir
const GEYIK_SOON = QS.has('geyik');
let flamFlocks = [], flamingoZ = 0;
function spawnFlamingos() {
  if (city.zones && zoneNear(genZ, 200)) { spawnGap(false); return; } // uzun yolculuğa denk geldi: yolculuktan sonraya kayar
  if (city.geyik) { spawnDeer(); return; }
  const dl = !!city.delta, z0 = genZ, len = 64, fz = z0 - len / 2;
  decor = decor.filter(d => (Math.abs(d.z - fz) < len / 2 + 6 && Math.abs(d.mesh.position.x) > 5.5 ? (scene.remove(d.mesh), false) : true));
  const g = new THREE.Group(); scene.add(g);
  for (const [sx, dz, w, l] of [[-1, rand(-8, 8), rand(6, 8), rand(14, 20)], [1, rand(-8, 8), rand(6, 8), rand(14, 20)], [pick([-1, 1]) * rand(0, 2), rand(-10, 10), rand(3, 4.5), rand(9, 13)]]) {
    const side = Math.abs(sx) === 1, m = new THREE.Mesh(dl ? reedbedGeo(side ? 0 : 1) : shoalGeo(), vcMat); m.position.set(sx * (side ? rand(8, 10) : 1), 0, fz + dz);
    if (dl) { m.rotation.y = rand(-0.4, 0.4) + (Math.random() < 0.5 ? Math.PI : 0); m.scale.setScalar(rand(0.9, 1.15)); } else m.scale.set(w, 1, l); // sazlık ölçeklenmez: kamışlar yamulmasın
    m.receiveShadow = true; g.add(m);
  }
  const pts = []; let x = rand(-1.5, 1.5);
  for (let z = z0 - 6; z > z0 - len + 4; z -= 3.4) { const sm = addSimit(x, FLY_Y, z, false, THROW_ON); pts.push([x, z]); x = clamp(x + rand(-1.4, 1.4), -THROW_X, THROW_X); }
  const pathAt = z => (pts.reduce((a, b) => (Math.abs(b[1] - z) < Math.abs(a[1] - z) ? b : a))[0]);
  const birds = [], nb = 15 + ((Math.random() * 6) | 0);
  for (let i = 0; i < nb; i++) {
    const z = z0 - rand(8, len - 6), near = i < nb * 0.55, bx = near ? rand(-LANE + 0.4, LANE - 0.4) : pick([-1, 1]) * rand(LANE + 0.5, 12);
    const bg = new THREE.Group(); bg.position.set(bx, 0, z); bg.rotation.y = rand(-0.8, 0.8) + (Math.random() < 0.4 ? Math.PI : 0);
    const sp = dl ? (Math.random() < 0.3 ? 1 : 0) : -1, set = dl ? deltaBird(sp) : null; // tür: 0 leylek, 1 gri balıkçıl, -1 flamingo
    const body = new THREE.Mesh(dl ? set.stand : FLAMINGO, vcMat); body.castShadow = true; bg.add(body);
    const wings = [0, 1].map(j => { const w = new THREE.Mesh(dl ? set.wing[j] : flamingoWing(j), vcMat); w.position.set(j ? 0.18 : -0.18, 0.12, 0); w.visible = false; bg.add(w); return w; });
    bg.scale.setScalar(rand(0.9, 1.08)); g.add(bg);
    const away = Math.sign(bx - pathAt(z)) || pick([-1, 1]);
    birds.push({ g: bg, body, wings, z, u: -1, lead: rand(0.35, 0.75), vx: away * rand(2.4, 4.4), vy: sp === 0 ? rand(1.7, 2.5) : rand(2.4, 3.4), vz: -rand(3, 6), f: sp === 1 ? rand(4.6, 5.6) : sp === 0 ? rand(6, 7.5) : rand(7, 9.5), ph: Math.random() * 6, got: false, rz: 0,
      sp, fly: dl ? set.fly : FLAMINGO_FLY, flap: true, fT: rand(0.6, 1.2), fa: 1 });
  }
  flamFlocks.push({ g, z0, z1: z0 - len, birds, n: 0, delta: dl });
  flamingoZ = z0 - len - rand(1900, 2500); // 0,95-1,25 km
  genZ = z0 - len;
}
function updateFlamingos(dt, gz) {
  const gp = gull.position;
  for (const fl of flamFlocks) {
    if (fl.z1 > gz + 30 || fl.z0 < gz - 300) continue;
    if (fl.deer) { deerTick(fl, dt, gz); continue; }
    for (const b of fl.birds) {
      const p = b.g.position;
      if (b.u < 0) { // ayakta: düzensiz baş sallama, ara sıra yana dönme
        p.y = waveAt(p.x, p.z, t) * 0.4; b.body.rotation.x = Math.max(0, Math.sin(t * 0.7 + b.ph) + Math.sin(t * 1.9 + b.ph * 3) * 0.6 - 0.9) * 0.5;
        if (gz - b.z < speed * b.lead && (state === 'play' || state === 'title')) {
          b.u = 0; b.body.geometry = b.fly; b.body.rotation.x = 0; b.body.position.y = 2.2; for (const w of b.wings) { w.visible = true; w.position.y = 2.32; }
          b.g.rotation.y = Math.atan2(-b.vx, -b.vz); splash(p.x, p.z, 5);
        }
        continue;
      }
      if (b.u > 6) { b.g.visible = false; continue; }
      b.u += dt;
      const k = Math.min(1, b.u * 1.6); // kalkışta ivmelenir
      p.x += b.vx * k * dt; p.z += b.vz * k * dt; p.y += b.vy * k * dt;
      b.body.rotation.x = 0.25 * (1 - b.u / 6);
      let fl1;
      if (b.sp === 0) { // leylek: birkaç çırpış, sonra kanatlar açık süzülür; süreler rastgele
        if ((b.fT -= dt) <= 0) { b.flap = !b.flap; b.fT = b.flap ? rand(0.45, 1.0) : rand(0.6, 1.6); }
        b.fa = damp(b.fa, b.flap ? 1 : 0, 7, dt);
        fl1 = Math.sin(t * b.f + b.ph) * 0.7 * b.fa + (1 - b.fa) * (0.1 + Math.sin(t * 1.3 + b.ph) * 0.04);
      } else if (b.sp === 1) fl1 = Math.sin(t * b.f + b.ph) * 0.9 + Math.sin(t * b.f * 0.5 + b.ph * 2) * 0.12; // balıkçıl: ağır, derin çırpış
      else fl1 = Math.sin(t * b.f + b.ph) * 0.75 + Math.sin(t * b.f * 1.9 + b.ph) * 0.15;
      b.wings[0].rotation.z = -fl1; b.wings[1].rotation.z = fl1;
      // martı havalanan flamingonun yanından aynı boyda geçti mi (kare atlasa da kaçmaz)
      const wy = p.y + 2.2, rz = gz - p.z, crossed = b.rz > 0 && rz <= 0; b.rz = rz;
      if (!b.got && state === 'play' && Math.abs(gp.x - p.x) < 3.2 && Math.abs(gp.y - wy) < 2.2 && (crossed || Math.abs(rz) < 1.2)) {
        b.got = true; fl.n++;
        points += 5 * mult();
        if (combo > 0) comboT = comboT0();
        if (fl.n === 1) sfx.near();
        vibrate(10); flashScore('dolph');
        flats.emit(tmp2.set(p.x, wy, p.z), 8, { speed: 3, life: 1.1, size: 0.3, color: fl.delta ? (b.sp ? [0xb8bec4, 0x8f969e, 0xffffff] : [0xffffff, 0xf2f0ea, 0x2a2a2e]) : [0xf7a1b5, 0xec7c9b, 0xffffff], gravity: 1.5, drag: 2.4, flutter: 5 });
      }
    }
  }
}
// Nara geyikleri (Kyoto): flamingo sürüsünün yerinde, kumsal adacıklarda. Şeridin içindekiler gelen martıya dönük durur
function spawnDeer() {
  const z0 = genZ, len = 64, fz = z0 - len / 2;
  decor = decor.filter(d => (Math.abs(d.z - fz) < len / 2 + 6 && Math.abs(d.mesh.position.x) > 5.5 ? (scene.remove(d.mesh), false) : true));
  const g = new THREE.Group(); scene.add(g);
  for (const [sx, dz, w, l] of [[-1, rand(-8, 8), rand(6, 8), rand(14, 20)], [1, rand(-8, 8), rand(6, 8), rand(14, 20)]]) {
    const m = new THREE.Mesh(shoalGeo(), vcMat); m.position.set(sx * rand(8, 10), 0, fz + dz); m.scale.set(w, 1, l); m.receiveShadow = true; g.add(m);
  }
  const pts = []; let x = rand(-1.5, 1.5);
  for (let z = z0 - 6; z > z0 - len + 4; z -= 3.4) { addSimit(x, FLY_Y, z, false, THROW_ON); pts.push([x, z]); x = clamp(x + rand(-1.4, 1.4), -THROW_X, THROW_X); }
  const deer = [], nd = 10 + ((Math.random() * 4) | 0);
  for (let i = 0; i < nd; i++) {
    const z = z0 - rand(8, len - 6), near = i < nd * 0.6, bx = near ? rand(-LANE + 0.6, LANE - 0.6) : pick([-1, 1]) * rand(LANE + 1.5, 11);
    const dg = new THREE.Group(); dg.position.set(bx, 0.1, z); dg.rotation.y = near ? Math.PI + rand(-0.6, 0.6) : rand(0, 6);
    if (near) { const s = new THREE.Mesh(shoalGeo(), vcMat); s.scale.set(rand(2.2, 2.8), 1, rand(2.8, 3.4)); s.position.set(bx, 0, z); s.receiveShadow = true; g.add(s); } // geyiğin kumsalı
    const body = new THREE.Mesh(deerGeo(), vcMat); body.castShadow = true; dg.add(body);
    const head = new THREE.Mesh(deerHeadGeo(), vcMat); head.position.set(0, DEER_NECK.y, DEER_NECK.z); head.castShadow = true; dg.add(head);
    dg.scale.setScalar(rand(1.15, 1.35)); g.add(dg);
    deer.push({ g: dg, head, z, u: -1, lead: rand(0.4, 0.7), ph: Math.random() * 6, got: false, rz: 0 });
  }
  flamFlocks.push({ g, z0, z1: z0 - len, birds: deer, n: 0, deer: true });
  flamingoZ = z0 - len - rand(2300, 2900); // 1,15-1,45 km
  genZ = z0 - len;
}
const DEER_BOW = 1.3; // selamın süresi (sn): eğilir, bekler, kalkar
function deerTick(fl, dt, gz) {
  const gp = gull.position;
  for (const b of fl.birds) {
    const p = b.g.position;
    if (b.u < 0) { // otlar: baş ara sıra yere iner
      b.head.rotation.x = -Math.max(0, Math.sin(t * 0.6 + b.ph) + Math.sin(t * 1.7 + b.ph * 3) * 0.5 - 0.6) * 0.9;
      if (gz - b.z < speed * b.lead && (state === 'play' || state === 'title')) b.u = 0;
      continue;
    }
    if (b.u > DEER_BOW + 0.5) continue;
    b.u += dt;
    const k = Math.sin(Math.PI * clamp(b.u / DEER_BOW, 0, 1)); // selam: baş öne eğilir, gövde hafif öne yatar
    b.head.rotation.x = -1.05 * k; b.g.rotation.x = 0.12 * k;
    const wy = p.y + 2.2, rz = gz - p.z, crossed = b.rz > 0 && rz <= 0; b.rz = rz;
    if (!b.got && b.u < DEER_BOW && state === 'play' && Math.abs(gp.x - p.x) < 3.2 && (crossed || Math.abs(rz) < 1.2)) {
      b.got = true; fl.n++;
      points += 5 * mult();
      if (combo > 0) comboT = comboT0();
      if (fl.n === 1) sfx.near();
      vibrate(10); flashScore('dolph');
      flats.emit(tmp2.set(p.x, wy, p.z), 8, { speed: 3, life: 1.1, size: 0.3, color: [0xffc4d6, 0xffd8e4, 0xffffff], gravity: 1.5, drag: 2.4, flutter: 5 });
    }
  }
}
// ---------------- Caretta caretta (Muğla, Dalyan) ----------------
// Şeritte sırtında simit taşıyan deniz kaplumbağaları yüzer; simit kabukta, su yüzünde durur (martının boyuna yetişmez). Martı yaklaşınca kaplumbağa başını
// kaldırıp simidi havaya fırlatır: simit ancak o an martının boyuna çıkar. Sıra yavaşça yana kayar (her kaplumbağa kendi yönüne yüzer), martı vardığında
// fırlatma noktası sabittir (xa). Hepsini kapan bonus alır; simidi fırlatan kaplumbağa sonra dalar. Yanlarda süs kaplumbağaları yüzer. Ayar: n, TURTLE_POP
// (fırlatma süresi, sn), kx (kayma), turtleZ aralığı. ?caretta → hemen gelir
const TURTLE_SOON = QS.has('caretta'), TURTLE_POP = 0.55, TURTLE_WL = 0.42;
let turtleSets = [], turtleZ = 0;
function makeTurtleMesh() {
  const g = new THREE.Group(), b = new THREE.Mesh(turtleGeo(), vcMat); b.castShadow = true; g.add(b);
  const fl = [-1, 1].map(s => { const f = new THREE.Mesh(TURTLE_FLIP, vcMat); f.position.set(s * 0.55, 0, -0.45); f.scale.x = s; g.add(f); return f; });
  g.userData.fl = fl; return g;
}
function spawnTurtles() {
  const z0 = genZ, n = 6 + ((Math.random() * 2) | 0), len = 16 + n * 6;
  const g = new THREE.Group(); scene.add(g);
  const set = { g, z0, z1: z0 - len, n, got: 0, done: false, list: [], deco: [] };
  let x = rand(-2, 2), z = z0 - 10;
  for (let i = 0; i < n; i++, z -= rand(4.8, 6)) {
    const m = makeTurtleMesh(); m.rotation.y = rand(-0.5, 0.5); g.add(m);
    const s = addSimit(x, TURTLE_WL, z, i === n - 1 && goldRoll(0.5));
    s.tur = { m, xa: x, z, kx: pick([-1, 1]) * rand(0.015, 0.035), u: -1, ph: Math.random() * 6, set };
    set.list.push(s);
    x = clamp(x + rand(-1.9, 1.9), -THROW_X, THROW_X);
  }
  for (let i = 0; i < 4; i++) { const m = makeTurtleMesh(), sd = i % 2 ? 1 : -1; m.position.set(sd * rand(LANE + 0.8, LANE + 4), 0, z0 - rand(6, len - 6)); m.rotation.y = rand(-0.4, 0.4); m.scale.setScalar(rand(0.7, 1)); g.add(m); set.deco.push({ m, ph: Math.random() * 6, v: rand(0.3, 0.7) }); }
  turtleSets.push(set);
  turtleZ = z0 - len - rand(1300, 1700); // 0,65-0,85 km
  genZ = z0 - len;
}
function updateTurtles(dt, gz) {
  for (const set of turtleSets) {
    if (set.z1 > gz + 40 || set.z0 < gz - 300) continue;
    for (const d of set.deco) { const p = d.m.position; p.z -= d.v * dt; p.y = waveAt(p.x, p.z, t) - 0.12; for (const [j, f] of d.m.userData.fl.entries()) f.rotation.y = (j ? 1 : -1) * Math.sin(t * 2.2 + d.ph) * 0.5; }
    for (const s of set.list) {
      const tu = s.tur, m = tu.m;
      if (tu.u < 0) { // kabukta: sıra yavaşça kayar, simit kabukla birlikte dalgada
        const x = tu.xa + tu.kx * Math.max(0, gz - tu.z), wy = waveAt(x, tu.z, t);
        m.position.set(x, wy - 0.1, tu.z); m.rotation.x = 0;
        if (!s.taken) { s.x = x; s.y = wy + TURTLE_WL; s.mesh.position.set(x, s.y, tu.z); }
        if (gz - tu.z < speed * TURTLE_POP && (state === 'play' || state === 'title')) { tu.u = 0; tu.x0 = x; if (!s.taken && state === 'play') sfx.click(); flats.emit(tmp2.set(x, wy, tu.z), 6, { speed: 2.5, life: 0.6, size: 0.25, color: [0xffffff, 0xd8f2f4], gravity: 4, drag: 2 }); }
      } else {
        tu.u += dt / TURTLE_POP;
        const u = tu.u, x = tu.x0, wy = waveAt(x, tu.z, t);
        if (!s.taken) { // fırlatılan simit: hızla martının boyuna çıkar, tepede kısa durur, sonra suya düşer
          s.x = tu.xa + (x - tu.xa) * Math.max(0, 1 - u);
          s.y = u < 1 ? TURTLE_WL + (FLY_Y - TURTLE_WL) * (1 - (1 - u) * (1 - u)) : u < 1.5 ? FLY_Y : FLY_Y - ((u - 1.5) * TURTLE_POP) ** 2 * 18;
          s.mesh.position.set(s.x, s.y, tu.z); s.mesh.rotation.y += dt * 6;
          if (s.y < 0) { s.taken = true; scene.remove(s.mesh); flats.emit(tmp2.set(s.x, 0.2, tu.z), 5, { speed: 2, life: 0.5, size: 0.2, color: [0xffffff], gravity: 4, drag: 2 }); }
        }
        m.position.set(x, wy - 0.1 - Math.max(0, u - 1.2) * 0.9, tu.z); // fırlattıktan sonra dalar
        m.rotation.x = u < 1 ? -0.35 * Math.sin(Math.PI * u) : Math.min(0.5, (u - 1) * 0.6);
        m.visible = m.position.y > -1.6;
      }
      for (const [j, f] of m.userData.fl.entries()) f.rotation.y = (j ? 1 : -1) * Math.sin(t * 2.6 + tu.ph) * 0.55;
    }
    if (!set.done && state === 'play' && gz < set.z1) {
      set.done = true;
      const got = set.list.filter(s => s.taken && s.y > 2).length;
      if (got >= set.n) { points += 22 * mult(); sfx.power(); vibrate(18); flashScore('dolph'); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.4, gull.position.z), 16, 0x7fd36a, 4, 0.6); }
    }
  }
}
// ---------------- Ölüdeniz yamaç paraşütü (Muğla) ----------------
// Babadağ'dan süzülen tandem paraşüt şeridi çapraz keser ve alçalır: kanat martının üstünde, koşumdaki pilot ve yolcu martının boyunda (engel kutusu).
// Konum martının uzaklığına bağlı (paraşüt teknesi kalıbı): martı vardığında hep aynı yerde (rx), kutu orada sabit. Öndeki yolcu geldiği yana simit atar.
// Gökte birkaç uzak paraşüt süs olarak döner. Ayar: k (yana kayma / m), ky (alçalma / m), gliderZ aralığı. ?yamac → hemen gelir
const GLIDER_SOON = QS.has('yamac');
let gliders = [], gliderZ = 0;
function makeGliderMesh(ci) {
  const g = new THREE.Group(), w = new THREE.Mesh(gliderGeo(ci), vcMat); w.castShadow = true; g.add(w);
  return g;
}
function spawnGlider() {
  const z0 = genZ, pz = z0 - 34, side = pick([-1, 1]), rx = rand(-2.2, 2.2), k = rand(0.1, 0.14), ky = rand(0.08, 0.11);
  if (THROW_ON) throwVolleys(z0, 16, false);
  decor = decor.filter(d => (Math.abs(d.z - pz) < 24 && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true));
  const g = new THREE.Group(); scene.add(g);
  const gl = makeGliderMesh((Math.random() * 4) | 0); gl.rotation.y = side * Math.PI / 2; g.add(gl); // uçuş -side yönüne
  const pilot = makePerson(false); pilot.mesh.position.set(0, -1.25, 0.45); pilot.mesh.rotation.y = 0; pilot.mesh.scale.setScalar(0.85); gl.add(pilot.mesh);
  const rider = makePerson(true); rider.mesh.position.set(0, -1.35, -0.3); rider.mesh.rotation.y = side * 0.6; rider.mesh.scale.setScalar(0.85); gl.add(rider.mesh);
  const o = { x: rx, z: pz, hw: 0.55, hd: 0.55, top: 99, kind: 'paraşütçüye', fix: true, passed: false };
  obstacles.push(o);
  const bt = { g: rider.mesh, side, person: rider, tray: [{ visible: true }, { visible: true }], z: pz, hand: 0, thrown: 0 };
  boats.push(bt);
  const ps = THROW_X - side * rx >= 1.6 ? side : -side; // paraşütün geldiği yan (oradan uzaklaşıyor); yer yoksa öbür yan
  for (const dz of [5, 2.4, -2.2, -4.8]) addThrown(bt, rx + ps * rand(1.3, 2.3), pz + dz, Math.random() < 0.12);
  const deco = [];
  for (let i = 0; i < 2; i++) { const d = makeGliderMesh((Math.random() * 4) | 0); d.scale.setScalar(0.9); g.add(d); deco.push({ m: d, cx: pick([-1, 1]) * rand(14, 26), cz: pz - rand(30, 70), y: rand(16, 26), r: rand(5, 9), ph: Math.random() * 6, w: rand(0.25, 0.4) * pick([-1, 1]) }); }
  const c = { g, gl, rx, side, k, ky, z: pz, deco, ph: Math.random() * 6 };
  placeGlider(c, gull.position.z);
  gliders.push(c);
  gliderZ = pz - rand(1300, 1700);
  genZ = z0 - 56;
}
function placeGlider(c, gz) {
  const d = clamp(gz - c.z, -45, 70);
  c.gl.position.set(c.rx + c.side * d * c.k, Math.max(1.2, FLY_Y + 0.35 + d * c.ky) + Math.sin(t * 1.3 + c.ph) * 0.08, c.z);
  c.gl.rotation.z = Math.sin(t * 0.9 + c.ph) * 0.05;
}
function updateGliders(gz) {
  for (const c of gliders) {
    if (c.z < gz - 300 || c.z > gz + 60) continue;
    placeGlider(c, gz);
    for (const d of c.deco) { const a = t * d.w + d.ph; d.m.position.set(d.cx + Math.cos(a) * d.r, d.y + Math.sin(t * 0.7 + d.ph) * 0.6, d.cz + Math.sin(a) * d.r); d.m.rotation.y = -a + (d.w > 0 ? Math.PI : 0); d.m.rotation.z = -Math.sign(d.w) * 0.25; }
  }
}
// ---------------- çam balı kovanları ve arı sürüsü (Muğla) ----------------
// Kayalık burunda boyalı kovanlar; simit çizgisinin yanında bal kavanozları. Kavanozu alan puan alır ama kovanın arıları peşine düşer: sürü martının
// arkasından yetişir, sonra yana kaçan martıyı ARI_V hızla izler. Sürü martıya değerse sokar: ölüm yok, kombo biter ve martı sarsılır.
// Sürünün içinden hızla geçmek sokturmaz: sokma ARI_C sn temas birikince olur (duran martı sokulur). ARI_T saniye sokulmadan kaçan bonus alır. Ayar: ARI_C, ARI_V (sürünün yana hızı, m/sn), ARI_T, ARI_R (sokma yarıçapı), beeZ aralığı. ?ari → hemen gelir
const BEE_SOON = QS.has('ari'), ARI_V = 3.1, ARI_T = 4, ARI_R = 0.75, ARI_C = 0.3;
let hiveSets = [], beeZ = 0, swarm = null;
function spawnHives() {
  const z0 = genZ, len = 66, side = pick([-1, 1]), hz = z0 - 20;
  decor = decor.filter(d => (Math.abs(d.z - hz) < 12 && d.mesh.position.x * side > 5.5 ? (scene.remove(d.mesh), false) : true));
  const g = new THREE.Group(); scene.add(g);
  const hv = new THREE.Mesh(hivesGeo(), vcMat); hv.position.set(side * (LANE + 3.2), 0, hz); if (side < 0) hv.rotation.y = Math.PI; hv.castShadow = hv.receiveShadow = true; g.add(hv);
  const pts = []; let x = rand(-1.5, 1.5);
  for (let z = z0 - 6; z > z0 - len + 4; z -= 3.4) { addSimit(x, FLY_Y, z, false, THROW_ON); pts.push([x, z]); x = clamp(x + rand(-1.3, 1.3), -THROW_X, THROW_X); }
  const jars = [];
  for (const i of [3, 7]) { // kavanoz çizginin yanında: almak bir seçim
    const [px, pz] = pts[i], jx = clamp(px + (px > 0 ? -1 : 1) * rand(1.8, 2.4), -THROW_X, THROW_X);
    const m = new THREE.Mesh(HONEY, vcMat); m.position.set(jx, FLY_Y, pz - 1.7); m.castShadow = true; g.add(m); jars.push({ m, x: jx, z: pz - 1.7, taken: false });
  }
  hiveSets.push({ g, z0, z1: z0 - len, side, hz, jars });
  beeZ = z0 - len - rand(1300, 1700);
  genZ = z0 - len;
}
function makeSwarm(from) {
  const g = new THREE.Group(), bees = [];
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(BEE, vcMat); g.add(m); bees.push({ m, ph: Math.random() * 6, r: rand(0.25, 0.75), f: rand(7, 12), h: rand(-0.35, 0.35) }); }
  g.position.copy(from); scene.add(g);
  return { g, bees, t: 0, c: 0, x: from.x, y: from.y, dz: from.z - gull.position.z, leave: 0, stung: false };
}
function updateBees(dt, gz) {
  const gp = gull.position;
  for (const h of hiveSets) {
    if (h.z1 > gz + 40 || h.z0 < gz - 300) continue;
    for (const j of h.jars) {
      if (j.taken) continue;
      j.m.rotation.y += dt * 1.8; j.m.position.y = FLY_Y + Math.sin(t * 2.4 + j.z) * 0.12;
      if (state === 'play' && Math.abs(j.z - gp.z) < HIT.simZ && Math.abs(j.x - gp.x) < HIT.simX * 0.75) {
        j.taken = true; h.g.remove(j.m);
        points += 8 * mult(); if (combo > 0) comboT = comboT0(); sfx.gold(); vibrate(10);
        sparkle(tmp2.set(j.x, FLY_Y, j.z), 12, 0xffb21a, 3.5, 0.5);
        if (!swarm) swarm = makeSwarm(tmp2.set(h.side * (LANE + 2.5), 2.5, gp.z + 9));
        else swarm.t = Math.min(swarm.t, 1.4); // ikinci kavanoz: sürü yeniden kızar, süre baştan
      }
    }
  }
  if (!swarm) return;
  const s = swarm;
  s.t += dt;
  if (s.leave > 0) { s.leave += dt; s.y += dt * 4; s.dz += dt * 10; }
  else {
    s.dz = Math.max(0, s.dz - dt * 7); // arkadan yetişir
    const dx = gp.x - s.x; s.x += clamp(dx, -ARI_V * dt, ARI_V * dt);
    s.y += (gp.y - s.y) * Math.min(1, dt * 3);
    if (state !== 'play') s.leave = 0.01;
    else if ((s.c = s.dz < 0.6 && Math.abs(gp.x - s.x) < ARI_R ? s.c + dt : Math.max(0, s.c - dt * 0.5)) > ARI_C) { // sokar: ölüm yok, kombo biter, martı sarsılır
      s.stung = true; s.leave = 0.01; combo = 0; comboT = 0; trauma = Math.min(1, trauma + 0.4); sfx.shiver(); vibrate(40);
      sparkle(tmp2.set(gp.x, gp.y + 0.3, gp.z), 10, 0xffc21a, 3, 0.4);
    } else if (s.t > ARI_T) { // kaçtın
      s.leave = 0.01; points += 18 * mult(); sfx.power(); vibrate(18); flashScore('dolph');
      sparkle(tmp2.set(gp.x, gp.y + 0.4, gp.z), 14, 0xffb21a, 4, 0.5);
    }
  }
  s.g.position.set(s.x, s.y, gp.z + s.dz);
  for (const b of s.bees) { b.m.position.set(Math.sin(t * b.f + b.ph) * b.r, b.h + Math.sin(t * b.f * 1.3 + b.ph) * 0.2, Math.cos(t * b.f * 0.8 + b.ph) * b.r); b.m.rotation.y = t * b.f + b.ph; }
  if (s.leave > 2.5) { scene.remove(s.g); swarm = null; }
}
// ---------------- paraşüt teknesi (Antalya) ----------------
// Lara açığında sürat teknesi şeridi yandan keser, arkasında yüksekte renkli paraşüt. Teknenin çekme direğinden paraşüte uzanan
// ip martının boyunda bir noktadan geçer: o nokta engel (ipte turuncu flama işaretli). İp tekneyle birlikte kayar; martı vardığında
// hep aynı yerdedir (rx). Paraşütteki turist ipin boş yanına simit parçaları atar. Ayar: PARA_L (ipin yatay boyu), PARA_HY
// (askı yüksekliği), k (kayma hızı), chuteZ aralığı. ?parasut → hemen gelir
// Trabzon (city.teleferik): aynı kalıp, Boztepe teleferiği. Kıyıdaki kayalıkta A ayaklı direk, şeridin üstünden karşıya inen halat; kabin halatta kayar,
// kabindeki yolcunun sarkıttığı sepet ipi martı boyunu keser (engel, ince: paraşüt ipi gibi). Yolcu ipin boş yanına simit atar. ?teleferik → hemen gelir
// Samsun (city.vinc): aynı kalıp, liman vinci. Şeridin yanında duba üstünde kafes kuleli vinç, yatay bumu şeridin üstünden karşıya uzanır; araba bumun altında kayar,
// halatın ucundaki konteyner martının altında sallanır. Martı boyunu halat keser (engel, ince; konteynerle birlikte hafifçe sallanır, çarpma kutusu çizilen halatı izler).
// Konteynerin üstündeki liman işçisi halatın boş yanına simit atar (paraşüttekiyle aynı). ?vinc → hemen gelir
const PARA_SOON = QS.has('parasut'), TELE_SOON = QS.has('teleferik'), VINC_SOON = QS.has('vinc');
const PARA_L = 10, PARA_HY = 8.2, PARA_TY = 1.7, PARA_TX = 2.1; // çekme direği: kıçta 2,1 m, 1,7 m yüksekte
let chutes = [], chuteZ = 0;
const _pt = new THREE.Vector3(), _ph = new THREE.Vector3(), _pd = new THREE.Vector3(), _UPY = new THREE.Vector3(0, 1, 0);
// ---------------- devrilen Soli sütunları (Mersin) ----------------
// Paraşüt ipi kalıbının yeni hâli (city.sutun): şeridin iki yanında Soli'nin sütun sırası (colonnadeGeo, tek çizim). Martı yaklaşınca bazı sütunlar önce düzensiz
// sallanıp dibinden ve başlığından toz atar (uyarı, COL_WARN sn), sonra şeride devrilir (hızlanarak: açı ~ τ²) ve boylu boyunca suya yatar. Devrilme martının z'sine
// bağlı (spawn anındaki beklenen hız v): martı vardığında sütun hep aynı açıdadır, martı boyunu xa'da keser. İsabet kutusu her karede sütunun martı boyunu kestiği
// yerde (genişliği açıyla büyür); sütunun ucu martının altına inince ya da suya yatınca engel değildir, köpüğü kalır. Simitler kesişimin boş yanında: sütunun
// karşı yanında, eğik gövdenin altında: sütun yavaş devrilir (COL_TF), varışta 30-45° diktir, kesişme noktası ağır kayar (yatık varışta saniyede 20 birim kayıp şeridin çoğunu kapatıyordu). Bir sütunun altında altın. Ayar: COL_TF (devrilme süresi), COL_WARN, chuteZ aralığı. ?sutun → hemen gelir
const SUTUN_SOON = QS.has('sutun'), COL_TF = 2.6, COL_THF = 1.62, COL_WARN = 1.15, COL_DUST = 0xd9c6a0;
let sutuns = [];
const colTh = tau => (tau <= 0 ? 0 : COL_THF * Math.min(1, tau / COL_TF) ** 2);
// sütunun gy boyunu kestiği yer (yoksa null): dibi xb'de, şeride doğru th kadar devrik
function colBox(xb, side, th, gy) {
  const h = gy - COL_PIV;
  if (th < 0.02 || COL_FL * Math.cos(th) < h + 0.2) return null;
  return { x: xb - side * h * Math.tan(th), hw: Math.min(1.5, COL_R / Math.cos(th)) };
}
// uzun parçalar (sütun sırası, kule, jet) için: üretici yaklaşan virajı ancak 75 birim kala görür; parçanın boyu içinde kurulmamış viraj başlıyorsa önce açık su
const turnAhead = len => turns.some(u => !u.built && u.z0 > genZ - len);
function spawnSutun() {
  // bölüm uzun (~136 birim): üretici virajı ancak 75 birim kala görür, sütun sırası virajın içine taşmasın → önde viraj varsa açık su, sütunlar virajdan sonra
  if (turnAhead(COL_SLOTS * COL_SLOT + 24)) { spawnGap(false); return; }
  const z0 = genZ, m = -z0 / 2, v = spdAt(m) * cityKAt(m), pat = (Math.random() * COL_FALL.length) | 0, n = difficulty() > 0.45 ? 3 : 2, cz0 = z0 - 10, len = COL_SLOTS * COL_SLOT;
  decor = decor.filter(d => (d.z < cz0 + 8 && d.z > cz0 - len - 8 && Math.abs(d.mesh.position.x) > 4 && Math.abs(d.mesh.position.x) < 9 ? (scene.remove(d.mesh), false) : true)); // sütun sırasının üstünde tekne kalmasın
  const g = new THREE.Group(); scene.add(g);
  const row = new THREE.Mesh(colonnadeGeo(pat), vcMat); row.position.z = cz0; row.castShadow = row.receiveShadow = true; g.add(row);
  const goldI = (Math.random() * n) | 0, cols = [];
  for (const [i, [side, slot]] of COL_FALL[pat].slice(0, n).entries()) {
    const z = cz0 - slot * COL_SLOT, xb = side * COL_X, tha = rand(0.52, 0.79), xa = xb - side * (FLY_Y - COL_PIV) * Math.tan(tha), ta = COL_TF * Math.sqrt(tha / COL_THF);
    const mesh = new THREE.Mesh(colGeo(), vcMat); mesh.position.set(xb, COL_PIV, z); mesh.castShadow = true; g.add(mesh);
    const o = { x: 99, z, hw: COL_R, hd: COL_R + 0.1, top: 99, kind: 'sütuna', passed: false };
    obstacles.push(o);
    const sx = clamp(xa - side * 2.4, -THROW_X, THROW_X); // simit yolu eğik gövdenin altında, kesişmenin şerit içi yanında: varışta sütun 30-45° dik, kesişme yavaş (~5 birim/sn) kayar, tehlike bandı ~±1
    for (const dz of [9, 5]) addSimit(sx, FLY_Y, z + dz, false);
    addSimit(sx, FLY_Y, z, i === goldI);
    addSimit(sx, FLY_Y, z - 4.5, false);
    cols.push({ mesh, o, side, xb, z, xa, ta, st: 0, ph: rand(0, 6), dustT: 0, foam: 0 });
  }
  sutuns.push({ g, z0: cz0, z1: cz0 - len, v, cols });
  chuteZ = cz0 - len - rand(1000, 1400) * (city.oldK || 1);
  genZ = cz0 - len - 6;
}
// uyarı → devrilme → suya yatış: hepsi martının z'sine göre (τ = ta - (gz - z)/v); kutu martının boyunda sütunun kestiği yerde
function updateSutun(dt, gz) {
  for (const s of sutuns) {
    if (gz > s.z0 + 220 || gz < s.z1 - 80) continue;
    for (const c of s.cols) {
      const tau = c.ta - (gz - c.z) / s.v, th = colTh(tau), near = Math.abs(gz - c.z) < 160 && state === 'play';
      let wob = 0;
      if (tau > -COL_WARN && tau <= 0) { // uyarı: düzensiz sallantı (büyüyerek), dipten ve başlıktan toz
        const u = 1 + tau / COL_WARN;
        wob = (Math.sin(t * 21 + c.ph) * 0.55 + Math.sin(t * 34.7 + c.ph * 2) * 0.3 + Math.sin(t * 9.3 + c.ph * 3) * 0.15) * (0.012 + 0.03 * u);
        if (c.st < 1) { c.st = 1; if (near) { sfx.crack(); vibrate(15); } }
        if ((c.dustT -= dt) <= 0) {
          c.dustT = rand(0.05, 0.1);
          steam(c.xb + rand(-0.9, 0.9), COL_PIV + rand(0, 0.4), c.z + rand(-0.9, 0.9), rand(-1.2, 1.2), rand(0.6, 1.6), rand(-1.2, 1.2), rand(0.35, 0.7), rand(0.7, 1.1), COL_DUST);
          if (Math.random() < 0.5) steam(c.xb + rand(-0.8, 0.8), COL_PIV + COL_FL - rand(0, 0.5), c.z + rand(-0.8, 0.8), rand(-0.4, 0.4), rand(-2.5, -1), rand(-0.4, 0.4), rand(0.25, 0.45), rand(0.6, 0.9), COL_DUST); // başlıktan dökülen taş tozu
        }
      }
      if (th > 0 && c.st < 2) { c.st = 2; if (near) sfx.topple(); }
      if (tau >= COL_TF && c.st < 3) { // suya yattı: boyu boyunca köpük ve sıçrama
        c.st = 3; c.foam = 2.6;
        if (Math.abs(gz - c.z) < 200 && state === 'play') { sfx.splash(); vibrate(25); }
        for (let i = 0; i < 16; i++) { const u = i / 15, x = c.xb - c.side * COL_FL * u; steam(x, 0.5, c.z + rand(-0.7, 0.7), rand(-0.6, 0.6), rand(2.5, 4.5), rand(-1.6, 1.6), rand(0.7, 1.3), rand(0.7, 1.2)); }
      }
      if (c.foam > 0 && (c.foam -= dt) > 0 && Math.random() < dt * 22) { const x = c.xb - c.side * COL_FL * Math.random(); steam(x, 0.35, c.z + rand(-1, 1) * 0.9, rand(-0.3, 0.3), rand(0.3, 0.8), rand(-0.6, 0.6), rand(0.4, 0.7), rand(0.8, 1.3), 0xf4f8f8); }
      c.mesh.rotation.z = c.side * th + wob;
      const b = colBox(c.xb, c.side, th, gull.position.y);
      if (b) { c.o.x = b.x; c.o.hw = b.hw; } else c.o.x = 99;
    }
  }
}
// ---------------- fıskiye meydanı (Roma) ----------------
// Denizde iki mermer havuz kenarının arasında beş fıskiye sırası. Her sırada üç ağız: martı yaklaşınca ikisi gökyüzüne fışkırır (engel), biri yalnız köpürür
// (açık şerit, simit). Hangi ağzın fışkıracağı uzaktan belli: o ağızlar önceden kaynar, açık ağız sakin. Açık şerit sıradan sıraya komşu şeride kayar.
// Engel kutuları baştan yerinde (geçilebilirlik testi aynı görür); fışkırma martı sıraya FISK_RISE kala başlar. Ayar: FISK_ROWS, FISK_GAP. ?fiskiye → hemen gelir
const FISK_SOON = QS.has('fiskiye'), FISK_ROWS = 5, FISK_GAP = 17, FISK_RISE = 48;
const jetMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x6a8a9a, transparent: true, opacity: 0.88 }); // beyaz köpüklü su (soluk mavi saydam sütun buz kulesi gibi duruyordu)
let founts = [];
function spawnFiskiye() {
  if (city.zones && zoneNear(genZ, 200)) { spawnGap(false); return; } // uzun yolculuğa denk geldi: yolculuktan sonraya kayar
  if (turnAhead(FOUNT_LEN + 24)) { spawnGap(false); return; }
  const z0 = genZ, cz0 = z0 - 8, L = FOUNT_LEN;
  decor = decor.filter(d => (d.z < cz0 + 8 && d.z > cz0 - L - 8 && Math.abs(d.mesh.position.x) < 12 ? (scene.remove(d.mesh), false) : true)); // havuzun içinde tekne kalmasın
  const g = new THREE.Group(); g.position.z = cz0; scene.add(g);
  const rim = new THREE.Mesh(fountRimGeo(), vcMat); rim.castShadow = rim.receiveShadow = true; g.add(rim);
  const rows = []; let open = (Math.random() * 3) | 0;
  for (let i = 0; i < FISK_ROWS; i++) {
    const lz = -12 - i * FISK_GAP, z = cz0 + lz, jets = [];
    for (let li = 0; li < 3; li++) {
      const x = OSAKA_X[li], up = li !== open;
      const mo = new THREE.Mesh(fountMouthGeo(), vcMat); mo.position.set(x, 0, lz); g.add(mo);
      const j = new THREE.Mesh(jetGeo(), jetMat); j.position.set(x, 0.9, lz); j.scale.set(1, 0.4, 1); g.add(j);
      const cap = new THREE.Mesh(jetCapGeo(), jetMat); cap.position.set(x, 1.3, lz); cap.scale.setScalar(0.5); g.add(cap);
      if (up) obstacles.push({ x, z, hw: JET.r, hd: JET.r, top: JET.h, kind: 'fıskiyeye', passed: false });
      jets.push({ j, cap, up, x, h: 0.4, ph: rand(0, 6) });
    }
    addSimit(OSAKA_X[open], FLY_Y, z + 3, false); addSimit(OSAKA_X[open], FLY_Y, z, i === FISK_ROWS - 1);
    const next = open === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : 2 - open;
    if (i < FISK_ROWS - 1) addSimit((OSAKA_X[open] + OSAKA_X[next]) / 2, FLY_Y, z - FISK_GAP / 2, false);
    rows.push({ z, jets, snd: 0 }); open = next;
  }
  founts.push({ g, z0: cz0, z1: cz0 - L, rows });
  chuteZ = cz0 - L - rand(1500, 1900);
  genZ = cz0 - L - 6;
}
function updateFiskiye(dt, gz) {
  for (const f of founts) {
    if (gz > f.z0 + 260 || gz < f.z1 - 60) continue;
    for (const r of f.rows) {
      const d = gz - r.z, rise = d < FISK_RISE && d > -40; // d > 0: sıra önde
      for (const jt of r.jets) {
        const want = jt.up ? (rise ? JET.h - 0.9 : 0.6) : 1.1;
        jt.h = damp(jt.h, want, jt.up && rise ? 9 : 3, dt);
        const hh = jt.h * (1 + Math.sin(t * 11 + jt.ph) * 0.035);
        jt.j.scale.set(1 + Math.sin(t * 7 + jt.ph) * 0.06, hh, 1); jt.cap.position.y = 0.9 + hh; jt.cap.scale.setScalar(jt.up ? 0.5 + 0.5 * Math.min(1, hh / 6) : 0.5);
        if (d > 0 && d < 180 && jt.up && !rise && Math.random() < dt * 16) steam(jt.x + rand(-0.6, 0.6), 1.0, r.z + rand(-0.6, 0.6), rand(-0.7, 0.7), rand(1.6, 3.2), rand(-0.7, 0.7), rand(0.3, 0.5), rand(0.5, 0.8), 0xf4fbff); // kaynıyor: burası fışkıracak
        if (jt.up && rise && d > -20 && Math.random() < dt * 40) { const a = rand(0, 6.28), v = rand(2, 4); steam(jt.x + rand(-0.4, 0.4), 0.9 + hh, r.z + rand(-0.4, 0.4), Math.cos(a) * v, rand(-3, 0.5), Math.sin(a) * v, rand(0.25, 0.45), rand(0.7, 1.1), 0xffffff); } // tepeden şemsiye gibi dökülen su
        if (jt.up && rise && d > -20 && Math.random() < dt * 14) steam(jt.x + rand(-1.4, 1.4), 0.8, r.z + rand(-1.4, 1.4), rand(-0.5, 0.5), rand(0.5, 1.5), rand(-0.5, 0.5), rand(0.4, 0.7), rand(0.4, 0.7), 0xf4fbff); // dipte çalkantı
      }
      if (!r.snd && rise && state === 'play') { r.snd = 1; if (d > 0) { sfx.splash(); vibrate(8); } }
    }
  }
}
// ---------------- Vezüv taşları (Napoli) ----------------
// Vezüv martıyı nişan alır: gökten düşecek taşın kızıl gölgesi suda martının x'ini izler, LAV_LOCK saniye kala kilitlenir (parlar, çatırtı) ve taş tam oraya iner.
// Oyuncu taşı bir yana çekip öbür yana kaçar; simit yolu bunu öğretir (her taşta yan değiştirir). Taşın boyu martının z'sine bağlı: martı vardığında taş martı boyunda.
// Kilitlenene dek engel kutusu şeridin dışında. Ayar: LAV_GAP (iki taş arası), LAV_LOCK, LAV_SEE (gölge kaç saniye önce belirir). ?lav → hemen gelir
const LAV_SOON = QS.has('lav'), LAV_GAP = [30, 36], LAV_LOCK = 0.95, LAV_SEE = 2.3, LAV_FALL = 17, ASH = [0x9a948e, 0xb8b2aa, 0x7a7470, 0xd0c8c0];
const lavRingMat = new THREE.MeshBasicMaterial({ color: 0xff5a1e, transparent: true, opacity: 0.6, depthWrite: false }), lavHotMat = new THREE.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: 0.95, depthWrite: false }), lavDarkMat = new THREE.MeshBasicMaterial({ color: 0x1a0c08, transparent: true, opacity: 0.5, depthWrite: false });
const LAV_RING = new THREE.RingGeometry(1.35, 1.75, 28).rotateX(-Math.PI / 2), LAV_DISC = new THREE.CircleGeometry(1.35, 24).rotateX(-Math.PI / 2);
let lavs = [];
const pieceBlocked = len => turnAhead(len) || (city.zones && zoneNear(genZ, len + 40)) || (pierI < STOPS.length && -2 * STOPS[pierI].m + PIER_HALF > genZ - len); // uzun parçanın boyuna viraj, yolculuk ya da iskele giriyor mu
function spawnLav() {
  const n = 5 + (Math.random() < 0.5 ? 1 : 0), L = 34 + n * 36;
  if (pieceBlocked(L + 20)) { spawnGap(false); return; }
  const z0 = genZ, g = new THREE.Group(), cones = []; scene.add(g);
  decor = decor.filter(d => (d.z < z0 + 8 && d.z > z0 - L - 8 && Math.abs(d.mesh.position.x) < 18 ? (scene.remove(d.mesh), false) : true));
  for (let z = z0 - 14, i = 0; z > z0 - L; z -= rand(38, 52), i++) { const m = new THREE.Mesh(ashIsletGeo(i % 2), vcMat); m.position.set((i % 2 ? 1 : -1) * (LANE + rand(6, 8.5)), 0, z); m.rotation.y = rand(0, 6); m.castShadow = true; g.add(m); cones.push({ x: m.position.x, y: 5.4 + (i % 2), z }); }
  const rocks = []; let sd = pick([-1, 1]), z = z0 - 34, pz = z0 - 6, px = -sd * 1.9;
  for (let i = 0; i < n; i++) {
    const rock = new THREE.Mesh(lavaRockGeo(i % 2), vcMat), ring = new THREE.Mesh(LAV_RING, lavRingMat), disc = new THREE.Mesh(LAV_DISC, lavDarkMat);
    ring.renderOrder = disc.renderOrder = 2; rock.castShadow = true; rock.visible = ring.visible = disc.visible = false; g.add(rock, ring, disc);
    const o = { x: 99, z, hw: LAVA.r - 0.2, hd: 0.9, top: 99, kind: 'lav taşına', passed: false }; obstacles.push(o);
    const x = sd * 1.9; // simit yolu taşın kilitlendiği yerden karşı yana geçer
    for (let q = pz; q > z - 3; q -= 5.5) { const u = clamp((pz - q) / Math.max(1, pz - z - 9), 0, 1), e = u * u * (3 - 2 * u); addSimit(px + (x - px) * e, FLY_Y, q, false); }
    rocks.push({ rock, ring, disc, o, z, st: 0, x: 0, smT: 0, ph: rand(0, 6) });
    pz = z - 4; px = x; sd = -sd; if (i < n - 1) z -= rand(...LAV_GAP);
  }
  addSimit(px, FLY_Y, z - 7, true);
  lavs.push({ g, z0, z1: z - 10, rocks, cones, rum: false });
  imbatZ = z - rand(1500, 2000); genZ = z - 16;
}
function updateLav(dt, gz) {
  for (const s of lavs) {
    if (gz > s.z0 + 200 || gz < s.z1 - 60) continue;
    if (!s.rum && gz < s.z0 + 40 && state === 'play') { s.rum = true; sfx.thunder(); trauma = Math.min(1, trauma + 0.25); vibrate([40, 30, 60]); }
    if (gz < s.z0 + 60 && Math.random() < dt * 14) steam(rand(-11, 11), rand(8, 13), gz - rand(10, 50), rand(-0.6, 0.6), -rand(1, 2), 0, rand(0.1, 0.18), rand(1.8, 2.6), pick(ASH)); // ince kül yağar
    for (const c of s.cones) if (gz - c.z > -8 && gz - c.z < 130 && Math.random() < dt * 5) steam(c.x + rand(-0.3, 0.3), c.y, c.z, rand(0.4, 1.2), rand(1.6, 2.8), 0, rand(0.6, 1.1), rand(1.2, 2), pick(ASH)); // adacıklar tüter
    for (const r of s.rocks) {
      const d = gz - r.z, tau = d / Math.max(15, speed), see = tau < LAV_SEE && r.st < 3;
      if (!see) { if (r.st < 3) r.rock.visible = r.ring.visible = r.disc.visible = false; }
      if (r.st === 0 && see) { r.st = 1; r.x = clamp(gull.position.x, -EDGE, EDGE); }
      if (r.st === 1) {
        r.x = damp(r.x, clamp(gull.position.x, -EDGE, EDGE), 9, dt); // gölge martıyı izler
        if (tau < LAV_LOCK) { r.st = 2; r.o.x = r.x; r.ring.material = lavHotMat; if (state === 'play') { sfx.crack(); vibrate(12); } }
      }
      if (r.st === 1 || r.st === 2) {
        const y = waveAt(r.x, r.z, t) + 0.3, u = clamp(1 - tau / LAV_SEE, 0, 1), pul = r.st === 2 ? 1 + Math.sin(t * 26) * 0.07 : 1 + Math.sin(t * 8 + r.ph) * 0.05;
        r.ring.visible = r.disc.visible = true; r.ring.position.set(r.x, y + 0.02, r.z); r.disc.position.set(r.x, y, r.z);
        r.ring.scale.setScalar((1.7 - 0.7 * u) * pul); r.disc.scale.setScalar(0.35 + 0.65 * u);
        const ry = FLY_Y - 0.3 + tau * LAV_FALL * (1 + Math.max(0, tau) * 0.5);
        r.rock.visible = r.st === 2 || ry < 40; r.rock.position.set(r.x, ry, r.z); r.rock.rotation.set(t * 2.6 + r.ph, t * 1.7, 0);
        if (r.rock.visible && (r.smT -= dt) <= 0) { r.smT = 0.035; steam(r.x + rand(-0.4, 0.4), ry + 1.2, r.z + rand(-0.3, 0.3), rand(-0.3, 0.3), rand(1, 2.4), 0, rand(0.22, 0.48), rand(0.35, 0.6), Math.random() < 0.45 ? 0xff7a2a : pick(ASH)); } // ateşli duman kuyruğu
        if (ry < 0.4) { // suya girdi: fışkıran su ve buhar
          r.st = 3; r.rock.visible = r.ring.visible = r.disc.visible = false;
          for (let i = 0; i < 12; i++) { const a = rand(0, 6.28), v = rand(1, 4); steam(r.x + Math.cos(a) * 0.6, 0.6, r.z + Math.sin(a) * 0.6, Math.cos(a) * v, rand(3, 8), Math.sin(a) * v, rand(0.5, 1), rand(0.6, 1.1), 0xf4f8fa); }
          if (state === 'play') { sfx.splash(); vibrate(15); }
        }
      }
    }
  }
}
// ---------------- Mavi Mağara (Napoli, Capri) ----------------
// Kıvrılan dar su yolu: iki yandaki kaya set martı boyunu aşar, martı yolun ortasını izleyerek sürekli süzülür (kapı kapı slalom değil, kesintisiz dümen). Mağara karanlık,
// su mavi parlar. Set alçak, kamera üstünden önündeki kıvrımı görür. Kutular GROT_SLAB boyunda dilimler, hepsi yerinde (geçilebilirlik denetimi görür).
// Simitler yolun ortasında, yolun yarısında altın; çıkışta bonus. Ayar: italy.js GROTTA (len, hw), grottaC. ?grotta → hemen gelir
const GROTTA_SOON = QS.has('grotta'), GROT_SLAB = 5, GROT_DARK = 0.74;
const grotMat = vcMat.clone(), grotWaterMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }); grotMat.side = grotWaterMat.side = THREE.DoubleSide;
let grottos = [];
const grottaAt = z => grottos.find(q => z < q.z0 && z > q.z1) || null;
function spawnGrotta() {
  const L = GROTTA.len;
  if (pieceBlocked(L + 60)) { spawnGap(false); return; }
  const z0 = genZ - 14, v = (Math.random() * GROTTA.n) | 0;
  const clear = (a) => a.filter(d => (d.z < z0 + 34 && d.z > z0 - L - 34 && Math.abs(d.mesh.position.x) < 44 ? (scene.remove(d.mesh), false) : true));
  decor = clear(decor); // kayanın içinde tekne kalmasın
  const g = new THREE.Group(); g.position.z = z0; scene.add(g);
  const rock = new THREE.Mesh(grottaGeo(v), grotMat); g.add(rock);
  const water = new THREE.Mesh(grottaWaterGeo(v), grotWaterMat); water.position.y = 0.62; g.add(water);
  for (let d = 0; d < L; d += GROT_SLAB) {
    const c = grottaC(v, d + GROT_SLAB / 2), z = z0 - d - GROT_SLAB / 2;
    for (const s of [-1, 1]) { const a = c + s * (grottaHW(d + GROT_SLAB / 2) + 0.12), b = s * (EDGE + 2.5); if (Math.abs(a) < EDGE + 0.6) obstacles.push({ x: (a + b) / 2, z, hw: Math.abs(b - a) / 2, hd: GROT_SLAB / 2, top: 99, kind: 'mağara duvarına', fix: true, passed: true }); } // passed: duvar boyu uçmak sıyırma bonusu yağdırmasın
  }
  addSimit(0, FLY_Y, z0 + 8, false); addSimit(0, FLY_Y, z0 + 3, false);
  for (let d = 5, i = 0; d < L; d += 7, i++) addSimit(grottaC(v, d), FLY_Y, z0 - d, i === 13);
  grottos.push({ g, v, z0, z1: z0 - L, done: false, dropT: 0 });
  hamsiZ = z0 - L - rand(1700, 2300);
  genZ = z0 - L - 4; spawnGap(false, 30, true); // çıkışta sakin su
}
function updateGrotta(dt, gz) {
  for (const q of grottos) {
    if (gz > q.z0 + 220 || gz < q.z1 - 40) continue;
    const k = 0.92 + Math.sin(t * 1.7) * 0.05 + Math.sin(t * 4.3) * 0.03; grotWaterMat.color.setRGB(k, k, k); // su ışığı kıpırdar
    if (gz < q.z0 && gz > q.z1 && (q.dropT -= dt) <= 0) { q.dropT = rand(0.08, 0.3); const z = gz - rand(8, 50); steam(grottaC(q.v, q.z0 - z) + rand(-1.4, 1.4), rand(5, 9), z, 0, -rand(4, 7), 0, 0.09, 0.8, 0x9ae8ff); } // tavandan damlayan su
    if (!q.done && gz < q.z1 && state === 'play') { q.done = true; points += 25 * mult(); sfx.power(); vibrate(20); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 18, 0x6ae0ff, 4.5, 0.6); }
  }
}
// ---------------- hareketli engeller (Cinque Terre) ----------------
// Çan, tren ve değirmen taşı: kutuların yeri yalnız martının z'sine bağlıdır (at(gz) → [{ x, z, hw, hd }]). Martı vardığında hep aynı yerdedirler, geçilebilirlik
// denetimi de aynı fonksiyonu okur (movAll.gen). R: martı z'den bu kadar uzaktayken kutuya değebilir. tick(kutular, uzaklık, dt): çizimi oynatır
let movers = [];
function addMover(z, R, kind, at, tick) {
  const bs = at(z + 190), obs = bs.map(b => { const o = { x: b.x, z: b.z, hw: b.hw, hd: b.hd, top: 99, kind, mv: true, passed: false }; obstacles.push(o); return o; });
  tick(bs, 190, 0); movers.push({ z, R, at, tick, obs });
}
function updateMovers(dt, gz) {
  for (const m of movers) {
    const d = gz - m.z; if (d > 190 || d < -40) continue;
    const bs = m.at(gz); for (let i = 0; i < bs.length; i++) { const o = m.obs[i], b = bs[i]; o.x = b.x; o.z = b.z; o.hw = b.hw; o.hd = b.hd; }
    m.tick(bs, d, dt);
  }
}
const genV = () => spdAt(-genZ / 2) * cityKAt(-genZ / 2); // üretilen yerde beklenen hız (birim/sn): zamanlamalar hızla ölçeklenir
// ---------------- eğik çan kuleleri (Cinque Terre) ----------------
// Şeridin iki yanında sırayla içe eğik kuleler; her birinin kolundan sarkan dev çan şeridi bir uçtan bir uca sarkaç gibi tarar. Martı vardığında çan bir yandadır:
// salınımı okuyup boş yana geçilir. Her uçta çan çalar. Ayar: CAN_N (kule sayısı), CAN_T (salınım süresi, sn), italy.js BELL. ?can → hemen gelir
const CAN_SOON = QS.has('can'), CAN_N = 5, CAN_T = 2.1;
let cans = [];
function spawnCan() {
  if (city.fener && genZ < chuteZ - 600) { spawnFener(); return; } // fener virajlara takılıp geciktiyse sıra onda
  const v = genV(), gap = clamp(v * 0.95, 24, 42), L = 30 + (CAN_N - 1) * gap;
  if (pieceBlocked(L + 20)) { spawnGap(false); return; }
  const z0 = genZ, g = new THREE.Group(); scene.add(g);
  decor = decor.filter(d => (d.z < z0 + 8 && d.z > z0 - L - 8 && Math.abs(d.mesh.position.x) < 17 ? (scene.remove(d.mesh), false) : true));
  let side = pick([-1, 1]), px = 0; const q = { g, z0, z1: z0 - L, n: 0 };
  for (let i = 0; i < CAN_N; i++, side = -side) {
    const z = z0 - 24 - i * gap, tw = new THREE.Mesh(torreGeo(i % 3), vcMat), bell = new THREE.Mesh(bellGeo(), vcMat);
    tw.position.z = z; if (side < 0) tw.rotation.y = Math.PI; tw.castShadow = true; g.add(tw);
    bell.position.set(0, BELL.y, z); bell.castShadow = true; g.add(bell);
    const s = pick([-1, 1]), fa = s * Math.asin(rand(0.6, 0.96)), W = 2 * Math.PI / (v * CAN_T), dir = pick([-1, 1]), ph = dir > 0 ? fa : Math.PI - fa; // varışta çan s yanında, gidiş yönü rastgele
    const xAt = gz => BELL.A * Math.sin(ph + (gz - z) * W); let was = 0;
    addMover(z, 2, 'çana', gz => [{ x: xAt(gz), z, hw: BELL.r, hd: 0.95 }], (bs, d) => {
      bell.rotation.z = Math.asin(clamp(bs[0].x / BELL.L, -1, 1));
      const c = Math.sign(Math.cos(ph + d * W)); if (was && c !== was && d > -4 && d < 75 && state === 'play') sfx.bell(clamp(1 - d / 90, 0.2, 1)); was = c;
    });
    const x = -s * 2.1; // simitler çanın varışta bıraktığı yanda
    addSimit((px + x) / 2, FLY_Y, z + gap / 2, false);
    for (const dz of [5, 0, -4]) addSimit(x, FLY_Y, z + dz, i === CAN_N - 1 && dz === 0);
    px = x;
  }
  cans.push(q); horseZ = q.z1 - rand(1600, 2100); genZ = q.z1 - 6;
}
// ---------------- deniz feneri (Cinque Terre) ----------------
// Hava kararır, ilerideki fenerin ışığı şeridi tarar. Her sırada üç şerit: birinde ışıksız kayalık (engel), ikisinde simit. Işık sırayı tarayıp bir simidin üstünde durur:
// ışıktaki simidi kapana bonus, altı ve üstü yakalayana büyük bonus. Işık martı varmadan ~yarım sn önce durur. Ayar: FEN_N, FEN_DARK. ?fener → hemen gelir
const FENER_SOON = QS.has('fener'), FEN_N = 6, FEN_DARK = 0.34;
const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff0a8, transparent: true, opacity: 0.26, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }), spotMat = new THREE.MeshBasicMaterial({ color: 0xfff2b0, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false, fog: false });
const BEAM = new THREE.CylinderGeometry(1, 0.18, 1, 14, 1, true).translate(0, 0.5, 0), SPOT = new THREE.CircleGeometry(1.7, 26).rotateX(-Math.PI / 2), HALO = new THREE.RingGeometry(0.95, 1.35, 26);
let feners = [];
const fenerAt = z => feners.find(q => z < q.z0 && z > q.z1) || null;
function spawnFener() {
  const v = genV(), gap = clamp(v * 1.1, 26, 46), L = 34 + (FEN_N - 1) * gap;
  if (pieceBlocked(L + 40)) { spawnGap(false); return; }
  const z0 = genZ, side = pick([-1, 1]), g = new THREE.Group(); scene.add(g);
  decor = decor.filter(d => (d.z < z0 + 8 && d.z > z0 - L - 30 && Math.abs(d.mesh.position.x) < 24 ? (scene.remove(d.mesh), false) : true));
  const tw = new THREE.Mesh(fanaleGeo(), vcMat), lx = side * (LANE + 9.5), lz = z0 - L - 14; tw.position.set(lx, 0, lz); tw.castShadow = true; g.add(tw);
  const beam = new THREE.Mesh(BEAM, beamMat), spot = new THREE.Mesh(SPOT, spotMat), halo = new THREE.Mesh(HALO, spotMat); beam.position.set(lx, FANALE_Y - 0.4, lz); beam.renderOrder = spot.renderOrder = halo.renderOrder = 3; beam.frustumCulled = false; g.add(beam, spot, halo);
  const rows = []; let lit = 1;
  for (let i = 0; i < FEN_N; i++) {
    const z = z0 - 28 - i * gap, ls = [0, 1, 2].sort(() => Math.random() - 0.5); if (ls[0] === lit && Math.random() < 0.7) ls.push(ls.shift());
    const was = lit; lit = ls[0]; const rx = OSAKA_X[ls[1]], m = new THREE.Mesh(stackGeo(i % 3), vcMat); m.position.set(rx, 0, z); m.rotation.y = rand(0, 6); m.castShadow = true; g.add(m);
    obstacles.push({ x: rx, z, hw: STACK.r, hd: STACK.r, top: 99, kind: 'kayalığa', passed: false });
    rows.push({ z, gap, from: OSAKA_X[was], x: OSAKA_X[lit], s: addSimit(OSAKA_X[lit], FLY_Y, z, i === FEN_N - 1), ph: rand(0, 6), hit: false });
    addSimit(OSAKA_X[ls[2]], FLY_Y, z, false);
  }
  feners.push({ g, z0, z1: z0 - L, rows, beam, spot, halo, lx, lz, n: 0, done: false });
  chuteZ = z0 - L - rand(1500, 1900); genZ = z0 - L - 4; spawnGap(false, 30, true);
}
const sm01 = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const _fv = new THREE.Vector3(), _fq = new THREE.Vector3();
function updateFener(dt, gz) {
  for (const q of feners) {
    if (gz > q.z0 + 160 || gz < q.z1 - 40) { q.beam.visible = q.spot.visible = q.halo.visible = false; continue; }
    const on = gz < q.z0 + 70 && gz > q.z1, r = q.rows.find(w => gz > w.z - 1) || q.rows[q.rows.length - 1];
    q.beam.visible = on; q.spot.visible = q.halo.visible = on;
    if (on) {
      const u = 1 - clamp((gz - r.z) / r.gap, 0, 1), a = sm01(u / 0.12), e = sm01((u - 0.26) / 0.26), sw = 3.4 * Math.cos(u * 11 + r.ph); // önceki simitten ayrılır, tarar, yeni simidin üstünde durur
      const x = (r.from * (1 - a) + sw * a) * (1 - e) + r.x * e, pul = 1 + Math.sin(t * 9) * 0.05;
      q.spot.position.set(x, waveAt(x, r.z, t) + 0.35, r.z); q.halo.position.set(x, FLY_Y, r.z); q.halo.scale.setScalar(e > 0.95 ? 1.1 * pul : 0.9);
      _fv.set(x - q.lx, FLY_Y - 1.2 - (FANALE_Y - 0.4), r.z - q.lz); const len = _fv.length(); q.beam.quaternion.setFromUnitVectors(_UPY, _fq.copy(_fv).divideScalar(len)); q.beam.scale.set(1.5, len, 1.5);
    }
    for (const w of q.rows) if (!w.hit && w.s.taken) { w.hit = true; if (state !== 'play') continue; q.n++; points += 8 * mult(); sfx.chime(); flashScore('dolph'); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.4, gull.position.z), 12, 0xfff0a0, 4, 0.5); }
    if (!q.done && gz < q.z1 && state === 'play') { q.done = true; if (q.n >= FEN_N - 1) { points += 25 * mult(); sfx.power(); vibrate(20); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 20, 0xfff0a0, 4.5, 0.7); } }
  }
}
// ---------------- Mısır kısa parçaları ----------------
// city.eg: ['hortum', 'zincir']: şehrin parçaları sırayla gelir (egZ). EG_PIECES[tür]: { len(v) boy, build(q, v), tick(q, dt, gz) }; q: { kind, g, z0, z1, done }.
// v üretilen yerdeki hız: aralıklar saniyeye göre açılır. ?eg=<tür> → yalnız o parça, hemen (yerelde)
const EG_Q = QS.get('eg');
let egs = [], egZ = -Infinity, egN = 0, egW = 0, egPull = 0; // egW: parçanın martıyı yana çekişi (rüzgâr gibi hedefe eklenir)
const egList = () => (EG_Q && EG_PIECES[EG_Q] ? [EG_Q] : (city.eg || []));
function spawnEg() {
  const list = egList(), kind = list[egN % list.length], K = EG_PIECES[kind], v = genV();
  let n = 3, L = K.len(v, n); if (K.short && pieceBlocked(L + 24)) L = K.len(v, n = 2); // uzun parça iskeleyle viraj arasına sığmıyorsa kısası gelir (yoksa ilki 5 km'ye kalabiliyordu)
  if (pieceBlocked(L + 24)) { spawnGap(false); return; }
  const z0 = genZ, g = new THREE.Group(), q = { kind, g, z0, z1: z0 - L, done: false }; scene.add(g);
  decor = decor.filter(d => (d.z < z0 + 8 && d.z > q.z1 - 10 && Math.abs(d.mesh.position.x) < 17 ? (scene.remove(d.mesh), false) : true));
  K.build(q, v, n); egs.push(q); egN++;
  egZ = q.z1 - rand(800, 1100); genZ = q.z1 - 6;
}
const egMesh = (q, geo, x, y, z, ry = 0, mat = vcMat) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = mat === vcMat; q.g.add(m); return m; };
function egDone(q, gz, pts = 25, col = 0xffe08a) { // parçanın sonu: küçük bonus
  if (q.done || gz >= q.z1 || state !== 'play') return;
  q.done = true; points += pts * mult(); sfx.power(); vibrate(20); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 18, col, 4.5, 0.6);
}
const hortMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a5a66, transparent: true, opacity: 0.9 }); // su hortumu: ışık geçiren açık su
const HORT_PULL = 1.5; // hortumun çekişi: en kenara asılan martı hortumun yanından her zaman sıyrılır (EDGE − çekiş − hortumun en uzak yeri > kutu)
const EG_PIECES = {
  // su hortumu: üç dev hortum şeritte salınır ve martıyı kendine çeker; ters yana asılarak yanından sıyrılınır, çevresinde dönen simitler toplanır
  hortum: {
    len: v => 40 + 2 * clamp(v * 1.5, 44, 68),
    build(q, v) {
      const gap = clamp(v * 1.5, 44, 68); q.sp = []; let s = pick([-1, 1]);
      for (let i = 0; i < 3; i++, s = Math.random() < 0.7 ? -s : s) {
        const z = q.z0 - 28 - i * gap, xa = s * rand(0.1, 0.65), W = 2 * Math.PI / (v * 2.6), dir = pick([-1, 1]), xAt = gz => xa + 1.3 * Math.sin(dir * (gz - z) * W);
        const m = egMesh(q, EG.hortumGeo(), xa, 0, z, 0, hortMat), f = egMesh(q, EG.hortumKopukGeo(), xa, 0, z), sp = { z, xAt, m, f, sims: [], snd: 0 };
        for (let j = 0; j < 4; j++) sp.sims.push({ s: addSimit(xa, FLY_Y, z, i === 2 && !j), a: j * 1.571 });
        addMover(z, 2, 'hortuma', gz => [{ x: xAt(gz), z, hw: EG.HORT.r, hd: EG.HORT.r }], () => {});
        for (const dz of [gap / 2 + 3, gap / 2 - 1]) addSimit(-s * 1.6, FLY_Y, z + dz, false);
        q.sp.push(sp);
      }
    },
    tick(q, dt, gz) {
      for (const p of q.sp) {
        const d = gz - p.z; if (d > 260 || d < -30) continue;
        const x = p.xAt(clamp(gz, p.z - 40, p.z + 190)); p.m.position.x = p.f.position.x = x; p.m.rotation.y -= dt * 6.5; p.f.rotation.y -= dt * 3; p.m.rotation.z = Math.sin(t * 1.7 + p.z) * 0.035;
        for (const o of p.sims) if (!o.s.taken && !o.s.pulled) { const a = o.a - t * 2.1; o.s.x = clamp(x + Math.cos(a) * 2.25, -EDGE, EDGE); o.s.z = p.z + Math.sin(a) * 2.25; o.s.mesh.position.x = o.s.x; o.s.mesh.position.z = o.s.z; }
        if (d < 30 && d > -1.5) { const dx = x - gull.position.x; egPull += Math.sign(dx) * HORT_PULL * clamp(Math.abs(dx) / 0.6, 0, 1) * clamp((30 - d) / 22, 0, 1) * clamp((5.2 - Math.abs(dx)) / 2, 0, 1); }
        if (!p.snd && d < 40 && d > 0 && state === 'play') { p.snd = 1; sfx.whoosh(); }
        if (d < 170 && Math.random() < dt * 14) { const a = rand(0, 6.28); steam(x + Math.cos(a) * 1.7, 0.5, p.z + Math.sin(a) * 1.7, Math.cos(a) * 2.4, rand(1, 3), Math.sin(a) * 2.4, rand(0.3, 0.6), rand(0.4, 0.8), 0xf2fbff); }
      }
      egDone(q, gz, 25, 0xcfeefc);
    },
  },
  // liman zinciri: iki kule arasında martı boyunda zincir gerili. Önündeki halkalı simidi kapan zinciri suya indirir; kaçıran duba ile kule arasındaki dar geçitten geçer
  zincir: {
    len: v => 62 + 2 * clamp(v * 1.9, 58, 88),
    build(q, v) {
      const gap = clamp(v * 1.9, 58, 88), lead = clamp(v * 0.95, 27, 42); q.ch = [];
      for (let i = 0; i < 3; i++) {
        const z = q.z0 - 50 - i * gap, s = pick([-1, 1]), end = s * EG.ZINC.x, kx = pick([0, -s * 2.4]); // s: açık yan
        for (const w of [-1, 1]) egMesh(q, EG.limanKuleGeo(), 0, 0, z, w < 0 ? Math.PI : 0);
        const c = egMesh(q, EG.zincirGeo(), end, 0, z, s > 0 ? Math.PI : 0), b = egMesh(q, EG.dubaGeo(), end, 0, z), hw = (EG.ZINC.len + 0.3) / 2;
        const o = { x: end + s * 0.3 - s * hw, z, hw, hd: 0.55, top: 99, kind: 'zincire', passed: false }; obstacles.push(o);
        const key = addSimit(kx, FLY_Y, z + lead, true), halo = egMesh(q, HALO, kx, FLY_Y, z + lead, 0, spotMat); halo.scale.setScalar(1.25);
        addSimit(kx * 0.5, FLY_Y, z + lead + 9, false); addSimit(s * 2.85, FLY_Y, z, false);
        for (const dz of [-7, -11, -15]) addSimit(0, FLY_Y, z + dz, false);
        q.ch.push({ z, c, b, o, key, halo, dn: 0, open: false });
      }
    },
    tick(q, dt, gz) {
      for (const w of q.ch) {
        if (w.key.taken && !w.open) { w.open = true; w.o.ghost = true; w.halo.visible = false; if (state === 'play') { points += 8 * mult(); sfx.chime(); sfx.splash(); flashScore('dolph'); } }
        else if (!w.open) { w.halo.rotation.z = t * 1.5; w.halo.scale.setScalar(1.25 + Math.sin(t * 6) * 0.08); w.halo.visible = gz > w.key.z - 1 && gz < w.key.z + 150; w.c.position.y = Math.sin(t * 1.6 + w.z) * 0.06; }
        if (w.open && w.dn < 1) {
          w.dn = Math.min(1, w.dn + dt * 2.6); w.c.position.y = -8 * w.dn * w.dn; w.b.position.x += Math.sign(w.b.position.x) * dt * 6; w.b.rotation.z = -Math.sign(w.b.position.x) * w.dn * 0.5;
          if (Math.random() < dt * 60) steam(w.o.x + rand(-4, 4), 0.4, w.z + rand(-0.6, 0.6), rand(-0.5, 0.5), rand(2, 4), rand(-0.8, 0.8), rand(0.5, 0.9), rand(0.5, 0.8));
        }
      }
      egDone(q, gz);
    },
  },
  // dev kedi: iki yanda oturan kedi heykelleri sırayla pati uzatır; varmadan ~0,6 sn önce son pati yerinde durur, öbür yan boştur
  kedi: {
    len: v => 46 + 3 * clamp(v * 1.35, 38, 60),
    build(q, v) {
      const gap = clamp(v * 1.35, 38, 60); let px = 0;
      for (let i = 0; i < 4; i++) {
        const z = q.z0 - 28 - i * gap, s = pick([-1, 1]), K = EG.PATI, per = v * 0.62, hold = v * 0.6, c = i % 2, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
        egMesh(q, EG.kediGeo(c), 0, 0, z); egMesh(q, EG.kediGeo(c), 0, 0, z, Math.PI);
        const R = egMesh(q, EG.patiGeo(c), 9, 0, z), L = egMesh(q, EG.patiGeo(c), -9, 0, z, Math.PI);
        // uzanma payı: e(sd, gz) 0 çekili, 1 uzanmış. Son vuruş s yanından ve kalır; öncesinde yanlar sırayla
        const e = (sd, gz) => { const d = gz - z - hold; if (d <= 0) return sd === s ? 1 : 0; const k = Math.floor(d / per), w = k % 2 ? -s : s, f = 1 - (d / per - k); if (k === 0) return sd === s ? ease(f * 1.6) : 0; return sd === w ? Math.min(ease(f * 3), ease((1 - f) * 4)) : 0; };
        const tip = f => 9 - 8.75 * f; let last = 0;
        addMover(z, 2, 'dev patiye', gz => [1, -1].map(sd => { const f = e(sd, gz), a = tip(f); return { x: sd * (a + K.len / 2), z, hw: K.len / 2, hd: K.hd }; }), (bs, d) => {
          R.position.x = bs[0].x - K.len / 2; L.position.x = bs[1].x + K.len / 2; R.position.y = L.position.y = Math.sin(t * 2 + i) * 0.08;
          const on = R.position.x < 1 ? 1 : L.position.x > -1 ? -1 : 0; if (on && on !== last && d > 0 && d < 90 && state === 'play') sfx.whoosh(); if (on) last = on;
        });
        const x = -s * 2.2; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === 3 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz); },
  },
  // şahin: önde uçan şahin dikilitaşların arasından yol gösterir ve geçtiği yere simit bırakır; izinden giden hiçbirine çarpmaz
  sahin: {
    len: v => 40 + 6 * clamp(v * 0.78, 24, 36),
    build(q, v) {
      const gap = clamp(v * 0.78, 24, 36); q.pts = [[q.z0 + 30, 0], [q.z0 - 4, 0]]; let l = pick([0, 2]);
      for (let i = 0; i < 7; i++) {
        const z = q.z0 - 26 - i * gap, x = OSAKA_X[l] * 0.94; q.pts.push([z, x]);
        for (const j of [0, 1, 2]) if (j !== l && (i % 2 || j === 1 || Math.abs(j - l) === 1 || Math.random() < 0.6)) { const o = egMesh(q, EG.dikiliGeo(), OSAKA_X[j], 0, z + (j - 1) * 1.2, Math.random() < 0.5 ? 0 : Math.PI / 2); obstacles.push({ x: o.position.x, z: o.position.z, hw: EG.DIKILI.r, hd: EG.DIKILI.r, top: 99, kind: 'dikilitaşa', passed: false }); }
        l = l === 1 ? pick([0, 2]) : 1;
      }
      q.pts.push([q.z1 - 60, 0]); q.b = egMesh(q, EG.sahinGeo(0), 0, FLY_Y + 1.1, q.z0); q.w = [1, 2].map(p => { const w = new THREE.Mesh(EG.sahinGeo(p), vcMat); w.castShadow = true; q.b.add(w); return w; }); q.b.scale.setScalar(1.6); q.sims = [];
      for (let z = q.z0 - 8; z > q.z1 + 4; z -= gap / 4) { const s = addSimit(this.xAt(q, z), FLY_Y, z, !!goldRoll(0.06)); s.mesh.visible = false; q.sims.push(s); }
    },
    xAt(q, z) { const p = q.pts; for (let i = 1; i < p.length; i++) if (z >= p[i][0]) { const u = (p[i - 1][0] - z) / (p[i - 1][0] - p[i][0]), e = clamp(u, 0, 1); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * e * e * (3 - 2 * e); } return 0; },
    tick(q, dt, gz) {
      const ahead = 27 + 22 * clamp((gz - q.z0) / 60, 0, 1), z = Math.max(gz - ahead, q.z1 - 50), up = clamp((q.z1 - 4 - z) / 40, 0, 1), x = this.xAt(q, z), xn = this.xAt(q, z - 4);
      q.b.visible = gz < q.z0 + 130; q.b.position.set(x, FLY_Y + 2.9 + Math.sin(t * 2.2) * 0.2 + up * 22, z); q.b.rotation.z = damp(q.b.rotation.z, clamp((x - xn) * 0.55, -0.8, 0.8), 8, dt); q.b.rotation.x = up * 0.5;
      const f = Math.sin(t * 9) * 0.5 + 0.1; q.w[0].rotation.z = f; q.w[1].rotation.z = -f;
      for (const s of q.sims) if (!s.mesh.visible && !s.taken && s.z > z) { s.mesh.visible = true; if (gz - s.z > 10) sparkle(tmp2.set(s.x, FLY_Y, s.z), 3, 0xffe08a, 1.5, 0.3, 0.3); }
      egDone(q, gz);
    },
  },
  // terazi: simit yediğin yandaki kefe ağırlaşıp suya iner ve yol açılır, öteki kefe yükselip kapanır. Hiç yemesen de baştan bir yan açıktır
  terazi: {
    short: true, len: (v, n) => 60 + (n - 1) * clamp(v * 2.2, 66, 100),
    build(q, v, n) {
      const gap = clamp(v * 2.2, 66, 100), lead = clamp(v * 0.95, 27, 44), T = EG.TERAZI; q.ts = [];
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 50 - i * gap, s = pick([-1, 1]); egMesh(q, EG.teraziAyakGeo(), 0, 0, z);
        const arm = egMesh(q, EG.teraziKolGeo(), 0, T.y, z), pans = [-1, 1].map(sd => egMesh(q, EG.kefeGeo(), sd * T.x, T.y, z));
        obstacles.push({ x: 0, z, hw: 0.42, hd: 0.5, top: 99, kind: 'teraziye', passed: false });
        const o = { x: -s * T.x, z, hw: T.hw, hd: T.hd, top: 99, kind: 'teraziye', passed: false }; obstacles.push(o);
        const sims = [-1, 1].map(sd => [8, 4, 0].map(dz => addSimit(sd * 2.5, FLY_Y, z + lead + dz, dz === 0 && sd !== s)));
        for (const dz of [-6, -10, -14]) addSimit(0, FLY_Y, z + dz, false);
        q.ts.push({ z, s, tilt: s, arm, pans, o, sims, set: false });
      }
    },
    tick(q, dt, gz) {
      for (const w of q.ts) {
        if (!w.set) for (const i of [0, 1]) if (!w.set && w.sims[i].filter(s => s.taken).length >= 2) {
          w.set = true; const sd = i ? 1 : -1; if (sd !== w.s) { w.s = sd; w.o.x = -sd * EG.TERAZI.x; } if (state === 'play') { points += 8 * mult(); sfx.chime(); flashScore('dolph'); }
        }
        w.tilt = damp(w.tilt, w.s, 7, dt); const a = -w.tilt * 0.76 + Math.sin(t * 1.8 + w.z) * 0.02; w.arm.rotation.z = a; // s yanı aşağı
        [-1, 1].forEach((sd, i) => { const p = w.pans[i]; p.position.x = sd * EG.TERAZI.x * Math.cos(a); p.position.y = EG.TERAZI.y + sd * EG.TERAZI.x * Math.sin(a); p.rotation.z = Math.sin(t * 1.5 + w.z + sd) * 0.03; });
      }
      egDone(q, gz);
    },
  },
  // timsahlı sazlık: uzun saz adaları ırmağı ikiye böler; bir kolda timsah pusuda (kabarcıklar ve sırtı görünür), ada başlamadan sakin kol seçilir
  saz: {
    short: true, len: (v, n) => 16 + n * (EG.SAZ.len + clamp(v * 1.1, 32, 48)),
    build(q, v, n) {
      const step = EG.SAZ.len + clamp(v * 1.1, 32, 48); q.cr = []; let px = 0;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 16 - clamp(v * 0.6, 18, 28) - i * step, c = pick([-1, 1]), zc = z - 22; egMesh(q, EG.sazAdaGeo(), 0, 0, z);
        obstacles.push({ x: 0, z: z - EG.SAZ.len / 2, hw: EG.SAZ.hw, hd: EG.SAZ.len / 2, top: 99, kind: 'sazlığa', passed: false }, { x: c * 2.75, z: zc, hw: EG.TIMSAH.hw, hd: EG.TIMSAH.hd, top: 99, kind: 'timsaha', passed: false });
        const b = egMesh(q, EG.timsahGeo(0), c * 2.75, -2, zc), j = new THREE.Mesh(EG.timsahGeo(1), vcMat); j.position.set(0, 4.1, -1.1); b.add(j);
        addSimit((px - c * 2.4) / 2, FLY_Y, z + 12, false); for (let d = 2; d < EG.SAZ.len; d += 4.4) addSimit(-c * 2.4, FLY_Y, z - d, i === n - 1 && d > 40); px = -c * 2.4;
        q.cr.push({ z: zc, zi: z, x: c * 2.75, b, j, up: 0, rise: v * 0.95, snd: 0 });
      }
    },
    tick(q, dt, gz) {
      for (const w of q.cr) {
        const d = gz - w.z, on = d < w.rise; w.up = damp(w.up, on ? 1 : 0, 9, dt); w.b.position.y = -2.3 + w.up * 2.3 + Math.sin(t * 1.6 + w.z) * 0.08; w.b.rotation.x = (1 - w.up) * 0.28;
        w.j.rotation.x = -0.25 - w.up * (0.55 + 0.35 * Math.abs(Math.sin(t * 7)));
        if (on && !w.snd && d > 0 && state === 'play') { w.snd = 1; sfx.splash(); for (let i = 0; i < 14; i++) steam(w.x + rand(-1.2, 1.2), 0.5, w.z + rand(-1, 2), rand(-1.5, 1.5), rand(2, 5), rand(-1, 1), rand(0.4, 0.8), rand(0.5, 0.9), 0xe8f8f0); }
        if (d > 0 && d < 190 && !on && Math.random() < dt * 16) steam(w.x + rand(-0.9, 0.9), 0.5, w.z + rand(0, 22), rand(-0.2, 0.2), rand(0.5, 1.2), 0, rand(0.3, 0.6), rand(0.5, 0.9), 0xe8f8f0); // kabarcıklar: bu kolda timsah var
      }
      egDone(q, gz);
    },
  },
  // baraj: sürgü kapaklar geçidi bir şeritten ötekine adım adım kaydırır; varmadan ~0,65 sn önce son yerinde durur
  baraj: {
    len: v => 48 + 2 * clamp(v * 1.9, 56, 86),
    build(q, v) {
      const gap = clamp(v * 1.9, 56, 86), beat = v * 0.4, stop = v * 0.65, n = 4, B = EG.BARAJ; let px = 0; q.gates = [];
      for (let i = 0; i < 3; i++) {
        const z = q.z0 - 34 - i * gap, ls = [(Math.random() * 3) | 0]; for (let k = 0; k < n; k++) { const l = ls[k]; ls.push(l === 1 ? pick([0, 2]) : Math.random() < 0.75 ? 1 : 2 - l); }
        const X = [-2.3, 0, 2.3], cAt = gz => { const d = gz - z - stop, k = n - d / beat; if (d <= 0) return X[ls[n]]; const j = clamp(Math.floor(k), 0, n - 1), e = clamp((clamp(k - j, 0, 1) - 0.35) / 0.5, 0, 1); return X[ls[j]] + (X[ls[j + 1]] - X[ls[j]]) * e * e * (3 - 2 * e); };
        for (const w of [0, Math.PI]) egMesh(q, EG.barajKuleGeo(), 0, 0, z, w);
        const R = egMesh(q, EG.barajKapakGeo(), 0, 0, z), L = egMesh(q, EG.barajKapakGeo(), 0, 0, z, Math.PI), g = { z, c: 0 }; let was = 0, mv = 0; q.gates.push(g);
        addMover(z, 2, 'baraj kapağına', gz => { const c = cAt(gz); return [1, -1].map(sd => ({ x: c + sd * (B.g + B.w / 2), z, hw: B.w / 2, hd: B.hd })); }, (bs, d) => {
          R.position.x = bs[0].x - B.w / 2; L.position.x = bs[1].x + B.w / 2; g.c = (R.position.x + L.position.x) / 2;
          const go = Math.abs(g.c - was) > 0.004 ? 1 : 0; if (mv && !go && d > 0 && d < 100 && state === 'play') sfx.stone(); mv = go; was = g.c;
        });
        const x = X[ls[n]]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4, -8]) addSimit(x, FLY_Y, z + dz, i === 2 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { for (const g of q.gates) if (gz > g.z && gz - g.z < 170 && Math.random() < dt * 34) steam(g.c + rand(-1.2, 1.2), rand(0.5, 1.4), g.z + 0.6, rand(-0.6, 0.6), rand(0.4, 1.6), rand(3, 7), rand(0.4, 0.8), rand(0.5, 0.9), 0xf2fbff); egDone(q, gz); }, // geçitten köpürerek akan su
  },
  // filler: yıkanan fil hortumuyla su püskürtür, su martıyı karşı yandaki granit kayaya iter; file doğru asılarak geçilir
  fil: {
    len: v => 44 + 3 * clamp(v * 1.25, 36, 56),
    build(q, v) {
      const gap = clamp(v * 1.25, 36, 56); q.fl = []; let s = pick([-1, 1]), px = 0;
      for (let i = 0; i < 4; i++, s = Math.random() < 0.75 ? -s : s) {
        const z = q.z0 - 28 - i * gap, m = egMesh(q, EG.filGeo(), 0, 0, z, s < 0 ? Math.PI : 0), R = POST_R, k = R / EG.GRANIT.r;
        egMesh(q, EG.granitGeo(i % 3), -s * 2.9, 0, z, rand(0, 6)).scale.set(k, 1, k); obstacles.push({ x: -s * 2.9, z, hw: R, hd: R, top: 99, kind: 'granite', passed: false });
        if (i % 2) { egMesh(q, EG.granitGeo((i + 1) % 3), 0, 0, z - 1, rand(0, 6)).scale.set(k, 1, k); obstacles.push({ x: 0, z: z - 1, hw: R, hd: R, top: 99, kind: 'granite', passed: false }); }
        const x = s * (i % 2 ? 2.7 : 1.4); addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3]) addSimit(x, FLY_Y, z + dz, i === 3 && dz === 1); px = x; q.fl.push({ z, s, m, snd: 0 });
      }
    },
    tick(q, dt, gz) {
      for (const f of q.fl) {
        const d = gz - f.z; if (d > 170 || d < -12) continue; f.m.position.y = Math.sin(t * 1.5 + f.z) * 0.1; f.m.rotation.x = Math.sin(t * 2.2 + f.z) * 0.02;
        if (d < 26 && d > 1) egPull -= f.s * clamp((26 - d) / 12, 0, 1);
        if (!f.snd && d < 42 && d > 0 && state === 'play') { f.snd = 1; sfx.splash(); }
        const A = EG.FIL_AGIZ; for (let i = 0; i < (d < 60 ? 2 : 1); i++) if (Math.random() < dt * 34) steam(f.s * A.x, A.y, f.z + rand(0, d < 60 ? 5 : 1), -f.s * rand(6, 11), rand(1, 3), rand(-0.6, 1.2), rand(0.35, 0.7), rand(0.5, 0.85), 0xd8f4ff);
      }
      egDone(q, gz);
    },
  },
  // ---- Amerika ----
  // geçit balonları: üç dev balon inip çıkar; varmadan ~0,6 sn önce ikisi martının boyunda, biri yukarıda durur: onun altından geçilir
  sisme: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.6, 46, 70),
    build(q, v, n) {
      const S = US.SISME, gap = clamp(v * 1.6, 46, 70), stop = v * 0.6; let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, l = pick([0, 1, 2].filter(w => w !== last)), c = (Math.random() * 4) | 0, ws = OSAKA_X.map((x, j) => ({ m: egMesh(q, US.sismeGeo((c + j) % 4), x, S.low, z), b: egMesh(q, US.cekiciGeo((c + j) % 3), x, 0.2, z + 0.6), ph: rand(0, 6), w: rand(0.8, 1.15) })); last = l; let snd = 0;
        const yAt = (j, d) => { const k = clamp((d - stop) / (v * 0.8), 0, 1), e = k * k * (3 - 2 * k), w = ws[j]; return (j === l ? S.high : S.low) * (1 - e) + (10.6 + Math.sin(d / v * 3.2 * w.w + w.ph) * 4.6) * e; };
        addMover(z, 3, 'dev balona', gz => OSAKA_X.map((x, j) => { const y = yAt(j, gz - z); return { x: Math.abs(y - FLY_Y) < S.half + 0.8 ? x : 60 + j, z, hw: S.r, hd: 1.6, y }; }), (bs, d) => {
          ws.forEach((w, j) => { w.m.position.y = bs[j].y; w.m.rotation.set(Math.sin(t * 1.3 + w.ph) * 0.08, Math.sin(t * 0.7 + w.ph) * 0.14, Math.sin(t + w.ph) * 0.07); w.b.position.y = 0.2 + Math.sin(t * 1.6 + w.ph) * 0.14; });
          if (!snd && d > 0 && d < stop && state === 'play') { snd = 1; sfx.chime(); sparkle(tmp2.set(OSAKA_X[l], FLY_Y + 2, z), 10, 0xffe070, 5, 0.7, 0.35); }
        });
        const x = OSAKA_X[l]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz); },
  },
  // açılan köprü: iki kanat şeridi kapar; kısa kanat kalkar (varmadan ~0,6 sn önce açıktır), onun altından geçilir
  baskul: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.7, 50, 76),
    build(q, v, n) {
      const B = US.BAS, gap = clamp(v * 1.7, 50, 76), stop = v * 0.6 + B.hd, fd = v * 1.1; let s = pick([-1, 1]), px = 0;
      for (let i = 0; i < n; i++, s = Math.random() < 0.7 ? -s : s) {
        const z = q.z0 - 34 - i * gap, sd = s, mk = (side, L) => { const g = new THREE.Group(); g.position.set(side * B.x, B.y, z); g.rotation.y = side < 0 ? Math.PI : 0; const k = new THREE.Mesh(US.kanatGeo(L), vcMat); k.castShadow = true; g.add(k); q.g.add(g); return k; };
        for (const side of [-1, 1]) egMesh(q, US.baskulKuleGeo(), side * B.x, 0, z, side < 0 ? Math.PI : 0); mk(sd, B.uzun); const kk = mk(-sd, B.kisa); let snd = 0;
        const aAt = d => { const e = clamp((d - stop) / fd, 0, 1); return 1.4 * (1 - e * e * (3 - 2 * e)); }; // kısa kanadın açısı
        addMover(z, B.hd + 1, 'köprü kanadına', gz => { const w = B.kisa * Math.cos(aAt(gz - z)) / 2; return [{ x: sd * (B.x - B.uzun / 2), z, hw: B.uzun / 2, hd: B.hd }, { x: -sd * (B.x - w), z, hw: w, hd: B.hd }]; }, (bs, d, dt) => {
          const a = aAt(d); kk.rotation.z = -a; if (!snd && a > 0.1 && d > 0 && state === 'play') { snd = 1; sfx.bell(0.7); }
          if (a > 0.1 && a < 1.3 && Math.random() < dt * 24) steam(-sd * (B.x - 0.6), B.y, z + rand(-1.6, 1.6), rand(-1, 1), rand(-2, 0), 0, rand(0.2, 0.4), rand(0.3, 0.6), 0xdfe6ee);
        });
        const x = -sd * 2.9; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 0, -5]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz); },
  },
  // karnaval maskeleri: üç dev maske kendi çevresinde döner, varmadan ~0,7 sn önce yüzünü gösterir: gülenin açık ağzından geçilir, ötekiler kapalı
  maske: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const gap = clamp(v * 1.5, 44, 66), stop = v * 0.7; let px = 0, last = -1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)); last = f; egMesh(q, US.sahneMavnaGeo(), 0, 0, z); let snd = 0;
        const ms = OSAKA_X.map((x, j) => { const m = egMesh(q, US.maskeGeo(j === f, j === f ? 0 : (i + j) % 3), x, 0, z); m.userData.ph = rand(0.8, 1.2) * pick([-1, 1]); if (j !== f) obstacles.push({ x, z, hw: US.MASKE.r, hd: 0.6, top: 99, kind: 'dev maskeye', passed: false }); return m; });
        zAnims.push({ z0: z + 60, z1: z, tick: (dt, gz) => { const d = gz - z; if (d < -20) return; const e = clamp((d - stop) / (v * 1.6), 0, 1); ms.forEach(m => { m.rotation.y = Math.PI * 2 * e * e * m.userData.ph * 1.2; m.position.y = Math.sin(t * 1.5 + m.position.x) * 0.06; }); if (!snd && d > 0 && d < stop + v * 0.3 && state === 'play') { snd = 1; sfx.chime(); sparkle(tmp2.set(OSAKA_X[f], FLY_Y + 2.6, z), 8, 0xffd060, 4, 0.7, 0.35); } } });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xc890ff); },
  },
  // yandan çark: nehir gemisinin dev çarkı döner, tek boşluğu varmadan ~0,6 sn önce sağda ya da solda durur: oradan geçilir
  cark: {
    short: true, len: (v, n) => 32 + n * clamp(v * 1.7, 50, 76),
    build(q, v, n) {
      const C = US.CARK, gap = clamp(v * 1.7, 50, 76), stop = v * 0.6; let px = 0;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 36 - i * gap, s = pick([-1, 1]), dir = pick([-1, 1]), w = egMesh(q, US.carkGeo(), 0, C.y, z); for (const sd of [-1, 1]) egMesh(q, US.nehirGemisiGeo((i + (sd > 0 ? 1 : 0)) % 2), sd * 8.4, 0, z - 3, sd < 0 ? Math.PI : 0); let snd = 0;
        const aAt = d => (s > 0 ? 0 : Math.PI) + dir * Math.pow(Math.max(0, d - stop) / v, 1.35) * 2.4; // boşluğun açısı: yavaşlayarak durur
        addMover(z, 2, 'dönen çarka', gz => { const c = Math.cos(aAt(gz - z)), o = c > 0.66 ? 1 : c < -0.66 ? -1 : 0; return [{ x: o ? -o * 1.6 : 0, z, hw: o ? 2.8 : 4.4, hd: 0.7 }]; }, (bs, d, dt) => {
          w.rotation.z = aAt(d); if (!snd && d > 0 && d < stop + 2 && state === 'play') { snd = 1; sfx.bell(0.6); sparkle(tmp2.set(s * 3, FLY_Y, z), 8, 0xffe070, 4, 0.7, 0.35); }
          if (d > stop && d < 150 && Math.random() < dt * 30) steam(rand(-4, 4), 0.6, z + rand(-0.8, 0.8), dir * rand(1, 3), rand(1, 3), 0, rand(0.25, 0.5), rand(0.3, 0.6), 0xf0faff);
        });
        const x = s * 2.9; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 0, -5]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz); },
  },
  // iskeledeki foklar: üç dev fok inip kalkar; varmadan ~0,6 sn önce ikisi iskelede dikilir, biri suya dalar: onun üstünden geçilir
  fok: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const S = US.FOK, gap = clamp(v * 1.5, 44, 66), stop = v * 0.6; let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, l = pick([0, 1, 2].filter(w => w !== last)), ws = OSAKA_X.map((x, j) => { egMesh(q, US.iskelePadGeo(), x, 0, z - 2.6); return { m: egMesh(q, US.fokGeo((i + j) % 3), x, S.up, z), ph: rand(0, 6), w: rand(0.8, 1.2) }; }); last = l; let snd = 0;
        const yAt = (j, d) => { const k = clamp((d - stop) / (v * 0.7), 0, 1), e = k * k * (3 - 2 * k), w = ws[j]; return (j === l ? S.down : S.up) * (1 - e) + (-2.8 + Math.sin(d / v * 3.4 * w.w + w.ph) * 3.6) * e; };
        addMover(z, 3, 'dev foka', gz => OSAKA_X.map((x, j) => { const y = yAt(j, gz - z); return { x: y > -3 ? x : 60 + j, z, hw: S.r, hd: S.hd, y }; }), (bs, d, dt) => {
          ws.forEach((w, j) => { w.m.position.y = bs[j].y; w.m.rotation.z = Math.sin(t * 3 + w.ph) * 0.08; w.m.rotation.y = Math.sin(t * 1.4 + w.ph) * 0.2; w.m.visible = bs[j].y > -6.7; if (d > 0 && d < 140 && bs[j].y < -0.5 && bs[j].y > -6 && Math.random() < dt * 12) steam(OSAKA_X[j] + rand(-1.4, 1.4), 0.4, z + rand(-1, 1.6), rand(-1, 1), rand(1.5, 3.5), 0, rand(0.2, 0.4), rand(0.3, 0.6), 0xf0faff); });
          if (!snd && d > 0 && d < stop && state === 'play') { snd = 1; sfx.splash(); sparkle(tmp2.set(OSAKA_X[l], 2.5, z), 10, 0xbfeaff, 5, 0.7, 0.4); }
        });
        const x = OSAKA_X[l]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz); },
  },
  // su ejderhası: gövdesi bir sağda bir solda sudan kemer çizer (her kemer iki şeridi örter), başı en önde; hep ters yandan kıvrılarak geçilir
  ejder: {
    len: v => 46 + 5 * clamp(v * 1.15, 34, 52),
    build(q, v) {
      const E = US.EJDER, gap = clamp(v * 1.15, 34, 52); let s = pick([-1, 1]), px = 0; q.ks = [];
      for (let i = 0; i < 5; i++, s = -s) {
        const z = q.z0 - 30 - i * gap, x = s * 1.9; q.ks.push({ m: egMesh(q, US.ejderKemerGeo(), x, 0, z), z, x, ph: i * 1.1 }); obstacles.push({ x, z, hw: E.hw, hd: E.half, top: 99, kind: 'su ejderhasına', passed: false });
        if (i === 0) { const b = egMesh(q, US.ejderBasGeo(), x, 0, z + 12.5); q.ks.push({ m: b, z: z + 12.5, x, ph: 0, bas: true }); obstacles.push({ x, z: z + 13, hw: 1.9, hd: 2.6, top: 99, kind: 'su ejderhasına', passed: false }); }
        const fx = -s * 2.9; addSimit((px + fx) / 2, FLY_Y, z + gap / 2, false); for (const dz of [6, 2, -2, -6]) addSimit(fx, FLY_Y, z + dz, i === 4 && dz === -6); px = fx;
      }
    },
    tick(q, dt, gz) {
      for (const k of q.ks) { const d = gz - k.z; if (d > 190 || d < -30) continue; k.m.position.y = Math.sin(t * 2 + k.ph) * 0.22; k.m.position.x = k.x + Math.sin(t * 1.5 + k.ph) * 0.12; if (k.bas) k.m.rotation.z = Math.sin(t * 2.4) * 0.07; if (Math.random() < dt * 9) steam(k.x + rand(-2, 2), 0.4, k.z + rand(-6, 6), rand(-1, 1), rand(1, 3), 0, rand(0.25, 0.45), rand(0.3, 0.6), 0xf0faff); }
      egDone(q, gz, 25, 0xffc21e);
    },
  },
  // dev dalga: üç şeridi kaplayan dalganın bir yerinde tünel var; varmadan önce tünel başka şeride kayar (oradaki dalga dibe dalıp yer değiştirir) ve durur
  tup: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.7, 50, 74),
    build(q, v, n) {
      const S = US.DALGA, gap = clamp(v * 1.7, 50, 74); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)), g = pick([0, 1, 2].filter(w => w !== f)), o = 3 - f - g, a = OSAKA_X[g], b = OSAKA_X[f]; last = f; let snd = 0;
        egMesh(q, US.kabartiGeo(), 0, 0, z).material = tupMat; const tup = egMesh(q, US.tupGeo(), a, 0, z), mv = egMesh(q, US.dalgaGeo(i % 3), b, 0, z), st = egMesh(q, US.dalgaGeo((i + 1) % 3), OSAKA_X[o], 0, z); tup.material = mv.material = st.material = tupMat;
        const eAt = d => { const k = clamp((v * 1.45 - d) / (v * 0.75), 0, 1); return k * k * (3 - 2 * k); };
        addMover(z, 2, 'dev dalgaya', gz => { const e = eAt(gz - z), y = -Math.sin(Math.PI * e) * 8; return [{ x: OSAKA_X[o], z, hw: S.r, hd: S.hd, e, y: 0 }, { x: y < -5 ? 60 : b + (a - b) * e, z, hw: S.r, hd: S.hd, e, y }]; }, (bs, d, dt) => {
          const { e, y } = bs[1]; mv.position.set(b + (a - b) * e, y, z); mv.visible = y > -7.8; tup.position.x = a + (b - a) * e; tup.position.y = Math.sin(t * 2.2 + i) * 0.08; tup.rotation.z = Math.sin(t * 1.3) * 0.04; st.position.y = Math.sin(t * 2 + i) * 0.14;
          if (d > 24 && d < 140 && Math.random() < dt * 14) steam(rand(-6, 6), rand(0.4, 2), z + 2.4, rand(-1, 1), rand(1, 3), 1, rand(0.2, 0.45), rand(0.3, 0.6), 0xf4fcff);
          if (!snd && e > 0.05 && d > 0 && state === 'play') { snd = 1; sfx.splash(); }
        });
        addSimit((px + b) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(b, FLY_Y, z + dz, i === n - 1 && !dz); px = b;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0x8ae0f0); },
  },
  // zıplayan kambur balinalar: balina bir yandan sıçrar, karşı yana ve ortaya düşer; atladığı yan boş kalır
  kambur: {
    len: v => 34 + 3 * clamp(v * 2, 60, 88),
    build(q, v) {
      const K = US.KAMBUR, gap = clamp(v * 2, 60, 88); let px = 0;
      for (let i = 0; i < 3; i++) {
        const z = q.z0 - 38 - i * gap, b = pick([-1, 1]), m = egMesh(q, US.kamburGeo(), -b * 10, -5, z); let s1 = 0, s2 = 0; m.rotation.order = 'YXZ'; m.rotation.y = b > 0 ? 0 : Math.PI;
        const eAt = d => clamp((v * 1.6 - d) / (v * 1.05), 0, 1);
        addMover(z, 2, 'kambur balinaya', gz => { const e = eAt(gz - z); return [{ x: e > 0.72 ? b * K.x : 60, z, hw: K.hw, hd: K.hd, e }]; }, (bs, d, dt) => {
          const e = bs[0].e; m.visible = e > 0.01; m.position.set(-b * 10 + (b * K.x + b * 10) * e, -5 + 9.3 * e + Math.sin(Math.PI * e) * 9 + (e >= 1 ? Math.sin(t * 3) * 0.12 : 0), z); m.rotation.z = 0.95 - 1.15 * e; const k = clamp((e - 0.45) / 0.5, 0, 1), w = k * k * (3 - 2 * k) * 1.35; m.rotation.y = b > 0 ? -w : Math.PI + w; // düşerken burnunu martıya döner: kuyruğu boş yana taşmaz
          if (d > 0 && d < 170 && e < 0.9 && Math.random() < dt * 14) steam(b * rand(0.2, 3.6), 0.3, z + rand(-1.4, 1.4), 0, rand(0.6, 1.6), 0, rand(0.2, 0.5), rand(0.3, 0.6), 0xe8faff); // düşeceği yer köpürür
          if (!s1 && e > 0.02 && d > 0 && state === 'play') { s1 = 1; sfx.splash(); for (let j = 0; j < 8; j++) steam(-b * 9 + rand(-1.5, 1.5), 0.5, z + rand(-1, 1), rand(-2, 2), rand(3, 7), 0, rand(0.3, 0.7), rand(0.4, 0.8), 0xf4fcff); }
          if (!s2 && e >= 1 && d > 0 && state === 'play') { s2 = 1; sfx.splash(); sfx.horn(); for (let j = 0; j < 14; j++) steam(b * K.x + rand(-2.6, 2.6), 1, z + rand(-1.6, 1.6), rand(-3, 3), rand(3, 8), rand(-1, 1), rand(0.3, 0.8), rand(0.5, 0.9), 0xf4fcff); }
        });
        const x = -b * 2.9; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === 2 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xbfeaff); },
  },
  // makaron kulesi: tabakta bir sağa bir sola sallanır, varmadan ~0,7 sn önce b yanına yatıp kalır; öteki yan boştur
  makaron: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const M = FR.MAKARON, gap = clamp(v * 1.5, 44, 66); let px = 0;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, b = pick([-1, 1]), ph = rand(0, 6); egMesh(q, FR.tabakGeo(), 0, 0, z); const m = egMesh(q, FR.makaronGeo(i % 3), 0, 0.45, z); let snd = 0;
        const aAt = d => { const k = clamp((v * 1.15 - d) / (v * 0.5), 0, 1), e = k * k * (3 - 2 * k); return Math.sin(d / v * 4.2 + ph) * 0.13 * (1 - e) + b * M.lean * e; };
        addMover(z, 2, 'makaron kulesine', gz => { const a = aAt(gz - z), x = Math.tan(a) * 4.7; return [{ x: x / 2, z, hw: M.r + Math.abs(x) / 2, hd: M.r, a }]; }, (bs, d, dt) => {
          const a = bs[0].a; m.rotation.z = -a + (Math.abs(a) > 0.3 ? Math.sin(t * 9) * 0.015 : 0);
          if (d > 0 && d < v * 0.9 && Math.random() < dt * 14) steam(b * rand(0.6, 3), rand(5, 8), z + rand(-1, 1), b * rand(0.5, 2), rand(-3, -1), 0, rand(0.1, 0.22), rand(0.4, 0.7), pick([0xf4a0c0, 0xa8dcc0, 0xfad890]));
          if (!snd && d > 0 && d < v * 1.05 && state === 'play') { snd = 1; sfx.topple(); }
        });
        const x = -b * 3; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xf4a0c0); },
  },
  // aşk kilitleri: yan yana üç dev kilit; birinin kolu açılır, kilit suya düşer, yeri boş kalır
  kilit: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const S = FR.KILIT, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, l = pick([0, 1, 2].filter(w => w !== last)); last = l; egMesh(q, FR.korkulukGeo(), 0, 0, z + 0.2); let snd = 0;
        const ws = OSAKA_X.map((x, j) => ({ m: egMesh(q, FR.kilitGeo((i + j) % 3), x, 1.6, z), h: egMesh(q, FR.halkaGeo(), x - 0.85, 5.7, z) }));
        const eAt = d => clamp((v * 1.7 - d) / (v * 1.1), 0, 1);
        addMover(z, 2, 'aşk kilidine', gz => { const e = eAt(gz - z), y = -10 * clamp((e - 0.4) / 0.6, 0, 1) ** 2; return OSAKA_X.map((x, j) => ({ x: j === l && y < -6 ? 60 : x, z, hw: S.r, hd: S.hd, y: j === l ? y : 0, e })); }, (bs, d) => {
          const e = bs[0].e; ws.forEach((w, j) => { const y = bs[j].y, sw = Math.sin(t * 2 + j) * 0.04, a = j === l ? clamp(e / 0.35, 0, 1) : 0; w.m.position.y = 1.6 + y; w.h.position.y = 5.7 + y; w.m.rotation.z = sw; w.h.rotation.y = -a * 2.2; w.h.position.y += a * 0.5; w.m.visible = w.h.visible = y > -9.5; });
          if (!snd && e > 0.05 && d > 0 && state === 'play') { snd = 1; sfx.click(); sfx.chime(); sparkle(tmp2.set(OSAKA_X[l], 7, z), 10, 0xffd060, 5, 0.7, 0.4); }
          if (snd === 1 && bs[l].y < -5) { snd = 2; sfx.splash(); for (let j = 0; j < 8; j++) steam(OSAKA_X[l] + rand(-1.4, 1.4), 0.6, z + rand(-1, 1), rand(-2, 2), rand(3, 6), 0, rand(0.25, 0.5), rand(0.4, 0.7), 0xf0faff); }
        });
        const x = OSAKA_X[l]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xffd060); },
  },
  // dev uçurtmalar: iki uçurtma sağa sola dolanır, varmadan ~0,6 sn önce iki şeritte durulur; kalan şerit boştur
  ucurtma: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const S = FR.UCURT, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)), ls = [0, 1, 2].filter(w => w !== f), ph = rand(0, 6); last = f; let snd = 0; egMesh(q, FR.ipSalGeo(), 0, 0, z - 1);
        const ms = ls.map((l, j) => ({ m: egMesh(q, FR.ucurtmaGeo((i + j) % 3), OSAKA_X[l], FLY_Y, z), ip: egMesh(q, US.ipGeo(), 0, 1.6, z) }));
        const xAt = (j, d) => { const k = clamp((v * 1.2 - d) / (v * 0.6), 0, 1), e = k * k * (3 - 2 * k); return Math.sin(d / v * 3 + ph + j * Math.PI) * 3.6 * (1 - e) + OSAKA_X[ls[j]] * e; };
        addMover(z, 2, 'dev uçurtmaya', gz => ls.map((l, j) => ({ x: xAt(j, gz - z), z: z + (j ? 0.5 : -0.5), hw: S.r, hd: S.hd })), (bs, d) => {
          ms.forEach((w, j) => { const x = bs[j].x, y = FLY_Y + Math.sin(t * 2.4 + j * 2) * 0.25; w.m.position.set(x, y, bs[j].z); w.m.rotation.z = Math.sin(t * 3 + j) * 0.12 - (x - xAt(j, d + 2)) * 0.5; const dx = x - (j ? 2.4 : -2.4), dy = y - 2; w.ip.position.set(j ? 2.4 : -2.4, 2, bs[j].z); w.ip.rotation.set(-Math.PI / 2, 0, 0); w.ip.rotation.order = 'ZXY'; w.ip.rotation.z = -Math.atan2(dx, dy); w.ip.scale.z = Math.hypot(dx, dy) / 2.5; });
          if (!snd && d > 0 && d < v * 0.9 && state === 'play') { snd = 1; sfx.whoosh(); }
        });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xffd060); },
  },
  // dev ıstakoz: gövdesi ortada, iki kıskacı iki yanda şaklar; varmadan b yanındaki kıskacını suya indirir, oradan geçilir
  istakoz: {
    len: v => 34 + 3 * clamp(v * 1.7, 50, 74),
    build(q, v) {
      const S = FR.ISTAKOZ, gap = clamp(v * 1.7, 50, 74); let px = 0;
      for (let i = 0; i < 3; i++) {
        const z = q.z0 - 36 - i * gap, b = pick([-1, 1]), g = egMesh(q, FR.istakozGeo(), 0, 0, z), ks = [-1, 1].map(s => egMesh(q, FR.kiskacGeo(), s * 3, 0, z)); let snd = 0;
        obstacles.push({ x: 0, z, hw: S.r, hd: S.r, top: 99, kind: 'dev ıstakoza', passed: false });
        const yAt = (s, d) => { const k = clamp((v * 1.25 - d) / (v * 0.6), 0, 1), e = k * k * (3 - 2 * k); return (-1.6 + Math.sin(d / v * 3.6 + s) * 1.6) * (1 - e) + (s === b ? S.down : S.up) * e; };
        addMover(z, 2, 'dev ıstakoza', gz => [-1, 1].map(s => { const y = yAt(s, gz - z); return { x: y > -4 ? s * 3 : 60 + s, z, hw: S.r, hd: 1, y }; }), (bs, d, dt) => {
          g.position.y = Math.sin(t * 1.8) * 0.14; g.rotation.y = b * clamp((v - d) / v, 0, 1) * 0.25; ks.forEach((m, j) => { m.position.y = bs[j].y; m.visible = bs[j].y > -8.2; m.rotation.z = Math.sin(t * 4 + j) * 0.08; m.scale.x = 1 - Math.max(0, Math.sin(t * 8 + j * 2)) * 0.14; });
          if (d > 0 && d < 130 && Math.random() < dt * 10) steam(pick([-3, 0, 3]) + rand(-1, 1), 0.4, z + rand(0, 1.6), rand(-1, 1), rand(1.5, 3.5), 0, rand(0.2, 0.4), rand(0.3, 0.6), 0xf0faff);
          if (!snd && d > 0 && d < v * 0.95 && state === 'play') { snd = 1; sfx.splash(); }
        });
        const x = b * 3; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === 2 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xff8a6a); },
  },
  // dev flamingolar: üç flamingo yan yana durur; biri kanat çırpıp havalanır, yeri boş kalır
  flamingo: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const R = FR.FLAM.r, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)); last = f; let snd = 0;
        const ms = OSAKA_X.map((x, j) => { egMesh(q, FR.yuvaGeo(), x, 0, z); return egMesh(q, FR.flamGeo((i + j) % 3), x, 0.3, z); }), ks = [-1, 1].map(() => egMesh(q, FR.flamKanatGeo(), OSAKA_X[f], 4.8, z));
        const yAt = d => { const k = clamp((v * 1.35 - d) / (v * 0.75), 0, 1); return 17 * k * k; };
        addMover(z, 2, 'dev flamingoya', gz => { const y = yAt(gz - z); return OSAKA_X.map((x, j) => ({ x: j === f && y > 7.5 ? 60 : x, z, hw: R, hd: 1.2, y: j === f ? y : 0 })); }, (bs, d, dt) => {
          const y = bs[f].y, hazir = d < v * 2.3 && d > v * 0.5; ms.forEach((m, j) => { m.position.y = 0.3 + bs[j].y + Math.sin(t * 2 + j * 2) * 0.06; m.rotation.z = Math.sin(t * 1.7 + j) * 0.04; m.visible = bs[j].y < 16.8; });
          ks.forEach((m, j) => { m.visible = hazir && y < 16.8; m.position.set(OSAKA_X[f] + (j ? 0.8 : -0.8), 4.9 + y, z - 0.2); m.rotation.set(0, j ? 0 : Math.PI, Math.sin(t * 16) * 0.65); });
          if (hazir && y < 3 && Math.random() < dt * 14) steam(OSAKA_X[f] + rand(-1.4, 1.4), 0.5, z, rand(-2, 2), rand(1, 3), 0, rand(0.2, 0.4), rand(0.3, 0.5), 0xf0faff);
          if (!snd && d > 0 && y > 0.1 && state === 'play') { snd = 1; sfx.gust(); }
        });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xff9ac0); },
  },
  // parfüm şişeleri: ortadaki dev şişenin ağzı sağa sola döner, sonra b yanında durup bulut püskürtür; öteki yan boştur
  parfum: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const S = FR.SISE, gap = clamp(v * 1.5, 44, 66); let px = 0;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, b = pick([-1, 1]); let snd = 0; egMesh(q, FR.sandalGeo(), 0, 0, z); const g = egMesh(q, FR.siseGeo(i % 3), 0, 0.5, z), h = egMesh(q, FR.hortumGeo(), 0, 6.8, z), c = egMesh(q, FR.bulutGeo(), b * 3, 5, z);
        obstacles.push({ x: 0, z, hw: S.r, hd: 1.1, top: 99, kind: 'parfüm şişesine', passed: false });
        const eAt = d => clamp((v * 1.5 - d) / (v * 0.5), 0, 1);
        addMover(z, 2, 'parfüm şişesine', gz => { const e = eAt(gz - z); return [{ x: e > 0.4 ? b * 3.1 : 60, z, hw: S.bulut, hd: 1, e }]; }, (bs, d, dt) => {
          const e = bs[0].e, w = d > v * 2 ? Math.sin(d / v * 5) : b; h.rotation.y = damp(h.rotation.y, w > 0 ? 0 : Math.PI, 12, dt); g.scale.y = 1 - (e > 0 && e < 1 ? Math.sin(e * Math.PI) * 0.07 : 0); h.position.y = 0.5 + 6.3 * g.scale.y;
          c.visible = e > 0.02; c.scale.setScalar(Math.max(0.02, e) * (1 + Math.sin(t * 5) * 0.03)); c.position.x = b * (1.6 + 1.6 * e); c.rotation.y = t * 0.4;
          if (e > 0 && d > -4 && Math.random() < dt * 18) steam(b * rand(1.4, 4), rand(3, 7.6), z + rand(-1, 1), b * rand(1, 4), rand(-0.6, 0.6), 0, rand(0.2, 0.45), rand(0.4, 0.7), pick([0xffd8e8, 0xf4d0ff, 0xffffff]));
          if (!snd && e > 0 && d > 0 && state === 'play') { snd = 1; sfx.steam(); }
        });
        const x = -b * 3; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xf4a0d8); },
  },
  // ---- Almanya ----
  // liman vinçleri: iki şeritte asılı konteyner; vinç f'dekini havadan g'ye taşır, f boşalır
  vinc: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.6, 46, 68),
    build(q, v, n) {
      const R = DE.KONT.r, gap = clamp(v * 1.6, 46, 68); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 36 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)), g = pick([0, 1, 2].filter(w => w !== f)), o = 3 - f - g; last = f; let snd = 0;
        egMesh(q, DE.vincGeo(i % 3), 0, 0, z); const ms = [0, 1].map(j => egMesh(q, DE.konteynerGeo((i + j) % 3), 0, 4.9, z)), eAt = d => { const k = clamp((v * 1.6 - d) / (v * 0.85), 0, 1); return k * k * (3 - 2 * k); };
        addMover(z, 2, 'asılı konteynere', gz => { const e = eAt(gz - z); return [{ x: OSAKA_X[f] + (OSAKA_X[g] - OSAKA_X[f]) * e, z, hw: R, hd: R, e }, { x: OSAKA_X[o], z, hw: R, hd: R, e: 0 }]; }, (bs, d) => {
          const e = bs[0].e; ms.forEach((m, j) => { m.position.set(bs[j].x, 4.9 + (j ? 0 : Math.sin(Math.PI * e) * 4.4) + Math.sin(t * 1.7 + j * 2) * 0.08, z); m.rotation.z = j ? Math.sin(t * 1.3) * 0.02 : Math.sin(Math.PI * 2 * e) * 0.1 * Math.sign(f - g); });
          if (!snd && e > 0.04 && d > 0 && state === 'play') { snd = 1; sfx.horn(); }
        });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xffc42e); },
  },
  // dev ördekler: banyo ördeği sırası yandan yüzerek geçer; eksik ördeğin yeri martı gelirken f şeridindedir
  ordek: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const R = DE.ORD.r, gap = clamp(v * 1.5, 44, 66), N = [-4, -3, -2, -1, 1, 2, 3, 4]; let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)), s = pick([-1, 1]); last = f; let snd = 0;
        const ms = N.map((j, w) => egMesh(q, DE.ordekGeo((w + i) % 3), 0, 0, z, s > 0 ? 0 : Math.PI)), off = d => -s * Math.min(9, Math.max(0, d / v - 0.35) * 4.2);
        addMover(z, 2, 'dev ördeğe', gz => { const e = off(gz - z); return N.map(j => ({ x: OSAKA_X[f] + j * 3 + e, z, hw: R, hd: R })); }, (bs, d) => {
          ms.forEach((m, w) => { m.position.set(bs[w].x, Math.sin(t * 3 + w * 0.9) * 0.16 - 0.1, z); m.rotation.y = s > 0 ? 0 : Math.PI; m.rotation.x = Math.sin(t * 3 + w * 1.4) * 0.07; });
          if (!snd && d > 0 && d < v * 1.6 && state === 'play') { snd = 1; sfx.splash(); }
        });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xffd23a); },
  },
  // ---- İspanya ----
  // dev dondurmalar: üç dondurma yan yana; biri erir, yere yayılır, üstünden geçilir
  dondurma: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const R = ES.DOND.r, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)); last = f; let snd = 0;
        const ms = OSAKA_X.map((x, j) => egMesh(q, ES.kulahGeo((i + j) % 3), x, 0.2, z)), su = egMesh(q, ES.birikintiGeo((i + f) % 3), OSAKA_X[f], 0.1, z), eAt = d => { const k = clamp((v * 1.6 - d) / (v * 0.95), 0, 1); return k * k * (3 - 2 * k); };
        addMover(z, 2, 'dev dondurmaya', gz => { const e = eAt(gz - z); return OSAKA_X.map((x, j) => ({ x: j === f && e > 0.7 ? 60 : x, z, hw: R, hd: R, e: j === f ? e : 0 })); }, (bs, d, dt) => {
          ms.forEach((m, j) => { const e = bs[j].e, s = 1 - e * 0.93; m.scale.set(1 + e * 0.15, s, 1 + e * 0.15); m.rotation.z = Math.sin(t * 2.2 + j * 2) * 0.05 * (1 - e); m.visible = s > 0.09; m.position.y = 0.2 + Math.sin(t * 1.8 + j * 2) * 0.08; });
          const e = bs[f].e; su.visible = e > 0.05; su.scale.set(0.3 + e * 0.75, 1, 0.3 + e * 0.75); su.position.y = 0.12 + Math.sin(t * 1.8) * 0.05;
          if (d < v * 2.2 && d > 0 && Math.random() < dt * 16) steam(OSAKA_X[f] + rand(-1.3, 1.3), rand(1, 7) * (1 - e * 0.8), z + rand(0.6, 1.4), 0, rand(-4, -1.5), 0, rand(0.12, 0.28), rand(0.4, 0.7), pick([0xf8a0b8, 0xfdf6e8, 0xa8e0c0]));
          if (!snd && e > 0.3 && d > 0 && state === 'play') { snd = 1; sfx.splash(); }
        });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xf8a0b8); },
  },
  // plaj topları: üç trambolinde üç dev top zıplar; biri göğe fırlar, altından geçilir
  plajtop: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const R = ES.TOPB.r, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)), ph = rand(0, 3); last = f; let snd = 0;
        const ts = OSAKA_X.map((x, j) => egMesh(q, ES.trambolinGeo((i + j) % 3), x, 0, z)), ms = OSAKA_X.map((x, j) => egMesh(q, ES.plajTopGeo((i + j) % 3), x, 4, z)), kAt = d => clamp((v * 1.35 - d) / (v * 0.7), 0, 1);
        addMover(z, 2, 'dev plaj topuna', gz => { const k = kAt(gz - z), y = 17 * Math.sin(k * Math.PI / 2); return OSAKA_X.map((x, j) => ({ x: j === f && y > 5.5 ? 60 : x, z, hw: R, hd: R, y: j === f ? y : 0, k: j === f ? k : 0 })); }, (bs, d) => {
          ms.forEach((m, j) => { const b = Math.abs(Math.sin(t * 3.4 + ph + j * 1.05)), k = bs[j].k, lo = 2.1 + b * 3.4; m.position.y = k ? Math.max(2.1 + bs[j].y, lo * (1 - k)) : lo; const sq = !k && b < 0.18 ? (0.18 - b) * 0.9 : 0; m.scale.set(1 + sq, 1 - sq, 1 + sq); m.rotation.x = t * (j + 1) * 0.6; ts[j].scale.y = 1 - sq; });
          if (!snd && bs[f].k > 0.05 && d > 0 && state === 'play') { snd = 1; sfx.whoosh(); sparkle(tmp2.set(OSAKA_X[f], 2, z), 10, 0xfff0b0, 6, 0.5, 0.35); }
        });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xffc42e); },
  },
  // ---- İngiltere ----
  // açılan köprü: iki kuleli köprünün iki kanadı yolu kapar; varmadan b yanındaki kanat kalkar, oradan geçilir
  acilir: {
    len: v => 36 + 2 * clamp(v * 1.9, 60, 84),
    build(q, v) {
      const N = GB.KANAT, gap = clamp(v * 1.9, 60, 84); let px = 0;
      for (let i = 0; i < 2; i++) {
        const z = q.z0 - 40 - i * gap, b = i && Math.random() < 0.7 ? -Math.sign(px) : pick([-1, 1]); let snd = 0; egMesh(q, GB.kopruGeo(), 0, 0, z).castShadow = true;
        const ms = [-1, 1].map(s => egMesh(q, GB.yolKanatGeo(), s * N.len, N.y, z)), kAt = d => { const k = clamp((v * 1.7 - d) / (v * 0.95), 0, 1); return k * k * (3 - 2 * k); };
        addMover(z, 3, 'açılan kanada', gz => { const k = kAt(gz - z); return [-1, 1].map(s => ({ x: s === b && k > 0.75 ? 60 : s * 3.3, z, hw: 3.35, hd: 1.7, k: s === b ? k : 0 })); }, (bs, d) => {
          ms.forEach((m, j) => { const a = bs[j].k * 1.42; m.rotation.set(0, j ? Math.PI : 0, 0); m.rotation.z = j ? a : a; });
          if (!snd && d > 0 && bs[b < 0 ? 0 : 1].k > 0.02 && state === 'play') { snd = 1; sfx.bell(0.7); sfx.horn(); }
        });
        const x = b * 2.6; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [7, 3, -1, -5]) addSimit(x, FLY_Y, z + dz, i === 1 && dz === -1); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0x9ad8f4); },
  },
  // dev çay fincanları: üç fincan suda döner; biri dolup batar, yerinden geçilir
  fincan: {
    short: true, len: (v, n) => 30 + n * clamp(v * 1.5, 44, 66),
    build(q, v, n) {
      const S = GB.FINC, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
      for (let i = 0; i < n; i++) {
        const z = q.z0 - 34 - i * gap, f = pick([0, 1, 2].filter(w => w !== last)); last = f; let snd = 0;
        const ms = OSAKA_X.map((x, j) => egMesh(q, GB.fincanGeo((i + j) % 3), x, 0, z)), eAt = d => clamp((v * 1.6 - d) / (v * 0.95), 0, 1);
        addMover(z, 2, 'dev fincana', gz => { const e = eAt(gz - z), y = S.down * e * e; return OSAKA_X.map((x, j) => ({ x: j === f && y < -5 ? 60 : x, z, hw: S.r, hd: S.r, y: j === f ? y : 0, e: j === f ? e : 0 })); }, (bs, d, dt) => {
          ms.forEach((m, j) => { m.position.y = bs[j].y + Math.sin(t * 1.8 + j * 2) * 0.1; m.rotation.y = t * (j % 2 ? 0.7 : -0.7) * (1 + bs[j].e * 6); m.rotation.z = Math.sin(t * 1.6 + j) * 0.05 * (1 + bs[j].e * 3); m.visible = bs[j].y > -8.6; });
          if (d < 130 && d > 0 && Math.random() < dt * 9) { const j = (Math.random() * 3) | 0; if (j !== f) steam(OSAKA_X[j] + rand(-0.7, 0.7), 6, z, rand(-0.3, 0.3), rand(1, 2), 0, rand(0.2, 0.4), rand(0.6, 1), 0xffffff); }
          if (bs[f].e > 0 && bs[f].e < 1 && Math.random() < dt * 24) steam(OSAKA_X[f] + rand(-1.6, 1.6), 0.5, z + rand(-1, 1), rand(-2, 2), rand(2, 5), 0, rand(0.2, 0.45), rand(0.3, 0.6), pick([0xf0faff, 0xc07a48]));
          if (!snd && bs[f].y < -2 && d > 0 && state === 'play') { snd = 1; sfx.splash(); }
        });
        const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, i === n - 1 && !dz); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xf8b8c8); },
  },
  // ---- Brezilya ----
  // havai fişek mavnaları: yan yana üç mavna, ikisinin fitili yanar (kırmızı uyarı) ve kıvılcım sütunu fışkırır; yeşil işaretlinin üstünden geçilir
  havai: {
    len: v => 46 + 3 * clamp(v * 1.35, 40, 62),
    build(q, v) {
      const gap = clamp(v * 1.35, 40, 62); q.fs = []; let px = 0, last = 1;
      for (let i = 0; i < 4; i++) {
        const z = q.z0 - 30 - i * gap, f = pick([0, 1, 2].filter(l => l !== last)); last = f;
        OSAKA_X.forEach((x, l) => {
          egMesh(q, BR.mavnaGeo((i + l) % 3), x, 0, z); const sign = egMesh(q, BR.uyariGeo(l !== f), x, 5.2, z); if (l === f) { q.fs.push({ z, x, sign, safe: true }); return; }
          const col = egMesh(q, BR.fisekGeo(), x, 0.8, z, 0, fisekMat); col.scale.set(1.2, 0.02, 1.2); col.visible = false; obstacles.push({ x, z, hw: BR.FISEK.r, hd: 1.0, top: 99, kind: 'havai fişeğe', passed: false }); q.fs.push({ z, x, sign, col, on: 0, at: v * 1.15 });
        });
        addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(OSAKA_X[f], FLY_Y, z + dz, i === 3 && !dz); px = OSAKA_X[f];
      }
    },
    tick(q, dt, gz) {
      for (const f of q.fs) {
        const d = gz - f.z; if (d > 190 || d < -30) continue; f.sign.position.y = 5.0 + Math.sin(t * 5 + f.x) * 0.25; f.sign.rotation.y = f.safe ? 0 : Math.sin(t * 9) * 0.3; f.sign.visible = d > (f.safe ? 14 : f.at);
        if (f.safe) continue; const on = d < f.at; f.on = damp(f.on, on ? 1 : 0, 11, dt); f.col.visible = f.on > 0.02; f.col.scale.y = Math.max(0.02, f.on * (1 + Math.sin(t * 22 + f.x) * 0.04)); f.col.rotation.y = t * 5;
        if (on && !f.snd && d > 0 && state === 'play') { f.snd = 1; if (f.x < 1) sfx.whoosh(); sparkle(tmp2.set(f.x, 7, f.z), 12, pick([0xffc928, 0xf0409a, 0x18b8b0]), 7, 0.9, 0.5); }
        if (!on && Math.random() < dt * 20) steam(f.x + 0.5, 3, f.z, rand(-1, 1), rand(1, 3), rand(-0.5, 0.5), rand(0.2, 0.4), rand(0.2, 0.35), 0xffd040); // yanan fitil
      }
      egDone(q, gz, 25, 0xff8ad0);
    },
  },
  // gökkuşağı yolu: kıvrılan renkli şeridin üstü boştur, iki kıyısını fırtına bulutları tutar
  gokkusagi: {
    len: () => 30 + BR.GOK.len,
    build(q) {
      const s = pick([-1, 1]), G = BR.GOK, z0 = q.z0 - 18, r = egMesh(q, BR.gokYolGeo(), 0, 3.3, z0, 0, gokMat); r.scale.x = s; q.bl = [];
      for (let u = 14, i = 0; u < G.len - 10; u += 8.4, i++) {
        const c = s * BR.gokX(u); for (const sd of [-1, 1]) { const x = c + sd * (1.72 + BR.BULUT.r); if (Math.abs(x) > EDGE + 1.6) continue; const b = egMesh(q, BR.bulutGeo((i + (sd > 0 ? 1 : 0)) % 3), x, FLY_Y, z0 - u); b.scale.setScalar(1.1); q.bl.push({ b, ph: i + sd }); obstacles.push({ x, z: z0 - u, hw: BR.BULUT.r, hd: 1.0, top: 99, kind: 'buluta', passed: false }); }
        addSimit(s * BR.gokX(u + 4.2), FLY_Y, z0 - u - 4.2, i % 6 === 5);
      }
    },
    tick(q, dt, gz) { for (const b of q.bl) { b.b.position.y = FLY_Y + Math.sin(t * 2.2 + b.ph) * 0.18; b.b.rotation.z = Math.sin(t * 1.7 + b.ph) * 0.08; } egDone(q, gz, 30, 0xff9ad0); },
  },
  // fırtına: yan yana iki kızgın bulut ve bir güneş; bulutların altına yıldırım düşer, güneşin altından geçilir
  firtina: {
    len: v => 46 + 3 * clamp(v * 1.35, 40, 62),
    build(q, v) {
      const gap = clamp(v * 1.35, 40, 62); q.fs = []; let px = 0, last = 1;
      for (let i = 0; i < 4; i++) {
        const z = q.z0 - 30 - i * gap, f = pick([0, 1, 2].filter(l => l !== last)); last = f;
        OSAKA_X.forEach((x, l) => {
          const c = egMesh(q, BR.tavanBulutGeo(l === f), x * 1.12, 14.2, z); if (l === f) { const g = egMesh(q, BR.isikGeo(), x, 0.35, z, 0, fisekMat); g.rotation.x = -Math.PI / 2; q.fs.push({ z, x, c, g }); return; }
          const b = egMesh(q, BR.simsekGeo((i + l) % 2), x, 0.4, z, 0, fisekMat); b.visible = false; obstacles.push({ x, z, hw: BR.SIMSEK.r, hd: 0.9, top: 99, kind: 'yıldırıma', passed: false }); q.fs.push({ z, x, c, b, at: v * 1.1, ph: rand(0, 6) });
        });
        addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(OSAKA_X[f], FLY_Y, z + dz, i === 3 && !dz); px = OSAKA_X[f];
      }
    },
    tick(q, dt, gz) {
      for (const f of q.fs) {
        const d = gz - f.z; if (d > 190 || d < -30) continue; if (!f.b) { f.c.position.y = 14.4 + Math.sin(t * 2) * 0.2; f.g.rotation.z = t; continue; }
        const on = d < f.at; f.c.position.x = f.x * 1.12 + (on ? 0 : Math.sin(t * 26 + f.ph) * 0.07); f.c.position.y = 14.2 + Math.sin(t * 2 + f.ph) * 0.15;
        f.b.visible = (on && d > -2) || (!on && d < f.at * 2.1 && Math.sin(t * 13 + f.ph) > 0.86); const w = on ? 1 + Math.sin(t * 34 + f.ph) * 0.18 : 0.3; f.b.scale.set(w * (Math.sin(t * 17 + f.ph) > 0 ? 1 : -1), 1, on ? 1 : 0.4); // varmadan önce ince çakar, sonra kalın düşer
        if (on && !f.snd && d > 0 && state === 'play') { f.snd = 1; if (f.x < 1) sfx.stone(); sparkle(tmp2.set(f.x, 1.2, f.z), 10, 0xfff090, 6, 0.8, 0.4); }
      }
      egDone(q, gz, 25, 0xfff090);
    },
  },
  // yelkenliler: iki yelkenli ve şemsiyeli boş sal sürekli yer değiştirir, varmadan ~0,65 sn önce durur: boş salın üstünden geçilir
  yelken: {
    len: v => 50 + 2 * clamp(v * 1.9, 56, 86),
    build(q, v) {
      const gap = clamp(v * 1.9, 56, 86), beat = v * 0.5, stop = v * 0.65; let px = 0, lf = -1;
      for (let i = 0; i < 3; i++) {
        const z = q.z0 - 34 - i * gap, n = 3, P = [[0, 1, 2]]; for (let j = 0; j < n; j++) { const a = [...P[j]], w = pick([[0, 1], [1, 2], [0, 2]]); [a[w[0]], a[w[1]]] = [a[w[1]], a[w[0]]]; P.push(a); } // P[j][sal] = şerit; son dizilişten geriye
        if (P[n][2] === lf) { const a = P[n].indexOf((lf + 1) % 3); P[n] = P[n].map((l, j) => (j === a ? lf : j === 2 ? (lf + 1) % 3 : l)); } lf = P[n][2];
        const ms = [egMesh(q, BR.salGeo(i % 3), 0, 0, z), egMesh(q, BR.salGeo((i + 1) % 3), 0, 0, z), egMesh(q, BR.salGeo(3), 0, 0, z)]; let was = 0;
        const at = gz => { const k = clamp(n - Math.max(0, gz - z - stop) / beat, 0, n), j = Math.min(n - 1, Math.floor(k)), f = clamp((k - j - 0.15) / 0.75, 0, 1), e = f * f * (3 - 2 * f); return [0, 1, 2].map(b => { const A = OSAKA_X[P[j][b]], B = OSAKA_X[P[j + 1][b]]; return { x: A + (B - A) * e, z: z + (A === B ? 0 : Math.sign(B - A) * Math.sin(e * Math.PI) * 2.6), hw: BR.SAL.hw, hd: 0.6, e }; }); };
        addMover(z, 4, 'yelkenliye', gz => at(gz).slice(0, 2), (bs, d, dt) => {
          at(d + z).forEach((b, j) => { const vx = b.x - ms[j].position.x; ms[j].position.set(b.x, 0.1 + Math.sin(t * 1.8 + j * 2) * 0.1, b.z); ms[j].rotation.z = clamp(-vx * 0.35, -0.16, 0.16) + Math.sin(t * 1.5 + j) * 0.03; if (Math.abs(vx) > 0.02 && d < 130 && Math.random() < dt * 12) steam(b.x, 0.3, b.z + 1.5, -vx * 6, rand(0.4, 1), rand(0.5, 1.5), rand(0.3, 0.6), rand(0.4, 0.7), 0xf4feff); });
          const go = d > stop ? 1 : 0; if (was && !go && d > 0 && state === 'play') sfx.chime(); was = go;
        });
        const x = OSAKA_X[P[n][2]]; addSimit((px + x) / 2, FLY_Y, z + gap * 0.5, false); for (const dz of [2, -2, -6]) addSimit(x, FLY_Y, z + dz, i === 2 && dz === -2); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz); },
  },
  // balinalar: dev kuyruk bir yanda sudan kalkar, ters yandan geçilir; ortada bir balina üstünden atlar
  balina: {
    len: v => 44 + 3 * clamp(v * 1.4, 42, 64),
    build(q, v) {
      const gap = clamp(v * 1.4, 42, 64); q.ks = []; let s = pick([-1, 1]), px = 0;
      for (let i = 0; i < 4; i++, s = Math.random() < 0.7 ? -s : s) {
        const z = q.z0 - 28 - i * gap, x = s * 1.75, b = egMesh(q, BR.kuyrukGeo(), x, -9, z); obstacles.push({ x, z, hw: BR.KUYRUK.hw, hd: 0.9, top: 99, kind: 'balina kuyruğuna', passed: false }); q.ks.push({ b, x, z, v, s, snd: 0 });
        const p = -s * 2.7; addSimit((px + p) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(p, FLY_Y, z + dz, i === 3 && !dz); px = p;
      }
      q.w = egMesh(q, BR.balinaGeo(), 0, -20, 0); q.w.visible = false; q.wz = q.z0 - 28 - 1.5 * gap - 30; q.ws = pick([-1, 1]); q.wv = v; q.wt = 0;
    },
    tick(q, dt, gz) {
      for (const p of q.ks) {
        const d = gz - p.z; if (d > 190 || d < -30) continue; const k = d / p.v, e = clamp((1.25 - k) / 0.5, 0, 1), dn = clamp((-d - 2) / 8, 0, 1), y = e * (2 - e) * (1 - dn); p.b.position.y = -9 + y * 9.1 + Math.sin(t * 2 + p.z) * 0.12; p.b.rotation.x = -0.1 + Math.sin(t * 2.2 + p.z) * 0.08; p.b.rotation.z = Math.sin(t * 1.7 + p.z) * 0.04;
        if (!p.snd && k < 1.2 && d > 0 && state === 'play') { p.snd = 1; sfx.splash(); for (let i = 0; i < 18; i++) steam(p.x + rand(-2, 2), 0.5, p.z + rand(-1.2, 1.2), rand(-2, 2), rand(2, 6), rand(-1, 1), rand(0.5, 0.9), rand(0.6, 1.1), 0xf0fbff); }
        if (d > 0 && k < 2.6 && k > 1.2 && Math.random() < dt * 22) steam(p.x + rand(-2, 2), 0.4, p.z + rand(-1, 1), rand(-0.3, 0.3), rand(0.6, 1.6), 0, rand(0.3, 0.6), rand(0.4, 0.8), 0xf0fbff); // kuyruk çıkmadan önce köpürür
      }
      const D = gz - q.wz, k = clamp(1 - (D - q.wv * 0.9) / (q.wv * 1.7), 0, 1); q.w.visible = k > 0 && k < 1; // balina önden atlar: iki yanda sudan çıkar, en üstte kameranın çok yukarısında
      if (q.w.visible) { const a = Math.PI * k, x = -q.ws * Math.cos(a) * 24; q.w.position.set(x, -8 + Math.sin(a) * 33, q.wz); q.w.rotation.set(0, q.ws > 0 ? Math.PI : 0, Math.cos(a) * 1.0 * -1); if (!q.wt && state === 'play') { q.wt = 1; sfx.splash(); } if (Math.random() < dt * 40) steam(x + rand(-3, 3), q.w.position.y - 2, q.wz + rand(-1, 1), rand(-1, 1), rand(-3, 0), 0, rand(0.5, 0.9), rand(0.5, 0.9), 0xf0fbff); }
      egDone(q, gz);
    },
  },
  // papağan sürüsü: sürüler karşıdan üstüne uçar (kendileri de yaklaşır), boş bıraktıkları şeritten geçilir
  papagan: {
    len: v => 40 + 4 * clamp(v * 1.3, 38, 58),
    build(q, v) {
      const gap = clamp(v * 1.3, 38, 58); let px = 0, last = 1;
      for (let i = 0; i < 5; i++) {
        const z = q.z0 - 26 - i * gap, f = pick([0, 1, 2].filter(l => l !== last)), xs = OSAKA_X.filter((x, l) => l !== f), bd = []; last = f;
        xs.forEach((x, j) => [[0, 0, 0, 1.28], [-0.5, 1.9, -1.6, 0.85], [0.6, -1.9, -2.2, 0.85]].forEach(([dx, dy, dz, s], n) => { const b = egMesh(q, BR.papaganGeo((i + j + n) % 3), x + dx, FLY_Y + dy, z), w = new THREE.Mesh(BR.papaganGeo((i + j + n) % 3, true), vcMat); b.scale.setScalar(s); b.add(w); bd.push({ b, w, x: x + dx, y: FLY_Y + dy, dz, ph: rand(0, 6) }); })); let snd = 0;
        addMover(z, 3, 'papağana', gz => { const o = -0.55 * Math.max(-40, gz - z); return xs.map(x => ({ x, z: z + o, hw: BR.PAPA.hw, hd: BR.PAPA.hd, o })); }, (bs, d) => {
          for (const p of bd) { const fl = Math.sin(t * 11 + p.ph); p.b.position.set(p.x + Math.sin(t * 2 + p.ph) * 0.12, p.y - fl * 0.14, bs[0].z + p.dz); p.w.scale.y = 0.35 + fl * 1.2; p.b.rotation.z = Math.sin(t * 2 + p.ph) * 0.1; }
          if (!snd && d > 0 && d < v * 0.9 && state === 'play') { snd = 1; sfx.whoosh(); }
        });
        addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(OSAKA_X[f], FLY_Y, z + dz, i === 4 && !dz); px = OSAKA_X[f];
      }
    },
    tick(q, dt, gz) { egDone(q, gz, 25, 0xffd040); },
  },
  // pirana akını: iki şeritten balık sürüsü fışkırır, nilüfer yaprağının durduğu şerit boştur
  pirana: {
    len: v => 40 + 4 * clamp(v * 1.2, 36, 54),
    build(q, v) {
      const gap = clamp(v * 1.2, 36, 54); q.ps = []; let px = 0, last = 1;
      for (let i = 0; i < 5; i++) {
        const z = q.z0 - 26 - i * gap, f = pick([0, 1, 2].filter(l => l !== last)); last = f;
        OSAKA_X.forEach((x, l) => {
          if (l === f) { egMesh(q, BR.niluferGeo(), x, 0.1, z); egMesh(q, BR.niluferGeo(), x * 0.96, 0.1, z - 4).scale.setScalar(0.7); return; }
          const b = egMesh(q, BR.piranaGeo((i + l) % 3), x, -4, z); b.scale.set(1.1, 1.1, 1.1); obstacles.push({ x, z, hw: BR.PIRANA.r, hd: 0.9, top: 99, kind: 'piranalara', passed: false }); q.ps.push({ b, x, z, v, snd: 0, ph: l * 0.12 });
        });
        addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(OSAKA_X[f], FLY_Y, z + dz, i === 4 && !dz); px = OSAKA_X[f];
      }
    },
    tick(q, dt, gz) {
      for (const p of q.ps) {
        const d = gz - p.z; if (d > 190 || d < -30) continue; const k = d / p.v, e = k < 0.75 ? Math.sin(clamp((0.75 - k) / 0.5 + 0.05, 0, 1) * Math.PI / 2) : Math.abs(Math.sin(k * 2.6 + p.ph * 3)) * 0.45; // uzakta ufak sıçrayışlar, yaklaşınca boy gösterir
        p.b.position.y = -4 + e * 8.9 + Math.sin(t * 9 + p.ph * 9) * 0.18; p.b.rotation.y = Math.sin(t * 7 + p.x) * 0.2;
        if (!p.snd && k < 0.72 && d > 0 && state === 'play') { p.snd = 1; sfx.splash(); for (let i = 0; i < 10; i++) steam(p.x + rand(-1.2, 1.2), 0.5, p.z + rand(-0.8, 0.8), rand(-1.5, 1.5), rand(2, 5), rand(-0.6, 0.6), rand(0.4, 0.7), rand(0.4, 0.7), 0xe8fbf4); }
        if (d > 0 && Math.random() < dt * 12) steam(p.x + rand(-1, 1), 0.4, p.z + rand(-1, 1), rand(-0.4, 0.4), rand(0.6, 1.6), 0, rand(0.3, 0.5), rand(0.3, 0.6), 0xe8fbf4);
      }
      egDone(q, gz);
    },
  },
  // sörf dalgası: dev kıvrık dalga bir yandan şeride sokulur (varmadan ~0,6 sn önce yerinde), ters yandan geçilir
  dalga: {
    short: true, len: (v, n) => 34 + n * (BR.DALGA.len + clamp(v * 1.2, 36, 54)),
    build(q, v, n) {
      const D = BR.DALGA, gap = D.len + clamp(v * 1.2, 36, 54), stop = v * 0.6 + D.len / 2, fd = v * 0.9; let s = pick([-1, 1]), px = 0;
      for (let i = 0; i < n; i++, s = Math.random() < 0.8 ? -s : s) {
        const z = q.z0 - 30 - D.len / 2 - i * gap, sd = s, g = new THREE.Group(), w = new THREE.Mesh(BR.dalgaGeo(), vcMat); q.g.add(g); g.rotation.y = sd < 0 ? Math.PI : 0; w.position.z = D.len / 2; g.add(w); let snd = 0;
        const srf = [0, 1].map(j => { const b = new THREE.Mesh(BR.sorfcuGeo((i + j) % 3), vcMat); b.position.set(7.5 + j * 2.5, 8.1 - j * 0.6, j ? -5 : 4); b.rotation.y = sd < 0 ? Math.PI : 0; g.add(b); return b; });
        const hw = (5 - D.tip) / 2, cx = (5 + D.tip) / 2, off = gz => { const e = clamp((gz - z - stop) / fd, 0, 1); return 8.5 * e * e * (3 - 2 * e); };
        addMover(z, D.len / 2 + 2, 'dev dalgaya', gz => { const o = off(gz); return [{ x: sd * (cx + o), z, hw, hd: D.len / 2 - 2.5, o }]; }, (bs, d, dt) => {
          const o = bs[0].o; g.position.set(sd * o, Math.sin(t * 1.4 + z) * 0.12 - o * 0.35, z); srf.forEach((b, j) => { b.rotation.z = Math.sin(t * 2.6 + j * 2) * 0.16; b.position.y = 8.1 - j * 0.6 + Math.sin(t * 3 + j) * 0.2; });
          if (!snd && o < 5 && d > 0 && state === 'play') { snd = 1; sfx.splash(); }
          if (d > -12 && d < 150 && Math.random() < dt * 30) steam(sd * (D.tip + o) + rand(-0.6, 0.6), rand(0.4, 5.6), z + rand(-11, 11), -sd * rand(1, 3), rand(-1, 1.5), 0, rand(0.3, 0.6), rand(0.4, 0.8), 0xf4feff);
        });
        const x = -sd * 2.5; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (let dz = 9; dz >= -10; dz -= 4.6) addSimit(x, FLY_Y, z + dz, i === n - 1 && dz < -8); px = x;
      }
    },
    tick(q, dt, gz) { egDone(q, gz); },
  },
};
function updateEg(dt, gz) {
  egPull = 0;
  for (const q of egs) if (gz < q.z0 + 280 && gz > q.z1 - 40) EG_PIECES[q.kind].tick(q, dt, gz);
  if (renkSets.length) { renkSets = renkSets.filter(s => gz - s.z > -30); updateRenk(dt, gz); }
  if (zAnims.length) { zAnims = zAnims.filter(a => gz > a.z1 - 60); for (const a of zAnims) if (gz < a.z0 + 200) a.tick(dt, gz); }
  egW = damp(egW, state === 'play' ? egPull : 0, egPull ? 5 : 3, dt);
}
function spawnParasail() {
  if (city.fener) { spawnFener(); return; }
  if (city.sutun) { spawnSutun(); return; }
  if (city.fiskiye) { spawnFiskiye(); return; }
  if (city.teleferik) { spawnTeleferik(); return; }
  if (city.vinc) { spawnVinc(); return; }
  const z0 = genZ, pz = z0 - 34, side = pick([-1, 1]), rx = Math.random() < 0.6 ? rand(-0.8, 0.8) : rand(-2.4, 2.4), k = rand(0.09, 0.12); // ip çoğu kez ortayı keser
  if (THROW_ON) throwVolleys(z0, 16, false);
  decor = decor.filter(d => (Math.abs(d.z - pz) < 24 && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true)); // kayarken yan teknelerin içinden geçmesin
  const g = new THREE.Group(); scene.add(g);
  const boat = new THREE.Group(), hull = new THREE.Mesh(SPEEDBOAT, vcMat); hull.castShadow = true; boat.add(hull);
  const drv = makePerson(false); drv.mesh.position.set(0, 0.6, 0.1); drv.mesh.rotation.y = 0; drv.mesh.scale.setScalar(0.85); boat.add(drv.mesh);
  boat.rotation.y = side * Math.PI / 2; g.add(boat); // pruva gidiş yönüne (-side), çekme direği +side'a
  const chute = new THREE.Group(), cm = new THREE.Mesh(chuteGeo(), vcMat); cm.castShadow = true; chute.add(cm);
  const rider = makePerson(true); rider.mesh.position.set(0, -1.95, 0); rider.mesh.rotation.y = side * Math.PI / 2; rider.mesh.scale.setScalar(0.85); chute.add(rider.mesh);
  g.add(chute);
  const rope = new THREE.Mesh(ROPE_UNIT, ropeMat); g.add(rope);
  const flags = [0.35, (FLY_Y - PARA_TY) / (PARA_HY - PARA_TY), 0.8].map(() => { const f = new THREE.Mesh(PENNANT, vcMat); g.add(f); return f; });
  const f0 = (FLY_Y - PARA_TY) / (PARA_HY - PARA_TY), xa = rx - side * (PARA_TX + PARA_L * f0);
  const o = { x: rx, z: pz, hw: 0.08, hd: 0.12, top: 99, kind: 'paraşüt ipine', passed: false };
  obstacles.push(o);
  const bt = { g: rider.mesh, side, person: rider, tray: [{ visible: true }, { visible: true }], z: pz, hand: 0, thrown: 0 };
  boats.push(bt);
  const ps = THROW_X - side * rx >= 1.6 ? side : -side; // simitler ipin geldiği yanda (ip oradan uzaklaşıyor); yer yoksa öbür yanda
  for (const dz of [5, 2.4, -2.2, -4.8]) addThrown(bt, rx + ps * rand(1.3, 2.3), pz + dz, Math.random() < 0.12);
  const c = { g, boat, chute, rope, flags, rider, o, xa, side, k, z: pz, ph: Math.random() * 6, fl: [0.35, f0, 0.8] };
  placeChute(c, gull.position.z, FLY_Y);
  chutes.push(c);
  chuteZ = pz - rand(900, 1300); // 0,45-0,65 km
  genZ = z0 - 56;
}
function spawnTeleferik() {
  const z0 = genZ, pz = z0 - 34, side = pick([-1, 1]), rx = Math.random() < 0.6 ? rand(-0.8, 0.8) : rand(-2.4, 2.4), k = rand(0.09, 0.12); // ip çoğu kez ortayı keser
  if (THROW_ON) throwVolleys(z0, 16, false);
  decor = decor.filter(d => (Math.abs(d.z - pz) < 24 && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true)); // direklerin kayalığına düşen dekor
  const g = new THREE.Group(); scene.add(g);
  const line = new THREE.Mesh(telLineGeo(), vcMat); line.position.set(side * TEL_PX, 0, pz); if (side < 0) line.rotation.y = Math.PI; line.castShadow = true; g.add(line);
  const cab = new THREE.Group(), cm = new THREE.Mesh(cabinGeo(), vcMat); cm.castShadow = true; cab.add(cm);
  const rider = makePerson(true); rider.mesh.position.set(0, -TEL_HANG + 0.02, 0.3); rider.mesh.rotation.y = 0; rider.mesh.scale.setScalar(0.72); cab.add(rider.mesh);
  g.add(cab);
  const rope = new THREE.Mesh(ROPE_UNIT, ropeMat); g.add(rope);
  const basket = new THREE.Mesh(basketGeo(), vcMat); basket.castShadow = true; g.add(basket);
  const flags = [0.3, 0.64].map(() => { const f = new THREE.Mesh(PENNANT, vcMat); g.add(f); return f; });
  const o = { x: rx, z: pz, hw: 0.1, hd: 0.14, top: 99, kind: 'teleferiğe', passed: false };
  obstacles.push(o);
  const bt = { g: rider.mesh, side, person: rider, tray: [{ visible: true }, { visible: true }], z: pz, hand: 0, thrown: 0 };
  boats.push(bt);
  const ps = THROW_X - side * rx >= 1.6 ? side : -side; // simitler ipin geldiği yanda (kabin oradan uzaklaşıyor); yer yoksa öbür yanda
  for (const dz of [5, 2.4, -2.2, -4.8]) addThrown(bt, rx + ps * rand(1.3, 2.3), pz + dz, Math.random() < 0.12);
  const c = { g, tel: true, boat: cab, cab, rope, basket, flags, rider, o, xa: rx, side, k, z: pz, ph: Math.random() * 6, fl: [0.3, 0.64] };
  placeChute(c, gull.position.z, FLY_Y);
  chutes.push(c);
  chuteZ = pz - rand(900, 1300);
  genZ = z0 - 56;
}
function spawnVinc() {
  const z0 = genZ, pz = z0 - 34, side = pick([-1, 1]), rx = Math.random() < 0.6 ? rand(-0.8, 0.8) : rand(-2.4, 2.4), k = rand(0.09, 0.12); // ip çoğu kez ortayı keser
  if (THROW_ON) throwVolleys(z0, 16, false);
  decor = decor.filter(d => (Math.abs(d.z - pz) < 24 && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true)); // dubanın ve bumun altına düşen dekor
  const g = new THREE.Group(); scene.add(g);
  const crane = new THREE.Mesh(vincGeo(), vcMat); crane.position.set(side * VINC_PX, 0, pz); if (side < 0) crane.rotation.y = Math.PI; crane.castShadow = true; g.add(crane);
  const trolley = new THREE.Mesh(trolleyGeo(), vcMat); trolley.castShadow = true; g.add(trolley);
  const cont = new THREE.Group(), cm = new THREE.Mesh(containerGeo((Math.random() * CONT_COLS.length) | 0), vcMat); cm.castShadow = true; cont.add(cm);
  const rider = makeDocker(); rider.mesh.position.set(0, -CONT_HOOK, 0.95); rider.mesh.rotation.y = 0; rider.mesh.scale.setScalar(0.62); cont.add(rider.mesh);
  g.add(cont);
  const rope = new THREE.Mesh(ROPE_UNIT, ropeMat); g.add(rope);
  const flags = [0.35, 0.7].map(() => { const f = new THREE.Mesh(PENNANT, vcMat); g.add(f); return f; });
  const o = { x: rx, z: pz, hw: 0.1, hd: 0.14, top: 99, kind: 'vince', passed: false };
  obstacles.push(o);
  const bt = { g: rider.mesh, side, person: rider, tray: [{ visible: true }, { visible: true }], z: pz, hand: 0, thrown: 0 };
  boats.push(bt);
  const ps = THROW_X - side * rx >= 1.6 ? side : -side; // simitler halatın geldiği yanda (konteyner oradan uzaklaşıyor); yer yoksa öbür yanda
  for (const dz of [5, 2.4, -2.2, -4.8]) addThrown(bt, rx + ps * rand(1.3, 2.3), pz + dz, Math.random() < 0.12);
  const c = { g, vinc: true, boat: trolley, trolley, cont, rope, flags, rider, o, xa: rx, side, k, z: pz, ph: Math.random() * 6, fl: [0.35, 0.7], a: 0 };
  placeChute(c, gull.position.z, FLY_Y);
  chutes.push(c);
  chuteZ = pz - rand(900, 1300);
  genZ = z0 - 56;
}
// ipin martı boyunu kestiği yer: engel kutusu her karede martının konumu ve yüksekliğiyle (çizilen iple aynı yerde). Teleferikte sepet ipi dik sarkar: kabinin x'i.
// Vinçte araba bumun üstünde kalır (uzaktayken bum ucunda bekler), halat arabadan sarkıp sallanır: kutu halatın martı boyundaki yerinde
function placeChute(c, gz, gy) {
  const bx = c.xa + c.side * Math.max(-40, gz - c.z) * c.k, f = clamp((gy - PARA_TY) / (PARA_HY - PARA_TY), 0, 1);
  if (c.tel) { c.o.x = bx; return bx; }
  if (c.vinc) {
    const ox = c.side * clamp(c.side * bx, VINC_PX - VINC_JIB + 0.8, VINC_PX - 2.6);
    c.a = 0.028 * Math.sin(t * 1.25 + c.ph) + 0.012 * Math.sin(t * 2.7 + c.ph * 2); // konteyner düzensiz sallanır
    c.o.x = ox + c.a * (VINC_Y - gy); return ox;
  }
  c.o.x = bx + c.side * (PARA_TX + PARA_L * f);
  return bx;
}
function updateChutes(gz) {
  for (const c of chutes) {
    if (Math.abs(c.z - gz) > 320) continue;
    const bx = placeChute(c, gz, gull.position.y), wy = waveAt(bx, c.z, t);
    if (c.tel) { // kabin halatın o noktasında (direğe doğru yükselir), sepet ipi dik; sepet hafifçe döner
      const cy = TEL_Y + TEL_SLOPE * (c.side * bx - TEL_PX), L = cy - TEL_HANG - BASKET_Y;
      c.cab.position.set(bx, cy, c.z); c.cab.rotation.y = Math.sin(t * 0.7 + c.ph) * 0.04;
      c.rope.position.set(bx, BASKET_Y, c.z); c.rope.scale.set(0.8, L, 0.8);
      c.basket.position.set(bx, BASKET_Y, c.z); c.basket.rotation.y = Math.sin(t * 0.6 + c.ph) * 0.6 + Math.sin(t * 1.7 + c.ph * 2) * 0.2;
      c.fl.forEach((u, i) => { const fg = c.flags[i]; fg.position.set(bx, BASKET_Y + L * u, c.z); fg.rotation.y = Math.sin(t * 5 + i + c.ph) * 0.4; });
      continue;
    }
    if (c.vinc) { // araba bumun altında; halat kancaya iner, konteyner ve halat birlikte sallanır (halatın tepesi arabada kalır)
      const hy = CONT_Y + CONT_HOOK, L = VINC_Y - hy, hx = bx + c.a * L;
      c.trolley.position.set(bx, VINC_Y, c.z);
      c.rope.position.set(hx, hy, c.z); c.rope.rotation.z = c.a; c.rope.scale.set(0.8, L, 0.8);
      c.cont.position.set(hx, hy, c.z); c.cont.rotation.z = c.a; c.cont.rotation.y = Math.sin(t * 0.5 + c.ph) * 0.12;
      c.fl.forEach((u, i) => { const fg = c.flags[i]; fg.position.set(hx - c.a * L * u, hy + L * u, c.z); fg.rotation.y = Math.sin(t * 5 + i + c.ph) * 0.4; });
      continue;
    }
    c.boat.position.set(bx, wy - 0.05, c.z); c.boat.rotation.x = Math.sin(t * 1.6 + c.ph) * 0.03;
    const sw = Math.sin(t * 0.8 + c.ph) * 0.18 + Math.sin(t * 2.3 + c.ph * 2) * 0.07; // paraşüt rüzgârda düzensiz salınır
    _pt.set(bx + c.side * PARA_TX, PARA_TY, c.z);
    _ph.set(bx + c.side * (PARA_TX + PARA_L), PARA_HY + sw * 0.6, c.z + sw);
    c.chute.position.copy(_ph); c.chute.rotation.z = -c.side * 0.12 + sw * 0.15; c.chute.rotation.x = sw * 0.1;
    _pd.subVectors(_ph, _pt); const L = _pd.length(); _pd.multiplyScalar(1 / L);
    c.rope.position.copy(_pt); c.rope.quaternion.setFromUnitVectors(_UPY, _pd); c.rope.scale.set(1, L, 1);
    c.fl.forEach((u, i) => { const f = c.flags[i]; f.position.copy(_pt).addScaledVector(_pd, L * u); f.rotation.y = Math.sin(t * 5 + i + c.ph) * 0.4; });
  }
}
function spawnBridge() {
  if (zoneNear(genZ, 260)) { spawnGap(false); return; } // uzun yolculuğa denk geldi: yolculuktan sonraya kayar
  const gk = !!city.gokkusagi, kp = !!city.kopru || gk, z0 = genZ, bz = z0 - 22, tipY = BRIDGE_Y + 1 + ROD_TIP.y, rz = kp ? BR15_RZ : 2.55 + ROD_TIP.z;
  const g = new THREE.Group(); g.position.z = bz; scene.add(g);
  const deck = new THREE.Mesh(gk ? rainbowGeo() : kp ? bridge15Geo() : BRIDGE, bridgeMat); deck.castShadow = deck.receiveShadow = true; g.add(deck); addShipLights(g, gk ? 'rainbow' : kp ? 'bridge15' : 'bridge');
  // köprünün içine düşen kıyı dekorunu kaldır (tekneler, yolcu gemisi, Kız Kulesi)
  decor = decor.filter(d => (Math.abs(d.z - bz) < (d.vz ? 80 : 12) && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true));
  land = land.filter(l => (Math.abs(l.z - bz) < 60 ? (scene.remove(l.mesh), false) : true));
  const br = { g, z: bz, lines: [], done: false, kp }, gaps = [];
  for (const s of [1, -1]) { // 1: martıya bakan ön sıra, -1: arka sıra
    const hs = []; // sarkan şeyler: x, hw (boşluk hesabında kenar payı: balıkçı misinası 0), cr (boyacı iskelesi)
    if (kp) for (let e = -LANE - 0.2 + rand(0, 1.4); ;) { const cr = Math.random() < 0.4, hw = cr ? CRADLE_HW : ROPE15_HW, x = e + hw; if (x >= LANE + 0.6) break; hs.push({ x, hw, cr }); e = x + hw + rand(2.2, 3.5); }
    else for (let x = -LANE - 0.2 + rand(0, 1.4); x < LANE + 0.6; x += rand(2.8, 4.2)) hs.push({ x, hw: 0, cr: false });
    const row = [];
    for (let i = 0; i <= hs.length; i++) { const a = i ? hs[i - 1].x + hs[i - 1].hw : -LANE - 1, b = i < hs.length ? hs[i].x - hs[i].hw : LANE + 1, c = clamp((a + b) / 2, -LANE + 0.9, LANE - 0.9), w = Math.min(b - c, c - a); if (w > 0.95) row.push({ c, w }); }
    gaps.push(row);
    for (const { x, hw, cr } of hs) {
      if (kp) { // halat ya da boyacı iskelesi: tepesi tabliyenin altında, oradan sallanır
        const line = new THREE.Mesh(cr ? cradleGeo() : rope15Geo(), vcMat); line.position.set(x, BRIDGE_Y, s * rz); line.castShadow = true; g.add(line);
        const o = { x, z: bz + s * rz, hw, hd: cr ? 0.45 : ROPE15_HW, top: 99, kind: cr ? 'boyacıya' : 'halata', passed: false };
        obstacles.push(o); br.lines.push({ x, o, line, bob: null, ph: Math.random() * 6 });
        continue;
      }
      const f = new THREE.Mesh(pick(FISHERS), vcMat); f.position.set(x - s * 0.16, BRIDGE_Y + 1, s * 2.55); f.rotation.y = s > 0 ? 0 : Math.PI; f.castShadow = true; g.add(f);
      const line = new THREE.Mesh(FLINE, flineMat); line.position.set(x, tipY, s * rz); line.scale.y = tipY; g.add(line);
      const bob = new THREE.Mesh(BOBBER, vcMat); bob.position.set(x, 0, s * rz); g.add(bob);
      const o = { x, z: bz + s * rz, hw: 0.06, hd: 0.06, top: 99, kind: 'oltaya', passed: false };
      obstacles.push(o); br.lines.push({ x, o, line, bob, ph: Math.random() * 6 });
    }
  }
  // simit yolu geniş boşluklardan geçer; arka sıradaki boşluk öndekine çok uzak olmaz (yetişilebilsin)
  const wide = row => { const w = row.filter(r => r.w > 1.15 && Math.abs(r.c) < LANE - 0.6); return w.length ? w : row; };
  const gF = pick(wide(gaps[0])).c, near = wide(gaps[1]).filter(r => Math.abs(r.c - gF) < 3.6), bend = near.filter(r => Math.abs(r.c - gF) >= 1.3); // iki sıra arası hep kıvrılır
  const gB = bend.length ? pick(bend).c : near.length ? pick(near).c : gaps[1].reduce((m, r) => (Math.abs(r.c - gF) < Math.abs(m.c - gF) ? r : m)).c;
  const zF = bz + rz, zB = bz - rz;
  const aF = clamp(gF + pick([-1, 1]) * rand(1.3, 2.1), -THROW_X, THROW_X), eB = clamp(gB + (gB - gF > 0 ? 1 : -1) * rand(1.2, 1.9), -THROW_X, THROW_X); // girişte yandan gelir, çıkışta kıvrılıp gider: köprü altında simit yolu hiç düz değil
  for (const [dz, x] of [[10, aF], [6.8, gF + (aF - gF) * 0.45], [3.6, gF]]) addSimit(x, FLY_Y, zF + dz, false);
  for (const u of [0.3, 0.7]) addSimit(gF + (gB - gF) * u, FLY_Y, zF - (zF - zB) * u, u > 0.5 && goldRoll(0.35));
  for (const [dz, x] of [[3.4, gB], [6.6, gB + (eB - gB) * 0.6]]) addSimit(x, FLY_Y, zB - dz, false);
  br.path = { gF: +gF.toFixed(2), gB: +gB.toFixed(2), zF, zB, xs: br.lines.map(l => +l.x.toFixed(2) + (l.o.z > bz ? 'F' : 'B')).join(' ') };
  bridges.push(br);
  bridgeZ = bz - (gk ? rand(10000, 10800) : kp ? rand(16000, 20000) : rand(1100, 1600)); // 1915 Köprüsü tek: rotada bir kez daha, 8-10 km sonra; Gökkuşağı ~5 km sonra
  genZ = z0 - 44;
}

// uçurtma: vapurun ya da korsan teknesinin üstüne düşerse konmaz (geminin içinden çıkıp görünmez engel oluyordu)
const KITE_TIP = new THREE.Vector3(0, -1.2, 0), _kd = new THREE.Vector3(), _UP = new THREE.Vector3(0, 1, 0); // uçurtmanın alt ucu (ipin bağlandığı yer)
// z'de simitlerden (atılanın iniş yeri dahil) en uzak x: oraya konan uçurtma simit yolunu kapatmaz
function clearX(z) {
  let best = 0, bd = -1;
  for (let x = -3; x <= 3; x += 0.25) {
    let m = 9; for (const s of simits) if (!s.taken && Math.abs((s.th ? s.th.cz : s.z) - z) < 6) m = Math.min(m, Math.abs((s.th ? s.th.cx : s.x) - x));
    if (m > bd) { bd = m; best = x; }
  }
  return best;
}
function addKite(x, z, sw) {
  if (ferries.some(f => z > f.zFront - 6 && z < f.zBack + 6) || pirates.some(p => Math.abs(p.z - z) < 16)) return false;
  const k = makeKite(); k.position.set(x, FLY_Y + 0.2, z); scene.add(k); addShipLights(k, 'kite', { tail: k.userData.tail });
  kites.push({ g: k, bx: x, z, ph: Math.random() * 6, sw });
  return true;
}
// Japonya vapurlarının adı (9 Aralık, Arda: teknelerde Japonca büyük tatlı harfler): koyu alt gövdede beyaz hiragana, "maru" gemi adlarının sonu.
// Harfler telefonun Japonca yazı tipiyle çizilir; adlar: martı, kiraz, Fuji, kırlangıç, liman, ışık, deniz, dalga
const JP_BOATS = ['かもめ丸', 'さくら丸', 'ふじ丸', 'つばめ丸', 'みなと丸', 'ひかり丸', 'うみ丸', 'なみ丸'];
const IT_BOATS = ['Serenissima', 'Laguna', 'Gabbiano', 'Bella Venezia', 'Stella Marina', 'Sole', 'Marea', 'Onda'], EG_BOATS = ['Nefertari', 'Kleopatra', 'Lotus', 'Horus', 'Safir', 'Amira', 'Papirus', 'Firuze'], BR_BOATS = ['Guanabara', 'Iemanjá', 'Carioca', 'Boa Vista', 'Arara', 'Estrela', 'Ipanema', 'Tucano'], BOAT_NAMES = { jp: JP_BOATS, it: IT_BOATS, eg: EG_BOATS, br: BR_BOATS, us: ['Liberty', 'Hudson', 'Harbor Star', 'Blue Heron', 'Magnolia', 'Golden Gate', 'Aloha', 'Big Apple'], fr: ['Belle Étoile', 'Mistral', 'Coquelicot', 'Lumière', 'La Mouette', 'Bleuet', 'Soleil', 'Marianne'], gb: ['Britannia', 'Windrush', 'Lady Grey', 'Bluebell', 'The Puffin', 'Thames Star', 'Crumpet', 'Robin'], es: ['La Gaviota', 'Estrella', 'Paloma', 'Sirena', 'Brisa', 'La Perla', 'Alegría', 'Coral'], de: ['Möwe', 'Seestern', 'Nordwind', 'Elbe', 'Hanse', 'Lotte', 'Kapitän', 'Seehund'] };
const BOAT_NAME = new THREE.PlaneGeometry(4.2, 0.7), boatNameMats = new Map();
function boatNameMat(nm) {
  if (!boatNameMats.has(nm)) boatNameMats.set(nm, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(384, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#fff8ea'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 52px "Hiragino Maru Gothic ProN", "Hiragino Sans", "Noto Sans CJK JP", "Noto Sans JP", "Yu Gothic", "Meiryo", sans-serif';
    g.fillText(nm, w / 2, h / 2 + 2, w - 12);
  }) }));
  return boatNameMats.get(nm);
}
function spawnFerry() {
  const d = difficulty();
  if (genLog) genLog.push('F');
  const ft = pickFerryType(city.country), L = pick(ft.lengths), x0 = 0, zc = genZ - L / 2 - 2; // vapur şeridin tam ortasında: şerit = gövde
  const g = new THREE.Group(); g.position.set(x0, 0, zc); scene.add(g);
  const hull = new THREE.Mesh(ferryGeo(L, ft.id), vcMat); hull.castShadow = hull.receiveShadow = true; g.add(hull);
  if (BOAT_NAMES[city.country]) { const nm = pick(BOAT_NAMES[city.country]); for (const sd of [-1, 1]) { const p = new THREE.Mesh(BOAT_NAME, boatNameMat(nm)); p.position.set(sd * 4.03, 0.58, -L / 2 + 7.5); p.rotation.y = sd * Math.PI / 2; g.add(p); } }
  const wake = new THREE.Mesh(WAKE, wakeMat); wake.rotation.x = -Math.PI / 2; wake.position.set(0, 0.5, L / 2 + 13); g.add(wake);

  const zFront = zc - L / 2 - 1.2, zBack = zc + L / 2 + 1.5;
  const blocked = [];
  const obstacle = (lx, lz, hw, hd, top, kind) => {
    obstacles.push({ x: x0 + lx, z: zc + lz, hw, hd, top, kind, passed: false });
    blocked.push({ x: lx, z: lz, r: Math.max(hw, hd) + 1.1 });
  };
  // bayrak direği iki tane: biri sağda biri solda; ince kalır, ancak tam denk gelen çarpar
  const mz = -L / 2 + 3, mxs = [-rand(1.9, 2.7), rand(1.9, 2.7)], flag = [];
  for (const mx of mxs) {
    const mast = new THREE.Mesh(MAST, vcMat); mast.position.set(mx, DECK, mz); mast.castShadow = true; g.add(mast);
    const f = new THREE.Mesh(FLAG, flagMat); f.position.set(mx, DECK + 6.2, mz + 0.78); f.rotation.y = Math.PI / 2; g.add(f); flag.push(f);
    obstacle(mx, mz, 0.18, 0.18, DECK + 6.9, 'direğe');
  }
  addShipLights(g, 'ferry', { L, type: ft.base || ft.id, mast: [mxs[1], DECK + 7, mz] });

  // camlı salon: zorlaştıkça bazı vapurlar kapalı salonlu olur; martı ortadaki geçitten geçmek zorunda, içinde simit dizisi
  let salon = null;
  if (ft.salon && (SALON_ALL || (d > 0.4 && Math.random() < 0.38 + endB() * 0.08))) { // son 3 iskelede camlı salon daha sık // ?salon → her vapur salonlu (deneme için)
    // geçit en kenarda ve dar (SALON_EDGE_X, yarı genişlik SALON_EDGE_G): ortası kapalı, martı en sağa ya da en sola kaçmak zorunda (eskiden ortada 5,2 birimlik geçit vardı)
    const tx = pick([-1, 1]) * SALON_EDGE_X, sz = rand(-2, 4), geo = salonGeo(tx, SALON_EDGE_G);
    const solid = new THREE.Mesh(geo.solid, vcMat); solid.position.z = sz; solid.castShadow = solid.receiveShadow = true; g.add(solid);
    const glass = new THREE.Mesh(geo.glass, glassMat); glass.position.z = sz; glass.renderOrder = 3; g.add(glass);
    for (const [a, b] of [[-3.9, tx - SALON_EDGE_G], [tx + SALON_EDGE_G, 3.9]]) obstacle((a + b) / 2, sz, (b - a) / 2, SALON_LEN / 2, SALON_TOP, 'cama');
    for (let z = sz - SALON_LEN / 2 - 1; z < sz + SALON_LEN / 2 + 2; z += 2) blocked.push({ x: 0, z, r: 4.6 });
    for (let z = sz + SALON_LEN / 2 - 1.5; z > sz - SALON_LEN / 2; z -= 2.6) addSimit(x0 + tx, FLY_Y, zc + z, goldRoll(0.06));
    salon = { tx, sz, noTail: Math.random() < 0.5 }; // pruva ucundaki baca 10 salonlu vapurdan 5'inde (Arda)
  }
  // bacalar arası en az ~0,3 sn uçuş (hızla büyür): bir yandan öbür yana kıvrılacak zaman kalsın. Sığmayan baca konmaz;
  // rastgele kaydırma bu payı yemez (eskiden ±3 m kayınca bacalar 0,1 sn arayla, hatta üst üste geliyordu)
  const gm = -genZ / 2, gapMin = Math.max(8, Math.min(SPD_CEIL * (ruleOn('fast') ? 1.1 : 1), spdAt(gm) * cityKAt(gm) * (ruleOn('fast') ? 1.15 : 1) * (1 + END_SPD * endB()) * (1 + TIER_SPD * tierG())) * 0.3), span = L - 15; // şehir hızı (cityKAt) dahil: Tokyo'da bacalar 0,26 sn'ye sıkışıyordu
  const nCh = Math.min(1 + Math.floor(span / gapMin), 1 + (d > 1 ? 1 : 0) + (d > 2.5 ? 1 : 0) + (L >= 44 && heat() > 1 && Math.random() < 0.15 + heat() * 0.12 ? 1 : 0)); // uzun vapurda geç oyunda dördüncü baca
  const step = nCh > 1 ? span / (nCh - 1) : 0, jit = nCh > 1 ? clamp((step - gapMin) / 2, 0, 3) : 3;
  const chims = [];
  const putChim = (cx, cz, stuck) => {
    const c = new THREE.Mesh(ft.chim, vcMat); c.position.set(cx, DECK, cz); c.castShadow = c.receiveShadow = true; g.add(c);
    // yapışık bacanın dış yanı kapalı: engel küpeştenin ötesine uzar, dışarıdan kaytarılmaz; yapışık olmayanın iki yanı da geçilir
    const bIn = Math.abs(cx) - ft.hw, bOut = EDGE + 0.6, sx = Math.sign(cx) || 1;
    if (stuck) obstacle(sx * (bIn + bOut) / 2, cz, (bOut - bIn) / 2, ft.hd, DECK + ft.top, 'bacaya');
    else obstacle(cx, cz, ft.hw, ft.hd, DECK + ft.top, 'bacaya');
    const dark = d > 1.2 && Math.random() < clamp((d - 1) * 0.22 + late() * 0.1, 0, 0.65); // dumanlı baca (öldürmez): geç oyunda bir tık sık (Arda, v3.4: tavan %55 → %65)
    chims.push({ x: x0 + cx, z: zc + cz, dark, t: Math.random() });
    if (dark) smokes.push({ x: x0 + cx, z0: zc + cz + 1.3, z1: zc + cz + 7.5, hw: 1.6, hit: false });
  };
  // bacalar dizilir: biri sola yapışık, biri ortada, biri sağa yapışık (sırası karışık, ortadaki iki yanın arasında: martı kıvrılarak geçer)
  const s0 = pick([-1, 1]), lay = [s0, 0, -s0, 0];
  if (nCh === 2) lay.splice(1, 1);
  for (let i = 0; i < nCh; i++) {
    let cx = lay[i] ? lay[i] * (EDGE - ft.hw) : rand(-0.6, 0.6); const cz = nCh > 1 ? clamp(-L / 2 + 11 + i * step + rand(-jit, jit), -L / 2 + 9, L / 2 - 3) : -L / 2 + 12 + (L - 16) / 2 + rand(-3, 3);
    const stuck = EDGE - (Math.abs(cx) + ft.hw) < 0.9; // küpeşteyle arası martı sığmayacak kadar dar: baca küpeşteye yapışık durur (görüntü kurala uysun)
    if (stuck) cx = (Math.sign(cx) || 1) * (EDGE - ft.hw);
    if (salon) continue; // salonlu vapurun bacaları aşağıda: az ve belli yerde
    putChim(cx, cz, stuck);
  }
  // salonlu vapur (Arda, v3.13.4): bacayı abartma. Girişte bir yanda bir baca (geçidin karşı yanında: martı geçide doğru kıvrılır),
  // 10 vapurdan 5'inde pruvanın en ucunda bir baca; camın dibinde baca yok, gerisi boş
  if (salon) {
    const half = SALON_LEN / 2, lo = salon.sz + half + 6, hi = L / 2 - 4;
    if (hi > lo) putChim(-Math.sign(salon.tx) * (EDGE - ft.hw), rand(lo, hi), true);
    const zEnd = -L / 2 + rand(4, 6);
    if (!salon.noTail && salon.sz - half - zEnd >= Math.max(9, gapMin)) putChim(pick([-1, 1]) * (EDGE - ft.hw), zEnd, true);
  }
  // banklar küpeşte boyunca: oturanlar denize bakar, çoğunun elinde çay, simit yok (yem değil, manzara)
  const mine = [];
  const seat = (px, lz, mode, hold, look) => {
    const p = makePerson(hold, look, mode); p.mesh.position.set(px, DECK + 0.05, lz);
    if (mode) p.mesh.rotation.y = (px > 0 ? 1 : -1) * Math.PI / 2 + rand(-0.15, 0.15);
    g.add(p.mesh); p.wz = zc + lz; people.push(p); mine.push(p);
    return p;
  };
  for (let i = 0, nb = 2 + (Math.random() < 0.5 ? 1 : 0); i < nb; i++) {
    const s = pick([-1, 1]), lz = rand(-L / 2 + 12, L / 2 - 6);
    if (blocked.some(b => Math.hypot(b.x - s * 3.2, b.z - lz) < b.r + 1)) continue;
    const bench = new THREE.Mesh(BENCH, vcMat); bench.position.set(s * 3.2, DECK, lz); bench.rotation.y = s > 0 ? 0 : Math.PI; bench.castShadow = true; g.add(bench);
    blocked.push({ x: s * 3.2, z: lz, r: 1.5 });
    for (const dz of [-0.55, 0.55]) if (Math.random() < 0.85) { const p = seat(s * 3.2, lz + dz, 'sit', false); p.mesh.position.y = DECK + 0.05; p.mesh.scale.setScalar(1); }
  }
  // ortada sırt sırta banklar (vapurdaki gibi): yolcular iki yana dönüp denize bakarak oturur, çoğunun elinde çay
  if (Math.random() < 0.55) {
    const n = 1 + (Math.random() < 0.5 ? 1 : 0), zb = rand(-L / 2 + 13, L / 2 - 6 - n * 2.2);
    for (let i = 0; i < n; i++) {
      const lz = zb + i * 2.2;
      if (blocked.some(b => Math.hypot(b.x, b.z - lz) < b.r + 1.2)) continue;
      for (const s of [-1, 1]) {
        const bench = new THREE.Mesh(BENCH, vcMat); bench.position.set(s * 0.3, DECK, lz); bench.rotation.y = s > 0 ? 0 : Math.PI; bench.castShadow = true; g.add(bench);
        for (const dz of [-0.55, 0.55]) if (Math.random() < 0.8) seat(s * 0.3, lz + dz, 'sit', false).mesh.scale.setScalar(1);
      }
      blocked.push({ x: 0, z: lz, r: 1.7 });
    }
  }
  // güverte eşyaları: çöp kutusu (martı gelince kapağı fırlar, içinden simit kırığı zıplar), kasalar (bazen üstünde kedi), halat kangalı
  const free = (x, lz, r) => !blocked.some(b => Math.hypot(b.x - x, b.z - lz) < b.r + r);
  for (let i = 0, nb = Math.random() < 0.65 ? 1 + (Math.random() < 0.35 ? 1 : 0) : 0; i < nb; i++) {
    const s = pick([-1, 1]), x = s * 3.3, lz = rand(-L / 2 + 12, L / 2 - 6);
    if (!free(x, lz, 0.8)) continue;
    const bin = new THREE.Mesh(BIN, vcMat); bin.position.set(x, DECK, lz); bin.scale.setScalar(1.35); bin.castShadow = true; g.add(bin);
    const lid = new THREE.Mesh(BIN_LID, vcMat); lid.position.set(x, DECK + 1.08, lz); lid.scale.setScalar(1.35); g.add(lid);
    blocked.push({ x, z: lz, r: 1 });
    addSimit(x0 + x, DECK + 0.8, zc + lz, false, true);
    const sm = simits[simits.length - 1]; sm.mesh.visible = false; sm.bin = { u: -1, y0: DECK + 0.8 };
    bins.push({ lid, s: sm, z: zc + lz, ly: DECK + 1.08 });
  }
  if (Math.random() < 0.4) {
    const s = pick([-1, 1]), x = s * 3.0, lz = rand(-L / 2 + 12, L / 2 - 6);
    if (free(x, lz, 1)) {
      const c = new THREE.Mesh(CRATES, vcMat); c.position.set(x, DECK, lz); c.rotation.y = s > 0 ? Math.PI : 0; c.castShadow = true; g.add(c);
      blocked.push({ x, z: lz, r: 1.4 });
      if (Math.random() < 0.55) {
        const cat = new THREE.Mesh(CAT, vcMat); cat.position.set(x, DECK + 1.06, lz); cat.rotation.y = rand(-0.5, 0.5); cat.castShadow = true; g.add(cat);
        cats.push({ mesh: cat, x: x0 + x, z: zc + lz, done: false, jump: 0 });
      }
    }
  }
  if (Math.random() < 0.3) {
    const x = rand(-1.5, 1.5), lz = L / 2 - rand(3, 5);
    if (free(x, lz, 0.6)) { const r = new THREE.Mesh(ROPE, vcMat); r.position.set(x, DECK, lz); g.add(r); blocked.push({ x, z: lz, r: 0.8 }); }
  }
  // simit ikram eden yolcu: küpeşteden simidi martıya uzatır; ondan almak serbest, kızmaz, sevinir (bonus)
  // vapur başına bir-iki ikramcı (eskiden en çok bir, %55): "ikramcılardan N simit al" görevi tek uçuşta yapılabilsin
  for (let k = 0; k < 2; k++) if (Math.random() < (k ? 0.45 : 0.85)) {
    const s = pick([-1, 1]), lz = rand(-L / 2 + 12, L / 2 - 6);
    if (!blocked.some(b => Math.hypot(b.x - s * 3.35, b.z - lz) < b.r)) { seat(s * 3.35, lz, 'feed', true); blocked.push({ x: s * 3.35, z: lz, r: 1.2 }); }
  }
  // simit atan yolcu: küpeşteden simidini bölüp parçalarını martının önüne fırlatır (simitçi kayığı gibi). Parçalar güvertenin boş havasına iner.
  // Yarısında atan, simit arabasıyla gezen simitçidir: camlı kasadaki simitler dekor (yenmez), atılan parçalar yenir
  if (d > 0.1 && Math.random() < 0.5) {
    const s = pick([-1, 1]), lz = rand(-L / 2 + 14, L / 2 - 8);
    if (free(s * 3.2, lz, 1.2)) {
      const vendor = Math.random() < 0.5 && free(s * 2.25, lz, 1.3);
      const p = seat(s * 3.2, lz, '', true, vendor ? SIMITCI_LOOK : undefined); p.thrower = true; p.mesh.rotation.y = -s * 0.5;
      blocked.push({ x: s * 3.2, z: lz, r: 1.2 });
      if (vendor) { const cart = makeSimitCart(); cart.position.set(s * 2.25, DECK, lz); g.add(cart); blocked.push({ x: s * 2.25, z: lz, r: 1.3 }); }
      const bt = { g: p.mesh, side: s, person: p, tray: [{ visible: true }, { visible: true }], z: zc + lz, hand: 0, thrown: 0, ikram: true }; // vapur yolcusunun attığı da ikram sayılır
      boats.push(bt);
      let x = rand(-1.5, 1.5);
      for (let k = 0, n = pick([2, 3, 4]), z = lz - 6; k < n && z > -L / 2 + 4; z -= rand(3, 4)) {
        x = clamp(x + rand(-1.8, 1.8), -3, 3);
        const ok = !obstacles.some(o => Math.abs(o.x - (x0 + x)) < o.hw + 1.3 && Math.abs(o.z - (zc + z)) < o.hd + 1.6);
        if (ok) { addThrown(bt, x0 + x, zc + z, false, DECK + 0.1); k++; }
      }
    }
  }
  // ayakta duranlar seyrek: çoğunun elinde simit var (kalabalık değil, hedef)
  for (let lz = -L / 2 + 10; lz < L / 2 - 3; lz += rand(3.4, 4.6)) {
    for (const lx of [-2.9, -1.2, 0.5, 2.2]) {
      if (Math.random() < 0.62) continue;
      const px = lx + rand(-0.4, 0.4);
      if (blocked.some(b => Math.hypot(b.x - px, b.z - lz) < b.r)) continue;
      // birkaçı simitsiz: eli boş, telefonda, el sallıyor
      seat(px, lz, '', Math.random() < 0.7 + d * 0.03);
    }
  }
  g.updateMatrixWorld(true);
  for (const p of mine) {
    if (!p.simit || p.thrower) continue;
    const gold = goldRoll(0.02);
    if (gold) p.simit.material = goldMat;
    p.simit.getWorldPosition(tmp);
    simits.push({ mesh: p.simit, x: tmp.x, y: tmp.y, z: tmp.z, person: p, gold });
  }
  kites = kites.filter(k => { const on = k.z > zFront - 6 && k.z < zBack + 6; if (on) scene.remove(k.g); return !on; }); // önce konmuş uçurtma vapurun içinde kalmasın
  rivals = rivals.filter(r => { const on = r.z > zFront - 6 && r.z < zBack + 6; if (on) scene.remove(r.mesh); return !on; }); // önceki açıklıktan sarkan rakip de
  ferries.push({ group: g, x: x0, zFront, zBack, ph: Math.random() * 6, chims, flag, salon: salon && { x: x0 + salon.tx, z: zc + salon.sz } });
  genZ = zFront - 2;
}

// ---------------- uzak kuş sürüleri: gökte, şeridin çok dışında V düzeninde süzülür; dokunulmaz, yalnız manzara ----------------
// Tek InstancedMesh (bir çizim çağrısı); sürü geride kalınca ileriye, yeni bir yere taşınır.
const FLOCKS = 6, PER = 9;
const birdMesh = (() => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.18, -1, 0.3, 0.12, 0, 0, 0.22, 0, 0, -0.18, 0, 0, 0.22, 1, 0.3, 0.12], 3));
  const im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0x3d3846, side: THREE.DoubleSide }), FLOCKS * PER);
  im.frustumCulled = false; scene.add(im);
  return im;
})();
const flocks = [];
const _bq = new THREE.Quaternion(), _bs = new THREE.Vector3(), _bp = new THREE.Vector3(), _bm = new THREE.Matrix4(), _by = new THREE.Vector3(0, 1, 0);
function placeFlock(f, gz, first) {
  const side = pick([-1, 1]);
  f.x = side * rand(24, 75); f.y = rand(15, 32); f.z = gz - (first ? rand(30, 260) : rand(200, 300));
  const a = rand(-0.9, 0.9) + (Math.random() < 0.5 ? 0 : Math.PI); // çoğu Boğaz boyunca, bazısı çapraz
  f.vx = Math.sin(a) * rand(4, 8); f.vz = -Math.cos(a) * rand(4, 8); f.yaw = Math.atan2(-f.vx, -f.vz); f.n = 4 + ((Math.random() * (PER - 4)) | 0);
}
for (let i = 0; i < FLOCKS; i++) { const f = { ph: Math.random() * 6 }; placeFlock(f, 0, true); flocks.push(f); }
function updateFlocks(dt, gz) {
  let i = 0;
  for (const f of flocks) {
    f.x += f.vx * dt; f.z += f.vz * dt;
    if (f.z > gz + 25 || f.z < gz - 340 || Math.abs(f.x) > 120) placeFlock(f, gz, false);
    _bq.setFromAxisAngle(_by, f.yaw);
    for (let k = 0; k < PER; k++, i++) {
      if (k >= f.n) { _bm.makeScale(0, 0, 0); birdMesh.setMatrixAt(i, _bm); continue; }
      const row = (k + 1) >> 1, s = k % 2 ? 1 : -1; // V: önde lider, iki kol arkaya açılır
      _bp.set(s * row * 1.7, Math.sin(k * 1.3) * 0.4, row * 1.5).applyQuaternion(_bq).add(_bs.set(f.x, f.y, f.z));
      const flap = 0.35 + Math.sin(t * 7 + f.ph + k * 0.9) * 0.9;
      _bm.compose(_bp, _bq, _bs.set(1.8, flap * 1.4, 1.8)); birdMesh.setMatrixAt(i, _bm);
    }
  }
  birdMesh.instanceMatrix.needsUpdate = true;
}

// ---------------- kıyı dekoru: koridorun dışında balıkçı tekneleri, arada bir yakından geçen Kız Kulesi ----------------
// yük anında hafifleme: kare hızı düşünce ya da önde çok engel varken uzaktaki (sisteki) yan dekor tekneleri kısa süre gizlenir,
// yenisi çıkmaz. Şeritteki yolcu, engel, simit asla gizlenmez. Ayar: SHED_FAR (bundan uzak olanlar), SHED_T (süre)
const SHED_FAR = 150, SHED_T = 2.5;
// ---------------- görünmeyen yaşamaz (koşu oyunlarındaki gibi) ----------------
// kameranın arkasında kalan ya da sisin ötesindeki gruplar (vapur, tekne, köprü, dekor...) ne konumlanır ne taranır ne çizilir; yaklaşınca geri gelir.
// Telefonda kare başına JS'in büyük kısmı her nesnenin matrisini ve görünürlüğünü dolaşmak. Tek parçalı nesneler (simit, balık) kendi görünürlüğünü yönettiği için dokunulmaz.
// Ayar: PARK_BACK (kameranın bu kadar arkası), PARK_FOG (sis sınırından bu kadar beride gizlenir). ?park=0 → kapalı (ölçüm için)
const PARK_ON = QS.get('park') !== '0', PARK_BACK = 6, PARK_FOG = 30, _parkBox = new THREE.Box3();
scene.matrixAutoUpdate = false; // sahne hiç kıpırdamaz: her karede bütün çocuklara zorla matris hesaplatmasın (park edilen atlanabilsin)
function parkFar(all = false) {
  const cz = camera.position.z, ahead = cz - ((scene.fog ? scene.fog.far : 260) - PARK_FOG);
  const fwd = _fw.set(0, 0, -1).applyQuaternion(camera.quaternion).z < -0.7; // arkayı gizlemek yalnız kamera ileri bakarken güvenli (menü/gösterim kamerası dönerse arkası görünür)
  for (const o of scene.children) {
    if (!o.children.length) continue;
    const u = o.userData;
    if (!u.pz) { _parkBox.setFromObject(o); u.pz = [_parkBox.min.z - o.position.z, _parkBox.max.z - o.position.z]; if (!(u.pz[1] - u.pz[0] < 400)) u.pz = [-1e9, 1e9]; } // dev/sınırsız nesne (su, uzak kıyı) asla
    const far = PARK_ON && !all && (o.position.z + u.pz[1] < ahead || (fwd && o.position.z + u.pz[0] > cz + PARK_BACK));
    if (far === !!u.park) continue;
    if (far) { if (!o.visible) continue; o.updateMatrixWorld(true); u.park = true; o.visible = false; o.matrixWorldAutoUpdate = false; }
    else { u.park = false; o.visible = true; o.matrixWorldAutoUpdate = true; }
  }
}
let shedT = 0, shedOn = false;
function updateShed(dt, gz) {
  let near = 0; if (state === 'play') { for (const o of obstacles) if (o.z < gz + 5 && o.z > gz - 120) near++; near += rivals.length + kites.length; } // filter değil: her kare yeni dizi açmasın
  if (state === 'play' && (fpsSmooth < 48 || near > 8)) shedT = SHED_T; else shedT -= dt;
  const on = shedT > 0;
  if (!on && !shedOn) return;
  for (const d of decor) if (d.shed && !d.mesh.userData.park) d.mesh.visible = !on || gz - d.z < SHED_FAR;
  shedOn = on;
}
// kıyı dekoru (yan tekne, geçen gemi) büyük parçaların içine düşmesin: köprü iki yakayı da kaplar, plaj/şelale kendi yakasını, korsan iki yana kayar
function pieceAt(z, side) {
  return bridges.some(b => Math.abs(b.z - z) < 16) || pirates.some(p => Math.abs(p.z - z) < 22) || horses.some(h => Math.abs(h.z - z) < (h.kale ? 24 : 16)) || hamsiSets.some(s => s.side === side && z < s.z0 + 6 && z > s.z1 - 6)
    || beaches.some(b => b.side === side && Math.abs(b.z - z) < BEACH_LEN / 2 + 8) || falls.some(f => f.dir === side && Math.abs(f.z - z) < 18)
    || imbats.some(b => (b.mills.length || b.bank || b.jet) && -b.dir === side && z < b.z0 + (b.bank ? 26 : 12) && z > b.z1 - (b.bank ? 26 : 12)) // ırmak kıyısı parçanın ~25 m dışına taşar
    || chutes.some(c => Math.abs(c.z - z) < 24) || sutuns.some(s => z < s.z0 + 8 && z > s.z1 - 8) || founts.some(s => z < s.z0 + 8 && z > s.z1 - 8) || lavs.some(s => z < s.z0 + 8 && z > s.z1 - 8) || grottos.some(s => z < s.z0 + 36 && z > s.z1 - 36) || cans.some(s => z < s.z0 + 8 && z > s.z1 - 8) || feners.some(s => z < s.z0 + 8 && z > s.z1 - 30) || egs.some(s => z < s.z0 + 10 && z > s.z1 - 14) || flamFlocks.some(f => z < f.z0 + 6 && z > f.z1 - 6) || balloonSets.some(b => b.side === side && Math.abs(b.z - z) < 14);
}
// sıradaki iskelelerin yakını: oraya gemi konmaz (iskele kurulunca yakındaki gemiyi siliyordu: görünürdeki gemi birden yok oluyordu)
const nearStop = (z, r) => piers.some(p => Math.abs(p.z - z) < r) || STOPS.slice(pierI).some(st => Math.abs(-2 * st.m - z) < r);
function spawnScenery(limit) {
  while (sceneryZ > limit) {
    sceneryZ -= rand(22, 52);
    if (zoneNear(sceneryZ, 80)) continue; // uzun yolculukta kıyı teknesi ve gemi yok (kenar duvarları örter)
    if (Math.random() < 0.85 && !(shedT > 0) && !nearStop(sceneryZ, 44)) { // yük anında yeni yan tekne çıkmaz
      const side = pick([-1, 1]), r = Math.random();
      if (pieceAt(sceneryZ, side)) continue;
      const b = r < 0.5 ? makeFishingBoat(side) : r < 0.78 ? makeSailboat() : makeYacht();
      b.position.set(side * rand(15, r < 0.5 ? 30 : 40), 0, sceneryZ); b.rotation.y = rand(-0.5, 0.5) + (r >= 0.5 && Math.random() < 0.5 ? Math.PI : 0);
      scene.add(b); decor.push({ mesh: b, z: sceneryZ, ph: Math.random() * 6, shed: true });
      addShipLights(b, r < 0.5 ? 'fishing' : r < 0.78 ? 'sail' : 'yacht');
    }
    if (sceneryZ < cruiseZ) {
      cruiseZ = sceneryZ - rand(380, 700);
      if (!nearStop(sceneryZ - 40, 80) && !land.some(l => l.mesh.position.x > 30 && l.mesh.position.x < 45 && Math.abs(l.z - sceneryZ) < 220)) { // Kız Kulesi bu yakadaysa gemi çıkmaz
        const c = makeCruise(), flip = Math.random() < 0.5;
        c.position.set(rand(62, 88), 0, sceneryZ - 40); if ([-80, 0, 80].some(q => padSide(sceneryZ - 40 + q) > 0)) c.position.x = Math.max(c.position.x, CRUISE_PAD_X); c.scale.setScalar(rand(1.4, 1.7)); c.rotation.y = rand(-0.25, 0.25) + (flip ? Math.PI : 0);
        c.userData.face = flip ? Math.PI / 2 : -Math.PI / 2; // yolcular koridora (martıya) dönük
        scene.add(c); land.push({ mesh: c, z: sceneryZ - 40, crowd: true }); addShipLights(c, 'cruise');
      }
    }
    if (sceneryZ < maidenZ) {
      maidenZ = sceneryZ - rand(1100, 1700);
      const ship = land.find(l => l.crowd && l.mesh.position.x > 50 && Math.abs(l.z - sceneryZ) < 220); // yolcu gemisi yakınsa öbür yakaya
      const m = makeMaiden(), side = ship ? -1 : pick([-1, 1]);
      if (!nearStop(sceneryZ - 20, 80) && !bridges.some(b => Math.abs(b.z - sceneryZ + 20) < 30)) { // Kız Kulesi köprünün üstüne düşmez
        m.position.set(side * rand(34, 40), 0, sceneryZ - 20); m.rotation.y = side > 0 ? 0 : Math.PI;
        scene.add(m); land.push({ mesh: m, z: sceneryZ - 20, crowd: true });
      }
    }
    // demir yerindeki büyük gemiler (Boğaz'da, körfezde sıra bekleyen şilepler ve tankerler): sisin içinde, orta uzaklıkta durur.
    // Kız Kulesi ya da yolcu gemisi o yakada yakınsa çıkmaz
    if (sceneryZ < anchorZ) {
      anchorZ = sceneryZ - rand(160, 280);
      const side = pick([-1, 1]), x = side * rand(125, 160), z = sceneryZ - rand(0, 30);
      if (!nearStop(z, 80) && !land.some(l => Math.sign(l.mesh.position.x) === side && Math.abs(l.mesh.position.x) > 30 && Math.abs(l.z - z) < 150)) {
        const tank = Math.random() < 0.45, s = new THREE.Mesh(tank ? tankerGeo((Math.random() * 3) | 0) : cargoGeo((Math.random() * 3) | 0), vcMat);
        s.position.set(x, -0.2, z); s.scale.setScalar(rand(1.6, 2)); s.rotation.y = rand(-0.15, 0.15) + (Math.random() < 0.5 ? Math.PI : 0); // şeride paralel: yan yatıp seyir şeridine taşmaz
        scene.add(s); land.push({ mesh: s, z }); addShipLights(s, tank ? 'tanker' : 'cargo');
      }
    }
    // açıkta seyreden gemiler: dış şeritte karşıdan gelen ya da bizimle giden vapur, daha açıkta şilep. Dokunulmaz, yalnız manzara.
    // Demirli teknelerin (±15-40) dışında kendi şeritleri var; Kız Kulesi, yolcu gemisi ya da başka gemi o yakada yakınsa çıkmaz
    if (Math.random() < 0.2 && !nearStop(sceneryZ, 160) && !bridges.some(b => Math.abs(b.z - sceneryZ) < 90)) {
      const big = Math.random() < 0.55, side = pick([-1, 1]), x = side * (big ? rand(66, 84) : rand(50, 57));
      const busy = [...land, ...decor.filter(d => d.vz)].some(l => Math.sign(l.mesh.position.x) === side && Math.abs(l.mesh.position.x) > 30 && Math.abs(l.z - sceneryZ) < 170);
      if (!busy) {
        const g = new THREE.Group();
        if (big) { const tank = Math.random() < 0.35; g.add(new THREE.Mesh(tank ? tankerGeo((Math.random() * 3) | 0) : cargoGeo((Math.random() * 3) | 0), vcMat)); addShipLights(g, tank ? 'tanker' : 'cargo'); }
        else { const ft = pickFerryType(city.country), fl = pick(ft.lengths); g.add(new THREE.Mesh(ferryGeo(fl, ft.id), vcMat)); const c = new THREE.Mesh(ft.chim, vcMat); c.position.set(0, DECK, 0); g.add(c); addShipLights(g, 'ferry', { L: fl, type: ft.base || ft.id }); }
        const toward = Math.random() < 0.6; // çoğu karşıdan gelir
        g.rotation.y = toward === big ? 0 : Math.PI; // pruva gidiş yönüne: şilep/tanker pruvası +z, vapurunki −z (eskiden vapurlar geri geri gidiyordu)
        g.position.set(x, 0, sceneryZ); // dış şeritte: bu satır yorumun içine kayınca gemiler martının şeridinin ortasından geçiyordu
        scene.add(g); decor.push({ mesh: g, z: sceneryZ, ph: Math.random() * 6, calm: true, vz: (toward ? 1 : -1) * rand(3, 6) });
      }
    }
  }
}

// iskele kesiti: açık su, kıyıda iskele binası (son durakta fener), koridorun üstünde isim tabelalı kapı.
// Kapıya giden simit dizisi tabelanın tam altındaki altın simitte biter; kapıdan geçince varış.
function spawnPier() {
  const i = pierI++, z0 = genZ, gz = z0 - PIER_HALF, last = i === STOPS.length - 1;
  let side = pick([-1, 1]); if (padSide(gz) === side || padSide(gz + 20) === side || padSide(gz - 20) === side) side = -side; // Rize: iskele havalimanı dolgusunun karşısında
  stopM[i] = -gz / 2;
  decor = decor.filter(d => (Math.abs(d.z - gz) < (d.vz ? 90 : 34) && Math.abs(d.mesh.position.x) > 7 ? (scene.remove(d.mesh), false) : true));
  land = land.filter(l => (Math.abs(l.z - gz) < 60 ? (scene.remove(l.mesh), false) : true));
  const g = new THREE.Group(); g.position.z = gz; scene.add(g);
  g.add(addShipLights(makeStopGate(STOPS[i].name, JP_NAMES[STOPS[i].name], pierLoc(city)), 'gate'));
  const b = new THREE.Mesh(last ? LIGHTHOUSE : PIER, vcMat); b.castShadow = true;
  b.position.x = side * (last ? 16 : 17); b.rotation.y = side > 0 ? 0 : Math.PI; g.add(b); addShipLights(b, last ? 'lighthouse' : 'pier');
  const throwers = [];
  if (!last) for (let k = 0, n = 3 + ((Math.random() * 3) | 0); k < n; k++) { // iskelede martıyı bekleyenler; ilk ikisi simit atar
    const p = makePerson(k < 2, k === 0 ? SIMITCI_LOOK : undefined); p.mesh.position.set(side * (17 - rand(5.2, 8.4)), 1.28, k < 2 ? -2 - k * 3 : rand(-3, 4.5)); p.mesh.rotation.y = -side * Math.PI / 2 + rand(-0.4, 0.4); g.add(p.mesh);
    if (k === 0) { const st = makeSimitStand(); st.position.set(p.mesh.position.x + side * 0.4, 1.28, -3.4); st.scale.setScalar(1.15); g.add(st); } // simitçinin tablası (dekor)
    if (k < 2) { const bt = { g: b, person: p, tray: [{ visible: true }, { visible: true }, { visible: true }], z: gz, hand: 0, thrown: 0 }; boats.push(bt); throwers.push(bt); }
  }
  const gx = rand(-2.4, 2.4);
  for (let k = 5; k >= 1; k--) addSimit(gx + k * rand(-0.5, 0.5), FLY_Y, gz + k * 3.4, false);
  addSimit(gx, FLY_Y, gz, true);
  // kapının ardında simit yağmuru: iskeledekiler parça parça atar, martı geldiğinde inerler
  for (let k = 0, x = gx; throwers.length && k < 9; k++) { x = clamp(x + rand(-2.2, 2.2), -THROW_X, THROW_X); addThrown(throwers[k % 2], x, gz - 5 - k * 3.4, k === 8); }
  // yeni ilçe boş geçiş olmasın: kapıdan sonra simit yağmurunun içinde engeller (ilerideki ilçelerde daha çok)
  if (i >= 1 && !last) {
    const n = 1 + (i >= 2 ? 1 : 0) + (i >= 3 ? 1 : 0) + (i >= 5 ? 1 : 0); // ilk iskele hafif (erken engel seyrek)
    for (let k = 0; k < n; k++) {
      const z = gz - 9 - k * (26 / n);
      if (k % 2 === 1 && addKite(clearX(z), z, 0.5)) { /* uçurtma: atılan parçaların iniş yerinden en uzakta, az sallanır */ }
      else addRival(z, rand(-3, 3), rand(0.6, 1.3), undefined, gz + 4);
    }
    if (i >= 2) addRival(gz + rand(15, 24), rand(-3, 3), rand(0.6, 1.2), undefined, gz + 30); // kapıdan önceki boş su: bir rakip (simit yolunu rivalClear boş bırakır)
  }
  piers.push({ g, z: gz, i, side });
  genZ = z0 - PIER_HALF * 2;
}
function clearWorld() {
  for (const l of land) scene.remove(l.mesh);
  land = [];
  for (const f of ferries) scene.remove(f.group);
  for (const s of simits) { if (s.free) scene.remove(s.mesh); dropThrown(s); }
  for (const a of [...rivals.map(r => r.mesh), ...kites.map(k => k.g), ...powerups.map(p => p.g), ...decor.map(d => d.mesh)]) scene.remove(a);
  for (const c of crossers) scene.remove(c.mesh);
  for (const f of dolphins) scene.remove(f.mesh);
  for (const f of fishes) scene.remove(f.mesh);
  for (const b of bridges) scene.remove(b.g);
  for (const b of imbats) scene.remove(b.g);
  imbats = []; imbatW = 0;
  for (const p of pirates) scene.remove(p.g);
  pirates = [];
  for (const h of horses) scene.remove(h.g);
  horses = [];
  for (const s of hamsiSets) scene.remove(s.boat);
  hamsiSets = [];
  for (const f of falls) scene.remove(f.g);
  falls = []; fallsLift = 0; fallsW = 0; steams.length = 0; steamMesh.count = 0;
  for (const b of beaches) scene.remove(b.g);
  beaches = []; beachRun = { id: -1, pair: -1, c: -1, n: 0 };
  for (const a of [...sutuns, ...founts, ...lavs, ...grottos, ...cans, ...feners, ...egs, ...regattas, ...balloonSets, ...flamFlocks, ...chutes, ...turtleSets, ...gliders, ...hiveSets]) scene.remove(a.g);
  sutuns = []; founts = []; lavs = []; grottos = []; cans = []; feners = []; egs = []; renkSets = []; zAnims = []; egW = 0; movers = []; regattas = []; balloonSets = []; flamFlocks = []; chutes = []; turtleSets = []; gliders = []; hiveSets = [];
  if (swarm) { scene.remove(swarm.g); swarm = null; }
  for (const p of piers) scene.remove(p.g);
  for (const u of zones) if (u.obj) { scene.remove(u.obj); u.obj = null; }
  ferries = []; obstacles = []; simits = []; rivals = []; kites = []; powerups = []; people = []; decor = []; smokes = []; boats = []; crossers = []; dolphins = []; fishes = []; bridges = []; bins = []; cats = []; piers = [];
  lessonOn = false; lessonK = 1; lessonHand(0);
  clearFx();
}
// ---------------- uzun yolculuklar (bölgeler) ----------------
// Japonya: denizin yerine 500-1000 m başka bir zemin (neon cadde, Shinkansen rayı...). city.zones: [{ kind, m, len }] rotada sabit yerler;
// son iskeleden sonra uçuş sürerse aynı sırayla tekrar gelir (ilki son iskele + 1,2-1,6 km, sonra her 1,8-2,6 km). Bölge kendi zeminini suyun
// üstüne serer (kenar duvarları kıyıyı örter) ve parçalarını (seg) diğer parçalar gibi genZ'den kurar. İçinde viraj, iskele ve kıyı teknesi olmaz.
// ZONE_KINDS[tür]: { groundY, light (0-1, sahne pozlaması: tünel karanlığı), ground(u) → Object3D, seg(u, kalan) → genZ'yi ilerletir, floorAt?(x, z, u) }
// ?zone=<tür> (yalnız yerelde) → o türden tek bölge 150-750 m'de (deneme)
const ZONE_Q = QS.get('zone'), ZONE_EASE = 0.85, ZONE_LEAD = 150; // ZONE_LEAD: bölgeden önce ve sonra virajsız su (birim)
const zoneEase = () => (zoneAt(genZ) ? ZONE_EASE : 1); // bölge içi aynı şehrin denizinden biraz kolay (yoğunluk çarpanı)
const ZONE_BOX = new THREE.BoxGeometry(1, 1, 1).translate(0, -0.5, -0.5); // üst yüzü y=0, ön kenarı z=0: ölçekle her uzunlukta zemin
const zoneTestMat = new THREE.MeshLambertMaterial({ color: 0x8a8f96 }), zoneWallMat = new THREE.MeshLambertMaterial({ color: 0x5d6470 });
// yolculuğun geniş zemini, üstündeki yol maketiyle aynı yükseklikte: derinlikte bir tık geride sayılır (yoksa iki yüzey sırayla görünüp zemin yanıp sönüyordu)
const groundMat = color => new THREE.MeshLambertMaterial({ color, polygonOffset: true, polygonOffsetFactor: 0.5, polygonOffsetUnits: 4 });
// o kaydırma tek başına yetmez: derinliği başka yuvarlayan telefonda kar yolu martının arkasında yanıp sönüyordu. Zemin gerçekten de biraz aşağıda durur (dalga tepesi 0,59: 0,62'nin altına inmez). Sınama: tests/ground.cjs
const GROUND_DROP = 0.08;
const tile = (m, tl) => { m.scale.z = tl / 160; m.receiveShadow = true; }; // zemin parçası hep önceden kurulan 160 boyundan: başka boy istemek uçuşta yeni geometri kurdurup takıyordu
const NEON_Y = 2.55, neonGroundMat = groundMat(0x24262e); // neon cadde zemini: taksi çatısı martının ~1 altında
const TORII_Y = 1.0, BAMBU_Y = 0.5, TORII_GAPS = [-2.2, 0, 2.2], LANTERN_X = [-2.6, 0, 2.6], GROVE_X = [-3, 0, 3]; // Kyoto yolculukları
const toriiGroundMat = groundMat(0x3f6e32), bambuGroundMat = groundMat(0x3a5a2c);
const PETALS = [0xffc4d6, 0xffd8e4, 0xf9a8c4, 0xffffff], BAMBU_LEAVES = [0x8cbf5a, 0x6aa040, 0xb8d880];
const SHINK_Y = 1.2; // ray seti: tren çatısı (SHINK_TOP) martının ~0.55 altında
// Osaka yolculukları: sushi bandı tabak tepesi (SUSHI_Y + PLATE.top) martının ~1,2 altında; kanal suyu CANAL_Y
const SUSHI_Y = 2.6, CANAL_Y = 0.7, OSAKA_X = [-3, 0, 3];
const sushiGroundMat = groundMat(0x4a2e1e), canalGroundMat = groundMat(0x2a2c30);
// Sapporo yolculukları: kar caddesi SNOW_Y (kızak tepesi martının ~1 altında), iniş pisti SKI_Y (uçan kayakçı martının ~0,85 altında)
const SNOW_Y = 0.8, SKI_Y = 1.0, SNOW_GAPS = [-2.2, 0, 2.2], GATE_C = [-2, 0, 2], JUMPER_Y = 1.8;
const snowGroundMat = groundMat(0xe8eef6), SNOWFLAKES = [0xffffff, 0xf2f8ff, 0xe4f0fc];
// Venedik yolculukları: kanal suyu VCANAL_Y (gondolcunun şapkası martının ~1,3 altında), meydan PIAZZA_Y (maskelinin şapkası martının ~0,8 altında)
const VCANAL_Y = 0.7, PIAZZA_Y = 1.0;
// Napoli yolculukları: sokak VICO_Y (scooter sürücüsünün kaskı martının ~1,7 altında), teras yolu GROVE_Y (kamyonet kasası martının ~1,6 altında)
const VICO_Y = 0.8, GROVE_Y = 0.85;
// Roma yolculukları: antik yol VIA_Y (eşek arabası martının ~1,7 altında), arena kumu ARENA_Y (arabacının başlığı martının ~0,4 altında)
const VIA_Y = 0.8, ARENA_Y = 0.85;
// Cinque Terre yolculukları: köy sokağı BORGO_Y (kızaklı tekne martının ~2 altında), zeytinlik yolu ULI_Y
const BORGO_Y = 0.8, ULI_Y = 0.9;
const borgoGroundMat = groundMat(0xb89c86), uliGroundMat = groundMat(0xb8a070);
const viaGroundMat = groundMat(0xc8a46a), arenaGroundMat = groundMat(0xc8b078);
const vicoGroundMat = groundMat(0x55514b), groveGroundMat = groundMat(0xb89a6a);
const vCanalGroundMat = groundMat(0x2f6a64), piazzaGroundMat = groundMat(0xa89a86);
// Mısır yolculukları: kütüphane zemini KUT_Y, batık şehrin kumu BAT_Y (balığın sırtı martının ~1,2 altında)
const KUT_Y = 0.8, BAT_Y = 0.8, kutGroundMat = groundMat(0xd2bc90), batGroundMat = groundMat(0x8cb8aa), suYuzuMat = new THREE.MeshBasicMaterial({ vertexColors: true });
const CAR_Y = 0.8, COL_Y = 0.8, carGroundMat = groundMat(0xb08e64), colGroundMat = groundMat(0xdcba78);
function egGround(u, w, y, mat) { // Mısır yolculuklarının ortak zemini: düz taban + y yüksekliğine parça ekleyen kısa yol
  const g = new THREE.Group(), L = u.z0 - u.z1, fl = new THREE.Mesh(ZONE_BOX, mat); fl.scale.set(w, y + 3, L); fl.position.set(0, y, u.z0); fl.receiveShadow = true; g.add(fl);
  return { g, L, add(geo, x, z, ry = 0, dy = 0, mt = vcMat) { const m = new THREE.Mesh(geo, mt); m.position.set(x, y + dy, z); m.rotation.y = ry; g.add(m); return m; } };
}
const KAR_Y = 0.8, VAD_Y = 0.8, karGroundMat = groundMat(0xcaa268), vadGroundMat = groundMat(0xd6ac6e);
const ABU_Y = 0.8, NUB_Y = 0.8, abuGroundMat = groundMat(0xcc9c5c), nubGroundMat = groundMat(0xdebc88);
const fisekMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }); // kıvılcımlar gölgelenmez, hep parlak
const gokMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0.82, depthWrite: false }); // gökkuşağı şeridi
const US_Y = 0.8, cadGroundMat = groundMat(0x5a5e6c), sanGroundMat = groundMat(0x8a93a2), cazGroundMat = groundMat(0x9a8a94), bayGroundMat = groundMat(0x3a7a68), kizGroundMat = groundMat(0xb83e2a), tykGroundMat = groundMat(0xa8705c), lavGroundMat = groundMat(0x4a4450), luauGroundMat = groundMat(0xe0c48c), resGroundMat = groundMat(0xb0a8a4), yarGroundMat = groundMat(0xd8ccb0), gelGroundMat = groundMat(0xe0c890), surGroundMat = groundMat(0xb0a488), lavaGroundMat = groundMat(0xccaa80), halGroundMat = groundMat(0xdccfba), satGroundMat = groundMat(0xe8dcc0), metGroundMat = groundMat(0x6a6670), mozGroundMat = groundMat(0xe0c490), fieGroundMat = groundMat(0xdcc8ac), noelGroundMat = groundMat(0xe4e6ee), gukGroundMat = groundMat(0x7a9a58); // Amerika yolculuklarının zemini
const PEL_Y = 0.8, ASN_Y = 0.8, pelGroundMat = groundMat(0x9a8a7a), asnGroundMat = groundMat(0xc8b490), SEL_Y = 0.8, KEL_Y = 0.8, selGroundMat = groundMat(0x5a7a6a), kelGroundMat = groundMat(0x6ab04e), ORM_Y = 0.8, OPR_Y = 0.8, ormGroundMat = groundMat(0x4a6a3a), oprGroundMat = groundMat(0x8a4a3a), SAM_Y = 0.8, STD_Y = 0.8, samGroundMat = groundMat(0x8a7a8e), stdGroundMat = groundMat(0x5a9a54);
const ZONE_KINDS = {
  test: { // yer tutucu: gri düz zemin, iki yanda duvar; parçaları açık su kalıbı
    groundY: 0.6, light: () => 1,
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, zoneTestMat); fl.scale.set(120, 3, L); fl.position.set(0, this.groundY, u.z0); fl.receiveShadow = true; g.add(fl);
      for (const s of [-1, 1]) { const w = new THREE.Mesh(ZONE_BOX, zoneWallMat); w.scale.set(4, 12, L); w.position.set(s * 16, this.groundY + 12, u.z0); g.add(w); }
      return g;
    },
    seg: (u, left) => spawnGap(false, left < 60 ? left : 0),
  },
  // Tokyo neon caddesi: denizden yükselen rıhtım şehri, iki yanda neon tabelalı bloklar. Martı caddenin üstünde uçar: taksilerin çatısı martının
  // hemen altında (simit taşırlar, çarpmaz), otobüsler ve kenardan sarkan tabelalar martı boyunu aşar (engel). Parçalar: trafik, Shibuya geçidi, tabelalar
  neon: {
    groundY: NEON_Y, light: () => 0.85, title: 'Neon cadde',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, neonGroundMat); fl.scale.set(240, NEON_Y + 3, L); fl.position.set(0, NEON_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0, mat = vcMat, y = NEON_Y) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(streetGeo(160), 0, u.z0 - i * tl), tl); // döşeme parçaları: bölgeyi tam böler
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - 10; z > u.z1 + 9; i++, z -= 20) {
        const seed = (i * 5 + (sd > 0 ? 3 : 0)) % 6;
        add(neonBlockGeo(seed), sd * (BLOCK_X + 8), z, sd > 0 ? 0 : Math.PI, vcMat, NEON_Y - 0.2);
        add(neonSignGeo(seed), sd * (BLOCK_X + 8), z, sd > 0 ? 0 : Math.PI, neonMat, NEON_Y - 0.2);
      }
      add(portalGeo('neon'), 0, u.z0 - 3); add(portalGeo('neon'), 0, u.z1 + 3);
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['traffic', 'crossing', 'signs'], 'dragon'), need = { traffic: 70, crossing: 56, signs: 60, dragon: 90 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.05) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = kind === 'crossing' ? 56 : Math.min(room, kind === 'dragon' ? rand(110, 150) : kind === 'traffic' ? rand(70, 95) : rand(60, 80));
      neonSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Tokyo Shinkansen hattı: kıyı setinin üstünde iki ray, sağda deniz. Aynı yöne giden trenin çatısında simit dizisi (çatı martının hemen altında),
  // karşı hattan gelen iki katlı tren martı boyunu aşar (engel, önce düdük), sinyal köprülerinin kirişleri arasında geçit, karanlık tüneller (ortada bir, çıkışta bir)
  shinkansen: {
    groundY: SHINK_Y, title: 'Shinkansen',
    light: (u, gz) => ((u.dark || []).some(([a, b]) => gz < a && gz > b) ? 0.22 : u.tunnels.some(([a, b]) => gz < a + 3 && gz > b - 3) ? 0.6 : 1), // olay tüneli: ışık söner
    floorAt(x, z) { let y = this.groundY; for (const c of zoneCars) if (c.top && Math.abs(x - c.mesh.position.x) < SHINK_W / 2 && Math.abs(z - c.mesh.position.z) < c.hd) y = Math.max(y, SHINK_Y + c.top); return y; }, // düşen martı tren çatısına düşer
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1, n = Math.ceil(L / 160), tl = L / n; u.tunnels = [];
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, SHINK_Y, z); m.rotation.y = ry; g.add(m); return m; };
      for (let i = 0; i < n; i++) { tile(add(seaWallGeo(160), 0, u.z0 - i * tl), tl); tile(add(railBedGeo(160), 0, u.z0 - i * tl), tl); }
      for (let z = u.z0 - 15; z > u.z1 + 10; z -= 30) add(catenaryGeo(), 0, z);
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20, pos = (u.z0 - z0) / (u.z0 - u.z1);
      if (room < 130) { // çıkış: tünelden denize (boy 20'nin katı: önbellekte az çeşit; artanı tünelden önce düz ray)
        const tl = Math.floor(room / 20) * 20; if (tl >= 40) shinkSegs.tunnel(u, z0 - (room - tl), tl, d, true);
        for (let z = z0 - 6; z > z0 - (room - tl) + 2; z -= RAIL_SIM) addSimit(0, FLY_Y, z, false);
        clearTrainSims(u); genZ = z0 - room; return;
      }
      const kind = !u.midT && pos > 0.4 ? 'tunnel' : zPick(u, z0, ['ride', 'pass', 'gantry'], 'blackout'); if (kind === 'tunnel') u.midT = true;
      let len = { ride: rand(80, 110), pass: rand(70, 90), gantry: rand(60, 80), tunnel: pick([80, 100, 120, 140]), blackout: pick([120, 140]) }[kind];
      len = Math.min(len, room - 80); if (kind === 'tunnel' || kind === 'blackout') len = Math.floor(len / 20) * 20;
      u.last = kind; shinkSegs[kind](u, z0, len, d); clearTrainSims(u); genZ = z0 - len;
    },
  },
  // Kyoto torii yolu: dağ yamacında taş yol, art arda kırmızı kapılar (martı kapıların içinden geçer, kirişler kameranın üstünde). Parçalar:
  // kapı tüneli (sık kapılar, simit yılanı), dar kapılar (açıklık sağa-sola kayar, yanları çit: engel), taş fenerler (yolda engel). Kiraz yaprakları uçuşur
  torii: {
    groundY: TORII_Y, light: () => 0.92, title: 'Torii yolu',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, toriiGroundMat); fl.scale.set(240, TORII_Y + 3, L); fl.position.set(0, TORII_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, TORII_Y, z); g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(hillPathGeo(160), 0, u.z0 - i * tl), tl);
      add(toriiGeo('grand'), 0, u.z0 - 3).castShadow = true; add(toriiGeo('grand'), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    tick(u, dt, gz) { // kiraz yaprakları: martının önünde yavaşça süzülür
      if ((u.petT = (u.petT || 0) - dt) > 0) return; u.petT = 0.07;
      steam(rand(-9, 9), rand(7, 12), gz - rand(6, 40), rand(-0.8, 0.8), -rand(0.8, 1.4), rand(-0.3, 0.3), rand(0.1, 0.17), rand(2.5, 3.5), pick(PETALS));
    },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['tunnel', 'narrow', 'lanterns'], 'chain'), need = { tunnel: 60, narrow: 64, lanterns: 56, chain: 90 }[kind];
      if (room < need) { toriiSegs.tunnel(u, z0, room, d, true); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'chain' ? rand(100, 130) : kind === 'tunnel' ? rand(60, 90) : kind === 'narrow' ? rand(64, 90) : rand(56, 80));
      toriiSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Kyoto bambu ormanı: iki yanda sık, uzun bambu duvarı, loş yeşil ışık. Parçalar: bambu öbekleri (yolda engel), devrilmiş bambular
  // (martı boyunda yatay, açıklık öbür yanda), çekçekler (yavaş gider, üstünde simit taşır, çarpmaz)
  bambu: {
    groundY: BAMBU_Y, light: () => 0.8, title: 'Bambu ormanı',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, bambuGroundMat); fl.scale.set(240, BAMBU_Y + 3, L); fl.position.set(0, BAMBU_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, BAMBU_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(forestPathGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - 10; z > u.z1 + 9; i++, z -= 20) add(bambooWallGeo((i * 5 + (sd > 0 ? 2 : 0)) % 6), sd * (PATH_HW + 0.6), z, sd > 0 ? 0 : Math.PI);
      add(toriiGeo('grand'), 0, u.z0 - 3).castShadow = true; add(toriiGeo('grand'), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    tick(u, dt, gz) { // bambu yaprakları: yeşil, seyrek
      if ((u.petT = (u.petT || 0) - dt) > 0) return; u.petT = 0.16;
      steam(pick([-1, 1]) * rand(2, 7), rand(9, 14), gz - rand(6, 40), rand(-0.5, 0.5), -rand(0.7, 1.1), 0, rand(0.1, 0.16), rand(3, 4), pick(BAMBU_LEAVES));
    },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['grove', 'poles', 'rickshaw'], 'gust'), need = { grove: 60, poles: 60, rickshaw: 70, gust: 100 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'gust' ? rand(120, 150) : kind === 'rickshaw' ? rand(70, 95) : rand(60, 85));
      bambuSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Osaka dev sushi bandı (komik parça): dev bir restoranda döner bandın üstünde uçulur. Parçalar: aynı yöne kayan tabaklar (sushinin üstünde simit, çarpmaz),
  // kesme tahtasına saplı aşçı bıçakları (bir yandan uzanır, açıklık öbür yanda), bantta wasabi yığınları ve soya şişeleri (üç şeritten biri hep boş)
  sushi: {
    groundY: SUSHI_Y, light: () => 1, title: 'Sushi bandı',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, sushiGroundMat); fl.scale.set(240, SUSHI_Y + 3, L); fl.position.set(0, SUSHI_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, SUSHI_Y, z); g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(beltGeo(160), 0, u.z0 - i * tl), tl);
      add(norenGeo(), 0, u.z0 - 3); add(norenGeo(), 0, u.z1 + 3);
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['plates', 'knives', 'wasabi'], 'bottles'), need = { plates: 70, knives: 60, wasabi: 56, bottles: 90 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'bottles' ? rand(100, 130) : kind === 'plates' ? rand(70, 95) : rand(60, 85));
      sushiSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Osaka Dotonbori kanalı: gece, iki yanda neon bloklar, martı suyun üstünde uçar. Parçalar: aynı yöne giden gezi tekneleri (çatısında simit, çarpmaz),
  // karşıdan gelen fenerli tente teknesi (engel), telden sarkan dev kâğıt fenerler, kalabalık köprüler (ayakların arasından geç)
  dotonbori: {
    groundY: CANAL_Y, light: () => 0.82, title: 'Dotonbori kanalı',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, canalGroundMat); fl.scale.set(240, CANAL_Y + 3, L); fl.position.set(0, CANAL_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0, mat = vcMat, y = CANAL_Y) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(canalGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - 10; z > u.z1 + 9; i++, z -= 20) {
        const seed = (i * 5 + (sd > 0 ? 3 : 0)) % 6, y = CANAL_Y + 2.2;
        add(neonBlockGeo(seed), sd * (BLOCK_X + 8), z, sd > 0 ? 0 : Math.PI, vcMat, y);
        add(neonSignGeo(seed), sd * (BLOCK_X + 8), z, sd > 0 ? 0 : Math.PI, neonMat, y);
      }
      add(portalGeo('neon'), 0, u.z0 - 3); add(portalGeo('neon'), 0, u.z1 + 3);
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['cruise', 'lanterns', 'bridge'], 'geysers'), need = { cruise: 70, lanterns: 56, bridge: 44, geysers: 80 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.05) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = kind === 'bridge' ? 44 : Math.min(room, kind === 'geysers' ? rand(100, 130) : kind === 'cruise' ? rand(70, 95) : rand(56, 80));
      dotSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Sapporo kar festivali: karlı parkın yürüyüş yolu, iki yanda dev kar heykelleri, akşam lambaları, kar yağar. Parçalar: yolda kardan adamlar
  // (üç şeritten biri hep boş), aynı yöne kayan kızaklar (çocukların üstünde simit, çarpmaz), buz duvarları (açıklık sağa-sola kayar)
  snowfest: {
    groundY: SNOW_Y, light: () => 0.9, title: 'Kar festivali',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, snowGroundMat); fl.scale.set(240, SNOW_Y + 3, L); fl.position.set(0, SNOW_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, SNOW_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(snowAveGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - 22; z > u.z1 + 14; i++, z -= 30) add(snowSculptGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (AVE_HW + 17), z, sd > 0 ? Math.PI : 0);
      add(snowGateGeo(), 0, u.z0 - 3).castShadow = true; add(snowGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    tick(u, dt, gz) { snowfall(u, dt, gz, 0.06); },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['snowmen', 'sleds', 'icewall'], 'snowballs'), need = { snowmen: 56, sleds: 70, icewall: 64, snowballs: 100 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'snowballs' ? rand(120, 150) : kind === 'sleds' ? rand(70, 95) : rand(60, 85));
      snowSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Sapporo kayak atlama: solda dev atlama rampası, martı iniş pistinin üstünde uçar; iki yanda seyirci ve karlı çam ormanı. Parçalar: aynı yöne
  // süzülen kayakçılar (üstlerinde simit, çarpmaz), slalom bayrakları (iki direğin arasından geç), pistte karlı çamlar (üç şeritten biri hep boş)
  skijump: {
    groundY: SKI_Y, light: () => 1, title: 'Kayak atlama',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, snowGroundMat); fl.scale.set(240, SKI_Y + 3, L); fl.position.set(0, SKI_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, SKI_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(skiHillGeo(160), 0, u.z0 - i * tl), tl);
      add(jumpRampGeo(), -27, u.z0 - 140).castShadow = true; // rampa solda ileride: başlangıç kulesi kameranın yanına düşmesin, bütün görünsün
      add(snowGateGeo(), 0, u.z0 - 3).castShadow = true; add(snowGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    tick(u, dt, gz) { snowfall(u, dt, gz, 0.1); },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['jumpers', 'gates', 'pines'], 'landers'), need = { jumpers: 70, gates: 64, pines: 56, landers: 90 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.05) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'landers' ? rand(110, 140) : kind === 'jumpers' ? rand(70, 95) : rand(60, 85));
      skiSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Venedik Büyük Kanal: iki yanda pastel saraylar, martı yeşil suyun üstünde uçar. Parçalar: aynı yöne süzülen gondollar (gondolcunun üstünde simit,
  // çarpmaz), bağlama kazığı öbekleri (üç şeritten biri hep boş), karşıdan gelen vaporetto (engel; öteki şeritlerde gondollar)
  canal: {
    groundY: VCANAL_Y, light: () => 1, title: 'Büyük Kanal',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, vCanalGroundMat); fl.scale.set(240, VCANAL_Y + 3, L); fl.position.set(0, VCANAL_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0, y = VCANAL_Y) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(vCanalGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - PAL_W / 2 - 4; z > u.z1 + PAL_W / 2; i++, z -= PAL_W) add(palazzoGeo((i * 3 + (sd > 0 ? 1 : 0)) % 8), sd * (VCANAL_HW + 3), z, sd > 0 ? Math.PI : 0, VCANAL_Y + FOND_Y);
      add(canalGateGeo(), 0, u.z0 - 3).castShadow = true; add(canalGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['gondolas', 'poles', 'vapor'], 'olay'), need = { gondolas: 70, poles: 56, vapor: 80, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.05) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'poles' ? rand(60, 85) : rand(80, 100));
      canalSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Venedik San Marco meydanı: taş döşemeli açık meydan, iki yanda kemerli revaklar, solda çan kulesi. Parçalar: maskeli karnaval yürüyüşçüleri (aynı yöne
  // yürür, tepsilerinde simit, çarpmaz), kafe şemsiyeleri ve havalanan güvercin sürüleri (üç şeritten biri hep boş), bayrak direkleri (iki direğin arasından geç)
  piazza: {
    groundY: PIAZZA_Y, light: () => 1, title: 'San Marco meydanı',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, piazzaGroundMat); fl.scale.set(240, PIAZZA_Y + 3, L); fl.position.set(0, PIAZZA_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, PIAZZA_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(piazzaGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - ARC_W / 2 - 4; z > u.z1 + ARC_W / 2; i++, z -= ARC_W) add(arcadeGeo(i % 2), sd * (PIAZZA_HW + 6), z, sd > 0 ? Math.PI : 0);
      add(campanileGeo(), -19, u.z0 - 150).castShadow = true;
      add(piazzaGateGeo(), 0, u.z0 - 3).castShadow = true; add(piazzaGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['maskers', 'cafes', 'pigeons', 'masts'], 'olay'), need = { maskers: 70, cafes: 56, pigeons: 56, masts: 64, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'maskers' ? rand(70, 95) : rand(60, 85));
      piazzaSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Napoli pizzacılar sokağı: dar taş sokak, iki yanda okra binalar, zemin katta fırınlar. Parçalar: aynı yöne giden scooterlar (sürücünün üstünde simit,
  // çarpmaz), sokağı geçen iplerde sarkan çamaşırlar (martı boyunda; üç yerden biri hep boş), sokakta odun fırınları (sırada bir ya da iki)
  pizza: {
    groundY: VICO_Y, light: () => 0.92, title: 'Pizzacılar sokağı',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, vicoGroundMat); fl.scale.set(240, VICO_Y + 3, L); fl.position.set(0, VICO_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, VICO_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(vicoGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - VICO_W / 2 - 4; z > u.z1 + VICO_W / 2; i++, z -= VICO_W) add(vicoBlockGeo((i * 5 + (sd > 0 ? 2 : 0)) % 6), sd * (VICO_HW + 1.6), z, sd > 0 ? Math.PI : 0);
      add(vicoGateGeo(), 0, u.z0 - 3).castShadow = true; add(vicoGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['scooters', 'laundry', 'ovens'], 'olay'), need = { scooters: 70, laundry: 56, ovens: 56, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.05) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'scooters' ? rand(70, 95) : rand(60, 85));
      vicoSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Napoli limon bahçeleri (Amalfi kıyısı): teraslı yamaçların arasında toprak yol, limon ağaçları, renkli evler. Parçalar: limon yüklü üç tekerlekli
  // kamyonetler (kasada simit, çarpmaz), yolda limon ağaçları (üç şeritten biri hep boş), çardak direkleri (iki direğin arasından geç)
  limoni: {
    groundY: GROVE_Y, light: () => 1, title: 'Limon bahçeleri',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, groveGroundMat); fl.scale.set(240, GROVE_Y + 3, L); fl.position.set(0, GROVE_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, GROVE_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(terraceGeo(160), 0, u.z0 - i * tl), tl);
      add(groveGateGeo(), 0, u.z0 - 3).castShadow = true; add(groveGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['apes', 'trees', 'pergola'], 'olay'), need = { apes: 70, trees: 56, pergola: 64, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'apes' ? rand(70, 95) : rand(60, 85));
      groveSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Roma antik yolu: büyük bazalt taşlı yol, iki yanda fıstık çamları, serviler, yıkıntılar. Parçalar: aynı yöne giden eşek arabaları (simitli, çarpmaz),
  // yolda serviler (üç şeritten biri hep boş), yıkık kemerler (iki ayağın arasından geç)
  via: {
    groundY: VIA_Y, light: () => 1, title: 'Antik yol',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, viaGroundMat); fl.scale.set(240, VIA_Y + 3, L); fl.position.set(0, VIA_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, VIA_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(viaGeo(160), 0, u.z0 - i * tl), tl);
      add(viaGateGeo(), 0, u.z0 - 3).castShadow = true; add(viaGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['carts', 'columns', 'ruins'], 'olay'), need = { carts: 70, columns: 56, ruins: 64, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.05) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'carts' ? rand(70, 95) : rand(60, 85));
      viaSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Roma arenası: oval taş arena, ortada kum, iki yanda dolu tribünler. Parçalar: aynı yöne giden yarış arabaları (arabacının üstünde simit) ve karşıdan gelen
  // bir yarış arabası (engel), kaidede heykeller (üç şeritten biri hep boş), mangal ayakları (iki mangalın arasından geç)
  arena: {
    groundY: ARENA_Y, light: () => 1, title: 'Arena',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, arenaGroundMat); fl.scale.set(240, ARENA_Y + 3, L); fl.position.set(0, ARENA_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, ARENA_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(arenaGeo(160), 0, u.z0 - i * tl), tl);
      add(arenaGateGeo(), 0, u.z0 - 3).castShadow = true; add(arenaGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['race', 'statues', 'braziers'], 'olay'), need = { race: 80, statues: 56, braziers: 64, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'race' ? rand(80, 100) : rand(60, 85));
      arenaSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Cinque Terre uçurum köyü: renkli evlerin arasında taş sokak. Parçalar: sokağı yandan kesen tren (açık vagonun boşluğundan geç), iki yandan sırayla taşan
  // çıkma evler (yan değiştir), kızaklı balıkçı tekneleri (simitli, çarpmaz)
  borgo: {
    groundY: BORGO_Y, light: () => 1, title: 'Uçurum köyü',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, borgoGroundMat); fl.scale.set(240, BORGO_Y + 3, L); fl.position.set(0, BORGO_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, BORGO_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(borgoGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - BORGO_W / 2 - 4; z > u.z1 + BORGO_W / 2; i++, z -= BORGO_W) add(borgoBlockGeo((i * 5 + (sd > 0 ? 2 : 0)) % 6), sd * (BORGO_HW + 0.5), z, sd > 0 ? Math.PI : 0);
      add(borgoGateGeo(), 0, u.z0 - 3).castShadow = true; add(borgoGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['treno', 'houses', 'barche'], 'olay'), need = { treno: 76, houses: 70, barche: 70, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.05) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'treno' ? rand(110, 130) : kind === 'houses' ? rand(90, 115) : rand(70, 90));
      borgoSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // Cinque Terre zeytinliği: solda deniz, sağda teraslar. Parçalar: kıvrılan rayda dağ treni (vagonlarda simit, rayın iki yanında zeytin ağaçları), dönen değirmen
  // taşları (taşın ters yanından geç), yolda zeytin ağaçları
  uliveto: {
    groundY: ULI_Y, light: () => 1, title: 'Zeytinlik',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, uliGroundMat); fl.scale.set(150, ULI_Y + 3, L); fl.position.set(ULI_L + 75, ULI_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, ULI_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(uliGeo(160), 0, u.z0 - i * tl), tl);
      add(uliGateGeo(), 0, u.z0 - 3).castShadow = true; add(uliGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; },
    seg(u, left) {
      const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20;
      const kind = zPick(u, z0, ['railo', 'mills', 'olives'], 'olay'), need = { railo: RAILO.len + 12, mills: 84, olives: 56, olay: 96 }[kind];
      if (room < need) { for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
      u.last = kind;
      const len = Math.min(room, kind === 'olay' ? rand(96, 120) : kind === 'railo' ? RAILO.len + 12 : kind === 'mills' ? rand(100, 130) : rand(60, 80));
      uliSegs[kind](u, z0, len, d); genZ = z0 - len;
    },
  },
  // İskenderiye büyük kütüphanesi: papirüs raflarının arasında mermer salon. Parçalar: sayfası bir yandan öbür yana dönen dev kitaplar (açık yandan geç),
  // amforalar, simitli kitap arabaları
  kutup: {
    groundY: KUT_Y, light: () => 0.95, title: 'Büyük kütüphane',
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, kutGroundMat); fl.scale.set(240, KUT_Y + 3, L); fl.position.set(0, KUT_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, KUT_Y, z); m.rotation.y = ry; g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(EG.kutupGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - EG.RAF_W / 2 - 4; z > u.z1 + EG.RAF_W / 2; i++, z -= EG.RAF_W) add(EG.rafGeo((i * 5 + (sd > 0 ? 2 : 0)) % 6), sd * (EG.KUT_HW + 0.5), z, sd > 0 ? Math.PI : 0);
      for (let z = u.z0 - 46; z > u.z1 + 20; z -= 42) add(EG.kirisGeo(), 0, z);
      add(EG.kutupGateGeo(), 0, u.z0 - 3).castShadow = true; add(EG.kutupGateGeo(), 0, u.z1 + 3).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, kutSegs, { kitap: [78, 110, 140], amfora: [56, 60, 80], araba: [60, 70, 95] }),
  },
  // Batık İskenderiye: su altında kum yol, iki yanda mercan ve devrik sütunlar, üstte ışıklı su yüzü. Martı hava kabarcığının içinde uçar.
  // Parçalar: iki yandan sırayla uzanan ahtapot kolları (arası boş, boşluk yana kayar), batık heykeller, simit taşıyan balık ve kaplumbağalar
  batik: {
    groundY: BAT_Y, light: () => 0.9, title: 'Batık şehir', fog: [0x1a78aa, 12, 135], shut: true,
    ground(u) {
      const g = new THREE.Group(), L = u.z0 - u.z1;
      const fl = new THREE.Mesh(ZONE_BOX, batGroundMat); fl.scale.set(54, BAT_Y + 3, L); fl.position.set(0, BAT_Y, u.z0); fl.receiveShadow = true; g.add(fl);
      const add = (geo, x, y, z, mat = vcMat) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
      const n = Math.ceil(L / 160), tl = L / n; u.top = [];
      for (let i = 0; i < n; i++) { tile(add(EG.batikGeo(160), 0, BAT_Y, u.z0 - i * tl), tl); const s = add(EG.suYuzuGeo(160), 0, BAT_Y + EG.BAT_TOP, u.z0 - i * tl, suYuzuMat); s.scale.z = tl / 160; u.top.push(s); }
      add(EG.batikGateGeo(), 0, BAT_Y, u.z0 + 1).castShadow = true; add(EG.batikGateGeo(), 0, BAT_Y, u.z1 - 1).rotation.y = Math.PI;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, batSegs, { ahtapot: [84, 110, 140], heykel: [56, 60, 80], balik: [60, 70, 95] }),
    tick(u, dt, gz) { // su yüzü hafifçe oynar, dipten kabarcık çıkar
      for (const s of u.top) s.position.x = Math.sin(t * 0.5) * 1.6;
      if (Math.random() < dt * 9) steam(rand(-9, 9), BAT_Y + 0.3, gz - rand(15, 70), rand(-0.2, 0.2), rand(3, 5), 0, rand(0.16, 0.34), rand(1.4, 2.4), 0xcdf4ff);
      if (Math.random() < dt * 5) steam(gull.position.x + rand(-0.4, 0.4), gull.position.y + 0.8, gz + 0.4, 0, rand(2, 3), 0, rand(0.1, 0.2), rand(0.6, 1), 0xe6fbff);
    },
  },
  // Kahire Han çarşısı: kemerli dükkânların arasında kilimli taş sokak. Parçalar: yandan yana süzülen uçan halılar, yer değiştiren küpler (simitli küpün olduğu yer açık),
  // simitli baharat tezgâhları
  carsi: {
    groundY: CAR_Y, light: () => 1, title: 'Han çarşısı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, CAR_Y, carGroundMat), n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(EG.carsiGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - EG.DUK_W / 2 - 4; z > u.z1 + EG.DUK_W / 2; i++, z -= EG.DUK_W + 0.4) add(EG.dukkanGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (EG.CAR_HW + 0.4), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 20; i++, z -= 34) add(EG.golgelikGeo(i % 3), 0, z);
      add(EG.carsiGateGeo(), 0, u.z0 - 1).castShadow = true; add(EG.carsiGateGeo(), 0, u.z1 + 1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, carSegs, { hali: [70, 80, 110], kup: [96, 110, 150], tezgah: [60, 70, 95] }),
  },
  // Piramitler: kum yolun iki yanında dev piramitler ve sfenksler. Parçalar: sfenksin bilmecesi (levhadaki işareti aklında tut, aynı işaretli kapıdan geç),
  // dikilitaş ve taş bloklar, simitli deve kervanı
  piramit: {
    groundY: COL_Y, light: () => 1.02, title: 'Piramitler', fog: [0xf0d8a4, 50, 235],
    ground(u) {
      const { g, add, L } = egGround(u, 320, COL_Y, colGroundMat), n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(EG.colGeo(160), 0, u.z0 - i * tl), tl);
      for (let i = 0, z = u.z0 - 70; z > u.z1 + 40; i++, z -= 95) { const sd = i % 2 ? 1 : -1; add(EG.piramitGeo(i % 3), sd * (34 + (i % 3) * 5), z); if (i % 2 === 0) add(EG.sfenksGeo(), -sd * 14.5, z + 18, sd * 0.35); }
      add(EG.sfenksGeo(), -12.5, u.z0 - 20, 0.3); add(EG.sfenksGeo(), 12.5, u.z0 - 20, -0.3);
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, colSegs, { bilmece: [130, 140, 190], tas: [56, 60, 80], deve: [64, 75, 100] }),
    tick(u, dt, gz) { if (Math.random() < dt * 8) steam(rand(-12, 12), COL_Y + 0.4, gz - rand(20, 90), rand(1.5, 3.5), rand(0.2, 0.8), rand(-0.4, 0.4), rand(0.4, 0.9), rand(0.8, 1.6), 0xf0dcae); }, // savrulan kum
  },
  // Luksor Karnak salonu: boyalı dev sütunların arası, iki yanda koç başlı sfenksler. Parçalar: kapağı ortaya açılan lahitler (içinden mumya el sallar),
  // papirüs sütunları, simitli adak kızakları
  karnak: {
    groundY: KAR_Y, light: () => 0.98, title: 'Karnak salonu',
    ground(u) {
      const { g, add, L } = egGround(u, 240, KAR_Y, karGroundMat), n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(EG.karnakGeo(160), 0, u.z0 - i * tl), tl);
      for (let i = 0, z = u.z0 - 16; z > u.z1 + 12; i++, z -= 15) for (const sd of [-1, 1]) { add(EG.karSutunGeo((i + (sd > 0 ? 2 : 0)) % 4), sd * (EG.KAR_HW + 2.4), z); if (i % 2 === 0) add(EG.karSutunGeo((i + 1) % 4), sd * (EG.KAR_HW + 10), z - 5); else add(EG.kocGeo(), sd * 6.4, z + 7.5, sd * -0.9); }
      for (let z = u.z0 - 46; z > u.z1 + 20; z -= 45) add(EG.karKirisGeo(), 0, z);
      add(EG.pilonGeo(), 0, u.z0 - 2).castShadow = true; add(EG.pilonGeo(), 0, u.z1 + 2).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, karSegs, { lahit: [76, 95, 130], sutun: [56, 60, 80], kizak: [60, 70, 95] }),
  },
  // Krallar Vadisi: kızıl kaya duvarların arası. Parçalar: duvardan duvara sekerek gelen dev taş, kazı iskeleleri ve denge taşları, altın dolu kazı vagonları
  vadi: {
    groundY: VAD_Y, light: () => 1, title: 'Krallar Vadisi', fog: [0xe8b88a, 45, 220],
    ground(u) {
      const { g, add, L } = egGround(u, 240, VAD_Y, vadGroundMat), n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(EG.vadiGeo(160), 0, u.z0 - i * tl), tl);
      add(EG.vadiGateGeo(), 0, u.z0).castShadow = true; add(EG.vadiGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, vadSegs, { top: [84, 110, 150], tas: [56, 60, 80], vagon: [60, 70, 95] }),
  },
  // Abu Simbel: iki yanda oturan devler. Parçalar: kendi kendine yürüyen dev ayaklar (şeritten şeride adım atar, varmadan durur), şahin ve kral heykelleri, simitli güneş arabaları
  abu: {
    groundY: ABU_Y, light: () => 1, title: 'Abu Simbel',
    ground(u) {
      const { g, add, L } = egGround(u, 240, ABU_Y, abuGroundMat), n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(EG.abuGeo(160), 0, u.z0 - i * tl), tl);
      for (let i = 0, z = u.z0 - 18; z > u.z1 + 14; i++, z -= 17) for (const sd of [-1, 1]) add(EG.devGeo((i + (sd > 0 ? 2 : 0)) % 4), sd * (EG.ABU_HW + 3.6), z, sd > 0 ? Math.PI : 0);
      add(EG.abuGateGeo(), 0, u.z0).castShadow = true; add(EG.abuGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, abuSegs, { ayak: [84, 100, 140], heykel: [56, 60, 80], gunes: [60, 70, 95] }),
  },
  // Nubya köyü: boyalı kubbeli evlerin arası. Parçalar: renkli kapılar (hangi renk halkalı simidi kaparsan o kapı da açılır), çömlek kuleleri ve güvercinlikler, sepetli eşekler
  nubya: {
    groundY: NUB_Y, light: () => 1.02, title: 'Nubya köyü',
    ground(u) {
      const { g, add, L } = egGround(u, 240, NUB_Y, nubGroundMat), n = Math.ceil(L / 160), tl = L / n; for (let i = 0; i < n; i++) tile(add(EG.nubyaGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - EG.NUB_W / 2 - 3; z > u.z1 + EG.NUB_W / 2; i++, z -= EG.NUB_W) add(EG.nubEvGeo((i * 2 + (sd > 0 ? 1 : 0)) % 5), sd * (EG.NUB_HW + 0.4), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 34; z > u.z1 + 20; i++, z -= 38) add(EG.nubIpGeo(i % 3), 0, z);
      add(EG.nubGateGeo(), 0, u.z0).castShadow = true; add(EG.nubGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, nubSegs, { renk: [110, 120, 180], comlek: [56, 60, 80], esek: [60, 70, 95] }),
  },
  // Rio samba geçidi: renkli cadde, iki yanda seyirci tribünleri. Parçalar: kıvrılan dansçı sırası (arasındaki yol sağa sola döner, kesintisiz izlenir), davul kuleleri, simitli geçit arabaları
  samba: {
    groundY: SAM_Y, light: () => 1.02, title: 'Samba geçidi',
    ground(u) {
      const { g, add, L } = egGround(u, 240, SAM_Y, samGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.TRIB_W; for (let i = 0; i < n; i++) tile(add(BR.sambaGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.tribunGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (BR.SAM_HW + 0.6), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 34) add(BR.flamaGeo(i % 3), 0, z);
      add(BR.sambaGateGeo(), 0, u.z0).castShadow = true; add(BR.sambaGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, samSegs, { dans: [110, 120, 170], davul: [56, 60, 80], araba: [60, 70, 95] }),
  },
  // Manaus yağmur ormanı: iki yanda ağaç duvarları. Parçalar: kütüğün üstünden kayıp giden anakonda (kuyruğunun arkası boş), kırık gövdeler, simitli kapibaralar
  orman: {
    groundY: ORM_Y, light: () => 1.04, title: 'Yağmur ormanı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, ORM_Y, ormGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.ORM_W; for (let i = 0; i < n; i++) tile(add(BR.ormanGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.agacDuvarGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (BR.ORM_HW + 0.7), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 38) add(BR.dalGeo(i % 2), 0, z);
      add(BR.ormanGateGeo(), 0, u.z0).castShadow = true; add(BR.ormanGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, ormSegs, { yilan: [100, 110, 150], dikit: [56, 60, 80], kapibara: [60, 70, 95] }),
  },
  // Manaus operası: localar, avizeler, parke. Parçalar: ışığın durduğu yerden açılan kırmızı perde, kontrbaslar, simitli piyanolar
  opera: {
    groundY: OPR_Y, light: () => 1.04, title: 'Amazon operası',
    ground(u) {
      const { g, add, L } = egGround(u, 240, OPR_Y, oprGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.LOCA_W; for (let i = 0; i < n; i++) tile(add(BR.operaGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.locaGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (BR.OPERA_HW + 0.7), z, sd > 0 ? Math.PI : 0);
      for (let z = u.z0 - 34; z > u.z1 + 16; z -= 42) add(BR.avizeGeo(), 0, z);
      add(BR.operaGateGeo(), 0, u.z0).castShadow = true; add(BR.operaGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, oprSegs, { perde: [96, 110, 150], keman: [56, 60, 80], piyano: [60, 70, 95] }),
  },
  // İguazu şelale vadisi: iki yanda şelaleli kayalık, üstte gökkuşakları. Parçalar: kaya kemerden dökülen su perdesi (bir şeridin suyu kesilir), bazalt sütunlar, simitli şişme botlar
  selale: {
    groundY: SEL_Y, light: () => 1.04, title: 'Şelale vadisi',
    ground(u) {
      const { g, add, L } = egGround(u, 240, SEL_Y, selGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.SEL_W; for (let i = 0; i < n; i++) tile(add(BR.selaleGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.selaleDuvarGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (BR.SEL_HW + 0.9), z, sd > 0 ? Math.PI : 0);
      for (let z = u.z0 - 30; z > u.z1 + 16; z -= 64) { const q = add(BR.gokKemerGeo(), 0, z); q.material = fisekMat; q.castShadow = q.receiveShadow = false; }
      add(BR.selaleGateGeo(), 0, u.z0).castShadow = true; add(BR.selaleGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, selSegs, { su: [100, 110, 150], kaya: [56, 60, 80], bot: [60, 70, 95] }),
  },
  // İguazu kelebek bahçesi: dev çiçekli çitler, cam sera kavisleri. Parçalar: yandan yana uçup konan dev kelebek, dev çiçekler, simitli uğur böcekleri
  kelebek: {
    groundY: KEL_Y, light: () => 1.04, title: 'Kelebek bahçesi',
    ground(u) {
      const { g, add, L } = egGround(u, 240, KEL_Y, kelGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.KEL_W; for (let i = 0; i < n; i++) tile(add(BR.bahceGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.cicekDuvarGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (BR.KEL_HW + 0.8), z, sd > 0 ? Math.PI : 0);
      for (let z = u.z0 - 24; z > u.z1 + 20; z -= 36) add(BR.seraGeo(), 0, z);
      add(BR.bahceGateGeo(), 0, u.z0).castShadow = true; add(BR.bahceGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, kelSegs, { kanat: [100, 110, 150], cicek: [56, 60, 80], ugur: [60, 70, 95] }),
  },
  // New York ışıklı cadde: iki yanda dev panolar. Parçalar: sinyal verip şerit değiştiren dev taksiler, sosis arabaları, simitli okul otobüsleri
  cadde: {
    groundY: US_Y, light: () => 1.04, title: 'Işıklı cadde',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, cadGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.CAD_W; for (let i = 0; i < n; i++) tile(add(US.caddeGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(US.panoGeo((i * 2 + (sd > 0 ? 1 : 0) + (i >> 1)) % 4), sd * (US.CAD_HW + 1.2), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 32; z > u.z1 + 16; i++, z -= 40) add(US.trafikGeo(i % 2), 0, z);
      add(US.cadGateGeo(), 0, u.z0).castShadow = true; add(US.cadGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, cadSegs, { taksi: [100, 110, 150], sosis: [56, 60, 80], okul: [60, 70, 95] }),
  },
  // New York gökdelen şantiyesi: iki yanda çelik iskelet. Parçalar: vinçte sallanan kiriş, su depoları, simitli yük arabaları
  santiye: {
    groundY: US_Y, light: () => 1.04, title: 'Gökdelen şantiyesi',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, sanGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.SAN_W; for (let i = 0; i < n; i++) tile(add(US.santiyeGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(US.iskeletGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (US.SAN_HW + 0.8), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 48) add(US.vincGeo(i % 2), 0, z);
      add(US.sanGateGeo(), 0, u.z0).castShadow = true; add(US.sanGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, sanSegs, { kiris: [100, 110, 150], depo: [56, 60, 80], yuk: [60, 70, 95] }),
  },
  // New Orleans caz sokağı: demir balkonlu evler. Parçalar: iki yandan uzayan trombonlar, dev saksofonlar, simitli tramvaylar
  caz: {
    groundY: US_Y, light: () => 1.03, title: 'Caz sokağı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, cazGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.CAZ_W; for (let i = 0; i < n; i++) tile(add(US.cazGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(US.balkonGeo((i * 2 + (sd > 0 ? 1 : 0) + (i >> 1)) % 4), sd * (US.CAZ_HW + 2.6), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 28; z > u.z1 + 16; i++, z -= 32) add(US.boncukGeo(i % 3), 0, z);
      add(US.cazGateGeo(), 0, u.z0).castShadow = true; add(US.cazGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, cazSegs, { trombon: [100, 110, 150], sakso: [56, 60, 80], tram: [60, 70, 95] }),
  },
  // New Orleans bataklığı: yosun sarkan selviler, ateş böcekleri. Parçalar: nilüferden nilüfere zıplayan dev kurbağalar, mantarlı kütükler, simitli pervaneli tekneler
  bataklik: {
    groundY: US_Y, light: () => 0.97, title: 'Ateş böcekli bataklık',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, bayGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.BAT_W; for (let i = 0; i < n; i++) tile(add(US.bataklikGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(US.selviGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (US.BAT_HW + 2), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 44) add(US.yosunGeo(i % 2), 0, z);
      add(US.batGateGeo(), 0, u.z0).castShadow = true; add(US.batGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, baySegs, { kurbaga: [100, 110, 150], kutuk: [56, 60, 80], pervane: [60, 70, 95] }),
  },
  // San Francisco kızıl köprü: yol denizin üstünde, iki yanda askı halatları, her 128 birimde bir kule. Parçalar: sisin içindeki boyacı iskeleleri (kırmızı lamba), dev huniler, simitli üstü açık arabalar
  kizil: {
    groundY: US_Y, light: () => 1.02, title: 'Kızıl köprü',
    ground(u) {
      const { g, add, L } = egGround(u, 14.6, US_Y, kizGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.KIZ_W; for (let i = 0; i < n; i++) tile(add(US.kizilGeo(160), 0, u.z0 - i * tl), tl);
      let i = 0, z = u.z0; for (; z - W > u.z1 - 1; i++, z -= W) { for (const sd of [-1, 1]) add(US.askiGeo(i % US.KIZ_N), sd * 7.0, z - W / 2); if (i % US.KIZ_N === 0 && z - u.z1 > 60) add(US.kizKuleGeo(), 0, z).castShadow = true; }
      add(US.kizKuleGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, kizSegs, { sis: [100, 110, 150], duba: [56, 60, 80], cabrio: [60, 70, 95] }),
  },
  // San Francisco tramvay yokuşu: pastel evler, tuğla yol. Parçalar: yandan geçen tramvay konvoyu (boşluğu martıyla aynı anda şeride gelir), posta kutuları, simitli küçük tramvaylar
  tyokus: {
    groundY: US_Y, light: () => 1.04, title: 'Tramvay yokuşu',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, tykGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.TYK_W; for (let i = 0; i < n; i++) tile(add(US.tyokusGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(US.viktoryaGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (US.TYK_HW + 1.8), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 36) add(US.telGeo(i % 2), 0, z);
      add(US.tykGateGeo(), 0, u.z0).castShadow = true; add(US.tykGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, tykSegs, { gecit: [100, 110, 150], posta: [56, 60, 80], mini: [60, 70, 95] }),
  },
  // Hawaii yanardağ yolu: koyu taş yol, iki yanda akan lav. Parçalar: sırayla fışkıran lav fıskiyeleri, bazalt sütunlar, simitli cipler
  lavyol: {
    groundY: US_Y, light: () => 0.96, title: 'Yanardağ yolu',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, lavGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.LAV_W; for (let i = 0; i < n; i++) tile(add(US.lavYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(US.lavYanGeo((i * 2 + (sd > 0 ? 1 : 0)) % 3), sd * (US.LAV_HW + 2), z, sd > 0 ? Math.PI : 0);
      add(US.lavGateGeo(), 0, u.z0).castShadow = true; add(US.lavGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, lavSegs, { fisk: [100, 110, 150], bazalt: [56, 60, 80], cip: [60, 70, 95] }),
  },
  // Hawaii ateş dansı gecesi: hasır serili kumsal yolu, hulacılar, meşaleler. Parçalar: ateş topu çeviren dansçılar, tiki heykelleri, simitli ananas arabaları
  luau: {
    groundY: US_Y, light: () => 0.93, title: 'Ateş dansı gecesi',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, luauGroundMat), n = Math.ceil(L / 160), tl = L / n, W = US.LUAU_W; for (let i = 0; i < n; i++) tile(add(US.luauYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(US.luauYanGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (US.LAV_HW + 1.6), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 36) add(US.cicekTelGeo(i % 2), 0, z);
      add(US.luauGateGeo(), 0, u.z0).castShadow = true; add(US.luauGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, luauSegs, { dans: [100, 110, 150], tiki: [56, 60, 80], ananas: [60, 70, 95] }),
  },
  // Paris ressamlar yokuşu: balkonlu evler, kafeler, sehpalar. Parçalar: dev fırçanın önden boyadığı kıvrımlı iz (izin dışı tablo dolu), boya kavanozları, simitli kruvasan arabaları
  ressam: {
    groundY: US_Y, light: () => 1.03, title: 'Ressamlar yokuşu',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, resGroundMat), n = Math.ceil(L / 160), tl = L / n, W = FR.RES_W; for (let i = 0; i < n; i++) tile(add(FR.resYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(FR.parisEvGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (FR.FR_HW + 1.8), z, sd > 0 ? Math.PI : 0);
      add(FR.resGateGeo(), 0, u.z0).castShadow = true; add(FR.resGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, resSegs, { iz: [140, 150, 190], kavanoz: [56, 60, 80], kruvasan: [60, 70, 95] }),
  },
  // Paris bisiklet yarışı: çınarlı bulvar, seyirciler. Parçalar: aynı yöne giden bisikletliler (önce şerit değiştirir, sonra boş şeritten sollanır), ilan sütunları, simitli baget kamyonetleri
  yaris: {
    groundY: US_Y, light: () => 1.04, title: 'Bisiklet yarışı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, yarGroundMat), n = Math.ceil(L / 160), tl = L / n, W = FR.RES_W; for (let i = 0; i < n; i++) tile(add(FR.yarYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(FR.cinarGeo((i * 2 + (sd > 0 ? 1 : 0)) % 3), sd * (FR.FR_HW + 1.4), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 36) add(FR.flamaGeo(i % 2), 0, z);
      add(FR.takGateGeo(), 0, u.z0).castShadow = true; add(FR.takGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, yarSegs, { peloton: [130, 140, 180], ilan: [56, 60, 80], baget: [60, 70, 95] }),
  },
  // Mont Saint-Michel gelgit kumsalı: ıslak kum, koyunlu çayır. Parçalar: arkadan dört nala gelen atlılar (şeritleri önceden kırmızı okla belli olur), kumdan kaleler, simit taşıyan koyunlar
  gelgit: {
    groundY: US_Y, light: () => 1.04, title: 'Gelgit kumsalı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, gelGroundMat), n = Math.ceil(L / 160), tl = L / n, W = FR.RES_W; for (let i = 0; i < n; i++) tile(add(FR.gelYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(FR.cayirGeo((i * 2 + (sd > 0 ? 1 : 0)) % 3), sd * (FR.FR_HW + 1.2), z, sd > 0 ? Math.PI : 0);
      add(FR.gelGateGeo(), 0, u.z0).castShadow = true; add(FR.gelGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, gelSegs, { atli: [130, 140, 180], kumkale: [56, 60, 80], koyun: [60, 70, 95] }),
  },
  // Mont Saint-Michel kale sokağı: ahşap iskeletli evler, sancaklar. Parçalar: surla ikiye ayrılan yol (ucunda biri açık biri kapalı kapı), şövalye zırhları, simitli fıçı arabaları
  surici: {
    groundY: US_Y, light: () => 1.01, title: 'Kale sokağı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, surGroundMat), n = Math.ceil(L / 160), tl = L / n, W = FR.RES_W; for (let i = 0; i < n; i++) tile(add(FR.surYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(FR.surEvGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (FR.FR_HW + 1.6), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 36) add(FR.sancakGeo(i % 2), 0, z);
      add(FR.gelGateGeo(), 0, u.z0).castShadow = true; add(FR.gelGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, surSegs, { koridor: [150, 160, 210], zirh: [56, 60, 80], fici: [60, 70, 95] }),
  },
  // Nice lavanta tarlası: mor sıralar, serviler, kovanlar. Parçalar: taş ayaklı üç çelik petank topu (kenardan atılan top birini vurup uçurur), ayçiçekleri, simitli traktörler
  lavanta: {
    groundY: US_Y, light: () => 1.04, title: 'Lavanta tarlası',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, lavaGroundMat), n = Math.ceil(L / 160), tl = L / n, W = FR.RES_W; for (let i = 0; i < n; i++) tile(add(FR.lavYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(FR.tarlaGeo((i * 2 + (sd > 0 ? 1 : 0)) % 3), sd * (FR.FR_HW + 0.8), z, sd > 0 ? Math.PI : 0);
      add(FR.lavGateGeo(), 0, u.z0).castShadow = true; add(FR.lavGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, lavaSegs, { petank: [130, 140, 180], aycicek: [56, 60, 80], traktor: [60, 70, 95] }),
  },
  // Nice sinema festivali: kırmızı halı, pastel oteller, fotoğrafçılar. Parçalar: kolları şaklayan üç klaket (biri sırtüstü devrilir), projektörler, simitli film arabaları
  festival: {
    groundY: US_Y, light: () => 1.03, title: 'Sinema festivali',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, halGroundMat), n = Math.ceil(L / 160), tl = L / n, W = FR.RES_W; for (let i = 0; i < n; i++) tile(add(FR.haliYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(FR.salonEvGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (FR.FR_HW + 0.9), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 36) add(FR.flamaGeo(i % 2), 0, z);
      add(FR.salonGateGeo(), 0, u.z0).castShadow = true; add(FR.salonGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, fesSegs, { klaket: [130, 140, 180], projektor: [56, 60, 80], bobin: [60, 70, 95] }),
  },
  // Londra satranç bahçesi: dev tahta, budanmış çitler, tuğla köşkler. Parçalar: yan yana üç taştan at, L hamlesiyle ileri zıplar (kalktığı kare boş kalır), duran taşlar, simitli çay arabaları
  satranc: {
    groundY: US_Y, light: () => 1.04, title: 'Satranç bahçesi',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, satGroundMat), n = Math.ceil(L / 160), tl = L / n, W = GB.GB_W; for (let i = 0; i < n; i++) tile(add(GB.satYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(GB.bahceGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (GB.GB_HW + 1), z, sd > 0 ? Math.PI : 0);
      add(GB.bahceGateGeo(), 0, u.z0).castShadow = true; add(GB.bahceGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, satSegs, { hamle: [130, 140, 180], tas: [56, 60, 80], cay: [60, 70, 95] }),
  },
  // Londra metrosu: üç ray, çinili peron, kıvrık tavan. Parçalar: ışıkları kırmızı yanan iki raydan tren gelir (yeşil ray boştur), tabelalar ve posta kutuları, simitli bavul arabaları
  metro: {
    groundY: US_Y, light: () => 0.9, title: 'Londra metrosu',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, metGroundMat), n = Math.ceil(L / 160), tl = L / n, W = GB.GB_W; for (let i = 0; i < n; i++) tile(add(GB.metYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(GB.peronGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (GB.GB_HW + 0.4), z, sd > 0 ? Math.PI : 0);
      add(GB.metGateGeo(), 0, u.z0).castShadow = true; add(GB.metGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, metSegs, { sefer: [140, 150, 195], tabela: [56, 60, 80], bavul: [60, 70, 95] }),
  },
  // Barselona mozaik parkı: kremalı masal evleri, dalgalı mozaik banklar. Parçalar: iki kenarda kapalı duran dev yelpazelerden biri iki şeridin üstüne açılır, mozaik sütunlar, simitli semenderler
  mozaik: {
    groundY: US_Y, light: () => 1.04, title: 'Mozaik parkı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, mozGroundMat), n = Math.ceil(L / 160), tl = L / n, W = ES.ES_W; for (let i = 0; i < n; i++) tile(add(ES.mozYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(ES.sekerEvGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (ES.ES_HW + 0.8), z, sd > 0 ? Math.PI : 0);
      add(ES.mozGateGeo(), 0, u.z0).castShadow = true; add(ES.mozGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, mozSegs, { yelpaze: [130, 140, 180], mozsutun: [56, 60, 80], semender: [60, 70, 95] }),
  },
  // Barselona fiesta sokağı: renkli apartmanlar, balkonda seyirci. Parçalar: karşıdan koşan iki boğa kırmızı pelerinli şeritlere döner (pelerinsiz şerit boştur), dansçı heykelleri, simitli churro arabaları
  fiesta: {
    groundY: US_Y, light: () => 1.03, title: 'Fiesta sokağı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, fieGroundMat), n = Math.ceil(L / 160), tl = L / n, W = ES.ES_W; for (let i = 0; i < n; i++) tile(add(ES.fieYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(ES.fieEvGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (ES.ES_HW + 1.4), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 30; z > u.z1 + 16; i++, z -= 36) add(FR.flamaGeo(i % 2), 0, z);
      add(ES.fieGateGeo(), 0, u.z0).castShadow = true; add(ES.fieGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, fieSegs, { kosu: [130, 140, 180], dansci: [56, 60, 80], churro: [60, 70, 95] }),
  },
  // Hamburg Noel pazarı: karkaslı evler, ışıklı tezgâhlar, karlı çamlar. Parçalar: dönen atlıkarınca martı gelirken durur, atsız yanı bir kenar şerittedir; fındıkkıran askerler, kızaklı kurabiye adamlar
  noel: {
    groundY: US_Y, light: () => 1.02, title: 'Noel pazarı',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, noelGroundMat), n = Math.ceil(L / 160), tl = L / n, W = DE.DE_W; for (let i = 0; i < n; i++) tile(add(DE.noelYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(DE.ahsapEvGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (DE.DE_HW + 1.5), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 26; z > u.z1 + 16; i++, z -= 34) add(DE.isikGeo(i % 2), 0, z);
      add(DE.noelGateGeo(), 0, u.z0).castShadow = true; add(DE.noelGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, noelSegs, { karusel: [130, 140, 180], findik: [56, 60, 80], kurabiye: [60, 70, 95] }),
  },
  // Hamburg guguklu orman: çamlar, ahşap evler. Parçalar: yolun üstündeki dev saatin sarkacı iki şeridi kapatarak sallanır, martı gelirken bir uçtadır; benekli mantarlar, tahta oyuncak arabalar
  guguk: {
    groundY: US_Y, light: () => 1.01, title: 'Guguklu orman',
    ground(u) {
      const { g, add, L } = egGround(u, 240, US_Y, gukGroundMat), n = Math.ceil(L / 160), tl = L / n, W = DE.DE_W; for (let i = 0; i < n; i++) tile(add(DE.ormYolGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(DE.kulubeGeo((i * 3 + (sd > 0 ? 1 : 0)) % 4), sd * (DE.DE_HW + 0.8), z, sd > 0 ? Math.PI : 0);
      add(DE.ormGateGeo(), 0, u.z0).castShadow = true; add(DE.ormGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, gugukSegs, { sarkac: [130, 140, 180], mantar: [56, 60, 80], oyuncak: [60, 70, 95] }),
  },
  // Salvador renkli yokuşu: eski evler, arnavut kaldırımı. Parçalar: dönerek tekme atan capoeira ustası, meyve kuleleri, simitli tezgâhlar
  yokus: {
    groundY: PEL_Y, light: () => 1.04, title: 'Renkli yokuş',
    ground(u) {
      const { g, add, L } = egGround(u, 240, PEL_Y, pelGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.PEL_W; for (let i = 0; i < n; i++) tile(add(BR.yokusGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.evGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (BR.PEL_HW + 0.5), z, sd > 0 ? Math.PI : 0);
      for (let i = 0, z = u.z0 - 28; z > u.z1 + 16; i++, z -= 34) add(BR.kurdeleGeo(i % 2), 0, z);
      add(BR.pelGateGeo(), 0, u.z0).castShadow = true; add(BR.pelGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, pelSegs, { tekme: [100, 110, 150], koko: [56, 60, 80], tezgah: [60, 70, 95] }),
  },
  // Salvador limanı: aşağıda dükkânlar, kayalığın üstünde renkli mahalle. Parçalar: inip çıkan asansör kabinleri, küçük fenerler, kakao arabaları
  asansor: {
    groundY: ASN_Y, light: () => 1.04, title: 'Asansörlü liman',
    ground(u) {
      const { g, add, L } = egGround(u, 240, ASN_Y, asnGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.ASN_W; for (let i = 0; i < n; i++) tile(add(BR.rihtimGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.limanEvGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4), sd * (BR.ASN_HW + 0.7), z, sd > 0 ? Math.PI : 0);
      add(BR.asnGateGeo(), 0, u.z0).castShadow = true; add(BR.asnGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, asnSegs, { kabin: [100, 110, 150], fener: [56, 60, 80], kakao: [60, 70, 95] }),
  },
  // Rio stadı: çim saha, dolu tribünler. Parçalar: plonjon yapan kaleci (önündeki topa değersen gol), karton defans oyuncuları, simitli saha arabaları
  stad: {
    groundY: STD_Y, light: () => 1.02, title: 'Büyük stat',
    ground(u) {
      const { g, add, L } = egGround(u, 240, STD_Y, stdGroundMat), n = Math.ceil(L / 160), tl = L / n, W = BR.TRIB_W; for (let i = 0; i < n; i++) tile(add(BR.stadGeo(160), 0, u.z0 - i * tl), tl);
      for (const sd of [-1, 1]) for (let i = 0, z = u.z0 - W / 2 - 3; z > u.z1 + W / 2; i++, z -= W) add(BR.tribunGeo((i * 2 + (sd > 0 ? 1 : 0)) % 4, true), sd * (BR.STAD_HW + 0.8), z, sd > 0 ? Math.PI : 0);
      add(BR.stadGateGeo(), 0, u.z0).castShadow = true; add(BR.stadGateGeo(), 0, u.z1).castShadow = true;
      return g;
    },
    intro: egIntro, seg: (u, left) => egSeg(u, left, stdSegs, { kaleci: [96, 110, 150], oyuncu: [56, 60, 80], araba: [60, 70, 95] }),
  },
};
// uçurum köyü parçaları
// yolculuk parçalarında art arda sıraların arası: hız arttıkça sabit mesafe 0,3 saniyeye iniyordu, kâğıt üstünde geçilir ama insan yetişemez (12 Aralık, Arda: Dotonbori fenerleri).
// ROW_T: iki sıra arasında en az bu kadar saniye
const ROW_T = 0.5;
const rowGap = (g, T = ROW_T) => Math.max(g, spdAt(-genZ / 2) * cityKAt(-genZ / 2) * T + rand(0, 2.5));
// sırada kapanan şeritler: boş kalan yer bir önceki sıranın boş şeritlerine en çok bir şerit uzak olur (bir uçtan öbür uca sıçratmaz)
function rowLanes(u, xs, two) {
  let ls, free, n = 0;
  do { ls = [...xs].sort(() => Math.random() - 0.5).slice(0, two ? 2 : 1); free = xs.map((x, i) => i).filter(i => !ls.includes(xs[i])); }
  while (u.freeL && ++n < 12 && !u.freeL.every(a => free.some(b => Math.abs(a - b) <= 1)));
  u.freeL = free; return ls;
}
const TREN_K = 0.21; // trenin yana kayması: martının her birimine karşılık
const borgoSegs = {
  treno(u, z0, len) { // tren sokağı enine keser: vagonlar duvar, açık vagon boşluk; martı vardığında boşluk bir yanda (xa): ortada duran vagona çarpar. Simitler önceden xa'yı gösterir, biri vagonla gelir
    let dir = pick([-1, 1]);
    for (let z = z0 - 40; z > z0 - len + 12; z -= 58, dir = -dir) {
      const g = new THREE.Group(); g.position.set(0, BORGO_Y, z); u.obj.add(g);
      const cr = new THREE.Mesh(crossingGeo(), vcMat); cr.castShadow = cr.receiveShadow = true; g.add(cr);
      const xa = pick([-1, 1]) * rand(2.2, 2.9), cars = [[0, flatcarGeo()]];
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) cars.push([s * (TRENO.gap + TRENO.wag / 2 + i * TRENO.step), trenoGeo(i === 2 && s === dir ? 1 : 0)]);
      for (const c of cars) { c.m = new THREE.Mesh(c[1], vcMat); c.m.castShadow = true; if (dir < 0) c.m.rotation.y = Math.PI; g.add(c.m); }
      const s = addSimit(xa, FLY_Y, z, !!goldRoll(0.2)); let horn = false;
      const at = gz => { const X = xa - dir * clamp(gz - z, -40, 130) * TREN_K; return [-1, 1].map(q => ({ x: X + q * (TRENO.gap + 12), z, hw: 12, hd: TRENO.hd })); };
      addMover(z, 3, 'trene', at, (bs, d) => {
        const X = bs[0].x + TRENO.gap + 12;
        for (const c of cars) { const x = X + c[0]; c.m.position.x = x; c.m.visible = Math.abs(x) < BORGO_HW + 5; }
        if (!s.taken && !s.pulled) { s.x = X; s.mesh.position.x = X; s.mesh.visible = Math.abs(X) < BORGO_HW; }
        if (!horn && d < 80 && d > 0 && state === 'play') { horn = true; sfx.trainHorn(); }
      });
      for (const dz of [24, 19, 14, 9]) addSimit(xa * (1 - (dz - 9) / 30), FLY_Y, z + dz, false);
      addSimit(xa, FLY_Y, z - 7, false);
    }
  },
  houses(u, z0, len, d) { // çıkma evler: sırayla bir soldan bir sağdan ortayı aşar; damlar kameranın altında, sokağın devamı görünür
    const gap = clamp(genV() * 0.62, 19, 28); let s = pick([-1, 1]), px = 0;
    for (let z = z0 - 14; z > z0 - len + 8; z -= gap, s = -s) {
      const inn = 0.75 - Math.min(d, 3) * 0.2, m = new THREE.Mesh(cumbaGeo((Math.random() * 4) | 0), vcMat); // iç yüz ortadan bu kadar uzakta, zorlukta ortaya yaklaşır
      m.position.set(s * inn, BORGO_Y, z); if (s < 0) m.scale.set(-1, 1, 1); m.castShadow = true; u.obj.add(m);
      obstacles.push({ x: s * (inn + 0.1 + 4.5), z, hw: 4.5, hd: CUMBA.hd, top: 99, kind: 'renkli eve', passed: false });
      const x = -s * 2; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); addSimit(x, FLY_Y, z + 2.4, false); addSimit(x, FLY_Y, z - 2.4, !!goldRoll(0.04)); px = x;
    }
  },
  barche(u, z0, len, d) { // kızaklı tekneler: içinde simit
    let z = z0 - 14; const r = rand(0.35, 0.5);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.45 ? 2 : 1;
      for (let i = 0; i < n; i++) addRoller(u, barcaGeo((Math.random() * 3) | 0), BORGO_Y, ls[i], z + rand(-2, 2), r);
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
};
// zeytinlik parçaları
const uliSegs = {
  railo(u, z0, len, d) { // dağ treni: vagonlar kıvrılan rayda martıyla gider, rayı izleyen hepsini toplar; rayın iki yanında zeytin ağaçları
    const v = (Math.random() * RAILO.n) | 0, zr = z0 - 6, m = new THREE.Mesh(railoGeo(v), vcMat); m.position.set(0, ULI_Y, zr); m.castShadow = true; u.obj.add(m);
    const path = z => railX(v, zr - z);
    for (let i = 0; i < 8; i++) { // ilki çekici
      const zm = zr - 80 + i * 6.6, c = new THREE.Mesh(cremaGeo(i ? 1 + (i % 2) : 0), vcMat); c.castShadow = true; c.position.set(0, ULI_Y, zm); u.obj.add(c);
      zoneCars.push({ mesh: c, zm, r: 0.28, o: null, s: i ? addSimit(path(zm), FLY_Y, zm, !!goldRoll(0.04)) : null, path });
    }
    for (let k = 13, s = pick([-1, 1]); k < RAILO.len - 6; k += 15 - Math.min(d, 2), s = -s) for (const q of d > 1.5 ? [s, -s] : [s]) { const x = railX(v, k) + q * 3.15; if (Math.abs(x) < EDGE + 1.4) olive(u, x, zr - k); }
  },
  mills(u, z0, len) { // zeytin değirmeni: dev taş direğin çevresinde döner; varışta taş s yanındadır, ters yan boş
    const v = genV(), gap = clamp(v * 1.2, 34, 52), W = 2 * Math.PI / (v * 2.3); let px = 0;
    for (let z = z0 - 22; z > z0 - len + 10; z -= gap) {
      const s = pick([-1, 1]), a0 = (s > 0 ? 0 : Math.PI) + rand(-0.45, 0.45), rot = pick([-1, 1]), g = new THREE.Group(), arm = new THREE.Group(); g.position.set(0, ULI_Y, z); u.obj.add(g);
      const base = new THREE.Mesh(macinaGeo(), vcMat), am = new THREE.Mesh(macinaArmGeo(), vcMat), st = new THREE.Mesh(macinaStoneGeo(), vcMat); base.castShadow = base.receiveShadow = am.castShadow = st.castShadow = true;
      st.position.set(MAC.R, MAC.y, 0); arm.add(am, st); g.add(base, arm);
      obstacles.push({ x: 0, z, hw: MAC.post - 0.05, hd: MAC.post - 0.05, top: 99, kind: 'değirmen taşına', passed: false });
      const ch = Math.sqrt(MAC.w ** 2 - (FLY_Y - ULI_Y - MAC.y) ** 2), ang = gz => a0 + rot * clamp(gz - z, -40, 190) * W; // ch: taşın martı boyundaki yarı kirişi
      addMover(z, 6, 'değirmen taşına', gz => { const a = ang(gz), c = Math.cos(a), n = Math.sin(a); return [{ x: MAC.R * c, z: z - MAC.R * n, hw: Math.abs(n) * ch * 0.9 + Math.abs(c) * MAC.t, hd: Math.abs(c) * ch * 0.9 + Math.abs(n) * MAC.t, a }]; },
        (bs) => { arm.rotation.y = bs[0].a; st.rotation.x = bs[0].a * MAC.R / MAC.w; });
      const x = -s * 2.5; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [7, 3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.12)); px = x;
    }
  },
  olives(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => olive(u, x, z)); },
};
function olive(u, x, z) {
  const m = new THREE.Mesh(oliveGeo((Math.random() * 4) | 0), vcMat); m.position.set(x, ULI_Y, z); m.rotation.y = rand(0, 6); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: OLIVE.r, hd: OLIVE.r, top: ULI_Y + OLIVE.h, kind: 'zeytin ağacına', passed: false });
}
// ---------------- Mısır yolculuk parçaları ----------------
function egIntro() { const z0 = genZ; for (let z = z0 - 10; z > z0 - 36; z -= 3.4) addSimit(0, FLY_Y, z, false); genZ = z0 - 40; } // giriş: kapının altı yalnız simit
const SEG_Q = QS.get('seg'); // deneme: ?zone=carsi&seg=kup → yolculukta yalnız o parça
// sıradaki parça: T[tür] = [en az yer, boy alt, boy üst]. Yer kalmadıysa kıvrılan simit yolu
function egSeg(u, left, segs, T) {
  if (segs.olay) T.olay = [96, 100, 130]; // yolculuk olayı (zPick: girişten ~150 birim sonra bir kez mutlaka)
  const z0 = genZ, d = Math.min(difficulty(), 3) * ZONE_EASE, room = left - 20, kind = T[SEG_Q] ? SEG_Q : segs.olay ? zPick(u, z0, Object.keys(T).filter(k => k !== 'olay'), 'olay') : pick(Object.keys(T).filter(k => k !== u.last)), [need, a, b] = T[kind];
  if (room < need) { if (kind === 'olay') u.evN--; for (let z = z0 - 6; z > z0 - room + 4; z -= 3.4) addSimit(Math.sin(z * 0.06) * 2, FLY_Y, z, false); genZ = z0 - room; return; }
  u.last = kind; const len = Math.min(room, rand(a, b)); segs[kind](u, z0, len, d); genZ = z0 - len;
}
const zMesh = (u, geo, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; u.obj.add(m); return m; };
const POST_R = 1.43; // duran engelin yarıçapı: şeritler 3 arayla, daha incesinde yan yana iki engelin arasında çatlak kalıyor, hiç kıpırdamadan geçiliyordu
function zPost(u, geo, x, y, z, r, h, kind, ry = rand(0, 6)) { const m = zMesh(u, geo, x, y, z, ry), k = Math.max(1, POST_R / r); m.scale.set(k, 1, k); r *= k; obstacles.push({ x, z, hw: r, hd: r, top: y + h, kind, passed: false }); } // duran engel
function zRollers(u, z0, len, d, geo, y, post) { // simit taşıyan araçlar; zorlukta boş şeridin gerisinde duran engel
  let z = z0 - 14; const r = rand(0.35, 0.5);
  while (z > z0 - len + 8) {
    const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.42 ? 2 : 1;
    for (let i = 0; i < n; i++) addRoller(u, geo(), y, ls[i], z + rand(-2, 2), r);
    if (post && d > 1 && Math.random() < 0.3 + 0.1 * d) post(ls[2], z - 6);
    z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
  }
}
const diveBub = new THREE.Mesh(new THREE.SphereGeometry(1.75, 20, 14), new THREE.MeshBasicMaterial({ color: 0xc8f4ff, transparent: true, opacity: 0.16, depthWrite: false, toneMapped: false })); diveBub.visible = false; diveBub.renderOrder = 4; scene.add(diveBub);
// kütüphane parçaları
const amfora = (u, x, z) => zPost(u, EG.amforaGeo((Math.random() * 3) | 0), x, KUT_Y, z, EG.AMFORA.r, EG.AMFORA.h, 'amforaya');
const kutSegs = {
  kitap(u, z0, len) { // dev kitap: sayfa sırt direğinin çevresinde döner, martı varmadan ~0,6 sn önce s yanına yerleşir; ters yan boş
    const v = genV(), gap = clamp(v * 1.3, 34, 56), K = EG.KITAP, ds = Math.max(11, v * 0.62), fd = v * 0.42, ps = v * 0.4; let px = 0;
    for (let z = z0 - 26; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), twice = Math.random() < 0.45;
      zMesh(u, EG.kitapSirtGeo(), 0, KUT_Y, z); obstacles.push({ x: 0, z, hw: K.post, hd: K.post, top: 99, kind: 'dev kitaba', passed: false });
      const pg = zMesh(u, EG.kitapSayfaGeo((Math.random() * 3) | 0), 0, KUT_Y, z), ease = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
      const ang = gz => { const d = gz - z, e = 1 - ease((d - ds) / fd), e0 = twice ? 1 - ease((d - ds - fd - ps) / fd) : 1, on = twice && d > ds + fd + ps / 2 ? 1 - e0 : e; return s > 0 ? Math.PI * (1 - on) : Math.PI * on; }; // 0: sayfa +x'te, π: −x'te; aradan martıdan yana süpürür
      let was = null;
      addMover(z, K.R + 1, 'dev kitaba', gz => { const a = ang(gz), c = Math.cos(a), n = Math.sin(a); return [{ x: c * K.R / 2, z: z + n * K.R / 2, hw: Math.abs(c) * K.R / 2 + K.t, hd: n * K.R / 2 + K.t + 0.08, a }]; }, (bs, d) => {
        pg.rotation.y = -bs[0].a; const q = bs[0].a > 1.6 ? 1 : 0; if (was !== null && q !== was && d > 0 && d < 70 && state === 'play') sfx.page(); was = q;
      });
      const x = -s * 2.2; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3]) addSimit(x, FLY_Y, z + dz, dz === 1 && !!goldRoll(0.12)); px = x;
    }
  },
  amfora(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => amfora(u, x, z)); },
  araba(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.kitapArabaGeo((Math.random() * 3) | 0), KUT_Y, (x, z) => amfora(u, x, z)); },
};
// batık şehir parçaları
const bHeykel = (u, x, z) => zPost(u, EG.batikHeykelGeo((Math.random() * 4) | 0), x, BAT_Y, z, EG.BHEYKEL.r, EG.BHEYKEL.h, 'batık heykele', rand(-0.6, 0.6));
const batSegs = {
  ahtapot(u, z0, len) { // karşılıklı iki ahtapot: kolları arasındaki boşluk sabit genişlikte, bir yandan öbür yana kayar; varışta bir yandadır
    const v = genV(), gap = clamp(v * 1.2, 32, 52), W = 2 * Math.PI / (v * 2.4), KL = EG.KOL; let px = 0;
    for (let z = z0 - 24; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), fa = s * Math.asin(rand(0.88, 0.99)), dir = pick([-1, 1]), ph = dir > 0 ? fa : Math.PI - fa, cAt = gz => 1.95 * Math.sin(ph + (gz - z) * W), G = 1.55, c = (Math.random() * 3) | 0;
      zMesh(u, EG.ahtapotGeo(c), 0, BAT_Y, z); zMesh(u, EG.ahtapotGeo((c + 1) % 3), 0, BAT_Y, z, Math.PI);
      const R = zMesh(u, EG.kolGeo(c), 0, BAT_Y, z), L = zMesh(u, EG.kolGeo((c + 1) % 3), 0, BAT_Y, z, Math.PI);
      addMover(z, 2, 'ahtapot koluna', gz => { const x = cAt(gz); return [{ x: x + G + KL.len / 2, z, hw: KL.len / 2, hd: KL.hd }, { x: x - G - KL.len / 2, z, hw: KL.len / 2, hd: KL.hd }]; }, (bs) => {
        R.position.x = bs[0].x - KL.len / 2; L.position.x = bs[1].x + KL.len / 2; R.position.y = BAT_Y + Math.sin(t * 2.4 + z) * 0.12; L.position.y = BAT_Y + Math.cos(t * 2.4 + z) * 0.12;
      });
      const x = cAt(z); addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, !dz && !!goldRoll(0.12)); px = x;
    }
  },
  heykel(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => bHeykel(u, x, z)); },
  balik(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.denizliGeo((Math.random() * 3) | 0), BAT_Y, (x, z) => bHeykel(u, x, z)); },
};
// çarşı parçaları
const carSegs = {
  hali(u, z0, len, d) { // uçan halı: bir yandan girip şeridi boydan boya geçer; varışta xa'dadır (simit yolu boş yandan)
    const v = genV(); let px = 0;
    for (let z = z0 - 22; z > z0 - len + 6; z -= rowGap(rand(19, 25), 0.72)) {
      const dir = pick([-1, 1]), xa = pick([-2.1, 2.1, dir * -0.9]), k = rand(0.13, 0.17), m = zMesh(u, EG.ucanHaliGeo((Math.random() * 3) | 0), 0, CAR_Y - 0.6, z), ph = rand(0, 6);
      addMover(z, 2, 'uçan halıya', gz => [{ x: clamp(xa + dir * (z - gz) * k, -26, 26), z, hw: EG.HALI.hw, hd: EG.HALI.hd }], (bs) => { m.position.x = bs[0].x; m.position.y = CAR_Y - 0.6 + Math.sin(t * 3 + ph) * 0.16; m.rotation.z = -dir * 0.1 + Math.sin(t * 2.4 + ph) * 0.05; });
      const x = xa > 0 ? -2.3 : xa < 0 ? 2.3 : 2.3; addSimit((px + x) / 2, FLY_Y, z + 9, false); for (const dz of [3, -1]) addSimit(x, FLY_Y, z + dz, dz === 3 && !!goldRoll(0.1)); px = x;
    }
  },
  kup(u, z0, len) { // bul simidi: üç küpün birinin içinde altın parlar; küpler yer değiştirir, varmadan ~0,7 sn önce durur ve parlayan küp yere iner (üstünden geçilir), ötekiler kapalı kalır
    const v = genV(), gap = Math.max(88, v * 2.6), ease = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); };
    for (let z = z0 - Math.max(40, v * 1.2); z > z0 - len + 8; z -= gap) {
      const n = 2 + (difficulty() > 2 ? 1 : 0), beat = v * 0.42, stop = v * 0.72, steps = []; let pos = [0, 1, 2]; // pos[küp] = şerit
      const win = (Math.random() * 3) | 0; for (let i = 0; i < n; i++) { const a = (Math.random() * 3) | 0, b = (a + 1 + ((Math.random() * 2) | 0)) % 3, p0 = [...pos], i0 = p0.indexOf(a), i1 = p0.indexOf(b); pos = [...pos]; pos[i0] = b; pos[i1] = a; steps.push([p0, pos]); }
      const ms = [0, 1, 2].map(() => zMesh(u, EG.kupGeo(), 0, CAR_Y, z)), glow = new THREE.Mesh(HALO, spotMat); glow.position.set(0, FLY_Y + 3.4, z); glow.scale.setScalar(1.35); u.obj.add(glow); const crown = zMesh(u, EG.altinHalkaGeo(), 0, FLY_Y + 3.4, z);
      const st = gz => { const d = gz - z - stop; let i = 0, q = 0; if (d >= n * beat) { i = 0; q = 0; } else if (d <= 0) { i = n - 1; q = 1; } else { const k = n - d / beat; i = Math.min(n - 1, Math.floor(k)); q = ease(k - i); } const [p, r] = steps[i]; return [0, 1, 2].map(c => { const a = OSAKA_X[p[c]], b = OSAKA_X[r[c]]; return { x: a + (b - a) * q, dz: a === b ? 0 : Math.sin(q * Math.PI) * (a < b ? 2.1 : -2.1) }; }); };
      let snd = -1;
      addMover(z, 3, 'küpe', gz => { const s = st(gz), dn = gz - z < stop; return s.map((o, c) => ({ x: c === win && dn ? 99 : o.x, z: z + o.dz, hw: EG.KUP.r, hd: EG.KUP.r })); }, (bs, dd) => {
        const s = st(z + dd), sink = clamp((stop - dd) / (v * 0.22), 0, 1);
        s.forEach((o, c) => { ms[c].position.set(o.x, CAR_Y - (c === win ? sink * 5.4 : 0), z + o.dz); ms[c].rotation.z = -o.dz * 0.05; });
        glow.position.x = s[win].x; glow.position.z = z + s[win].dz; glow.visible = dd > 0 && (dd > stop + n * beat - v * 0.1 || dd < stop); glow.rotation.z = t * 2; crown.position.x = glow.position.x; crown.position.z = glow.position.z; crown.visible = glow.visible; crown.rotation.y = t * 3;
        const k = dd < stop || dd > stop + n * beat ? -1 : Math.floor((dd - stop) / beat); if (k !== snd) { if (k >= 0 && state === 'play') sfx.click(); snd = k; }
      });
      const wx = OSAKA_X[pos[win]]; for (const dz of [0, -4, -8, -12]) addSimit(wx, FLY_Y, z + dz, dz === 0);
      for (let q = z + stop + 6; q < z + stop + 24 && q < z0 - 4; q += 3.6) addSimit(0, FLY_Y, q, false);
    }
  },
  tezgah(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.tezgahGeo((Math.random() * 3) | 0), CAR_Y, (x, z) => zPost(u, EG.kupGeo(), x, CAR_Y, z, EG.KUP.r, EG.KUP.h, 'küpe')); },
};
// piramit parçaları
const colTas = (u, x, z) => zPost(u, EG.colTasGeo((Math.random() * 3) | 0), x, COL_Y, z, EG.COLTAS.r, EG.COLTAS.h, 'dikilitaşa', rand(-0.3, 0.3));
const colSegs = {
  bilmece(u, z0, len) { // sfenksin bilmecesi: yol kenarındaki levha bir işaret gösterir; ilerideki duvarda üç perdeli kapı var, yalnız aynı işaretlinin perdesi açılır. Yanlış kapılara ~0,7 sn kala taş iner
    const v = genV(), read = clamp(v * 2.1, 62, 104), gap = Math.max(read + 34, v * 2.9);
    for (let z = z0 - read - 14; z > z0 - len + 10; z -= gap) {
      const p = [0, 1, 2].sort(() => Math.random() - 0.5), w = (Math.random() * 3) | 0, sg = p[w], shut = v * 0.78;
      zMesh(u, EG.bilmeceLevhaGeo(sg), 0, COL_Y, z + read); zMesh(u, EG.bilmeceDuvarGeo(...p), 0, COL_Y, z);
      const cur = p.map((s, i) => zMesh(u, EG.perdeGeo(s), OSAKA_X[i], COL_Y, z - 0.3)), tas = [0, 1, 2].filter(i => i !== w).map(i => zMesh(u, EG.kapiTasGeo(), OSAKA_X[i], COL_Y + 12, z)); for (const m of tas) m.visible = false;
      for (const i of [0, 1, 2]) if (i !== w) obstacles.push({ x: OSAKA_X[i], z, hw: 1.5, hd: 0.8, top: 99, kind: 'yanlış kapıya', passed: false });
      for (const x of [-1.5, 1.5]) obstacles.push({ x, z, hw: 0.18, hd: 0.7, top: 99, kind: 'yanlış kapıya', passed: false });
      addMover(z, 1, 'yanlış kapıya', () => [{ x: 99, z, hw: 0.1, hd: 0.1 }], (bs, d) => { // yalnız görüntü: perde yukarı toplanır, taş iner
        const q = clamp((shut - d) / (v * 0.2), 0, 1), was = cur[w].userData.q || 0; cur[w].userData.q = q; cur[w].scale.y = 1 - q * 0.9; cur[w].position.y = COL_Y + q * 5.5;
        for (const m of tas) { m.visible = q > 0; m.position.y = COL_Y + 6.2 * (1 - q * q); }
        if (q === 1 && was < 1 && d > 0 && state === 'play') sfx.stone();
        if (d < -1 && !cur.done) { cur.done = true; if (state === 'play') { points += 10 * mult(); sfx.chime(); flashScore('dolph'); } }
      });
      for (let q = z + read + 10; q > z + read - 14; q -= 3.6) addSimit(0, FLY_Y, q, false);
      for (const dz of [-3, -7, -11]) addSimit(OSAKA_X[w], FLY_Y, z + dz, dz === -3);
    }
  },
  tas(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => colTas(u, x, z)); },
  deve(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.deveGeo((Math.random() * 3) | 0), COL_Y, (x, z) => colTas(u, x, z)); },
};
// Karnak parçaları
const papSutun = (u, x, z) => zPost(u, EG.papSutunGeo((Math.random() * 3) | 0), x, KAR_Y, z, EG.PAPSUT.r, EG.PAPSUT.h, 'papirüs sütununa');
const karSegs = {
  lahit(u, z0, len) { // iki yanda ayakta lahit; s yanındakinin kapağı ortaya açılır (kimi kez önce öteki açılıp kapanır), açık yer ters yanda kalır
    const v = genV(), K = EG.LAHIT, gap = clamp(v * 1.15, 32, 50), hold = v * 0.55, fd = v * 0.4, hx = K.x - K.hw, ease = q => { q = clamp(q, 0, 1); return q * q * (3 - 2 * q); }; let px = 0;
    for (let z = z0 - 24; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), trick = Math.random() < 0.4;
      const set = [1, -1].map(sd => { zMesh(u, EG.lahitGeo(), sd * K.x, KAR_Y, z); obstacles.push({ x: sd * K.x, z, hw: K.hw, hd: K.hd, top: 99, kind: 'lahde', passed: false }); return { sd, lid: zMesh(u, EG.lahitKapakGeo(), sd * hx, KAR_Y, z + 0.75), mum: zMesh(u, EG.mumyaGeo(), sd * K.x, KAR_Y, z + 0.15) }; });
      const on = (sd, gz) => { const d = gz - z; if (sd === s) return ease((hold + fd - d) / fd); return trick ? ease((hold + fd * 3.6 - d) / fd) * ease((d - hold - fd * 0.9) / fd) : 0; };
      let was = 0;
      addMover(z, 4, 'lahde', gz => set.map(q => { const o = on(q.sd, gz), a = q.sd > 0 ? Math.PI * o : Math.PI * (1 - o), c = Math.cos(a), n = Math.sin(a), R = K.lid; return { x: q.sd * hx + c * R / 2, z: z + 0.75 + n * R / 2, hw: Math.abs(c) * R / 2 + 0.14, hd: n * R / 2 + 0.2, a, o }; }), (bs, d) => {
        set.forEach((q, i) => { const o = bs[i].o; q.lid.rotation.y = -bs[i].a; q.mum.position.z = z + 0.15 + o * 0.75; q.mum.rotation.z = o * Math.sin(t * 7) * 0.16; q.mum.rotation.y = -q.sd * o * 0.45; });
        const k = bs.some(b => b.o > 0.5) ? 1 : 0; if (k && !was && d > 0 && d < 80 && state === 'play') sfx.stone(); was = k;
      });
      const x = -s * 1.1; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, !dz && !!goldRoll(0.12)); px = x;
    }
  },
  sutun(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => papSutun(u, x, z)); },
  kizak(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.kizakGeo((Math.random() * 3) | 0), KAR_Y, (x, z) => papSutun(u, x, z)); },
};
// vadi parçaları
const vadTas = (u, x, z) => zPost(u, EG.vadiTasGeo((Math.random() * 3) | 0), x, VAD_Y, z, EG.VADITAS.r, EG.VADITAS.h, 'kayaya', rand(-0.4, 0.4));
const vadSegs = {
  top(u, z0, len) { // dev taş martıya doğru yuvarlanır, duvardan duvara seker; varışta xa'dadır, ters yan boştur
    const v = genV(), T = EG.TOP, gap = clamp(v * 1.2, 34, 52), P = v * 2.3, tri = q => { q -= Math.floor(q); return q < 0.25 ? q * 4 : q < 0.75 ? 2 - q * 4 : q * 4 - 4; }; let px = 0;
    for (let z = z0 - 24; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), xa = s * rand(1.7, 3.3), u0 = Math.random() < 0.5 ? xa / T.wall / 4 : 0.5 - xa / T.wall / 4, m = zMesh(u, EG.tasTopGeo(), xa, VAD_Y + T.r * T.k, z); m.scale.setScalar(T.k); let was = 0;
      addMover(z, 6, 'yuvarlanan taşa', gz => [{ x: T.wall * tri(u0 + (z - gz) / P), z: z - (gz - z) * 0.35, hw: T.r, hd: T.r * 0.9 }], (bs, d, dt) => {
        const b = bs[0], vx = b.x - m.position.x; m.position.set(b.x, VAD_Y + T.r * T.k, b.z); m.rotation.x = -d * 0.35 / T.r; m.rotation.z = -b.x / T.r;
        const c = Math.sign(vx); if (c && was && c !== was && d > 0 && d < 120) { const wx = Math.sign(b.x) * (T.wall + T.r); for (let i = 0; i < 6; i++) steam(wx, VAD_Y + rand(0.4, 3), b.z + rand(-1, 1), -Math.sign(b.x) * rand(0.5, 2), rand(0.5, 2), rand(-1, 1), rand(0.3, 0.7), rand(0.4, 0.8), 0xe8cc98); if (d < 70 && state === 'play') sfx.stone(); } if (c) was = c;
        if (d > 0 && d < 130 && Math.random() < dt * 12) steam(b.x + rand(-0.8, 0.8), VAD_Y + 0.3, b.z - 1, rand(-0.6, 0.6), rand(0.4, 1.2), rand(-1.5, 0), rand(0.4, 0.8), rand(0.5, 0.9), 0xe8cc98);
      });
      const x = -s * 2.2; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, !dz && !!goldRoll(0.12)); px = x;
    }
  },
  tas(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => vadTas(u, x, z)); },
  vagon(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.kazArabaGeo((Math.random() * 3) | 0), VAD_Y, (x, z) => vadTas(u, x, z)); },
};
// Abu Simbel parçaları
const abuTas = (u, x, z) => zPost(u, EG.abuTasGeo((Math.random() * 3) | 0), x, ABU_Y, z, EG.HEYKEL.r, EG.HEYKEL.h, 'heykele', rand(-0.3, 0.3));
const abuSegs = {
  ayak(u, z0, len) { // iki dev ayak sırayla boş şeride adım atar (üç şerit, iki ayak: hep bir şerit boş); varmadan ~0,6 sn önce dururlar
    const v = genV(), gap = clamp(v * 1.5, 44, 66), beat = v * 0.34, stop = v * 0.6, n = 4; let px = 0;
    for (let z = z0 - 30; z > z0 - len + 8; z -= gap) {
      let pos = [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, 2); const st = [pos]; // st[i]: i. adımdan sonraki şeritler
      for (let i = 0; i < n; i++) { const free = [0, 1, 2].find(l => !pos.includes(l)); pos = [...pos]; pos[i % 2] = free; st.push(pos); }
      const ms = [0, 1].map(i => zMesh(u, EG.ayakGeo(i), OSAKA_X[st[0][i]], ABU_Y, z)); for (const q of ms) q.scale.set(EG.AYAK.k, 1, EG.AYAK.k);
      const at = gz => {
        const d = gz - z - stop, k = n - d / beat, i = d <= 0 ? n - 1 : clamp(Math.floor(k), 0, n - 1), e = d <= 0 ? 1 : clamp(clamp(k - i, 0, 1) * 1.35, 0, 1), w = e * e * (3 - 2 * e);
        return [0, 1].map(j => { const a = OSAKA_X[st[i][j]], b = OSAKA_X[st[i + 1][j]]; return { x: a + (b - a) * w, y: j === i % 2 ? Math.sin(e * Math.PI) * 1.9 : 0, i }; });
      };
      let was = -1;
      addMover(z, 3, 'dev ayağa', gz => at(gz).map((p, j) => ({ x: p.x, z: z + (j ? -0.6 : 0.6), hw: EG.AYAK.r, hd: 1.3, y: p.y, i: p.i })), (bs, d) => {
        bs.forEach((b, j) => { ms[j].position.set(b.x, ABU_Y + b.y, b.z); ms[j].rotation.x = -b.y * 0.1; });
        const up = bs.some(b => b.y > 0.25) ? 1 : 0;
        if (was === 1 && !up && d > 0 && d < 110) { const f = bs[bs[0].i % 2]; for (let i = 0; i < 9; i++) steam(f.x + rand(-1.3, 1.3), ABU_Y + 0.2, f.z + rand(0, 2), rand(-2, 2), rand(0.4, 1.6), rand(-0.6, 1.4), rand(0.4, 0.8), rand(0.4, 0.8), 0xe8cc98); if (d < 75 && state === 'play') sfx.stone(); }
        was = up;
      });
      const x = OSAKA_X[[0, 1, 2].find(l => !pos.includes(l))]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, !dz && !!goldRoll(0.12)); px = x;
    }
  },
  heykel(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => abuTas(u, x, z)); },
  gunes(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.gunesArabaGeo((Math.random() * 3) | 0), ABU_Y, (x, z) => abuTas(u, x, z)); },
};
// Nubya parçaları
const comlek = (u, x, z) => zPost(u, EG.comlekGeo((Math.random() * 3) | 0), x, NUB_Y, z, EG.COMLEK.r, EG.COMLEK.h, 'çömleklere');
let renkSets = []; // { z, doors: [{ m, o, c, open }], orbs: [{ s, m, c }] }
const nubSegs = {
  renk(u, z0, len) { // üç renkli kapı: biri baştan açık. Önde üç halkalı simit: aldığın renkteki kapı da açılır, arkasında altın simit
    const v = genV(), lead = clamp(v * 1.25, 36, 58), gap = lead + clamp(v * 1.1, 32, 50);
    for (let z = z0 - lead - 18; z > z0 - len + 12; z -= gap) {
      const p = [0, 1, 2].sort(() => Math.random() - 0.5), q = [0, 1, 2].sort(() => Math.random() - 0.5), w = (Math.random() * 3) | 0; zMesh(u, EG.renkDuvarGeo(...p), 0, NUB_Y, z);
      for (const x of [-1.5, 1.5]) obstacles.push({ x, z, hw: 0.18, hd: 0.7, top: 99, kind: 'renkli kapıya', passed: false });
      const doors = p.map((c, i) => { const open = i === w, m = zMesh(u, EG.renkKapiGeo(c), OSAKA_X[i], NUB_Y - (open ? 6.4 : 0), z), o = open ? null : { x: OSAKA_X[i], z, hw: 1.4, hd: 0.6, top: 99, kind: 'renkli kapıya', passed: false }; if (o) obstacles.push(o); return { m, o, c, open }; });
      const orbs = q.map((c, i) => ({ c, s: addSimit(OSAKA_X[i], FLY_Y, z + lead, false), m: zMesh(u, EG.renkHalkaGeo(c), OSAKA_X[i], FLY_Y, z + lead) }));
      p.forEach((c, i) => { addSimit(OSAKA_X[i], FLY_Y, z - 4, i !== w); addSimit(OSAKA_X[i], FLY_Y, z - 8, false); });
      renkSets.push({ z, doors, orbs });
    }
  },
  comlek(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => comlek(u, x, z)); },
  esek(u, z0, len, d) { zRollers(u, z0, len, d, () => EG.esekGeo((Math.random() * 3) | 0), NUB_Y, (x, z) => comlek(u, x, z)); },
};
function updateRenk(dt, gz) {
  for (const r of renkSets) {
    if (gz - r.z > 200 || gz - r.z < -20) continue;
    for (const o of r.orbs) {
      o.m.rotation.z = t * 1.4; o.m.visible = !o.s.taken && gz > r.z;
      if (o.s.taken && !o.used) { o.used = true; const dr = r.doors.find(x => x.c === o.c); if (!dr.open) { dr.open = true; dr.o.ghost = true; if (state === 'play') { points += 8 * mult(); sfx.chime(); flashScore('dolph'); } } }
    }
    for (const x of r.doors) if (x.open) x.m.position.y = damp(x.m.position.y, NUB_Y - 6.4, 9, dt);
  }
}
// samba geçidi parçaları
const davul = (u, x, z) => zPost(u, BR.davulGeo((Math.random() * 3) | 0), x, SAM_Y, z, BR.DAVUL.r, BR.DAVUL.h, 'davula');
const _im = new THREE.Matrix4(), _iq = new THREE.Quaternion(), _ip = new THREE.Vector3(), _is = new THREE.Vector3(1, 1, 1);
// aynı figürden çok sayıda: çeşit başına tek çizim. pts: [x, z]
// window(gz) her karede çağrılır: arkada kalan figür çizilmez, gölgeye yalnız gölge kutusuna düşebilenler girer
const CROWD_BACK = 40, CROWD_SH = 60;
function crowdRows(u, pts, geo, n, y) {
  const by = Array.from({ length: n }, () => []); pts.forEach((p, i) => by[i % n].push(p));
  return by.map((ps, v) => {
    if (!ps.length) return null;
    ps.sort((p, q) => q[1] - p[1]);
    const im = new THREE.InstancedMesh(geo(v), vcMat, ps.length), all = new Float32Array(ps.length * 16);
    ps.forEach(([x, z], i) => { _iq.setFromAxisAngle(_up, rand(-0.5, 0.5)); _im.compose(_ip.set(x, 0, z), _iq, _is).toArray(all, i * 16); });
    im.instanceMatrix.array.set(all); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    let from = 0, near = 0, shown = ps.length;
    im.userData.all = all; im.userData.window = gz => {
      let a = 0, c;
      while (a < ps.length && ps[a][1] > gz + CROWD_BACK) a++;
      for (c = a; c < ps.length && ps[c][1] > gz - CROWD_SH;) c++;
      if (a !== from) { from = a; im.instanceMatrix.array.set(all.subarray(a * 16)); im.instanceMatrix.needsUpdate = true; }
      im.count = shown = ps.length - a; near = c - a; im.visible = shown > 0;
    };
    im.onBeforeShadow = () => { im.count = near; }; im.onAfterShadow = () => { im.count = shown; };
    im.position.y = y; im.castShadow = true; im.frustumCulled = false; u.obj.add(im); return im;
  }).filter(Boolean);
}
const samSegs = {
  dans(u, z0, len) { // dansçı sıralarının arasındaki yol sağa sola kıvrılır: yol c(z), yarı genişliği 1,6 (dansçının kutusuna kadar)
    const A = 2.15, W = clamp(genV() * 2.5, 84, 118), ph = Math.random() < 0.5 ? 1 : -1, c = z => ph * A * Math.sin((z0 - 12 - z) / W * Math.PI * 2) * clamp((z0 - 12 - z) / 14, 0, 1), pts = [], R = BR.DANS.r;
    for (let z = z0 - 12, i = 0; z > z0 - len + 10; i++, z -= 4.6) {
      for (const sd of [-1, 1]) { let k = 0; for (let x = c(z) + sd * (1.62 + R); Math.abs(x) < EDGE + 1.3 && k < 3; x += sd * 2.0, k++) { pts.push([x, z + k * 0.6]); if (Math.abs(x) < EDGE + R) obstacles.push({ x, z: z + k * 0.6, hw: R, hd: R, top: 99, kind: 'dansçılara', passed: false }); } }
      if (i % 2 === 0) addSimit(c(z - 2.3), FLY_Y, z - 2.3, i % 12 === 10);
    }
    const ms = crowdRows(u, pts, v => BR.dansGeo(v * 2), 3, SAM_Y);
    zAnims.push({ z0, z1: z0 - len, tick: (dt, gz) => ms.forEach((q, i) => { q.userData.window(gz); q.position.y = SAM_Y + Math.abs(Math.sin(t * 5.2 + i * 1.05)) * 0.4; }) });
  },
  davul(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => davul(u, x, z)); },
  araba(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.samArabaGeo((Math.random() * 3) | 0), SAM_Y, (x, z) => davul(u, x, z)); },
};
// yağmur ormanı parçaları
const dikit = (u, x, z) => zPost(u, BR.dikitGeo((Math.random() * 3) | 0), x, ORM_Y, z, BR.DIKIT.r, BR.DIKIT.h, 'ağaca', rand(-0.6, 0.6));
const ormSegs = {
  yilan(u, z0, len) { // anakonda bir yandan çıkar, kütüğün üstünden öteki yana kayar (varmadan ~0,6 sn önce geçmiş olur): kuyruğunun arkası boş
    const v = genV(), Y = BR.YILAN, gap = clamp(v * 1.6, 46, 70), stop = v * 0.6, fd = v * 1.5; let px = 0, s = pick([-1, 1]);
    for (let z = z0 - 34; z > z0 - len + 8; z -= gap, s = Math.random() < 0.65 ? -s : s) {
      const sd = s, x = -sd * 2.4, m = zMesh(u, BR.yilanGeo(), 0, ORM_Y + Y.y, z, sd > 0 ? Math.PI : 0); zMesh(u, BR.kutukGeo(), 0, ORM_Y, z); let snd = 0;
      addMover(z, 3, 'anakondaya', gz => { const d = gz - z, e = clamp((stop + fd - d) / fd, 0, 1), k = 1 - (1 - e) * (1 - e); return [{ x: sd * (-10.5 + k * 12.9 + Math.max(0, stop - d) * 0.02), z, hw: Y.hl, hd: 0.7 }]; }, (bs, d) => {
        m.position.x = bs[0].x; m.position.z = z + Math.sin(bs[0].x * 1.4) * 0.16; m.rotation.x = Math.sin(t * 4 + z) * 0.05; if (!snd && d > 0 && d < stop + fd * 0.8 && state === 'play') { snd = 1; sfx.whoosh(); }
      });
      addSimit((px + x) / 2, FLY_Y, z + gap * 0.45, false); for (const dz of [3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.2)); px = x;
    }
  },
  dikit(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => dikit(u, x, z)); },
  kapibara(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.kapibaraGeo((Math.random() * 3) | 0), ORM_Y, (x, z) => dikit(u, x, z)); },
};
// opera parçaları
const keman = (u, x, z) => zPost(u, BR.kemanGeo((Math.random() * 3) | 0), x, OPR_Y, z, BR.KEMAN.r, BR.KEMAN.h, 'kontrbasa', rand(-0.3, 0.3));
const oprSegs = {
  perde(u, z0, len) { // perde kapalıdır, yıldızlı ışık üstünde gezer ve bir yerde durur: perde tam oradan açılır (varmadan ~0,6 sn önce)
    const v = genV(), P = BR.PERDE, gap = clamp(v * 1.75, 50, 76), stop = v * 0.62, fd = v * 0.4, X = [-2.4, 0, 2.4]; let px = 0, last = 1;
    for (let z = z0 - 38; z > z0 - len + 8; z -= gap) {
      const l = pick([0, 1, 2].filter(q => q !== last || Math.random() < 0.2)), c = X[l], G = 1.75, ph = rand(0, 6), R = zMesh(u, BR.perdeGeo(), 0, OPR_Y, z), L = zMesh(u, BR.perdeGeo(), 0, OPR_Y, z, Math.PI), S = zMesh(u, BR.isikGeo(), 0, 5.0, z + 1.1); last = l;
      S.material = fisekMat; S.castShadow = false; zMesh(u, BR.sahneGeo(), 0, OPR_Y, z); let snd = 0; const spot = d => { const w = clamp((d - stop - fd - v * 0.35) / (v * 0.5), 0, 1); return c * (1 - w) + Math.sin(d / v * 3.4 + ph) * 2.6 * w; };
      addMover(z, 2, 'perdeye', gz => { const d = gz - z, e = clamp((stop + fd - d) / fd, 0, 1), g = G * e * (2 - e), a = c + g, q = c - g; return [{ x: (a + P.out) / 2, z, hw: (P.out - a) / 2, hd: 0.5, g }, { x: (q - P.out) / 2, z, hw: (q + P.out) / 2, hd: 0.5, g }]; }, (bs, d) => {
        R.position.x = P.out; R.scale.x = bs[0].hw * 2; L.position.x = -P.out; L.scale.x = bs[1].hw * 2; S.position.x = spot(d); S.visible = bs[0].g < 0.9; S.rotation.z = Math.sin(t * 2) * 0.2; const q = 1 + Math.sin(t * 6) * 0.05; S.scale.set(q, q, 1);
        if (!snd && bs[0].g > 0.05 && d > 0 && state === 'play') { snd = 1; sfx.whoosh(); sparkle(tmp2.set(c, 5.5, z + 1), 10, 0xffd850, 5, 0.8, 0.4); }
      });
      addSimit((px + c) / 2, FLY_Y, z + gap / 2, false); for (const dz of [-2, -6, -10]) addSimit(c, FLY_Y, z + dz, dz === -6 && !!goldRoll(0.2)); px = c;
    }
  },
  keman(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => keman(u, x, z)); },
  piyano(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.piyanoGeo((Math.random() * 3) | 0), OPR_Y, (x, z) => keman(u, x, z)); },
};
// şelale vadisi parçaları
const kaya = (u, x, z) => zPost(u, BR.kayaGeo((Math.random() * 3) | 0), x, SEL_Y, z, BR.KAYA.r, BR.KAYA.h, 'kayalığa', rand(-0.5, 0.5));
const selSegs = {
  su(u, z0, len) { // kaya kemerden üç su dökülür; biri kesilir (varmadan ~0,6 sn önce yere inmiş olur), oradan geçilir
    const v = genV(), gap = clamp(v * 1.6, 46, 70), stop = v * 0.6, fd = v * 0.6; let px = 0, last = 1;
    for (let z = z0 - 34; z > z0 - len + 8; z -= gap) {
      const l = pick([0, 1, 2].filter(q => q !== last)), c = OSAKA_X[l], H = BR.CAVLAN, w = OSAKA_X.map(x => { const q = zMesh(u, BR.suGeo(), x, SEL_Y + H.h, z); q.material = suMat; q.castShadow = false; return q; }); last = l; zMesh(u, BR.kemerGeo(), 0, SEL_Y, z); let snd = 0;
      OSAKA_X.forEach((x, q) => { if (q !== l) obstacles.push({ x, z, hw: H.hw, hd: 0.8, top: 99, kind: 'şelaleye', passed: false }); });
      addMover(z, 2, 'şelaleye', gz => { const e = clamp((stop + fd - gz + z) / fd, 0, 1); return [{ x: e > 0.72 ? 60 : c, z, hw: H.hw, hd: 0.8, e }]; }, (bs, d, dt) => {
        const o = (t * 11) % 2.6, e = bs[0].e; w.forEach((q, i) => { q.position.y = SEL_Y + H.h + 1.4 - o - (i === l ? e * e * 17 : 0) - clamp((-1.5 - d) / 6, 0, 1) * 17; }); w[l].visible = e < 0.98; // martı geçince su kesilir: kameranın önünü kapatmaz
        if (!snd && e > 0.1 && d > 0 && state === 'play') { snd = 1; sfx.splash(); }
        if (d > -8 && d < 110 && Math.random() < dt * 34) { const q = (Math.random() * 3) | 0; if (q !== l || e < 0.7) steam(OSAKA_X[q] + rand(-1.4, 1.4), SEL_Y + rand(0.1, 0.8), z + rand(0, 1.4), rand(-0.8, 0.8), rand(0.6, 2), rand(0.3, 1.5), rand(0.4, 0.7), rand(0.5, 1), 0xf4ffff); }
      });
      addSimit((px + c) / 2, FLY_Y, z + gap / 2, false); for (const dz of [2, -2, -6]) addSimit(c, FLY_Y, z + dz, dz === -2 && !!goldRoll(0.2)); px = c;
    }
  },
  kaya(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => kaya(u, x, z)); },
  bot(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.botGeo((Math.random() * 3) | 0), SEL_Y, (x, z) => kaya(u, x, z)); },
};
// kelebek bahçesi parçaları
const cicekDirek = (u, x, z) => zPost(u, BR.cicekDirekGeo((Math.random() * 3) | 0), x, KEL_Y, z, BR.CICEK.r, BR.CICEK.h, 'dev çiçeğe', rand(-0.4, 0.4));
const kelSegs = {
  kanat(u, z0, len) { // dev kelebek yandan yana uçar, sonunda bir yanda kalır (varmadan ~0,6 sn önce): kanatları iki şeridi kapatır, öteki yan boştur
    const v = genV(), gap = clamp(v * 1.7, 48, 74), stop = v * 0.6, beat = v * 0.55; let px = 0;
    for (let z = z0 - 36; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), n = 2 + ((Math.random() * 2) | 0), vr = (Math.random() * 3) | 0, m = zMesh(u, BR.kelebekGeo(vr), 0, FLY_Y, z), ws = [1, -1].map(sd => { const w = new THREE.Mesh(BR.kelebekGeo(vr, true), vcMat); w.scale.x = sd; w.castShadow = true; m.add(w); return w; }), ph = rand(0, 6); let hop = n;
      addMover(z, 3, 'kelebeğe', gz => { const d = gz - z - stop, k = Math.max(0, d / beat), j = Math.ceil(k), f = j - k, e = clamp((f - 0.3) / 0.7, 0, 1), a = j > n ? (n % 2 ? -s : s) : (j % 2 ? -s : s), q = j < 1 ? s : j > n ? a : a + ((j - 1) % 2 ? -s : s) * 0 + (((j - 1) % 2 ? -s : s) - a) * (e * e * (3 - 2 * e)); return [{ x: q * 1.72, z, hw: BR.KELEB.w, hd: 0.6, e: j < 1 || j > n ? 0 : Math.sin(e * Math.PI) }]; }, (bs, d, dt) => {
        const b = bs[0], vx = b.x - m.position.x; m.position.x = b.x; m.position.y = FLY_Y + Math.sin(t * 2.4 + ph) * 0.15 + b.e * 0.5; m.rotation.z = clamp(-vx * 0.5, -0.35, 0.35); const fl = 0.22 + Math.sin(t * (b.e > 0.02 ? 15 : 6) + ph) * 0.34; ws.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * fl; });
        if (b.e > 0.5 && d > 0 && d < 120 && Math.random() < dt * 14) sparkle(tmp2.set(b.x, FLY_Y, z), 1, [0x7ad4ff, 0xffd850, 0xffb0e0][vr], 2, 0.8, 0.35); hop = b.x;
      });
      const x = -s * 2.6; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.2)); px = x;
    }
  },
  cicek(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => cicekDirek(u, x, z)); },
  ugur(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.ugurGeo((Math.random() * 3) | 0), KEL_Y, (x, z) => cicekDirek(u, x, z)); },
};
const suMat = new THREE.MeshBasicMaterial({ vertexColors: true });
// renkli yokuş parçaları
const koko = (u, x, z) => zPost(u, BR.kokoGeo((Math.random() * 3) | 0), x, PEL_Y, z, BR.KOKO.r, BR.KOKO.h, 'meyve kulesine', rand(-0.5, 0.5));
const pelSegs = {
  tekme(u, z0, len) { // capoeira ustası ortada döner, yavaşlar, tekmesi bir yanda durur (varmadan ~0,6 sn önce): öteki yan boştur
    const v = genV(), T = BR.TEKME, gap = clamp(v * 1.7, 48, 74), stop = v * 0.6, fd = v * 1.7; let px = 0;
    for (let z = z0 - 36; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), dir = pick([-1, 1]), m = zMesh(u, BR.capoeiraGeo((Math.random() * 3) | 0), 0, PEL_Y, z); zMesh(u, BR.halkaGeo(), 0, PEL_Y, z); let snd = 0;
      addMover(z, 6, 'capoeira ustasına', gz => { const k = Math.max(0, gz - z - stop) / fd, a = (s > 0 ? 0 : Math.PI) + dir * Math.PI * 2 * (k < 1 ? k * k : 2 * k - 1), c = Math.cos(a), q = Math.sin(a), L = T.l; // a: bacağın yönü (x ekseninden)
        return [{ x: 0, z, hw: 1.15, hd: 1.0, a }, { x: c * L / 2, z: z - q * L / 2, hw: Math.abs(c) * L / 2 + 0.35, hd: Math.abs(q) * L / 2 + 0.35 }]; }, (bs, d) => {
        m.rotation.y = bs[0].a; m.position.y = PEL_Y + Math.abs(Math.sin(t * 3 + z)) * 0.12; if (!snd && d > 0 && d < stop + fd * 0.5 && state === 'play') { snd = 1; sfx.whoosh(); }
      });
      const x = -s * 2.9; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.2)); px = x;
    }
  },
  koko(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => koko(u, x, z)); },
  tezgah(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.tezgahGeo((Math.random() * 3) | 0), PEL_Y, (x, z) => koko(u, x, z)); },
};
// asansörlü liman parçaları
const fenerDirek = (u, x, z) => zPost(u, BR.fenerDirekGeo((Math.random() * 3) | 0), x, ASN_Y, z, BR.FENER_D.r, BR.FENER_D.h, 'çizgili fenere', rand(0, 6));
// New York parçaları
const sosisci = (u, x, z) => zPost(u, US.sosisGeo((Math.random() * 3) | 0), x, US_Y, z, US.SOSIS.r, US.SOSIS.h, 'sosis arabasına', rand(-0.2, 0.2));
const cadSegs = {
  taksi(u, z0, len) { // iki dev taksi üç şeridi kapar; sinyal veren, boş şeride kayar (varmadan ~0,55 sn önce yerindedir): bıraktığı şerit açılır
    const v = genV(), T = US.TAKSI, gap = clamp(v * 1.65, 48, 72), stop = v * 0.55 + T.len / 2, fd = v * 0.75; let px = 0, last = -1;
    for (let z = z0 - 36; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), to = f === 1 ? pick([0, 2]) : 1, st = [0, 1, 2].find(q => q !== f && q !== to), dir = Math.sign(to - f); last = f;
      const a = zMesh(u, US.taksiGeo(0), OSAKA_X[f], US_Y, z), b = zMesh(u, US.taksiGeo(1 + ((-z) | 0) % 2), OSAKA_X[st], US_Y, z), sg = zMesh(u, US.sinyalGeo(), 0, US_Y + 7.9, z); sg.scale.x = dir; sg.castShadow = false; let snd = 0;
      const k = d => { const e = clamp((d - stop) / fd, 0, 1); return e * e * (3 - 2 * e); }; // 1: kendi şeridinde, 0: yeni şeridinde
      addMover(z, T.len / 2 + 1, 'dev taksiye', gz => [{ x: OSAKA_X[to] + (OSAKA_X[f] - OSAKA_X[to]) * k(gz - z), z, hw: T.r, hd: T.len / 2 }, { x: OSAKA_X[st], z, hw: T.r, hd: T.len / 2 }], (bs, d) => {
        const e = k(d), mv = e > 0 && e < 1; a.position.x = bs[0].x; a.rotation.y = mv ? -dir * Math.sin(e * Math.PI) * 0.32 : 0; a.position.y = US_Y + Math.abs(Math.sin(t * 9)) * 0.06; b.position.y = US_Y + Math.abs(Math.sin(t * 8 + 1)) * 0.06;
        sg.position.x = bs[0].x + dir * 0.3; sg.visible = d > 2 && d < 170 && e > 0 && Math.sin(t * 13) > -0.25;
        if (!snd && mv && state === 'play') { snd = 1; sfx.whoosh(); }
        if (mv && Math.random() < 0.3) steam(bs[0].x, US_Y + 0.5, z + 3.2, rand(-0.5, 0.5), rand(0.5, 1.5), rand(1, 3), rand(0.2, 0.4), rand(0.4, 0.7), 0xc8ccd4);
      });
      const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, dz === 0 && !!goldRoll(0.2)); px = x;
    }
  },
  sosis(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => sosisci(u, x, z)); },
  okul(u, z0, len, d) { zRollers(u, z0, len, d, () => US.okulGeo((Math.random() * 3) | 0), US_Y, (x, z) => sosisci(u, x, z)); },
};
const suDepo = (u, x, z) => zPost(u, US.depoGeo((Math.random() * 3) | 0), x, US_Y, z, US.DEPO.r, US.DEPO.h, 'su deposuna');
const HALAT = new THREE.CylinderGeometry(0.07, 0.07, 1, 5).translate(0, 0.5, 0), halatMat = new THREE.MeshBasicMaterial({ color: 0x3a3c46 });
const sanSegs = {
  kiris(u, z0, len) { // vinçte sallanan çelik kiriş iki şeridi örter; varmadan ~0,6 sn önce bir yanda durur, öteki yan boştur
    const v = genV(), K = US.KIRIS, gap = clamp(v * 1.65, 48, 72), stop = v * 0.6, fd = v * 0.8; let px = 0;
    for (let z = z0 - 36; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), ph = rand(0, 6), g = new THREE.Group(), b = new THREE.Mesh(US.kirisGeo(), vcMat), h = new THREE.Mesh(HALAT, halatMat); b.castShadow = true; h.position.y = 3.3; h.scale.y = 9.6; g.add(b, h); u.obj.add(g); let snd = 0;
      const xAt = d => { const e = clamp((d - stop) / fd, 0, 1), q = e * e * (3 - 2 * e); return s * 1.85 * (1 - q) + Math.sin(d / v * 3 + ph) * 3.2 * q; };
      addMover(z, 2, 'çelik kirişe', gz => [{ x: xAt(gz - z), z, hw: K.hw, hd: K.hd }], (bs, d) => {
        g.position.set(bs[0].x, US_Y + K.y + Math.sin(t * 1.7 + ph) * 0.12, z); b.rotation.z = clamp((xAt(d) - xAt(d + 1)) * 0.5, -0.16, 0.16); h.visible = d > 1;
        if (!snd && d > 0 && d < stop && state === 'play') { snd = 1; sfx.chime(); sparkle(tmp2.set(-s * 3, FLY_Y, z), 8, 0xffe070, 4, 0.7, 0.35); }
      });
      const x = -s * 2.9; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.2)); px = x;
    }
  },
  depo(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => suDepo(u, x, z)); },
  yuk(u, z0, len, d) { zRollers(u, z0, len, d, () => US.yukGeo((Math.random() * 3) | 0), US_Y, (x, z) => suDepo(u, x, z)); },
};
// New Orleans parçaları
const saksocu = (u, x, z) => zPost(u, US.saksoGeo((Math.random() * 3) | 0), x, US_Y, z, US.SAKSO.r, US.SAKSO.h, 'dev saksofona', rand(-0.4, 0.4));
const cazSegs = {
  trombon(u, z0, len) { // iki yandaki trombonların kolları uzayıp kısalır; varmadan ~0,6 sn önce ikisi birlikte iki şeridi kapar, üçüncüsü boştur
    const v = genV(), T = US.TROM, gap = clamp(v * 1.65, 48, 72), stop = v * 0.6, fd = v * 0.8; let px = 0, last = 1;
    for (let z = z0 - 36, i = 0; z > z0 - len + 8; z -= gap, i++) {
      const f = pick([0, 1, 2].filter(q => q !== last)), ph = rand(0, 6); last = f; let snd = 0; // f boş şerit: sağdan (2 - f), soldan f şerit kapanır
      const hs = [-1, 1].map((sd, j) => { const g = new THREE.Group(); g.rotation.y = sd < 0 ? Math.PI : 0; const b = new THREE.Mesh(US.trombonGeo(), vcMat); b.castShadow = true; g.add(b); g.position.set(0, US_Y + T.y, z); u.obj.add(g); const c = zMesh(u, US.cazciGeo((i + j) % 3), sd * 7.0, US_Y, z + 0.2, sd < 0 ? Math.PI : 0); return { sd, g, c, to: T.tip[sd < 0 ? f : 2 - f] }; });
      const tip = (h, d) => { const e = clamp((d - stop) / fd, 0, 1), q = e * e * (3 - 2 * e); return h.to * (1 - q) + (3.6 + Math.sin(d / v * 3.4 + ph + (h.sd > 0 ? Math.PI : 0)) * 2.2) * q; };
      addMover(z, 2, 'trombona', gz => hs.map(h => { const p = tip(h, gz - z), w = Math.max(0.1, (8 - p) / 2); return { x: h.sd * (p + w), z, hw: w, hd: T.hd }; }), (bs, d) => {
        hs.forEach(h => { h.g.position.x = h.sd * tip(h, d); h.c.position.y = US_Y + Math.abs(Math.sin(t * 4 + h.sd)) * 0.18; h.c.rotation.z = Math.sin(t * 4) * 0.04; });
        if (!snd && d > 0 && d < stop && state === 'play') { snd = 1; sfx.chime(); sparkle(tmp2.set(OSAKA_X[f], FLY_Y, z), 8, 0xffd060, 4, 0.7, 0.35); }
      });
      const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.2)); px = x;
    }
  },
  sakso(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => saksocu(u, x, z)); },
  tram(u, z0, len, d) { zRollers(u, z0, len, d, () => US.caddeTramGeo((Math.random() * 3) | 0), US_Y, (x, z) => saksocu(u, x, z)); },
};
const mantarci = (u, x, z) => zPost(u, US.mantarGeo((Math.random() * 3) | 0), x, US_Y, z, US.KUTUK.r, US.KUTUK.h, 'mantarlı kütüğe');
const baySegs = {
  kurbaga(u, z0, len) { // üç nilüfer, iki dev kurbağa: sırayla boş yaprağa zıplarlar (üç zıplayış); son zıplayış varmadan ~0,55 sn önce biter
    const v = genV(), K = US.KURB, gap = clamp(v * 1.9, 54, 84), stop = v * 0.55 + K.hd, T = v * 0.5; let px = 0, last = -1;
    for (let z = z0 - 40; z > z0 - len + 8; z -= gap) {
      let a = [0, 1, 2].sort(() => Math.random() - 0.5), free = a[2]; const pos = [[a[0]], [a[1]]]; // pos[kurbağa][adım]: hangi yaprakta
      for (let j = 0, w = (Math.random() * 2) | 0; j < 3; j++, w = 1 - w) { const o = pos[w][j]; pos[w].push(free); pos[1 - w].push(pos[1 - w][j]); free = o; }
      if (free === last) { const o = pos[0][3]; pos[0][3] = free; free = o; } last = free;
      const ms = [0, 1].map(i => zMesh(u, US.kurbagaGeo((i + ((-z) | 0)) % 3), 0, US_Y, z)); OSAKA_X.forEach(x => zMesh(u, US.padGeo(), x, US_Y, z, rand(0, 6))); let was = -1;
      const at = (i, d) => { const s = clamp((stop + 3 * T - d) / T, 0, 3), j = Math.min(2, Math.floor(s)), k = s - j, e = k * k * (3 - 2 * k), A = OSAKA_X[pos[i][j]], B = OSAKA_X[pos[i][j + 1]]; return { x: A + (B - A) * e, y: A === B ? 0 : Math.sin(k * Math.PI) * 3.2, dir: Math.sign(B - A) * Math.sin(k * Math.PI), j: s >= 3 ? 3 : j }; };
      addMover(z, K.hd + 1, 'dev kurbağaya', gz => [0, 1].map(i => ({ x: at(i, gz - z).x, z, hw: K.r, hd: K.hd })), (bs, d) => {
        ms.forEach((m, i) => { const p = at(i, d); m.position.set(p.x, US_Y + 0.4 + p.y, z); m.rotation.y = p.dir * 0.7; const q = p.y > 0.05 ? 1.06 : 1 + Math.sin(t * 5 + i) * 0.03; m.scale.set(2 - q, q, 2 - q); });
        const j = at(0, d).j; if (j !== was) { if (was >= 0 && d < 120 && d > 0 && state === 'play') { sfx.splash(); steam(bs[0].x, US_Y + 0.3, z, rand(-1, 1), 2, 0, 0.4, 0.5, 0xbff0d8); } was = j; }
      });
      const x = OSAKA_X[free]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, dz === 0 && !!goldRoll(0.2)); px = x;
    }
    zAnims.push({ z0, z1: z0 - len, tick: (dt, gz) => { if (Math.random() < dt * 9) steam(rand(-8, 8), rand(2, 9), gz - rand(16, 90), rand(-0.6, 0.6), rand(-0.3, 0.5), 0, rand(0.1, 0.18), rand(1, 2), 0xfff28a); } }); // ateş böcekleri
  },
  kutuk(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => mantarci(u, x, z)); },
  pervane(u, z0, len, d) { zRollers(u, z0, len, d, () => US.pervaneGeo((Math.random() * 3) | 0), US_Y, (x, z) => mantarci(u, x, z)); },
};
// San Francisco parçaları
const huni = (u, x, z) => zPost(u, US.dubaGeo((Math.random() * 3) | 0), x, US_Y, z, US.DUBA.r, US.DUBA.h, 'dev huniye');
const sisMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xb4bcc6, transparent: true, opacity: 0.94 }); // sis güneşe karşı da ak kalır, taş gibi kararmaz
const tupMat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a6470 }); // dalga: içinden ışık geçen su, köpük güneşe karşı da ak
const kizSegs = {
  sis(u, z0, len) { // üç şerit de sisli: ikisinin içinde boyacı iskelesi var, önünde kırmızı lamba yanıp söner; yeşil lambalı şerit boştur. Sis martı yaklaşınca dağılır
    const v = genV(), B = US.BOYA, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
    for (let z = z0 - 34; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)); last = f; let snd = 0;
      const cs = OSAKA_X.map((x, i) => { const on = i !== f; if (on) { zMesh(u, US.boyaGeo((Math.random() * 3) | 0), x, US_Y, z); obstacles.push({ x, z, hw: B.r, hd: B.hd, top: 99, kind: 'boyacı iskelesine', passed: false }); } const c = zMesh(u, US.sisGeo(i), x, US_Y + 0.4, z, rand(0, 6)), l = zMesh(u, US.lambaGeo(on), x, US_Y + 7.4, z + 1.2); c.material = sisMat; l.material = suMat; c.castShadow = l.castShadow = false; return { c, l, on, x, ph: rand(0, 6) }; });
      zAnims.push({ z0: z + 60, z1: z, tick: (dt, gz) => {
        const d = gz - z, e = clamp((v * 1.0 - d) / (v * 0.55), 0, 1);
        for (const q of cs) { q.c.visible = e < 0.98 && d > 0; q.c.scale.setScalar(Math.max(0.02, (1 - e) * (1 + Math.sin(t * 1.4 + q.ph) * 0.06))); q.c.position.x = q.x + Math.sin(t * 0.8 + q.ph) * 0.25; q.l.visible = d > 3 && (!q.on || Math.sin(t * 11) > -0.35); q.l.scale.setScalar(q.on ? 1 + Math.sin(t * 11) * 0.12 : 0.85); }
        if (!snd && e > 0 && d > 0 && state === 'play') { snd = 1; sfx.whoosh(); for (let i = 0; i < 5; i++) steam(rand(-4, 4), rand(2, 7), z, rand(-3, 3), rand(1, 3), 0, rand(0.5, 0.9), rand(0.5, 0.9), 0xf4f8fc); }
      } });
      const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, dz === 0 && !!goldRoll(0.2)); px = x;
    }
  },
  duba(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => huni(u, x, z)); },
  cabrio(u, z0, len, d) { zRollers(u, z0, len, d, () => US.cabrioGeo((Math.random() * 3) | 0), US_Y, (x, z) => huni(u, x, z)); },
};
const postaci = (u, x, z) => zPost(u, US.postaGeo((Math.random() * 3) | 0), x, US_Y, z, US.POSTA.r, US.POSTA.h, 'posta kutusuna', rand(-0.3, 0.3));
const tykSegs = {
  gecit(u, z0, len) { // yandan yana akan tramvay konvoyu hiç durmaz: ortasındaki boşluk, martı vardığı anda f şeridinin üstündedir
    const v = genV(), G = US.VAGON, gap = clamp(v * 1.7, 50, 74); let px = 0, last = 1;
    for (let z = z0 - 36; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), dir = pick([-1, 1]), off = [-2, -1, 1, 2].map(i => Math.sign(i) * (G.gap / 2 + G.half + (Math.abs(i) - 1) * G.pitch)), sp = 7.5 / v; last = f; let snd = 0; // sp: martının ilerlediği birim başına kayma (saniyede 7,5)
      const ms = off.map((_, i) => zMesh(u, US.vagonGeo((i + ((-z) | 0)) % 3), 0, US_Y, z)); for (const sd of [-1, 1]) zMesh(u, US.tunelGeo(), sd * 7.2, US_Y, z, sd < 0 ? Math.PI : 0);
      const c = d => OSAKA_X[f] - dir * clamp(d, -20, 150) * sp; // boşluğun ortası
      const xs = d => off.map(o => c(d) + o);
      addMover(z, 2, 'geçen tramvaya', gz => xs(gz - z).map(x => ({ x, z, hw: G.half, hd: G.hd })), (bs, d) => {
        ms.forEach((q, i) => { q.position.x = bs[i].x; q.visible = Math.abs(bs[i].x) < 9.6; q.position.y = US_Y + Math.abs(Math.sin(t * 8 + i)) * 0.04; });
        if (!snd && d > 0 && d < v * 1.1 && state === 'play') { snd = 1; sfx.bell(0.8); }
      });
      const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3]) addSimit(x, FLY_Y, z + dz, dz === 1 && !!goldRoll(0.2)); px = x;
    }
  },
  posta(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => postaci(u, x, z)); },
  mini(u, z0, len, d) { zRollers(u, z0, len, d, () => US.miniTramGeo((Math.random() * 3) | 0), US_Y, (x, z) => postaci(u, x, z)); },
};
// Hawaii parçaları
const bazalt = (u, x, z) => zPost(u, US.bazaltGeo((Math.random() * 3) | 0), x, US_Y, z, US.BAZ.r, US.BAZ.h, 'bazalt sütuna');
const lavSegs = {
  fisk(u, z0, len) { // üç lav ağzı: sönük olan sırayla bir yana kayar (sağa ya da sola doğru hep aynı yönde); varmadan ~0,4 sn önce f ağzı söner, öteki ikisi fışkırır
    const v = genV(), S = US.FISK, gap = clamp(v * 1.6, 46, 70); let px = 0, last = 1;
    for (let z = z0 - 34; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), dir = pick([1, 2]); last = f; let snd = 0;
      const ms = OSAKA_X.map((x, j) => { zMesh(u, US.agizGeo(), x, US_Y, z, j); const q = zMesh(u, US.fiskGeo(j), x, US_Y, z); q.material = suMat; return q; });
      const hAt = (j, d) => { const s = (d / v - 0.75) / 0.6, k = Math.max(0, Math.ceil(s)), w = clamp((k - s) * 2, 0, 1), e = w * w * (3 - 2 * w), on = n => ((f + n * dir) % 3 === j ? 0 : 1); return on(k + 1) * (1 - e) + on(k) * e; }; // 0 sönük, 1 fışkırıyor
      addMover(z, 2, 'lav fıskiyesine', gz => OSAKA_X.map((x, j) => { const h = hAt(j, gz - z); return { x: h > 0.35 ? x : 60 + j, z, hw: S.r, hd: S.r, h }; }), (bs, d, dt) => {
        ms.forEach((q, j) => { const h = bs[j].h; q.visible = h > 0.03; q.scale.set(0.8 + h * 0.2, Math.max(0.02, h * (1 + Math.sin(t * 13 + j) * 0.03)), 0.8 + h * 0.2); q.rotation.y = t * 2 + j; if (h > 0.5 && d > 0 && d < 130 && Math.random() < dt * 7) steam(OSAKA_X[j] + rand(-0.8, 0.8), US_Y + 7.6 * h, z, rand(-2.4, 2.4), rand(1, 4), rand(-1, 1), rand(0.16, 0.34), rand(0.3, 0.6), pick([0xffc23a, 0xff8a24, 0xff5a1a])); });
        if (!snd && d > 0 && d < v * 0.7 && state === 'play') { snd = 1; sfx.gust(); }
      });
      const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, dz === 0 && !!goldRoll(0.2)); px = x;
    }
  },
  bazalt(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => bazalt(u, x, z)); },
  cip(u, z0, len, d) { zRollers(u, z0, len, d, () => US.cipGeo((Math.random() * 3) | 0), US_Y, (x, z) => bazalt(u, x, z)); },
};
const tikiDik = (u, x, z) => zPost(u, US.tikiGeo((Math.random() * 3) | 0), x, US_Y, z, US.TIKI.r, US.TIKI.h, 'tiki heykeline', rand(-0.25, 0.25));
const luauSegs = {
  dans(u, z0, len) { // ortada davulun üstünde dansçı, ateş topunu çevresinde döndürür: martı vardığında top b yanındadır, öteki yan boştur
    const v = genV(), D = US.DANS, gap = clamp(v * 1.6, 46, 70), w = Math.PI * 2 / (1.5 * v); let px = 0;
    for (let z = z0 - 34; z > z0 - len + 8; z -= gap) {
      const b = pick([-1, 1]), dir = pick([-1, 1]), m = zMesh(u, US.dansciGeo((Math.random() * 3) | 0), 0, US_Y, z), a = zMesh(u, US.alevGeo(), 0, FLY_Y, z), ip = zMesh(u, US.ipGeo(), 0, FLY_Y + 0.9, z); a.material = suMat; ip.castShadow = false; let snd = 0;
      obstacles.push({ x: 0, z, hw: D.r, hd: D.r, top: 99, kind: 'ateş dansçısına', passed: false });
      const ang = d => b * Math.PI / 2 + dir * w * d;
      addMover(z, 5, 'ateş topuna', gz => { const q = ang(gz - z); return [{ x: Math.sin(q) * D.R, z: z + Math.cos(q) * D.R, hw: D.ball, hd: D.ball, q }]; }, (bs, d, dt) => {
        const o = bs[0]; a.position.set(o.x, FLY_Y + Math.sin(t * 5) * 0.12, o.z); a.rotation.y = t * 6; a.scale.setScalar(1 + Math.sin(t * 17) * 0.07); ip.rotation.y = o.q; m.rotation.y = Math.sin(t * 3.2) * 0.3; m.position.y = US_Y + Math.abs(Math.sin(t * 6)) * 0.14;
        if (d > -6 && d < 130 && Math.random() < dt * 22) steam(o.x, FLY_Y + 0.6, o.z, rand(-0.6, 0.6), rand(1, 2.6), 0, rand(0.25, 0.5), rand(0.25, 0.45), pick([0xffc23a, 0xff8a24, 0xff5a1a]));
        if (!snd && d > 0 && d < v * 0.8 && state === 'play') { snd = 1; sfx.whoosh(); }
      });
      const x = -b * 3; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [4, 0, -4]) addSimit(x, FLY_Y, z + dz, dz === 0 && !!goldRoll(0.2)); px = x;
    }
  },
  tiki(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => tikiDik(u, x, z)); },
  ananas(u, z0, len, d) { zRollers(u, z0, len, d, () => US.ananasGeo((Math.random() * 3) | 0), US_Y, (x, z) => tikiDik(u, x, z)); },
};
// Paris parçaları
const kavanoz = (u, x, z) => zPost(u, FR.kavanozGeo((Math.random() * 4) | 0), x, US_Y, z, FR.KAVANOZ.r, FR.KAVANOZ.h, 'boya kavanozuna');
const resSegs = {
  iz(u, z0, len) { // dev fırça martının ~1,7 sn önünde gider ve boş yolu boyar; izin iki yanı tablo doludur. İz her adımda en çok bir şerit kayar
    const v = genV(), T = FR.TUVAL, gap = clamp(v * 0.95, 32, 46), ps = []; let l = 1, z = z0 - 22; const c = (Math.random() * 4) | 0, br = zMesh(u, FR.fircaGeo(c), 0, US_Y, z);
    ps.push([0, z]); while (z - gap > z0 - len + 8) { z -= gap; l = l === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : l; ps.push([OSAKA_X[l], z]); }
    const ms = []; for (let i = 0; i + 1 < ps.length; i++) {
      const [xa, za] = ps[i], [xb, zb] = ps[i + 1], m = zMesh(u, FR.izGeo(xb - xa, c), xa, US_Y, za); m.castShadow = false; m.visible = false; ms.push({ m, za, zb });
      for (const x of OSAKA_X) if (x !== xb) { zMesh(u, FR.tuvalGeo((Math.random() * 3) | 0), x, US_Y, zb, rand(-0.12, 0.12)); obstacles.push({ x, z: zb, hw: T.r, hd: T.hd, top: 99, kind: 'dev tabloya', passed: false }); }
      addSimit((xa + xb) / 2, FLY_Y, za - gap / 2, false); for (const dz of [3, -3]) addSimit(xb, FLY_Y, zb + dz, dz < 0 && !!goldRoll(0.14));
    }
    const xAt = q => { for (let i = 0; i + 1 < ps.length; i++) if (q >= ps[i + 1][1]) { const w = clamp((ps[i][1] - q) / gap, 0, 1); return ps[i][0] + (ps[i + 1][0] - ps[i][0]) * w * w * (3 - 2 * w); } return ps[ps.length - 1][0]; }, zE = ps[ps.length - 1][1];
    let snd = 0; zAnims.push({ z0: z0 + 150, z1: zE, tick: (dt, gz) => {
      const q = Math.max(zE, gz - v * 1.7), on = q < ps[0][1]; br.visible = q > zE + 0.5 || gz - zE > v * 1.5; br.position.set(on ? xAt(q) : 0, US_Y + Math.abs(Math.sin(t * 9)) * 0.12, on ? q : ps[0][1]); br.rotation.z = Math.sin(t * 9) * 0.16;
      for (const s of ms) { const k = clamp((s.za - q) / gap, 0, 1); s.m.visible = k > 0.02; s.m.scale.z = Math.max(0.02, k) * gap; }
      if (on && q > zE + 1 && Math.random() < dt * 16) steam(br.position.x + rand(-1, 1), US_Y + 0.4, q + 0.6, rand(-2, 2), rand(1.5, 4), 1, rand(0.14, 0.3), rand(0.3, 0.5), FR.BOYA_C[c]);
      if (!snd && on && state === 'play') { snd = 1; sfx.whoosh(); }
    } });
  },
  kavanoz(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => kavanoz(u, x, z)); },
  kruvasan(u, z0, len, d) { zRollers(u, z0, len, d, () => FR.kruvasanGeo((Math.random() * 3) | 0), US_Y, (x, z) => kavanoz(u, x, z)); },
};
const ilanDik = (u, x, z) => zPost(u, FR.ilanGeo((Math.random() * 3) | 0), x, US_Y, z, FR.ILAN.r, FR.ILAN.h, 'ilan sütununa');
const yarSegs = {
  peloton(u, z0, len) { // iki bisikletli martıyla aynı yöne daha yavaş gider: yaklaşma uzun sürer. Biri f'den g'ye geçer, boşalan f şeridinden sollanır
    const v = genV(), B = FR.BISIKLET, K = 0.42, gap = clamp(v * 1.75, 52, 76); let px = 0, last = 1;
    for (let z = z0 - 58; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), g = pick([0, 1, 2].filter(q => q !== f && Math.abs(q - f) === 1)), o = 3 - f - g; last = f; let snd = 0;
      const ms = [0, 1].map(i => zMesh(u, FR.bisikletGeo(((-z | 0) + i * 2) % 4), 0, US_Y, z));
      const eAt = d => { const k = clamp((v * 1.5 - d) / (v * 0.7), 0, 1); return k * k * (3 - 2 * k); };
      addMover(z, 4, 'bisikletliye', gz => { const d = gz - z, e = eAt(d), off = d > 112 ? 60 : 0, q = z + Math.max(-6, d) * K; return [{ x: OSAKA_X[o] + off, z: q, hw: B.r, hd: B.hd, e }, { x: OSAKA_X[f] + (OSAKA_X[g] - OSAKA_X[f]) * e + off, z: q, hw: B.r, hd: B.hd, e }]; }, (bs, d) => {
        const s = clamp((112 - d) / 14, 0, 1), dir = Math.sign(OSAKA_X[g] - OSAKA_X[f]), w = bs[1].e; ms.forEach((m, i) => { m.visible = s > 0.02; m.scale.setScalar(Math.max(0.02, s)); m.position.set(bs[i].x, US_Y + Math.abs(Math.sin(t * 7 + i)) * 0.12, bs[i].z); m.rotation.z = Math.sin(t * 7 + i) * 0.07 - (i && w > 0 && w < 1 ? dir * 0.22 * Math.sin(Math.PI * w) : 0); m.rotation.y = i ? -dir * 0.35 * Math.sin(Math.PI * w) : 0; });
        if (!snd && d > 0 && d < v * 1.6 && state === 'play') { snd = 1; sfx.bell(1.5); }
      });
      const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3]) addSimit(x, FLY_Y, z + dz, dz === 1 && !!goldRoll(0.2)); px = x;
    }
  },
  ilan(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => ilanDik(u, x, z)); },
  baget(u, z0, len, d) { zRollers(u, z0, len, d, () => FR.bagetGeo((Math.random() * 3) | 0), US_Y, (x, z) => ilanDik(u, x, z)); },
};
// Mont Saint-Michel parçaları
const kumKale = (u, x, z) => zPost(u, FR.kumKaleGeo((Math.random() * 3) | 0), x, US_Y, z, FR.KUMK.r, FR.KUMK.h, 'kumdan kaleye');
const gelSegs = {
  atli(u, z0, len) { // iki atlı arkadan hızla gelir ve martıyı z'de geçer: geçecekleri iki şeritte ~2 sn önceden kırmızı oklar yanıp söner, f şeridi güvenlidir
    const v = genV(), A = FR.ATLI, K = 1.85, gap = clamp(v * 1.9, 56, 82); let px = 0, last = 1;
    for (let z = z0 - 56; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), ls = [0, 1, 2].filter(q => q !== f), near = v * 1.5; last = f; let snd = 0;
      const ms = ls.map((l, i) => zMesh(u, FR.atliGeo(((-z | 0) + i) % 3), OSAKA_X[l], US_Y, z)), ok = ls.map(l => { const q = zMesh(u, FR.nalGeo(), OSAKA_X[l], US_Y, z + 10); q.material = suMat; q.castShadow = false; return q; });
      addMover(z, 4, 'atlı şövalyeye', gz => { const d = gz - z; return ls.map(l => ({ x: OSAKA_X[l] + (d > near ? 60 : 0), z: z + Math.max(d, -34) * K, hw: A.r, hd: A.hd })); }, (bs, d, dt) => {
        ms.forEach((q, i) => { q.visible = d < near && d > -34; q.position.set(OSAKA_X[ls[i]], US_Y + Math.abs(Math.sin(t * 11 + i * 1.3)) * 0.5, bs[i].z); q.rotation.x = Math.sin(t * 11 + i * 1.3) * 0.1; if (q.visible && d < 12 && Math.random() < dt * 14) steam(q.position.x + rand(-0.7, 0.7), US_Y + 0.3, bs[i].z + 2, rand(-1, 1), rand(0.8, 2), 2, rand(0.25, 0.5), rand(0.3, 0.6), 0xe6d4a8); });
        ok.forEach(q => { q.visible = d > 0 && d < v * 2.2 && Math.sin(t * 13) > -0.3; });
        if (!snd && d > 0 && d < v * 1.5 && state === 'play') { snd = 1; sfx.horn(); vibrate(30); }
      });
      const x = OSAKA_X[f]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [8, 4, 0, -4]) addSimit(x, FLY_Y, z + dz, dz === 0 && !!goldRoll(0.2)); px = x;
    }
  },
  kumkale(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => kumKale(u, x, z)); },
  koyun(u, z0, len, d) { zRollers(u, z0, len, d, () => FR.koyunGeo((Math.random() * 3) | 0), US_Y, (x, z) => kumKale(u, x, z)); },
};
const zirhDik = (u, x, z) => zPost(u, FR.zirhGeo((Math.random() * 3) | 0), x, US_Y, z, FR.ZIRH.r, FR.ZIRH.h, 'şövalye zırhına', rand(-0.2, 0.2));
const surSegs = {
  koridor(u, z0, len) { // sur yolu ikiye böler: hangi koridorun kapısı açıksa (yeşil flama) duvar başlamadan o yana geçilir, sonra dönüş yoktur
    const v = genV(), L = FR.KORI.len, gap = L + clamp(v * 1.35, 40, 58); let px = 0, last = 0;
    for (let z = z0 - 42; z - L > z0 - len + 4; z -= gap) {
      const f = Math.random() < 0.65 && last ? -last : pick([-1, 1]), zk = z - L + 1; last = f;
      zMesh(u, FR.bolmeGeo(), 0, US_Y, z); obstacles.push({ x: 0, z: z - L / 2, hw: FR.KORI.hw, hd: L / 2, top: US_Y + 7.4, kind: 'sur duvarına', passed: false });
      zMesh(u, FR.kanatGeo(true), f * 3, US_Y, zk); zMesh(u, FR.kanatGeo(false), -f * 3, US_Y, zk); obstacles.push({ x: -f * 3, z: zk, hw: 2, hd: 0.5, top: 99, kind: 'kapalı kapıya', passed: false });
      addSimit((px + f * 3) / 2, FLY_Y, z + 20, false); for (let i = 0; i < 4; i++) addSimit(f * 3, FLY_Y, z - 4 - i * 7, i === 3 && !!goldRoll(0.25)); px = f * 3;
    }
  },
  zirh(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => zirhDik(u, x, z)); },
  fici(u, z0, len, d) { zRollers(u, z0, len, d, () => FR.ficiGeo((Math.random() * 3) | 0), US_Y, (x, z) => zirhDik(u, x, z)); },
};
// Nice parçaları
const aycicek = (u, x, z) => zPost(u, FR.aycicekGeo((Math.random() * 3) | 0), x, US_Y, z, FR.AYC.r, FR.AYC.h, 'ayçiçeğine', rand(-0.2, 0.2));
const lavaSegs = {
  petank(u, z0, len) { // üç çelik top taş ayaklar üstünde; kenardan atılan top f şeridindekini vurup uzağa uçurur, ayağın üstünden geçilir
    const v = genV(), C = FR.CELIK, gap = clamp(v * 1.55, 46, 68), cy = US_Y + C.h + C.r; let px = 0, last = 1;
    for (let z = z0 - 50; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), sd = f === 1 ? pick([-1, 1]) : f - 1; last = f; let snd = 0;
      const ms = OSAKA_X.map((x, i) => { zMesh(u, FR.ayakGeo((i + (-z | 0)) % 3), x, US_Y, z, 0); return zMesh(u, FR.celikGeo(), x, cy, z); }), at = zMesh(u, FR.celikGeo(), 0, cy, z); at.scale.setScalar(0.75);
      const dA = v * 2.1, dV = v * 1.0;
      addMover(z, 2, 'petank topuna', gz => OSAKA_X.map((x, i) => ({ x: i === f && gz - z < dV ? 60 : x, z, hw: C.r, hd: C.r })), (bs, d) => {
        const k = clamp((dA - d) / (dA - dV), 0, 1), w = clamp((dV - d) / (v * 0.5), 0, 1), x = OSAKA_X[f];
        at.visible = k > 0 && w < 0.5; at.position.set(sd * 7.4 + (x - sd * 7.4) * k, 1.6 + (cy - 1.6) * k + Math.sin(Math.PI * k) * 4.5 - w * 6, z + 20 * (1 - k) + 2.2); at.rotation.x = -d * 0.4;
        const q = ms[f]; q.visible = w < 1; q.position.set(x - sd * w * 5, cy + Math.sin(Math.PI * 0.6 * w) * 10, z - w * 40); q.rotation.x = -w * 9;
        if (!snd && w > 0 && d > 0) { snd = 1; if (state === 'play') { sfx.bell(0.8); sfx.stone(); sparkle(tmp2.set(x, cy, z + 1.4), 12, 0xfff0b0, 6, 0.5, 0.35); } }
      });
      addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [6, 2, -2, -6]) addSimit(OSAKA_X[f], FLY_Y + (Math.abs(dz) < 4 ? 0.15 : 0), z + dz, dz === -2 && !!goldRoll(0.2)); px = OSAKA_X[f];
    }
  },
  aycicek(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => aycicek(u, x, z)); },
  traktor(u, z0, len, d) { zRollers(u, z0, len, d, () => FR.traktorGeo((Math.random() * 3) | 0), US_Y, (x, z) => aycicek(u, x, z)); },
};
const projektor = (u, x, z) => zPost(u, FR.projektorGeo((Math.random() * 3) | 0), x, US_Y, z, FR.PROJ.r, FR.PROJ.h, 'projektöre', rand(-0.3, 0.3));
const fesSegs = {
  klaket(u, z0, len) { // üç klaketin kolu şaklar; f'deki varmadan ~0,6 sn önce sırtüstü devrilir, üstünden geçilir
    const v = genV(), K = FR.KLAKET, gap = clamp(v * 1.5, 44, 66); let px = 0, last = 1;
    for (let z = z0 - 48; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)); last = f; let snd = 0;
      const ms = OSAKA_X.map((x, i) => [zMesh(u, FR.klaketGeo((i + (-z | 0)) % 3), x, US_Y, z, 0), zMesh(u, FR.klaketKolGeo(), x, US_Y, z, 0)]);
      const aAt = d => { const k = clamp((v * 1.3 - d) / (v * 0.6), 0, 1); return k * k; };
      addMover(z, 2, 'dev klakete', gz => { const a = aAt(gz - z); return OSAKA_X.map((x, i) => ({ x: i === f && a > 0.6 ? 60 : x, z: i === f ? z - a * 2 : z, hw: K.r, hd: K.hd, a: i === f ? a : 0 })); }, (bs, d) => {
        ms.forEach(([g, kol], i) => { const a = -bs[i].a * Math.PI / 2, x = OSAKA_X[i], [mx, my] = K.men; g.rotation.x = kol.rotation.x = a; kol.position.set(x + mx, US_Y + Math.cos(a) * my, z + Math.sin(a) * my); kol.rotation.z = bs[i].a > 0.02 ? 0.06 : Math.abs(Math.sin(t * 5 + i * 1.1)) * 0.42; });
        if (!snd && bs[f].a > 0.95 && d > 0) { snd = 1; if (state === 'play') { sfx.crack(); for (let j = 0; j < 8; j++) steam(OSAKA_X[f] + rand(-1.6, 1.6), US_Y + 0.4, z - rand(0, 6), rand(-2, 2), rand(0.6, 2), 0, rand(0.3, 0.6), rand(0.3, 0.6), 0xf4ece0); } }
      });
      addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3, -7]) addSimit(OSAKA_X[f], FLY_Y, z + dz, dz === -3 && !!goldRoll(0.2)); px = OSAKA_X[f];
    }
  },
  projektor(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => projektor(u, x, z)); },
  bobin(u, z0, len, d) { zRollers(u, z0, len, d, () => FR.bobinGeo((Math.random() * 3) | 0), US_Y, (x, z) => projektor(u, x, z)); },
};
// Londra parçaları
const satTas = (u, x, z) => zPost(u, GB.tasGeo((Math.random() * 8) | 0), x, US_Y, z, GB.TAS.r, GB.TAS.h, 'satranç taşına', rand(-0.2, 0.2));
const satSegs = {
  hamle(u, z0, len) { // üç taş yan yana; f'deki at L hamlesiyle iki kare ileri, bir yan kareye zıplar: f boş kalır, yan şeridin ilerisi dolar
    const v = genV(), R = GB.TAS.r, gap = clamp(v * 1.7, 50, 74), HOP = 12; let px = 0, last = 1;
    for (let z = z0 - 50; z - HOP > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), g = f === 1 ? pick([0, 2]) : 1, c = (Math.random() * 2) | 0; last = f; let snd = 0;
      for (let i = 0; i < 3; i++) if (i !== f) { zMesh(u, GB.tasGeo(((Math.random() * 4) | 0) + (c ? 0 : 4)), OSAKA_X[i], US_Y, z, rand(-0.2, 0.2)); obstacles.push({ x: OSAKA_X[i], z, hw: R, hd: R, top: 99, kind: 'satranç taşına', passed: false }); }
      const at = zMesh(u, GB.atGeo(c), OSAKA_X[f], US_Y, z, 0), iz = zMesh(u, GB.golgeGeo(), OSAKA_X[f], US_Y, z); iz.material = suMat; iz.castShadow = false;
      const kAt = d => clamp((v * 1.45 - d) / (v * 0.7), 0, 1);
      addMover(z, 8, 'satranç taşına', gz => { const k = kAt(gz - z), y = Math.sin(Math.PI * k) * 8; return [{ x: OSAKA_X[f] + (OSAKA_X[g] - OSAKA_X[f]) * k, z: z - HOP * k, hw: R, hd: R, k, y }]; }, (bs, d) => {
        const b = bs[0], hz = d > v * 1.45 && d < v * 2.4; at.position.set(b.x, US_Y + b.y + (hz ? Math.abs(Math.sin(t * 9)) * 0.35 : 0), b.z); at.rotation.x = -Math.sin(Math.PI * 2 * b.k) * 0.3; at.rotation.y = hz ? Math.sin(t * 9) * 0.1 : 0; iz.visible = b.k > 0.25;
        if (!snd && b.k >= 1 && d > 0) { snd = 1; if (state === 'play') { sfx.stone(); for (let j = 0; j < 6; j++) steam(b.x + rand(-1.4, 1.4), US_Y + 0.3, b.z + rand(-1, 1), rand(-2, 2), rand(0.6, 2), 0, rand(0.3, 0.5), rand(0.3, 0.5), 0xf4ece0); } }
      });
      addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 0, -5, -11]) addSimit(OSAKA_X[f], FLY_Y, z + dz, dz === -5 && !!goldRoll(0.2)); px = OSAKA_X[f];
    }
  },
  tas(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => satTas(u, x, z)); },
  cay(u, z0, len, d) { zRollers(u, z0, len, d, () => GB.cayArabaGeo((Math.random() * 3) | 0), US_Y, (x, z) => satTas(u, x, z)); },
};
const tabelaGb = (u, x, z) => zPost(u, GB.tabelaGeo((Math.random() * 3) | 0), x, US_Y, z, GB.DIREK.r, GB.DIREK.h, 'istasyon direğine', 0);
const metSegs = {
  sefer(u, z0, len) { // ışıklar uzaktan yanar: iki kırmızı raydan karşıdan tren gelir, yeşil f rayı boştur
    const v = genV(), T = GB.TREN, K = 0.85, gap = clamp(v * 1.9, 60, 86); let px = 0, last = 1;
    for (let z = z0 - 54; z > z0 - len + 10; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), ls = [0, 1, 2].filter(q => q !== f); last = f; let snd = 0;
      OSAKA_X.forEach((x, i) => { const q = zMesh(u, GB.isikGeo(i === f), x, US_Y, z + 22); q.material = suMat; q.castShadow = false; });
      const ms = ls.map((l, i) => zMesh(u, GB.trenGeo(((-z | 0) + i) % 3), OSAKA_X[l], US_Y, z)), dOn = v * 1.7;
      addMover(z, 10, 'metro trenine', gz => { const d = gz - z; return ls.map((l, i) => ({ x: OSAKA_X[l] + (d > dOn ? 60 : 0), z: z - d * K - i * 2, hw: T.r, hd: T.hd })); }, (bs, d) => {
        ms.forEach((m, i) => { const s = clamp((dOn - d) / 8, 0, 1); m.visible = s > 0.02 && d > -30; m.scale.setScalar(Math.max(0.02, s)); m.position.set(OSAKA_X[ls[i]] + Math.sin(t * 22 + i) * 0.03, US_Y, bs[i].z); });
        if (!snd && d > 0 && d < dOn && state === 'play') { snd = 1; sfx.trainHorn(); }
      });
      addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [10, 5, 0, -5]) addSimit(OSAKA_X[f], FLY_Y, z + dz, dz === 0 && !!goldRoll(0.2)); px = OSAKA_X[f];
    }
  },
  tabela(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => tabelaGb(u, x, z)); },
  bavul(u, z0, len, d) { zRollers(u, z0, len, d, () => GB.bavulGeo((Math.random() * 3) | 0), US_Y, (x, z) => tabelaGb(u, x, z)); },
};
// Barselona parçaları
const mozDik = (u, x, z) => zPost(u, ES.mozSutunGeo((Math.random() * 3) | 0), x, US_Y, z, ES.SUT.r, ES.SUT.h, 'mozaik sütuna');
const mozSegs = {
  yelpaze(u, z0, len) { // iki kenarda kapalı dev yelpaze titrer; b yanındaki varmadan ~0,6 sn önce kenar ve orta şeridin üstüne açılır, öteki kenar boştur
    const v = genV(), Y = ES.YEL, N = 6, gap = clamp(v * 1.45, 42, 64); let px = 0;
    for (let z = z0 - 48; z > z0 - len + 8; z -= gap) {
      const b = px && Math.random() < 0.65 ? Math.sign(px) : pick([-1, 1]); let snd = 0;
      const fs = [-1, 1].map(s => { zMesh(u, ES.yelAyakGeo(), s * Y.men, US_Y, z, 0); return Array.from({ length: N }, (_, i) => zMesh(u, ES.yelKolGeo(i % 2), s * Y.men, US_Y + 1.4, z + i * 0.07, 0)); });
      const eAt = d => { const k = clamp((v * 1.35 - d) / (v * 0.65), 0, 1); return k * k * (3 - 2 * k); };
      addMover(z, 2, 'dev yelpazeye', gz => { const e = eAt(gz - z); return [{ x: e > 0.12 ? b * (Y.men - Y.r * e / 2) : 60, z, hw: Math.max(0.6, Y.r * e / 2 + 0.2), hd: 0.8, e }]; }, (bs, d) => {
        const e = bs[0].e; fs.forEach((f, j) => { const s = j ? 1 : -1, o = s === b ? e : 0, hz = s === b && d > 0 && d < v * 2.2 && e < 0.05 ? Math.sin(t * 26) * 0.05 : Math.sin(t * 2 + j) * 0.02; f.forEach((m, i) => { m.rotation.z = s * (o * (i / (N - 1)) * 1.5 + hz); }); });
        if (!snd && e > 0.02 && d > 0 && state === 'play') { snd = 1; sfx.whoosh(); sfx.crack(); }
      });
      const x = -b * 3; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3]) addSimit(x, FLY_Y, z + dz, dz === 1 && !!goldRoll(0.2)); px = x;
    }
  },
  mozsutun(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => mozDik(u, x, z)); },
  semender(u, z0, len, d) { zRollers(u, z0, len, d, () => ES.semenderGeo((Math.random() * 3) | 0), US_Y, (x, z) => mozDik(u, x, z)); },
};
const dansciDik = (u, x, z) => zPost(u, ES.dansciGeo((Math.random() * 3) | 0), x, US_Y, z, ES.ZIL.r, ES.ZIL.h, 'dansçı heykeline', rand(-0.3, 0.3));
const fieSegs = {
  kosu(u, z0, len) { // kırmızı pelerinler uzaktan görünür; iki boğa karşıdan koşar, f'den gelen yanındaki pelerine döner: pelerinsiz f şeridi boş kalır
    const v = genV(), B = ES.BOGA, K = 0.8, gap = clamp(v * 1.75, 54, 78); let px = 0, last = 1;
    for (let z = z0 - 54; z > z0 - len + 8; z -= gap) {
      const f = pick([0, 1, 2].filter(q => q !== last)), a = f === 1 ? pick([0, 2]) : 1, o = 3 - f - a; last = f; let snd = 0;
      const cs = [a, o].map(l => zMesh(u, ES.pelerinGeo(), OSAKA_X[l], US_Y, z + 3, 0)), ms = [0, 1].map(i => zMesh(u, ES.bogaGeo(((-z | 0) + i) % 3), 0, US_Y, z, 0)), dOn = v * 2;
      const eAt = d => { const k = clamp((v * 1.5 - d) / (v * 0.65), 0, 1); return k * k * (3 - 2 * k); };
      addMover(z, 6, 'koşan boğaya', gz => { const d = gz - z, e = eAt(d), off = d > dOn ? 60 : 0; return [{ x: OSAKA_X[f] + (OSAKA_X[a] - OSAKA_X[f]) * e + off, z: z - d * K, hw: B.r, hd: B.hd, e }, { x: OSAKA_X[o] + off, z: z - d * K - 3, hw: B.r, hd: B.hd, e }]; }, (bs, d, dt) => {
        const s = clamp((dOn - d) / 8, 0, 1), w = bs[0].e, dir = Math.sign(OSAKA_X[a] - OSAKA_X[f]); cs.forEach((m, i) => { m.rotation.z = Math.sin(t * 8 + i) * 0.07; });
        ms.forEach((m, i) => { m.visible = s > 0.02 && d > -30; m.scale.setScalar(Math.max(0.02, s)); m.position.set(bs[i].x - (d > dOn ? 60 : 0), US_Y + Math.abs(Math.sin(t * 10 + i * 1.4)) * 0.4, bs[i].z); m.rotation.x = Math.sin(t * 10 + i * 1.4) * 0.09; m.rotation.y = i ? 0 : dir * 0.6 * Math.sin(Math.PI * w); if (m.visible && Math.random() < dt * 10) steam(m.position.x + rand(-0.8, 0.8), US_Y + 0.3, bs[i].z - 2, rand(-1, 1), rand(0.8, 2), -2, rand(0.25, 0.5), rand(0.3, 0.6), 0xf0dcc0); });
        if (!snd && d > 0 && d < v * 1.7 && state === 'play') { snd = 1; sfx.horn(); }
      });
      addSimit((px + OSAKA_X[f]) / 2, FLY_Y, z + gap / 2, false); for (const dz of [6, 2, -2, -6]) addSimit(OSAKA_X[f], FLY_Y, z + dz, dz === -2 && !!goldRoll(0.2)); px = OSAKA_X[f];
    }
  },
  dansci(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => dansciDik(u, x, z)); },
  churro(u, z0, len, d) { zRollers(u, z0, len, d, () => ES.churroGeo((Math.random() * 3) | 0), US_Y, (x, z) => dansciDik(u, x, z)); },
};
// Hamburg parçaları
const findikDik = (u, x, z) => zPost(u, DE.findikGeo((Math.random() * 3) | 0), x, US_Y, z, DE.FIN.r, DE.FIN.h, 'dev fındıkkırana', rand(-0.25, 0.25));
const noelSegs = {
  karusel(u, z0, len) { // dönen atlıkarınca: martı varmadan ~0,55 sn önce durur; b yanındaki kenar şeritte at yoktur (altın halka orayı gösterir)
    const v = genV(), K = DE.KARU, gap = clamp(v * 1.6, 48, 70); let px = 0;
    for (let z = z0 - 48; z > z0 - len + 8; z -= gap) {
      const b = px && Math.random() < 0.65 ? -Math.sign(px) : pick([-1, 1]), w = pick([-1, 1]), base = b > 0 ? 0 : Math.PI; let snd = 0;
      const m = zMesh(u, DE.karuselGeo((-z | 0) % 3), 0, US_Y, z, base), cati = zMesh(u, DE.karuCatiGeo(), 0, US_Y, z, 0);
      const aAt = d => { const q = Math.max(0, d / v - 0.55); return base + w * 1.9 * q * q / (q + 0.5); };
      addMover(z, 5, 'atlıkarıncaya', gz => { const a = aAt(gz - z), c = Math.cos(a), s = Math.sin(a); return [...K.at.map(([x, y]) => ({ x: K.r * (x * c + y * s), z: z + K.r * (y * c - x * s), hw: K.hw, hd: K.hw, a })), { x: 0, z, hw: 1.2, hd: 1.2, a }]; }, (bs, d, dt) => {
        m.rotation.y = bs[0].a; cati.position.y = US_Y + Math.max(0, -d - 1) * 2.6; m.position.y = US_Y - Math.max(0, -d - 4) * 1.1; if (d > 0 && d < v * 2.6 && Math.random() < dt * 7) sparkle(tmp2.set(rand(-4, 4), US_Y + rand(1, 6), z + 4), 1, 0xffe08a, 2, 0.4, 0.3);
        if (!snd && d < v * 0.6 && d > 0 && state === 'play') { snd = 1; sfx.chime(); }
      });
      const x = b * 3; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3]) addSimit(x, FLY_Y, z + dz, dz === 1 && !!goldRoll(0.2)); px = x;
    }
  },
  findik(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => findikDik(u, x, z)); },
  kurabiye(u, z0, len, d) { zRollers(u, z0, len, d, () => DE.kurabiyeGeo((Math.random() * 3) | 0), US_Y, (x, z) => findikDik(u, x, z)); },
};
const mantarDik = (u, x, z) => zPost(u, DE.mantarGeo((Math.random() * 3) | 0), x, US_Y, z, DE.MANT.r, DE.MANT.h, 'dev mantara', rand(-0.3, 0.3));
const gugukSegs = {
  sarkac(u, z0, len) { // sarkaç 2 sn'de bir gidip gelir; martı geçerken hep bir uçtadır (b), karşı kenar boştur
    const v = genV(), S = DE.SARK, gap = clamp(v * 1.6, 48, 70); let px = 0;
    for (let z = z0 - 48; z > z0 - len + 8; z -= gap) {
      const b = px && Math.random() < 0.65 ? Math.sign(px) : pick([-1, 1]), q = (-z | 0) % 2; let snd = 0;
      zMesh(u, DE.saatGeo(q), 0, US_Y, z, 0); const m = zMesh(u, DE.sarkacGeo(q), 0, US_Y + S.piv, z, 0), xAt = d => b * S.x * Math.cos(Math.PI * clamp(d, -v, v * 4) / v);
      addMover(z, 2, 'sallanan sarkaca', gz => [{ x: xAt(gz - z), z, hw: S.hw, hd: 0.5 }], (bs, d) => {
        m.rotation.z = Math.asin(bs[0].x / S.L); if (snd < 2 && d > 0 && d < v * (snd ? 0.5 : 1.5) && state === 'play') { snd++; sfx.click(); }
      });
      const x = -b * 3; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [5, 1, -3]) addSimit(x, FLY_Y, z + dz, dz === 1 && !!goldRoll(0.2)); px = x;
    }
  },
  mantar(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => mantarDik(u, x, z)); },
  oyuncak(u, z0, len, d) { zRollers(u, z0, len, d, () => DE.oyunGeo((Math.random() * 3) | 0), US_Y, (x, z) => mantarDik(u, x, z)); },
};
const asnSegs = {
  kabin(u, z0, len) { // üç asansör inip çıkar; varmadan ~0,6 sn önce ikisi martının boyunda, biri en yukarıda durur: onun altından geçilir
    const v = genV(), K = BR.KABIN, gap = clamp(v * 1.7, 48, 74), stop = v * 0.6, UP = 10.9, MID = FLY_Y - ASN_Y; let px = 0, last = 1;
    for (let z = z0 - 36; z > z0 - len + 8; z -= gap) {
      const l = pick([0, 1, 2].filter(q => q !== last)), ws = [0, 1, 2].map(i => ({ m: zMesh(u, BR.kabinGeo((i + ((-z) | 0)) % 3), OSAKA_X[i], 0, z), ph: rand(0, 6), w: rand(0.8, 1.15) })); last = l; zMesh(u, BR.rayGeo(), 0, ASN_Y, z); let snd = 0;
      const yAt = (i, d) => { const k = clamp((d - stop) / (v * 0.7), 0, 1), e = k * k * (3 - 2 * k), w = ws[i]; return (i === l ? UP : MID) * (1 - e) + (6.6 + Math.sin(d / v * 3.6 * w.w + w.ph) * 4.2) * e; };
      addMover(z, 2, 'asansöre', gz => [0, 1, 2].map(i => { const y = yAt(i, gz - z), on = Math.abs(y - MID) < K.h / 2 + 0.7; return { x: on ? OSAKA_X[i] : 60 + i, z, hw: K.hw, hd: 0.8, y }; }), (bs, d) => {
        ws.forEach((w, i) => { w.m.position.y = ASN_Y + bs[i].y; }); if (!snd && d > 0 && d < stop && state === 'play') { snd = 1; sfx.chime(); sparkle(tmp2.set(OSAKA_X[l], FLY_Y, z), 8, 0xffe070, 4, 0.7, 0.35); }
      });
      const x = OSAKA_X[l]; addSimit((px + x) / 2, FLY_Y, z + gap / 2, false); for (const dz of [3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.2)); px = x;
    }
  },
  fener(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => fenerDirek(u, x, z)); },
  kakao(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.kakaoGeo((Math.random() * 3) | 0), ASN_Y, (x, z) => fenerDirek(u, x, z)); },
};
let zAnims = []; // yolculuktaki süs oynatmaları: { z0, z1, tick(dt, gz) }
// stat parçaları
const oyuncu = (u, x, z) => zPost(u, BR.oyuncuGeo((Math.random() * 3) | 0), x, STD_Y, z, BR.BARAJ_O.r, BR.BARAJ_O.h, 'defansa', rand(-0.25, 0.25));
const stdSegs = {
  kaleci(u, z0, len) { // kaleci iki yana sallanır, sonra bir yana uçar (varmadan ~0,6 sn önce yerindedir): ters yan boştur. Öndeki topa değen gol atar
    const v = genV(), K = BR.KALECI, gap = clamp(v * 1.6, 46, 70), stop = v * 0.6, fd = v * 0.42; let px = 0;
    for (let z = z0 - 34; z > z0 - len + 8; z -= gap) {
      const s = pick([-1, 1]), sway = pick([-1, 1]), m = zMesh(u, BR.kaleciGeo(), 0, STD_Y + K.half, z), bz = z + clamp(v * 0.75, 20, 32), x = -s * 2.4, bx = clamp((px + x) / 2, -2, 2), top = zMesh(u, BR.futbolTopGeo(), bx, FLY_Y, bz), st = { k: 0, n: 0 }; zMesh(u, BR.kaleGeo(), 0, STD_Y, z - 0.6);
      const at = gz => { const d = gz - z, o = clamp((stop + fd - d) / fd, 0, 1), e = o * o * (3 - 2 * o), a = 1.4 * e, hx = Math.sin(a) * K.half + Math.cos(a) * K.hw; return [{ x: s * 1.7 * e + sway * Math.sin(d / v * 4.4) * 1.5 * (1 - e), z, hw: hx, hd: 0.7, a, e }]; };
      addMover(z, 3, 'kaleciye', at, (bs, d, dt) => {
        const b = bs[0]; m.position.x = b.x; m.position.y = STD_Y + K.half + (FLY_Y - STD_Y - K.half) * b.e + Math.sin(b.e * Math.PI) * 0.9; m.rotation.z = -s * b.a;
        const bd = d + z - bz; // martının topa uzaklığı
        if (!st.k) { top.position.y = FLY_Y - 0.5 + Math.abs(Math.sin(t * 4)) * 0.8; top.rotation.x = t * 2; if (state === 'play' && Math.abs(bd) < 1.8 && Math.abs(gull.position.x - bx) < 1.5) { st.k = 1; st.y = top.position.y; sfx.click(); vibrate(15); } }
        else if (st.k === 1) { st.n = Math.min(1, st.n + dt * 1.9); const q = st.n; top.position.set(bx + (x * 1.5 - bx) * q, st.y + Math.sin(q * Math.PI) * 1.6 - q * 1.2, bz + (z - 2.4 - bz) * q); top.rotation.x -= dt * 14;
          if (q >= 1) { st.k = 2; if (state === 'play') { points += 15 * mult(); sfx.gold(); flashScore('dolph'); for (const c of [0xffc928, 0x1f9a4a, 0x2a5cd0]) sparkle(tmp2.set(x * 1.4, FLY_Y + 1.5, z - 1), 12, c, 6, 0.9, 0.5); } } }
      });
      for (const dz of [3, -1, -5]) addSimit(x, FLY_Y, z + dz, dz === -1 && !!goldRoll(0.2)); px = x;
    }
  },
  oyuncu(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => oyuncu(u, x, z)); },
  araba(u, z0, len, d) { zRollers(u, z0, len, d, () => BR.sahaArabaGeo((Math.random() * 3) | 0), STD_Y, (x, z) => oyuncu(u, x, z)); },
};
// iki direkli kapı sırası (çardak, yıkık kemer, mangal): kapı ortası komşu yere kayar, simit aradan (slalom kalıbı)
function gateRows(z0, len, d, post) {
  let z = z0 - 10, ci = (Math.random() * 3) | 0;
  const hw = 2.25 - Math.min(d, 2) * 0.08;
  while (z > z0 - len + 6) {
    const c = GATE_C[ci];
    post(c, hw, z);
    addSimit(c, FLY_Y, z, !!goldRoll(0.035));
    const gap = rowGap(rand(15, 20) - Math.min(d, 2) * 1.2), ni = ci === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : 2 - ci;
    addSimit((c + GATE_C[ni]) / 2, FLY_Y, z - gap / 2, false);
    ci = ni; z -= gap;
  }
}
// sırada bir ya da iki engel, simit boş şeritte
function blockRows(u, z0, len, d, put) {
  let z = z0 - 12;
  while (z > z0 - len + 6) {
    const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
    for (const x of xs) put(x, z + rand(-1, 1));
    addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
    z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
  }
}
// antik yol parçaları
const viaSegs = {
  carts(u, z0, len, d) { // eşek arabaları: kasada simit; zorlukta boş şeritte (arkada) servi
    let z = z0 - 14; const r = rand(0.35, 0.5);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addRoller(u, cartGeo((Math.random() * 3) | 0), VIA_Y, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) oldCol(u, ls[2], z - 6);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
  columns(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => (Math.random() < 0.25 ? cypress(u, x, z) : oldCol(u, x, z))); },
  ruins(u, z0, len, d) { // yıkık kemerler: ayakları engel, kemeri martının çok üstünde
    gateRows(z0, len, d, (c, hw, z) => {
      const m = new THREE.Mesh(ruinArchGeo(Math.random() < 0.3 ? 1 : 0), vcMat); m.position.set(c, VIA_Y, z); m.scale.x = hw / RUIN.hw; m.castShadow = true; u.obj.add(m);
      for (const x of [c - hw, c + hw]) if (Math.abs(x) < EDGE + 0.8) obstacles.push({ x, z, hw: RUIN.r, hd: 0.7, top: VIA_Y + RUIN.h, kind: 'kemer kalıntısına', passed: false });
    });
  },
};
function addRoller(u, geo, y, x, zm, r) { // aynı yöne giden araç: kızak gibi martıya göre gider, üstünde simit (çarpmaz)
  const m = new THREE.Mesh(geo, vcMat); m.castShadow = true; m.position.set(x, y, zm); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
function oldCol(u, x, z) {
  const m = new THREE.Mesh(oldColGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, VIA_Y, z); m.rotation.y = rand(0, 6); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: OLDCOL.r, hd: OLDCOL.r, top: VIA_Y + OLDCOL.h, kind: 'antik sütuna', passed: false });
}
function cypress(u, x, z) {
  const m = new THREE.Mesh(cypressGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, VIA_Y, z); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: CYP.r, hd: CYP.r, top: VIA_Y + CYP.h, kind: 'serviye', passed: false });
}
// arena parçaları
const arenaSegs = {
  race(u, z0, len, d) { // karşıdan gelen yarış arabası sol ya da sağ şeritte; öteki iki şeritte aynı yöne giden simitli arabalar
    const vx = pick([-3, 3]), r = rand(0.3, 0.45), lanes = OSAKA_X.filter(x => x !== vx);
    let z = z0 - 14;
    while (z > z0 - len + 8) {
      const ls = [...lanes].sort(() => Math.random() - 0.5), n = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < n; i++) addRoller(u, chariotGeo((Math.random() * 4) | 0), ARENA_Y, ls[i], z + rand(-2, 2), r);
      z -= rowGap(rand(16, 22) - Math.min(d, 2) * 1.2);
    }
    const m = new THREE.Mesh(chariotGeo((Math.random() * 4) | 0), vcMat), zm = z0 - rand(len * 0.35, len * 0.7), ro = -0.6; // karşıdan gelen: martı boyunu aşan engel
    m.castShadow = true; m.rotation.y = Math.PI; m.position.set(vx, ARENA_Y, zm); u.obj.add(m);
    const c = { mesh: m, zm, r: ro, o: { x: vx, z: zm, hw: CHAR.w / 2, hd: CHAR.len / 2 + 1, top: ARENA_Y + CHAR.tall, kind: 'yarış arabasına', passed: false, r: ro }, s: null };
    obstacles.push(c.o); zoneCars.push(c);
  },
  statues(u, z0, len, d) { blockRows(u, z0, len, d, (x, z) => {
    const m = new THREE.Mesh(statueGeo((Math.random() * 2) | 0), vcMat); m.position.set(x, ARENA_Y, z); m.rotation.y = rand(-0.5, 0.5); m.castShadow = true; u.obj.add(m);
    obstacles.push({ x, z, hw: STAT.r, hd: STAT.r, top: ARENA_Y + STAT.h, kind: 'heykele', passed: false });
  }); },
  braziers(u, z0, len, d) { gateRows(z0, len, d, (c, hw, z) => {
    for (const x of [c - hw, c + hw]) {
      const m = new THREE.Mesh(brazierGeo(), vcMat); m.position.set(x, ARENA_Y, z); m.castShadow = true; u.obj.add(m);
      if (Math.abs(x) < EDGE + 0.8) obstacles.push({ x, z, hw: BRAZ.r, hd: BRAZ.r, top: ARENA_Y + BRAZ.h, kind: 'mangala', passed: false });
    }
  }); },
};
// pizzacılar sokağı parçaları
const vicoSegs = {
  scooters(u, z0, len, d) { // aynı yöne giden scooterlar: sürücünün üstünde simit; zorlukta boş şeritte (arkada) odun fırını
    let z = z0 - 14; const r = rand(0.35, 0.5);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addScooter(u, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) oven(u, ls[2], z - 6);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
  laundry(u, z0, len, d) { // sokağı geçen ipte çamaşır öbekleri: sırada bir ya da iki, simit boş yerde (Dotonbori fener kalıbı)
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.3 + 0.15 * d, ls = rowLanes(u, OSAKA_X, two), zz = z + rand(-0.5, 0.5);
      const w = new THREE.Mesh(laundryLineGeo(), vcMat); w.position.set(0, FLY_Y, zz); u.obj.add(w);
      for (const x of ls) {
        const m = new THREE.Mesh(clothesGeo((Math.random() * 4) | 0), vcMat); m.position.set(x, FLY_Y, zz); m.castShadow = true; u.obj.add(m);
        obstacles.push({ x, z: zz, hw: CLOTHES.r, hd: 0.5, top: FLY_Y + CLOTHES.hh, kind: 'çamaşıra', passed: false });
      }
      addSimit(pick(OSAKA_X.filter(x => !ls.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  ovens(u, z0, len, d) { // sokakta odun fırınları: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
      for (const x of xs) oven(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
};
function addScooter(u, x, zm, r) { // scooter: kızak gibi martıya göre gider, sürücünün üstünde simit (çarpmaz)
  const m = new THREE.Mesh(scooterGeo((Math.random() * 4) | 0), vcMat); m.castShadow = true; m.position.set(x, VICO_Y, zm); m.rotation.z = rand(-0.06, 0.06); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
function oven(u, x, z) {
  const m = new THREE.Mesh(ovenGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, VICO_Y, z); m.rotation.y = rand(-0.4, 0.4); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: OVEN.r, hd: OVEN.r, top: VICO_Y + OVEN.h, kind: 'pizza fırınına', passed: false });
}
// limon bahçesi parçaları
const groveSegs = {
  apes(u, z0, len, d) { // limon yüklü kamyonetler: kasada simit; zorlukta boş şeritte (arkada) limon ağacı
    let z = z0 - 14; const r = rand(0.3, 0.45);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addApe(u, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) lemonTree(u, ls[2], z - 6);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
  trees(u, z0, len, d) { // yolda limon ağaçları: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
      for (const x of xs) lemonTree(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  pergola(u, z0, len, d) { // çardak direkleri: iki direk bir kapı; kapı ortası komşu yere kayar, simit aradan (slalom kalıbı)
    let z = z0 - 10, ci = (Math.random() * 3) | 0;
    const hw = 2.25 - Math.min(d, 2) * 0.08;
    while (z > z0 - len + 6) {
      const c = GATE_C[ci];
      for (const x of [c - hw, c + hw]) pergPost(u, x, z);
      addSimit(c, FLY_Y, z, !!goldRoll(0.035));
      const gap = rowGap(rand(15, 20) - Math.min(d, 2) * 1.2), ni = ci === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : 2 - ci;
      addSimit((c + GATE_C[ni]) / 2, FLY_Y, z - gap / 2, false);
      ci = ni; z -= gap;
    }
  },
};
function addApe(u, x, zm, r) { // kamyonet: kızak gibi martıya göre gider, kasada simit (çarpmaz)
  const m = new THREE.Mesh(apeGeo((Math.random() * 3) | 0), vcMat); m.castShadow = true; m.position.set(x, GROVE_Y, zm); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
function lemonTree(u, x, z) {
  const m = new THREE.Mesh(lemonTreeGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, GROVE_Y, z); m.rotation.y = rand(0, 6); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: LTREE.r, hd: LTREE.r, top: GROVE_Y + LTREE.h, kind: 'limon ağacına', passed: false });
}
function pergPost(u, x, z) {
  const m = new THREE.Mesh(pergolaPostGeo(), vcMat); m.position.set(x, GROVE_Y, z); m.castShadow = true; u.obj.add(m);
  if (Math.abs(x) < EDGE + 0.8) obstacles.push({ x, z, hw: PERG.r, hd: PERG.r, top: GROVE_Y + PERG.h, kind: 'çardak direğine', passed: false });
}
// Büyük Kanal parçaları
const canalSegs = {
  gondolas(u, z0, len, d) { // aynı yöne süzülen gondollar: gondolcunun üstünde simit; zorlukta boş şeritte (arkada) bağlama kazığı
    let z = z0 - 14; const r = rand(0.3, 0.45);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addGondola(u, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) bricola(u, ls[2], z - 6);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
  poles(u, z0, len, d) { // bağlama kazığı öbekleri: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
      for (const x of xs) bricola(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  vapor(u, z0, len, d) { // karşıdan gelen vaporetto sol ya da sağ şeritte; öteki iki şeritte gondollar
    const vx = pick([-3, 3]), r = rand(0.3, 0.45), lanes = OSAKA_X.filter(x => x !== vx);
    let z = z0 - 14;
    while (z > z0 - len + 8) {
      const ls = [...lanes].sort(() => Math.random() - 0.5), n = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < n; i++) addGondola(u, ls[i], z + rand(-2, 2), r);
      z -= rowGap(rand(16, 22) - Math.min(d, 2) * 1.2);
    }
    addVapor(u, vx, z0 - rand(len * 0.35, len * 0.7));
  },
};
function addGondola(u, x, zm, r) { // gondol: gezi teknesi gibi martıya göre süzülür, gondolcunun üstünde simit (çarpmaz)
  const m = new THREE.Mesh(gondolaGeo((Math.random() * 3) | 0), vcMat); m.castShadow = true; m.position.set(x, VCANAL_Y, zm); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
function addVapor(u, x, zm) { // vaporetto karşıdan gelir: tente teknesi gibi engel, martı boyunu aşar
  const r = -0.6, m = new THREE.Mesh(vaporettoGeo(), vcMat); m.castShadow = true; m.rotation.y = Math.PI; m.position.set(x, VCANAL_Y, zm); u.obj.add(m);
  const c = { mesh: m, zm, r, o: { x, z: zm, hw: VAPOR.w / 2, hd: VAPOR.len / 2 + 1, top: VCANAL_Y + VAPOR.tall, kind: 'vaporettoya', passed: false, r }, s: null };
  obstacles.push(c.o); zoneCars.push(c);
}
function bricola(u, x, z) {
  const m = new THREE.Mesh(bricolaGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, VCANAL_Y, z); m.rotation.y = rand(0, 6); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: BRICC.r, hd: BRICC.r, top: VCANAL_Y + BRICC.h, kind: 'kazığa', passed: false });
}
// San Marco parçaları
const piazzaSegs = {
  maskers(u, z0, len, d) { // aynı yöne yürüyen maskeliler: tepsilerinde simit; zorlukta boş şeritte (arkada) kafe şemsiyesi
    let z = z0 - 14; const r = rand(0.35, 0.5);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addMasker(u, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) cafe(u, ls[2], z - 6);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
  cafes(u, z0, len, d) { // kafe şemsiyeleri: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
      for (const x of xs) cafe(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  pigeons(u, z0, len, d) { // havalanan güvercin sürüleri: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
      for (const x of xs) pigeons(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  masts(u, z0, len, d) { // bayrak direkleri: iki direk bir kapı; kapı ortası komşu yere kayar, simit aradan (slalom kalıbı)
    let z = z0 - 10, ci = (Math.random() * 3) | 0;
    const hw = 2.25 - Math.min(d, 2) * 0.08;
    while (z > z0 - len + 6) {
      const c = GATE_C[ci];
      for (const x of [c - hw, c + hw]) mast(u, x, z);
      addSimit(c, FLY_Y, z, !!goldRoll(0.035));
      const gap = rowGap(rand(15, 20) - Math.min(d, 2) * 1.2), ni = ci === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : 2 - ci;
      addSimit((c + GATE_C[ni]) / 2, FLY_Y, z - gap / 2, false);
      ci = ni; z -= gap;
    }
  },
};
function addMasker(u, x, zm, r) { // maskeli yürüyüşçü: kızak gibi martıya göre yürür, tepsisinde simit (çarpmaz)
  const m = new THREE.Mesh(maskerGeo((Math.random() * 4) | 0), vcMat); m.castShadow = true; m.position.set(x, PIAZZA_Y, zm); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
function cafe(u, x, z) {
  const m = new THREE.Mesh(cafeGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, PIAZZA_Y, z); m.rotation.y = rand(-0.3, 0.3); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: CAFE.r, hd: CAFE.r, top: PIAZZA_Y + CAFE.h, kind: 'kafe şemsiyesine', passed: false });
}
function pigeons(u, x, z) {
  const m = new THREE.Mesh(pigeonsGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, PIAZZA_Y, z); m.rotation.y = rand(0, 6); u.obj.add(m);
  obstacles.push({ x, z, hw: PIGEONS.r, hd: PIGEONS.r, top: PIAZZA_Y + PIGEONS.h, kind: 'güvercinlere', passed: false });
}
function mast(u, x, z) {
  const m = new THREE.Mesh(piazzaMastGeo(), vcMat); m.position.set(x, PIAZZA_Y, z); m.castShadow = true; u.obj.add(m);
  if (Math.abs(x) < EDGE + 0.8) obstacles.push({ x, z, hw: MAST3.r, hd: MAST3.r, top: PIAZZA_Y + MAST3.h, kind: 'bayrak direğine', passed: false });
}
// Sapporo: martının önünde yavaşça kar yağar (yolculuk süsü)
function snowfall(u, dt, gz, every) {
  if ((u.petT = (u.petT || 0) - dt) > 0) return; u.petT = every;
  steam(rand(-10, 10), rand(8, 13), gz - rand(6, 44), rand(-0.6, 0.6), -rand(1.0, 1.6), rand(-0.3, 0.3), rand(0.09, 0.15), rand(3, 4), pick(SNOWFLAKES));
}
// kar festivali parçaları
const snowSegs = {
  snowmen(u, z0, len, d) { // yolda kardan adamlar: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
      for (const x of xs) snowman(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  sleds(u, z0, len, d) { // aynı yöne kayan kızaklar: çocukların üstünde simit; zorlukta boş şeritte (kızağın arkasında) kardan adam
    let z = z0 - 14; const r = rand(0.3, 0.45);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addSled(u, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) snowman(u, ls[2], z - 6);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
  icewall(u, z0, len, d) { // buz duvarları: her sırada açıklık bir yanda ya da ortada, gerisi duvar; açıklık komşu yere kayar (torii kalıbı)
    let z = z0 - 10, ci = (Math.random() * 3) | 0;
    const ow = 3.6 - Math.min(d, 2) * 0.15;
    while (z > z0 - len + 6) {
      const c = SNOW_GAPS[ci], a = c - ow / 2, b = c + ow / 2;
      if (a > -AVE_HW + 0.4) iceWall(u, -AVE_HW, a, z);
      if (b < AVE_HW - 0.4) iceWall(u, b, AVE_HW, z);
      addSimit(c, FLY_Y, z, !!goldRoll(0.035));
      const gap = rowGap(rand(16, 21) - Math.min(d, 2) * 1.2), ni = ci === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : 2 - ci;
      addSimit((c + SNOW_GAPS[ni]) / 2, FLY_Y, z - gap / 2, false);
      ci = ni; z -= gap;
    }
  },
};
function snowman(u, x, z) {
  const m = new THREE.Mesh(snowmanGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, SNOW_Y, z); m.rotation.y = rand(-0.35, 0.35); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: SNOWMAN.r, hd: SNOWMAN.r, top: SNOW_Y + SNOWMAN.h, kind: 'kardan adama', passed: false });
}
function iceWall(u, a, b, z) { // a..b arasını kapatan buz duvarı (model 0,5'lik genişlikte: dış kenara yaslanır)
  const w = Math.round((b - a) * 2) / 2, x0 = a < 0 ? b - w : a;
  const m = new THREE.Mesh(iceWallGeo(w), vcMat); m.position.set(x0, SNOW_Y, z); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x: x0 + w / 2, z, hw: w / 2, hd: 0.55, top: SNOW_Y + ICE_WALL_H, kind: 'buz duvarına', passed: false });
}
function addSled(u, x, zm, r) { // kızak: tabak gibi martıya göre kayar, simit taşır (çarpmaz)
  const m = new THREE.Mesh(sledGeo((Math.random() * 3) | 0), vcMat); m.castShadow = true; m.position.set(x, SNOW_Y, zm); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
// kayak atlama parçaları
const skiSegs = {
  jumpers(u, z0, len, d) { // aynı yöne süzülen kayakçılar (havada, martının altında): üstlerinde simit; zorlukta boş şeritte (arkada) çam
    let z = z0 - 14; const r = rand(0.35, 0.5);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addJumper(u, ls[i], z + rand(-2, 2), r);
      if (d > 1.4 && Math.random() < 0.15 + 0.05 * d) pine(u, ls[2], z - 6);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
  gates(u, z0, len, d) { // slalom: iki direk bir kapı, kırmızı ve mavi sırayla; kapı ortası komşu yere kayar, simit aradan
    let z = z0 - 10, ci = (Math.random() * 3) | 0, v = 0;
    const hw = 2.3 - Math.min(d, 2) * 0.05; // kapı içi ~3,9 m; dışında kenara kadar güvenlik ağı: kenardan kapının yanından geçilmez
    while (z > z0 - len + 6) {
      const c = GATE_C[ci];
      for (const x of [c - hw, c + hw]) flagPole(u, x, z, v);
      for (const sd of [-1, 1]) { const a = c + sd * (hw + FLAG_POLE.r), b = sd * (EDGE + 1.6); if ((b - a) * sd > 0.3) skiNet(u, a, b, z); }
      addSimit(c, FLY_Y, z, !!goldRoll(0.035));
      const gap = rowGap(rand(22, 28) - Math.min(d, 2) * 1.2), ni = ci === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : 2 - ci;
      addSimit((c + GATE_C[ni]) / 2, FLY_Y, z - gap / 2, false);
      ci = ni; v = 1 - v; z -= gap;
    }
  },
  pines(u, z0, len, d) { // pistte karlı çamlar: sırada iki, simit boş şeritte
    let z = z0 - 12, open;
    while (z > z0 - len + 6) {
      // iki sıra tipi dönüşümlü: kenarlarda iki çam (orta açık, 3,4 m) ya da ortada tek çam (iki kenar açık, 2,5 m). Kenardan da ortadan da dümdüz gidilmez,
      // açıklık hep geniş ve hep bu iki yerden biri (iki çam + tek dar kenar boşluğu geçilmez görünüyordu, tek çamlı sıralarda kenardan dümdüz geçiliyordu)
      open = open === undefined ? Math.random() < 0.5 : Math.random() < 0.85 ? !open : open;
      const xs = open ? [-3, 3] : [0];
      for (const x of xs) pine(u, x, z + rand(-0.5, 0.5));
      addSimit(open ? 0 : pick([-3, 3]), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(22, 27) - Math.min(d, 2) * 1.0);
    }
  },
};
function pine(u, x, z) {
  const m = new THREE.Mesh(snowPineGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, SKI_Y, z); m.rotation.y = rand(0, 6); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: PINE.r, hd: PINE.r, top: SKI_Y + PINE.h, kind: 'çama', passed: false });
}
const skiNetMat = new THREE.MeshLambertMaterial({ color: 0xff6a1a, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), skiNetPostGeo = new Kit().add(new THREE.CylinderGeometry(0.09, 0.09, 7, 5), 0x26262c, 0, 0, 0).build();
function skiNet(u, a, b, z) { // turuncu güvenlik ağı: kapı direğinden kenara (direklerle aynı boy)
  const w = Math.abs(b - a), x = (a + b) / 2, m = new THREE.Mesh(new THREE.PlaneGeometry(w, 6.2), skiNetMat); m.position.set(x, SKI_Y + 3.4, z); u.obj.add(m);
  const p = new THREE.Mesh(skiNetPostGeo, vcMat); p.position.set(b, SKI_Y + 3.5, z); u.obj.add(p);
  obstacles.push({ x, z, hw: w / 2, hd: 0.3, top: SKI_Y + 6.5, kind: 'güvenlik ağına', passed: false });
}
function flagPole(u, x, z, v) {
  const m = new THREE.Mesh(flagPoleGeo(v), vcMat); m.position.set(x, SKI_Y, z); m.castShadow = true; u.obj.add(m);
  if (Math.abs(x) < EDGE + 0.8) obstacles.push({ x, z, hw: FLAG_POLE.r, hd: FLAG_POLE.r, top: SKI_Y + FLAG_POLE.h, kind: 'bayrağa', passed: false });
}
function addJumper(u, x, zm, r) { // uçan kayakçı: kızak gibi martıya göre süzülür, simit taşır (çarpmaz)
  const m = new THREE.Mesh(jumperGeo((Math.random() * 5) | 0), vcMat); m.castShadow = true; m.position.set(x, SKI_Y + JUMPER_Y, zm); m.rotation.z = rand(-0.08, 0.08); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
// sushi bandı parçaları
const sushiSegs = {
  plates(u, z0, len, d) { // aynı yöne kayan tabaklar: üstlerinde simit; zorlukta boş şeritte (tabağın arkasında) wasabi
    let z = z0 - 14; const r = rand(0.3, 0.45);
    while (z > z0 - len + 8) {
      const ls = [...OSAKA_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.45 ? 2 : 1;
      for (let i = 0; i < n; i++) addPlate(u, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) wasabi(u, ls[2], z - 6);
      z -= rowGap(rand(14, 20) - Math.min(d, 2) * 1.2);
    }
  },
  knives(u, z0, len, d) { // tahtaya saplı bıçaklar: bir yandan uzanır, açıklık öbür yanda; yan çoğu kez değişir (bambu kalıbı)
    let z = z0 - 12, side = pick([-1, 1]);
    while (z > z0 - len + 6) {
      const pl = pick([5, 6, 7]), bx = side * (BELT_HW + 1.2), m = new THREE.Mesh(knifeGeo(pl), vcMat);
      m.position.set(bx, SUSHI_Y, z); if (side > 0) m.rotation.y = Math.PI; m.castShadow = true; u.obj.add(m);
      obstacles.push({ x: bx - side * pl / 2, z, hw: pl / 2, hd: 0.4, top: SUSHI_Y + KNIFE_H + 0.3, kind: 'bıçağa', passed: false });
      addSimit(-side * 2.6, FLY_Y, z, !!goldRoll(0.035));
      const flip = Math.random() < 0.7, gap = rowGap((flip ? rand(19, 24) : rand(14, 18)) - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T);
      addSimit(0, FLY_Y, z - gap / 2, false);
      if (flip) side = -side; z -= gap;
    }
  },
  wasabi(u, z0, len, d) { // bantta wasabi yığınları ve soya şişeleri: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, OSAKA_X, two);
      for (const x of xs) wasabi(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
};
function addPlate(u, x, zm, r) { // tabak: çekçek gibi martıya göre kayar, sushinin üstünde simit (çarpmaz)
  const m = new THREE.Mesh(plateGeo((Math.random() * 4) | 0), vcMat); m.castShadow = true; m.position.set(x, SUSHI_Y, zm); m.rotation.y = rand(-0.3, 0.3); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
function wasabi(u, x, z) {
  const m = new THREE.Mesh(wasabiGeo(Math.random() < 0.6 ? 0 : 1), vcMat); m.position.set(x, SUSHI_Y, z); m.rotation.y = rand(-0.4, 0.4); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: WASABI.r, hd: WASABI.r, top: SUSHI_Y + WASABI.h, kind: 'wasabiye', passed: false });
}
// Dotonbori parçaları
const dotSegs = {
  cruise(u, z0, len, d) { // aynı yöne yavaş giden gezi tekneleri (çatısında simit); bazen sol şeritten (x = -3) karşıdan tek tente teknesi gelir
    const onc = Math.random() < 0.35 + 0.1 * d, lanes = onc ? [0, 3] : OSAKA_X, r = rand(0.3, 0.45);
    let z = z0 - 14;
    while (z > z0 - len + 8) {
      const ls = [...lanes].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n && i < ls.length; i++) addCruise(u, false, ls[i], z + rand(-2, 2), r);
      const free = OSAKA_X.filter(l => !ls.slice(0, n).includes(l) && !(onc && l === -3));
      if (free.length) addSimit(pick(free), FLY_Y, z - 7, false);
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
    if (onc) addCruise(u, true, -3, z0 - rand(len * 0.35, len * 0.7), -0.6);
  },
  lanterns(u, z0, len, d) { // telden sarkan dev kâğıt fenerler: sırada bir ya da iki, simit boş yerde
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.3 + 0.15 * d, ls = rowLanes(u, LANTERN_X, two), zz = z + rand(-0.5, 0.5);
      const w = new THREE.Mesh(wireGeo(), vcMat); w.position.set(0, FLY_Y, zz); u.obj.add(w);
      for (const x of ls) {
        const m = new THREE.Mesh(chochinGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, FLY_Y, zz); m.rotation.y = rand(-0.3, 0.3); m.castShadow = true; u.obj.add(m);
        obstacles.push({ x, z: zz, hw: CHOCHIN.r, hd: CHOCHIN.r, top: FLY_Y + CHOCHIN.hh, kind: 'kağıt fenere', passed: false });
      }
      addSimit(pick(LANTERN_X.filter(x => !ls.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  bridge(u, z0, len, d) { // kalabalık köprü: ayaklar suda, simit çizgisi en geniş açıklıktan geçer (köprünün altında altın); üstünde kalabalık karşıya yürür
    const v = (Math.random() * 3) | 0, zb = z0 - 22, ps = BRIDGE_PIERS[v];
    const m = new THREE.Mesh(canalBridgeGeo(v), vcMat); m.position.set(0, CANAL_Y, zb); m.castShadow = true; u.obj.add(m);
    for (const x of ps) obstacles.push({ x, z: zb, hw: BPIER.hw, hd: BPIER.hd, top: FLY_Y + 1.6, kind: 'köprü ayağına', passed: false });
    const edges = [-EDGE, ...ps.flatMap(x => [x - BPIER.hw, x + BPIER.hw]), EDGE], gaps = [];
    for (let i = 0; i < edges.length; i += 2) gaps.push([edges[i], edges[i + 1]]);
    const [a, b] = gaps.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0], cx = (a + b) / 2;
    for (let dz = 14; dz >= -12; dz -= 3.4) addSimit(cx, FLY_Y, zb + dz, Math.abs(dz) < 1.5 && !!goldRoll(0.5));
    for (const [dir, dz] of [[1, 1.2], [-1, -1.2]]) {
      const c = new THREE.Mesh(crowdGeo(16), vcMat); c.position.set(dir > 0 ? -18 : 3, CANAL_Y + BRIDGE_DECK + 1.5, zb + dz); u.obj.add(c);
      zoneCrowds.push({ mesh: c, zc: zb + dz, x0: dir > 0 ? -18 : 3, dir });
    }
  },
};
function addCruise(u, tall, x, zm, r) { // gezi teknesi taksi gibi martıya göre yürür; alçak olan simit taşır, tente teknesi engel (r: martının gözündeki boy)
  const m = new THREE.Mesh(cruiseGeo(tall), vcMat); m.castShadow = true; if (r < 0) m.rotation.y = Math.PI; m.position.set(x, CANAL_Y, zm); u.obj.add(m);
  const c = { mesh: m, zm, r, o: null, s: null };
  if (tall) { c.o = { x, z: zm, hw: CRUISE.w / 2, hd: CRUISE.len / 2 + 1, top: CANAL_Y + CRUISE.tall, kind: 'tekneye', passed: false, r }; obstacles.push(c.o); }
  else c.s = addSimit(x, FLY_Y, zm, goldRoll(0.035));
  zoneCars.push(c);
}
// neon cadde parçaları. Araçlar martıya göre yürür (konumu martının uzaklığından hesaplanır, saat yok): martı buluşma noktasına (zm) vardığında araç
// oradadır. Engel kutusu (otobüs) uzaktayken buluşma noktasında durur (geçilebilirlik testi o anı görür), yaklaşınca araçla kayar.
let zoneCars = [], zoneCrowds = [];
// otobüs duvarı olmasın: aynı yöne giden otobüs martının gözünde BUS.len / (1 - r) uzun görünür ve yan şeritteki otobüsle arada yalnız çatlak kalır.
// Bir otobüsün çevresinde (önü ve arkası BUS_WIN) üç şeritten en az biri hep otobüssüz kalmalı; yoksa otobüs yerine taksi gelir
const BUS_WIN = 22;
function busOk(u, x, zm, r) {
  const hd = BUS.len / 2 / (1 - r), lanes = new Set([x]);
  for (const s of u.busSpans || []) if (s.a > zm - hd - BUS_WIN && s.b < zm + hd + BUS_WIN) lanes.add(s.x);
  return lanes.size < 3;
}
function addCar(u, bus, x, zm, r) {
  const m = new THREE.Mesh(bus ? busGeo() : taxiGeo((Math.random() * TAXI_COLS.length) | 0), vcMat); m.castShadow = true;
  if (r < 0) m.rotation.y = Math.PI;
  m.position.set(x, NEON_Y, zm); u.obj.add(m);
  const c = { mesh: m, zm, r, o: null, s: null };
  if (bus) { c.o = { x, z: zm, hw: BUS.w / 2, hd: BUS.len / 2, top: FLY_Y + 1.5, kind: 'otobüse', passed: false, r }; obstacles.push(c.o); (u.busSpans ||= []).push({ x, a: zm + BUS.len / 2 / (1 - r), b: zm - BUS.len / 2 / (1 - r) }); } // r: martının gözünde boy hd / (1 - r) (aynı yöne giden otobüs daha uzun görünür)
  else c.s = addSimit(x, FLY_Y, zm, goldRoll(0.035)); // simit taksinin çatısında taşınır
  zoneCars.push(c);
}
function addTrain(u, x, zm, r, tall, cars) { // tall: karşı hattan gelen iki katlı (engel); yoksa çatısında simit dizisi taşır
  const m = new THREE.Mesh(tall ? maxTrainGeo(cars) : shinkansenGeo(cars), vcMat); m.castShadow = true;
  if (r < 0) m.rotation.y = Math.PI;
  m.position.set(x, SHINK_Y, zm); u.obj.add(m);
  const hd = cars * SHINK_CAR / 2, c = { mesh: m, zm, r, o: null, s: null, hd, top: tall ? SHINK_TALL : SHINK_TOP, horn: tall };
  if (tall) { c.o = { x, z: zm, hw: SHINK_W / 2, hd, top: SHINK_Y + SHINK_TALL, kind: 'trene', passed: false, r }; obstacles.push(c.o); }
  else { c.sims = []; for (let off = -hd + 4; off < hd - 3; off += TRAIN_SIM) c.sims.push({ s: addSimit(x, FLY_Y, zm + off, goldRoll(0.02)), off }); }
  zoneCars.push(c);
}
// Simit trenin çatısında ya da rayda durur, ikisi birden değil: tren kayarken yerdeki simitlerin içinden geçip aynı yerde iki kat simit veriyordu.
// TRAIN_SIM, RAIL_SIM: çatıda ve rayda iki simidin arası
const TRAIN_SIM = 7.8, RAIL_SIM = 6.8;
function clearTrainSims(u) {
  const runs = zoneCars.filter(c => c.sims && c.zm < u.z0 && c.zm > u.z1), on = new Set(runs.flatMap(c => c.sims.map(q => q.s)));
  simits = simits.filter(s => {
    if (on.has(s) || s.person || s.th || s.taken || s.pulled || !runs.some(c => Math.abs(s.x - c.mesh.position.x) < 1.7 && s.z < c.zm + 60 * c.r + c.hd + 2 && s.z > c.zm - c.hd / (1 - c.r) - 2)) return true;
    scene.remove(s.mesh); return false;
  });
}
// yürüyen engel (otobüs, yüksek tekne) kayarken yoldaki simitlerin içinden geçmesin: geçtiği yerdeki simitler kalkar (araçların taşıdıkları kalır)
function clearBusSims(u) {
  const own = new Set(zoneCars.flatMap(c => [c.s, ...(c.sims || []).map(q => q.s)])), runs = zoneCars.filter(c => c.o && !c.path && c.zm < u.z0 && c.zm > u.z1).map(c => {
    const hd = c.o.hd + 0.5, at = hd / (1 - c.r), far = c.zm + 60 * c.r;
    return { x: c.o.x, hw: c.o.hw + 0.3, a: Math.min(c.zm - at, far - hd), b: Math.max(c.zm + at, far + hd) };
  });
  if (runs.length) simits = simits.filter(s => {
    if (own.has(s) || s.person || s.th || s.bin || s.taken || s.pulled || !runs.some(q => Math.abs(s.x - q.x) < q.hw && s.z > q.a && s.z < q.b)) return true;
    scene.remove(s.mesh); return false;
  });
}
const shinkSegs = {
  ride(u, z0, len, d) { // aynı yöne martıdan yavaş giden tren(ler): çatısındaki simitler
    const s = pick([-1, 1]);
    addTrain(u, s * SHINK_X, z0 - len * 0.55, rand(0.45, 0.6), false, pick([4, 6]));
    if (Math.random() < 0.4) addTrain(u, -s * SHINK_X, z0 - len * rand(0.2, 0.4), rand(0.3, 0.45), false, 4);
  },
  pass(u, z0, len, d, inTunnel) { // karşı hattan hızlı gelen iki katlı tren: o yarı engel; simitler öbür yarıda
    const s = pick([-1, 1]), zm = z0 - len * 0.5;
    addTrain(u, s * SHINK_X, zm, -rand(0.9, 1.2), true, len > 80 ? 6 : 4);
    for (let z = z0 - 8; z > z0 - len + 6; z -= RAIL_SIM) addSimit(-s * 2.2, FLY_Y, z, false);
    if (!inTunnel && Math.random() < 0.3 + 0.1 * d) addTrain(u, -s * SHINK_X, zm - rand(10, 20), rand(0.5, 0.6), false, 4); // öbür hatta simitli tren (çatısında da simit)
  },
  gantry(u, z0, len, d) { // sinyal köprüleri: kirişler martı boyunda, aradaki geçitten geç
    let z = z0 - 12, gi = (Math.random() * 3) | 0;
    while (z > z0 - len + 6) {
      const m = new THREE.Mesh(gantryGeo(gi), vcMat); m.position.set(0, SHINK_Y, z); m.castShadow = true; u.obj.add(m);
      const gx = GANTRY.gaps[gi], top = SHINK_Y + GANTRY.y1;
      for (const [a, b] of [[-CAT_MAST_X, gx - GANTRY.gw], [gx + GANTRY.gw, CAT_MAST_X]]) obstacles.push({ x: (a + b) / 2, z, hw: (b - a) / 2, hd: 0.3, top, kind: 'kirişe', passed: false });
      addSimit(gx, FLY_Y, z, !!goldRoll(0.035));
      const gap = rowGap(rand(17, 23) - Math.min(d, 2) * 1.2), ng = (gi + 1 + ((Math.random() * 2) | 0)) % 3;
      addSimit((gx + GANTRY.gaps[ng]) / 2, FLY_Y, z - gap / 2, false);
      gi = ng; z -= gap;
    }
  },
  tunnel(u, z0, len, d, exit) { // karanlık tünel: ağzı dağ yüzünde, tavanda lamba şeridi; içinde yalnız simit ve (uzunsa) karşıdan bir tren
    const t = new THREE.Mesh(tunnelGeo(len), vcMat); t.position.set(0, SHINK_Y, z0); u.obj.add(t);
    const p = new THREE.Mesh(portalGeo('tunnel'), vcMat); p.position.set(0, SHINK_Y, z0); u.obj.add(p);
    u.tunnels.push([z0, z0 - len]);
    if (len >= 100 && !exit) shinkSegs.pass(u, z0, len, d, true);
    else for (let z = z0 - 6; z > z0 - len + 4; z -= RAIL_SIM) addSimit(Math.sin(z * 0.07) * 1.6, FLY_Y, z, false);
  },
};
// torii yolu parçaları
const toriiSegs = {
  tunnel(u, z0, len, d, quiet) { // sık kapılar: simit yılanı; zorlukta tünelin ortasında bir taş fener
    const add = z => { const m = new THREE.Mesh(toriiGeo('path'), vcMat); m.position.set(0, TORII_Y, z); u.obj.add(m); };
    for (let z = z0 - 4; z > z0 - len + 2; z -= 4.4) add(z);
    const ph = rand(0, 6), lz = !quiet && d > 0.9 && len > 70 ? z0 - len * rand(0.4, 0.6) : null, lx = pick([-2.4, 2.4]);
    if (lz !== null) lantern(u, lx, lz);
    for (let z = z0 - 6; z > z0 - len + 4; z -= 3.4) {
      const x = lz !== null && Math.abs(z - lz) < 7 ? -lx * 0.9 : Math.sin(z * 0.07 + ph) * 2.2;
      addSimit(x, FLY_Y, z, !!goldRoll(0.02));
    }
  },
  narrow(u, z0, len, d) { // dar kapılar: her kapıda açıklık bir yanda ya da ortada, yanları çit; açıklık komşu yere kayar
    let z = z0 - 10, ci = (Math.random() * 3) | 0;
    const ow = 3.6 - Math.min(d, 2) * 0.15;
    while (z > z0 - len + 6) {
      const c = TORII_GAPS[ci], a = c - ow / 2, b = c + ow / 2;
      const gm = new THREE.Mesh(toriiGeo('path'), vcMat); gm.position.set(0, TORII_Y, z); u.obj.add(gm);
      if (a > -PATH_HW + 0.4) fence(u, -PATH_HW, a, z);
      if (b < PATH_HW - 0.4) fence(u, b, PATH_HW, z);
      addSimit(c, FLY_Y, z, !!goldRoll(0.035));
      const gap = rowGap(rand(16, 21) - Math.min(d, 2) * 1.2), ni = ci === 1 ? pick([0, 2]) : Math.random() < 0.7 ? 1 : 2 - ci;
      addSimit((c + TORII_GAPS[ni]) / 2, FLY_Y, z - gap / 2, false);
      ci = ni; z -= gap;
    }
  },
  lanterns(u, z0, len, d) { // yolda taş fenerler: sırada bir ya da iki fener, simit boş yerde
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.3 + 0.15 * d, ls = rowLanes(u, LANTERN_X, two);
      for (const x of ls) lantern(u, x, z + rand(-1, 1));
      const free = LANTERN_X.filter(x => !ls.includes(x));
      addSimit(pick(free), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
};
function lantern(u, x, z) {
  const m = new THREE.Mesh(stoneLanternGeo((Math.random() * 2) | 0), vcMat); m.position.set(x, TORII_Y, z); m.rotation.y = rand(-0.3, 0.3); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: LANTERN.r, hd: LANTERN.r, top: TORII_Y + LANTERN.h, kind: 'fenere', passed: false });
}
function fence(u, a, b, z) { // a..b arasını kapatan çit (model 0,5'lik genişlikte: dış kenara yaslanır)
  const w = Math.round((b - a) * 2) / 2, x0 = a < 0 ? b - w : a;
  const m = new THREE.Mesh(fenceGeo(w), vcMat); m.position.set(x0, TORII_Y, z); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x: x0 + w / 2, z, hw: w / 2, hd: 0.45, top: TORII_Y + FENCE_H, kind: 'çite', passed: false });
}
// bambu ormanı parçaları
const bambuSegs = {
  grove(u, z0, len, d) { // yolda bambu öbekleri: sırada bir ya da iki öbek, simit boş yerde
    let z = z0 - 12;
    while (z > z0 - len + 6) {
      const two = Math.random() < 0.35 + 0.15 * d, xs = rowLanes(u, GROVE_X, two);
      for (const x of xs) clump(u, x, z + rand(-1, 1));
      addSimit(pick(GROVE_X.filter(x => !xs.includes(x))), FLY_Y, z, !!goldRoll(0.03));
      z -= rowGap(rand(14, 19) - Math.min(d, 2) * 1.2);
    }
  },
  poles(u, z0, len, d) { // devrilmiş bambular: bir yandan uzanır, açıklık öbür yanda; yan çoğu kez değişir
    let z = z0 - 12, side = pick([-1, 1]);
    while (z > z0 - len + 6) {
      const pl = pick([5, 6, 7]), m = new THREE.Mesh(bambooPoleGeo(pl), vcMat);
      m.position.set(side * (PATH_HW + 0.2), BAMBU_Y, z); if (side > 0) m.rotation.y = Math.PI; m.castShadow = true; u.obj.add(m);
      const inner = side * (PATH_HW + 0.2 - pl);
      obstacles.push({ x: (side * (PATH_HW + 0.2) + inner) / 2, z, hw: pl / 2, hd: 0.4, top: BAMBU_Y + POLE_Y + 0.45, kind: 'bambuya', passed: false });
      addSimit(-side * 2.6, FLY_Y, z, !!goldRoll(0.035));
      const flip = Math.random() < 0.7, gap = rowGap((flip ? rand(19, 24) : rand(14, 18)) - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T); // yan değişirse martı şeridi boydan geçer: daha çok yer
      addSimit(0, FLY_Y, z - gap / 2, false);
      if (flip) side = -side; z -= gap;
    }
  },
  rickshaw(u, z0, len, d) { // aynı yöne yavaş giden çekçekler: üstlerinde simit; zorlukta boş şeritte bambu öbeği
    let z = z0 - 14; const r = rand(0.3, 0.45);
    while (z > z0 - len + 8) {
      const ls = [...GROVE_X].sort(() => Math.random() - 0.5), n = Math.random() < 0.4 ? 2 : 1;
      for (let i = 0; i < n; i++) addRick(u, ls[i], z + rand(-2, 2), r);
      if (d > 1 && Math.random() < 0.25 + 0.1 * d) clump(u, ls[2], z - 6); // öbek çekçeğin yanında değil, arkasında
      z -= rowGap(rand(15, 21) - Math.min(d, 2) * 1.2);
    }
  },
};
function clump(u, x, z) {
  const m = new THREE.Mesh(bambooClumpGeo((Math.random() * 3) | 0), vcMat); m.position.set(x, BAMBU_Y, z); m.rotation.y = rand(0, 6); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x, z, hw: CLUMP_R, hd: CLUMP_R, top: BAMBU_Y + 15, kind: 'bambuya', passed: false });
}
function addRick(u, x, zm, r) { // çekçek: taksi gibi martıya göre yürür, simit taşır (çarpmaz)
  const m = new THREE.Mesh(rickshawGeo(), vcMat); m.castShadow = true; m.position.set(x, BAMBU_Y, zm); u.obj.add(m);
  zoneCars.push({ mesh: m, zm, r, o: null, s: addSimit(x, FLY_Y, zm, goldRoll(0.035)) });
}
const neonSegs = {
  traffic(u, z0, len, d) { // aynı yönde yavaş taksiler (simitli) ve otobüsler; bazen karşı şeritten (x = -3) tek otobüs gelir
    const onc = Math.random() < 0.3 + 0.1 * d, lanes = onc ? [0, 3] : STREET_LANES;
    const r = rand(0.25, 0.45), maxBus = onc ? 1 : d > 1.5 ? 2 : 1; // tek hız: martının gözünde dizilim yalnız uzar, sıralar kayıp üç şeridi birden kapatmaz. Karşıdan otobüs gelecekse sırada tek otobüs
    const busLane = onc ? pick([0, 3]) : null; // karşıdan otobüs gelecekse aynı yöne gidenler tek iç şeritte: öbür iç şerit parça boyunca otobüssüz kalır (iki otobüs yanında + biri karşıdan = kaçış yok, ekranda delik görünmüyordu)
    let z = z0 - 14;
    while (z > z0 - len + 8) {
      const two = Math.random() < 0.35 + 0.12 * d, ls = rowLanes(u, lanes, two);
      let buses = 0;
      for (const lx of ls) { const zz = z + rand(-2, 2), bus = (busLane === null || lx === busLane) && buses < maxBus && Math.random() < clamp(0.3 + 0.1 * d, 0, 0.6) && busOk(u, lx, zz, r); if (bus) buses++; addCar(u, bus, lx, zz, r); }
      const free = STREET_LANES.filter(l => !ls.includes(l) && !(onc && l === -3));
      if (free.length) addSimit(pick(free), FLY_Y, z - 7, false);
      z -= Math.max(rand(14, 20) - Math.min(d, 2) * 1.5, buses ? BUS.len / (1 - r) + 9 : 0); // otobüslü sıradan sonra: martının gözündeki otobüs boyu + pay
    }
    if (onc) { const zo = z0 - rand(len * 0.35, len * 0.7); if (busOk(u, -3, zo, -0.6)) addCar(u, true, -3, zo, -0.6); }
  },
  crossing(u, z0, len, d) { // Shibuya: kalabalık geçidin iki yanından karşıya yürür (martının altında kalır), önünde ışıkta bekleyen taksiler
    const zc = z0 - 28, zb = new THREE.Mesh(zebraGeo(), vcMat); zb.position.set(0, NEON_Y, zc + 4); u.obj.add(zb);
    const ls = [...STREET_LANES].sort(() => Math.random() - 0.5);
    addCar(u, false, ls[0], zc + 13, 0); addCar(u, false, ls[1], zc + 14, 0);
    if (d > 0.8 && Math.random() < 0.5 && busOk(u, ls[2], zc + 15, 0)) addCar(u, true, ls[2], zc + 15, 0); // bekleyen otobüs
    for (const [dir, dz] of [[1, 1.8], [-1, -1.8]]) {
      const m = new THREE.Mesh(crowdGeo(16), vcMat); m.castShadow = true; u.obj.add(m);
      zoneCrowds.push({ mesh: m, zc: zc + dz, x0: dir > 0 ? -18 : 3, dir }); m.position.set(dir > 0 ? -18 : 3, NEON_Y, zc + dz);
    }
    for (let i = 0; i < 7; i++) addSimit(Math.sin(i * 0.9) * 2.4, FLY_Y, zc + 8 - i * 4, false);
  },
  signs(u, z0, len, d) { // kenarlardan şeride sarkan tabelalar: biri sağda biri solda, simitler boş yarıda yılan gibi
    let z = z0 - 10, side = pick([-1, 1]);
    while (z > z0 - len + 8) {
      const m = new THREE.Mesh(hangSignGeo((Math.random() * 4) | 0), neonMat);
      m.position.set(side * HANG.x, FLY_Y + 0.6, z); if (side < 0) m.rotation.y = Math.PI; u.obj.add(m);
      obstacles.push({ x: side * HANG.x, z, hw: HANG.hw, hd: 0.3, top: FLY_Y + 0.6 + HANG.hh, kind: 'tabelaya', passed: false });
      addSimit(-side * 2.3, FLY_Y, z, !!goldRoll(0.035));
      const gap = rowGap(rand(12, 16) - Math.min(d, 2) * 0.8);
      addSimit(-side * 0.8, FLY_Y, z - gap / 2, false);
      side = Math.random() < 0.7 ? -side : side; z -= gap;
    }
  },
};
// ── Japonya yolculuk olayları: her uzun bölgede kendine özgü bir oynanış (Arda, 16 Aralık: "8 uzun yolun hepsinde mekanik aynı").
// Hepsi martının konumuna bağlı (saat yok): engel kutusu martının vardığı yerde durur, geçilebilirlik testi o anı görür. Hareket yalnız ipucu.
// Simit az: sırada tek simit, altın yok (Arda: "simite boğmayalım")
function zPick(u, z0, kinds, ev) { // olay girişten ~150 birim sonra bir kez mutlaka gelir, sonra ara sıra (art arda iki kez değil)
  const into = u.z0 - z0;
  if (!u.evN && into > 150) { u.evN = 1; return ev; }
  if (u.evN && u.last !== ev && into > 500 && Math.random() < 0.22) { u.evN++; return ev; }
  return pick(kinds.filter(k => k !== u.last));
}
const evShadowMat = new THREE.MeshBasicMaterial({ color: 0x0a1020, transparent: true, opacity: 0.3, depthWrite: false }), evShadowGeo = new THREE.CircleGeometry(1.3, 16);
const lampRedMat = new THREE.MeshBasicMaterial({ color: 0xff3a24, toneMapped: false }), lampGeo = new THREE.SphereGeometry(0.3, 8, 6); // tünel karanlığında da parlak
// Sapporo kayak: rampadan atlayan kayakçı yukarıdan iner; gölgesi önceden pistte büyür (nereye ineceği belli), martı vardığında tam martı boyundadır
function lander(u, x, zm) {
  const m = new THREE.Mesh(jumperGeo((Math.random() * 5) | 0), vcMat); m.scale.setScalar(2); m.rotation.x = -0.25; m.position.set(x, FLY_Y + 9, zm); m.castShadow = true; u.obj.add(m); // iri: uzaktan seçilsin
  const sh = new THREE.Mesh(evShadowGeo, evShadowMat); sh.rotation.x = -Math.PI / 2; sh.position.set(x, SKI_Y + 0.06, zm); sh.scale.setScalar(0.4); u.obj.add(sh);
  obstacles.push({ x, z: zm, hw: 0.95, hd: 1.6, top: FLY_Y + 1.0, kind: 'kayakçıya', passed: false });
  zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => { const a = gz - zm; m.position.y = Math.max(SKI_Y + 0.2, FLY_Y - 0.75 + (a > 0 ? a * 0.1 : a * 0.2)); sh.scale.setScalar(clamp(1.3 - a / 70, 0.4, 1.3)); } });
}
// Sapporo kar festivali: dev kartopu karşıdan yuvarlanır (yan şeritte); öbür yan boş
function snowball(u, x, zm, r) {
  const m = new THREE.Mesh(snowballGeo(), vcMat); m.position.set(x, SNOW_Y + SNOWBALL.r, zm); m.castShadow = true; u.obj.add(m);
  const c = { mesh: m, zm, r, o: { x, z: zm, hw: 1.75, hd: 1.75, top: FLY_Y + 1, kind: 'kartopuna', passed: false, r }, s: null };
  obstacles.push(c.o); zoneCars.push(c);
  zAnims.push({ z0: zm + 140, z1: zm - 30, tick: () => { m.rotation.x = (m.position.z - zm) / SNOWBALL.r; } });
}
// Tokyo: festival ejderhası kendi yanından caddeye girer, martı varmadan yerine oturur (öbür yan boş)
function dragon(u, side, zm) {
  const xf = side * 2.4, m = new THREE.Mesh(dragonGeo(), vcMat); m.rotation.y = side > 0 ? Math.PI : 0; m.position.set(xf + side * 14, NEON_Y, zm); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x: side * 1.8, z: zm, hw: 2.7, hd: 0.7, top: FLY_Y + 1.2, kind: 'ejderhaya', passed: false });
  zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => { const e = clamp((gz - zm - 16) / 45, 0, 1); m.position.x = xf + side * 14 * e * e; m.position.y = NEON_Y + Math.sin(t * 4 + zm) * 0.08; } });
}
// Tokyo Shinkansen: tünelde ışık söner, yalnız sinyal kutularının kırmızı lambası görünür
function signal(u, x, z) {
  const m = new THREE.Mesh(signalBoxGeo(), vcMat); m.position.set(x, FLY_Y, z); u.obj.add(m);
  const l = new THREE.Mesh(lampGeo, lampRedMat); l.position.set(x, FLY_Y + 0.25, z + 0.32); u.obj.add(l);
  obstacles.push({ x, z, hw: SIGNAL.r, hd: 0.4, top: FLY_Y + 0.8, kind: 'sinyal kutusuna', passed: false });
}
// Kyoto: küçük torii zinciri (isteğe bağlı): hepsinin içinden geçene puan (simit değil)
function miniTorii(u, x, z) {
  const m = new THREE.Mesh(miniToriiGeo(), vcMat); m.position.set(x, TORII_Y, z); m.castShadow = true; u.obj.add(m);
  for (const s of [-1, 1]) { const px = x + s * (MINI_TORII.in + MINI_TORII.r); if (Math.abs(px) < EDGE + 0.8) obstacles.push({ x: px, z, hw: MINI_TORII.r, hd: MINI_TORII.r, top: 99, kind: 'kapı direğine', passed: false }); }
}
// Osaka sushi: dev soya şişesi bandın kenarından devrilir, bandın bir yarısını kapatır
function bottle(u, side, zm) {
  const bx = side * (BELT_HW + 1.2), m = new THREE.Mesh(bottleGeo(), vcMat); m.position.set(bx, SUSHI_Y, zm); m.castShadow = true; u.obj.add(m);
  obstacles.push({ x: bx - side * BOTTLE.len / 2, z: zm, hw: BOTTLE.len / 2, hd: BOTTLE.r, top: SUSHI_Y + 2 * BOTTLE.r + 0.3, kind: 'soya şişesine', passed: false });
  let thud = false;
  zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => { const e = 1 - clamp((gz - zm - 18) / 40, 0, 1), f = e * e; m.rotation.z = side * f * Math.PI / 2; m.position.y = SUSHI_Y + BOTTLE.r * f; if (f > 0.99 && !thud) { thud = true; if (state === 'play') sfx.splash(); } } });
}
// Osaka Dotonbori: kanaldan su fışkırır; köpük halkası önceden yerini gösterir
function geyser(u, x, zm) {
  const f = new THREE.Mesh(foamGeo(), vcMat); f.position.set(x, CANAL_Y + 0.02, zm); u.obj.add(f);
  const c = new THREE.Mesh(geyserGeo(), vcMat); c.position.set(x, CANAL_Y, zm); c.scale.y = 0.05; u.obj.add(c);
  obstacles.push({ x, z: zm, hw: GEYSER.r, hd: GEYSER.r, top: FLY_Y + 1.5, kind: 'su sütununa', passed: false });
  const H = FLY_Y + 2.2 - CANAL_Y;
  zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => {
    const e = clamp(1 - (gz - zm - 14) / 26, 0, 1); c.scale.y = 0.05 + H * (1 - (1 - e) * (1 - e)) + Math.sin(t * 14 + zm) * 0.18 * e; f.scale.setScalar(1 + Math.sin(t * 9 + zm) * 0.08);
    if (e > 0.5 && Math.random() < dt * 14) steam(x + rand(-0.5, 0.5), CANAL_Y + c.scale.y, zm + rand(-0.5, 0.5), rand(-1.5, 1.5), rand(1, 3), rand(-1, 1), rand(0.12, 0.2), rand(0.4, 0.8), 0xe8f8ff);
  } });
}
Object.assign(skiSegs, {
  landers(u, z0, len, d) { // inen kayakçılar: sırada bir ya da iki, simit boş şeritte
    let z = z0 - 18;
    while (z > z0 - len + 8) {
      const xs = rowLanes(u, OSAKA_X, Math.random() < 0.3 + 0.12 * d);
      for (const x of xs) lander(u, x, z + rand(-1, 1));
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, false);
      z -= rowGap(rand(20, 26) - Math.min(d, 2) * 1.2);
    }
  },
});
Object.assign(snowSegs, {
  snowballs(u, z0, len, d) { // karşıdan yuvarlanan dev kartopları: bir yanda, yan çoğu kez değişir
    let z = z0 - 30, side = pick([-1, 1]), flip = false; const r = -rand(0.5, 0.7);
    while (z > z0 - len + 10) {
      snowball(u, side * 2.6, z, r); addSimit(rollSimX(side, flip), FLY_Y, z, false);
      flip = Math.random() < 0.7; const gap = rowGap((flip ? rand(24, 30) : rand(19, 24)) - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T);
      addSimit(0, FLY_Y, z - gap / 2, false); z -= gap; if (flip) side = -side;
    }
  },
});
Object.assign(neonSegs, {
  dragon(u, z0, len, d) { // festival ejderhaları: her biri bir yarıyı kapatır, öbür yarıda simit
    let z = z0 - 24, side = pick([-1, 1]);
    while (z > z0 - len + 10) {
      dragon(u, side, z); addSimit(-side * 2.6, FLY_Y, z, false);
      const flip = Math.random() < 0.65; z -= rowGap((flip ? rand(28, 34) : rand(22, 26)) - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T); if (flip) side = -side;
    }
  },
});
Object.assign(shinkSegs, {
  blackout(u, z0, len, d) { // ışığı sönen tünel: yalnız sinyal lambaları yanar
    const tm = new THREE.Mesh(tunnelGeo(len), vcMat); tm.position.set(0, SHINK_Y, z0); u.obj.add(tm);
    const p = new THREE.Mesh(portalGeo('tunnel'), vcMat); p.position.set(0, SHINK_Y, z0); u.obj.add(p);
    u.tunnels.push([z0, z0 - len]); (u.dark ||= []).push([z0 - 12, z0 - len]);
    let z = z0 - 22;
    while (z > z0 - len + 10) {
      const xs = rowLanes(u, LANTERN_X, Math.random() < 0.3 + 0.1 * d);
      for (const x of xs) signal(u, x, z + rand(-0.5, 0.5));
      addSimit(pick(LANTERN_X.filter(x => !xs.includes(x))), FLY_Y, z, false);
      z -= rowGap(rand(17, 22) - Math.min(d, 2) * 1.2);
    }
  },
});
Object.assign(toriiSegs, {
  chain(u, z0, len, d) { // küçük torii zinciri: kapılar yılan gibi kıvrılır, her kapının içinde bir simit; hepsinden geçene puan
    const ph = rand(0, 6), gates = []; let z = z0 - 12, i = 0;
    while (z > z0 - len + 8) { const x = Math.sin(i * 1.2 + ph) * 2.0; miniTorii(u, x, z); addSimit(x, FLY_Y, z, false); gates.push({ x, z, seen: false }); z -= rowGap(rand(14, 18)); i++; }
    let miss = false, done = false;
    zAnims.push({ z0, z1: z0 - len, tick: (dt, gz) => {
      if (done || state !== 'play') return;
      for (const g of gates) if (!g.seen && gz < g.z - 0.3) { g.seen = true; if (Math.abs(gull.position.x - g.x) < MINI_TORII.in) { sfx.chime(); sparkle(tmp2.set(g.x, FLY_Y + 1, g.z), 8, 0xffd23f, 3, 0.4); } else miss = true; }
      if (gates.every(g => g.seen)) { done = true; if (!miss) { points += 30 * mult(); sfx.power(); vibrate(18); flashScore('dolph'); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 18, 0xff5a4a, 4, 0.6); } }
    } });
  },
});
Object.assign(bambuSegs, {
  gust(u, z0, len, d) { // rüzgâr: yapraklar bir yandan akar, martı o yana itilir; öbekler ortada ya da rüzgâraltı kenarda (rüzgâr üstü kenara zor varılır, oraya bel bağlanmaz)
    const dir = pick([-1, 1]), P = MOBILE ? 1.2 : 1.6, zs = z0 - 8, ze = z0 - len + 8;
    let z = z0 - 30, mid = Math.random() < 0.5;
    while (z > z0 - len + 12) {
      const x = mid ? 0 : dir * 3; clump(u, x, z + rand(-0.5, 0.5));
      addSimit(mid ? dir * 3 : 0, FLY_Y, z, false);
      mid = !mid; z -= rowGap(rand(18, 23) - Math.min(d, 2) * 1.2, 0.62);
    }
    zAnims.push({ z0, z1: z0 - len, tick: (dt, gz) => {
      const k = clamp((zs - gz) / 16, 0, 1) * clamp((gz - ze) / 16, 0, 1); if (k <= 0) return;
      egPull += dir * P * k;
      if (Math.random() < dt * 30 * k) steam(-dir * rand(5, 10), rand(3, 9), gz - rand(4, 36), dir * rand(6, 9), -rand(0.2, 0.6), 0, rand(0.1, 0.16), rand(1.4, 2.2), pick(BAMBU_LEAVES));
    } });
  },
});
Object.assign(sushiSegs, {
  bottles(u, z0, len, d) { // devrilen soya şişeleri: bir yandan bandın yarısına yatar, simit öbür yanda
    let z = z0 - 18, side = pick([-1, 1]);
    while (z > z0 - len + 8) {
      bottle(u, side, z); addSimit(-side * 2.6, FLY_Y, z, false);
      const flip = Math.random() < 0.7; z -= rowGap((flip ? rand(22, 27) : rand(17, 21)) - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T); if (flip) side = -side;
    }
  },
});
Object.assign(dotSegs, {
  geysers(u, z0, len, d) { // fışkıran su sütunları: sırada bir ya da iki, köpük halkası yerini önceden gösterir
    let z = z0 - 16;
    while (z > z0 - len + 8) {
      const xs = rowLanes(u, OSAKA_X, Math.random() < 0.3 + 0.12 * d);
      for (const x of xs) geyser(u, x, z);
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, false);
      z -= rowGap(rand(17, 22) - Math.min(d, 2) * 1.2);
    }
  },
});
// ── Diğer ülkelerin yolculuk olayları (Arda, 16 Aralık: "başla go"): Japonya kalıbı, 8 ortak mekanik, her bölgede kendi maketi (events.js).
// Engel kutusu martının vardığı yerde durur, hareket yalnız ipucu. Simit az, ödül puan.
const evGY = u => ZONE_KINDS[u.kind].groundY;
const evLampMats = new Map(), evLampMat = c => { if (!evLampMats.has(c)) evLampMats.set(c, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); return evLampMats.get(c); };
function evLight(u, gz, l) { for (const [a, b, lv] of u.dk || []) if (gz < a && gz > b) return Math.min(l, lv); return l; }
const evMesh = (u, geo, x, y, z) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, y, z); m.castShadow = true; u.obj.add(m); return m; };
// Yuvarlanan engel, önündeki şeridi süpürür (clearBusSims o şeritteki simitleri kaldırır). Yan değişince boş şerit az önce süpürülen şerittir: kenara konan simit
// siliniyordu, martı bütün yolu aç geçiyordu (23 Aralık, Arda: Sapporo). O sırada simit ortaya yakın durur: süpürülmez, boş şeritten yetişilir
const rollSimX = (side, flip) => -side * (flip ? 0.4 : 2.6);
const EVR = {
  lander(u, z0, len, d, c) { // yukarıdan iner: gölgesi önceden büyür; sırada bir ya da iki, simit boş şeritte
    const gy = evGY(u); let z = z0 - 18;
    while (z > z0 - len + 8) {
      const xs = rowLanes(u, OSAKA_X, Math.random() < 0.3 + 0.12 * d);
      for (const x of xs) {
        const zm = z + rand(-1, 1), m = evMesh(u, EV.landerGeo(c.geo), x, FLY_Y + 9, zm); m.rotation.y = rand(-0.4, 0.4); m.scale.setScalar(1.5); // iri: uzaktan seçilsin
        const sh = new THREE.Mesh(evShadowGeo, evShadowMat); sh.rotation.x = -Math.PI / 2; sh.position.set(x, gy + 0.06, zm); sh.scale.setScalar(0.4); u.obj.add(sh);
        obstacles.push({ x, z: zm, hw: EV.LANDER.hw, hd: 1.0, top: FLY_Y + 1.1, kind: c.label, passed: false }); let thud = false;
        zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => { const a = gz - zm; m.position.y = Math.max(gy, FLY_Y - 0.75 + (a > 0 ? a * 0.1 : a * 0.2)); sh.scale.setScalar(clamp(1.3 - a / 70, 0.4, 1.3)); if (c.spin) m.rotation.y += dt * c.spin; if (!thud && m.position.y <= gy + 0.01) { thud = true; if (c.splash && state === 'play' && a > -40) sfx.splash(); } } });
      }
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, false);
      z -= rowGap(rand(20, 26) - Math.min(d, 2) * 1.2);
    }
  },
  roller(u, z0, len, d, c) { // karşıdan yuvarlanan (ya da gelen araç): bir yanda, yan çoğu kez değişir
    const gy = evGY(u), veh = c.veh, L = veh ? EV.VEH[c.geo].len : 0; let z = z0 - 30, side = pick([-1, 1]), flip = false; const r = -rand(0.5, 0.7);
    while (z > z0 - len + 10) {
      const x = side * 2.6, m = evMesh(u, veh ? EV.vehicleGeo(c.geo) : EV.rollerGeo(c.geo), x, veh ? gy : gy + EV.ROLL.r, z); if (veh) m.scale.y = 1.2;
      const o = veh ? { x, z, hw: EV.VEH.w / 2, hd: L / 2, top: FLY_Y + 1, kind: c.label, passed: false, r } : { x, z, hw: c.hw || 1.75, hd: 1.75, top: FLY_Y + 1, kind: c.label, passed: false, r };
      obstacles.push(o); zoneCars.push({ mesh: m, zm: z, r, o, s: null, horn: !!veh });
      if (!veh) { const zm = z; zAnims.push({ z0: zm + 140, z1: zm - 30, tick: () => { m.rotation.x = (m.position.z - zm) / EV.ROLL.r; } }); }
      addSimit(rollSimX(side, flip), FLY_Y, z, false);
      flip = Math.random() < 0.7; const gap = rowGap((flip ? rand(24, 30) : rand(19, 24)) + L * 0.5 - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T);
      addSimit(0, FLY_Y, z - gap / 2, false); z -= gap; if (flip) side = -side;
    }
  },
  half(u, z0, len, d, c) { // yolun yarısını kapatır: yukarıdan iner (kepenk, kilim, parmaklık) ya da yandan girer (sürü); öbür yarıda simit
    const gy = evGY(u); let z = z0 - 24, side = pick([-1, 1]);
    while (z > z0 - len + 10) {
      const xf = side * 2.4, zm = z, sd = side, m = evMesh(u, EV.halfGeo(c.geo), xf, gy, zm);
      obstacles.push({ x: side * 1.8, z: zm, hw: 2.7, hd: 0.7, top: c.drop ? 99 : FLY_Y + 1.2, kind: c.label, passed: false }); let thud = false;
      zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => {
        const e = clamp((gz - zm - 16) / 45, 0, 1);
        if (c.drop) { m.position.y = gy + 10 * e * e; if (!thud && e <= 0) { thud = true; if (state === 'play' && gz - zm > -10) sfx.splash(); } }
        else { m.position.x = xf + sd * 14 * e * e; m.position.y = gy + Math.sin(t * 5 + zm) * 0.15; }
      } });
      addSimit(-side * 2.6, FLY_Y, z, false);
      const flip = Math.random() < 0.65, gap = rowGap((flip ? rand(28, 34) : rand(22, 26)) - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T);
      addSimit(flip ? 0 : -side * 2.6, FLY_Y, z - gap / 2, false); z -= gap; if (flip) side = -side; // sıralar seyrek: arada bir simit olmasa çubuk daha hızlı bitiyordu
    }
  },
  topple(u, z0, len, d, c) { // kenardan devrilir, yolun bir yarısına yatar; simit öbür yanda
    const gy = evGY(u), T = EV.TOPPLE; let z = z0 - 18, side = pick([-1, 1]);
    while (z > z0 - len + 8) {
      const bx = side * 5.8, sd = side, zm = z, m = evMesh(u, EV.toppleGeo(c.geo), bx, gy, zm); m.rotation.y = rand(-0.3, 0.3);
      obstacles.push({ x: bx - side * T.len / 2, z: zm, hw: T.len / 2, hd: T.r, top: gy + 2 * T.r + 0.3, kind: c.label, passed: false }); let thud = false;
      zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => { const e = 1 - clamp((gz - zm - 18) / 40, 0, 1), f = e * e; m.rotation.z = sd * f * Math.PI / 2; m.position.y = gy + T.r * f; if (f > 0.99 && !thud) { thud = true; if (state === 'play') sfx.splash(); } } });
      addSimit(-side * 2.6, FLY_Y, z, false);
      const flip = Math.random() < 0.7; z -= rowGap((flip ? rand(22, 27) : rand(17, 21)) - Math.min(d, 2) * 1.2, flip ? 0.62 : ROW_T); if (flip) side = -side;
    }
  },
  spout(u, z0, len, d, c) { // yerden fışkırır (su, kum) ya da yükselir (heykel, timsah); zemindeki halka yerini önceden gösterir
    const gy = evGY(u); let z = z0 - 16;
    while (z > z0 - len + 8) {
      const xs = rowLanes(u, OSAKA_X, Math.random() < 0.3 + 0.12 * d);
      for (const x of xs) {
        const zm = z; evMesh(u, EV.ringGeo(c.ring || c.geo), x, gy + 0.02, zm).castShadow = false;
        if (c.pop) {
          const m = evMesh(u, EV.popGeo(c.geo), x, gy - EV.POP.h, zm); m.rotation.y = rand(-0.3, 0.3);
          obstacles.push({ x, z: zm, hw: EV.POP.r, hd: EV.POP.r, top: FLY_Y + 1.2, kind: c.label, passed: false });
          zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => { const e = clamp(1 - (gz - zm - 14) / 26, 0, 1); m.position.y = gy - EV.POP.h * (1 - e) * (1 - e) + (e >= 1 ? Math.sin(t * 6 + zm) * 0.06 : 0); } });
        } else {
          const m = evMesh(u, EV.spoutGeo(c.geo), x, gy, zm); m.scale.y = 0.05; m.castShadow = false; const H = FLY_Y + 2.2 - gy;
          obstacles.push({ x, z: zm, hw: EV.SPOUT.r, hd: EV.SPOUT.r, top: FLY_Y + 1.5, kind: c.label, passed: false });
          zAnims.push({ z0: zm + 100, z1: zm - 30, tick: (dt, gz) => {
            const e = clamp(1 - (gz - zm - 14) / 26, 0, 1); m.scale.y = 0.05 + H * (1 - (1 - e) * (1 - e)) + Math.sin(t * 14 + zm) * 0.18 * e;
            if (e > 0.5 && Math.random() < dt * 14) steam(x + rand(-0.5, 0.5), gy + m.scale.y, zm + rand(-0.5, 0.5), rand(-1.5, 1.5), rand(1, 3), rand(-1, 1), rand(0.12, 0.2), rand(0.4, 0.8), c.col);
          } });
        }
      }
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, false);
      z -= rowGap(rand(17, 22) - Math.min(d, 2) * 1.2);
    }
  },
  dark(u, z0, len, d, c) { // ışık söner: yalnız direklerin lambası görünür; sırada bir ya da iki direk
    const gy = evGY(u), lm = evLampMat(c.lamp); (u.dk ||= []).push([z0 - 12, z0 - len, c.lv]);
    let z = z0 - 22;
    while (z > z0 - len + 10) {
      const xs = rowLanes(u, OSAKA_X, Math.random() < 0.3 + 0.1 * d);
      for (const x of xs) {
        const zz = z + rand(-0.5, 0.5); evMesh(u, EV.postGeo(c.geo), x, gy, zz).rotation.y = rand(-0.3, 0.3);
        const l = new THREE.Mesh(lampGeo, lm); l.position.set(x, FLY_Y + 0.3, zz + EV.DARKP.r + 0.1); u.obj.add(l);
        obstacles.push({ x, z: zz, hw: EV.DARKP.r, hd: EV.DARKP.r, top: 99, kind: c.label, passed: false });
      }
      addSimit(pick(OSAKA_X.filter(x => !xs.includes(x))), FLY_Y, z, false);
      z -= rowGap(rand(17, 22) - Math.min(d, 2) * 1.2);
    }
    if (c.fx) zAnims.push({ z0, z1: z0 - len, tick: (dt, gz) => c.fx(dt, gz, gy, clamp((z0 - 12 - gz) / 10, 0, 1) * clamp((gz - z0 + len) / 10, 0, 1)) });
  },
  chain(u, z0, len, d, c) { // kapı zinciri (isteğe bağlı): kapılar kıvrılır, her kapıda bir simit; hepsinden geçene puan
    const gy = evGY(u), G = EV.GATE, ph = rand(0, 6), gates = []; let z = z0 - 12, i = 0;
    while (z > z0 - len + 8) {
      const x = Math.sin(i * 1.2 + ph) * 2.0; evMesh(u, EV.gateGeo(c.geo), x, gy, z);
      for (const s of [-1, 1]) { const px = x + s * (G.in + G.r); if (Math.abs(px) < EDGE + 0.8) obstacles.push({ x: px, z, hw: G.r, hd: G.r, top: 99, kind: 'kapı direğine', passed: false }); }
      addSimit(x, FLY_Y, z, false); gates.push({ x, z, seen: false }); z -= rowGap(rand(14, 18)); i++;
    }
    let miss = false, done = false;
    zAnims.push({ z0, z1: z0 - len, tick: (dt, gz) => {
      if (done || state !== 'play') return;
      for (const g of gates) if (!g.seen && gz < g.z - 0.3) { g.seen = true; if (Math.abs(gull.position.x - g.x) < G.in) { sfx.chime(); sparkle(tmp2.set(g.x, FLY_Y + 1, g.z), 8, c.col, 3, 0.4); } else miss = true; }
      if (gates.every(g => g.seen)) { done = true; if (!miss) { points += 30 * mult(); sfx.power(); vibrate(18); flashScore('dolph'); sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 18, c.col, 4, 0.6); } }
    } });
  },
  gust(u, z0, len, d, c) { // yan rüzgâr: martı bir yana itilir; direkler ortada ya da rüzgâraltı kenarda
    const gy = evGY(u), dir = pick([-1, 1]), P = MOBILE ? 1.2 : 1.6, zs = z0 - 8, ze = z0 - len + 8;
    let z = z0 - 30, mid = Math.random() < 0.5;
    while (z > z0 - len + 12) {
      const x = mid ? 0 : dir * 3; zPost(u, EV.gustPostGeo(c.geo), x, gy, z + rand(-0.5, 0.5), EV.GUSTP.r, EV.GUSTP.h, c.label);
      addSimit(mid ? dir * 3 : 0, FLY_Y, z, false);
      mid = !mid; z -= rowGap(rand(18, 23) - Math.min(d, 2) * 1.2, 0.62);
    }
    zAnims.push({ z0, z1: z0 - len, tick: (dt, gz) => {
      const k = clamp((zs - gz) / 16, 0, 1) * clamp((gz - ze) / 16, 0, 1); if (k <= 0) return;
      egPull += dir * P * k;
      if (Math.random() < dt * 30 * k) steam(-dir * rand(5, 10), gy + rand(2, 8), gz - rand(4, 36), dir * rand(6, 9), -rand(0.2, 0.6), 0, rand(0.1, 0.16), rand(1.4, 2.2), pick(c.cols));
    } });
  },
};
const rainFx = (dt, gz, gy, k) => { if (Math.random() < dt * 60 * k) steam(rand(-7, 7), gy + rand(6, 9), gz - rand(2, 30), 0, -rand(7, 10), 0, rand(0.05, 0.08), rand(0.6, 0.9), 0xbfd8ff); };
const mistFx = (dt, gz, gy, k) => { if (Math.random() < dt * 14 * k) steam(pick([-1, 1]) * rand(3, 8), gy + rand(1, 6), gz - rand(10, 34), rand(-0.4, 0.4), rand(0, 0.3), 0, rand(0.2, 0.35), rand(1.5, 2.4), 0xdde4ea); };
const inkFx = (dt, gz, gy, k) => { if (Math.random() < dt * 10 * k) steam(pick([-1, 1]) * rand(4, 8), gy + rand(1, 7), gz - rand(10, 34), rand(-0.3, 0.3), rand(-0.2, 0.2), 0, rand(0.25, 0.45), rand(1.2, 2), 0x2a2a58); };
const flashFx = (dt, gz, gy, k) => { if (k > 0 && Math.random() < dt * 3 * k) sparkle(tmp2.set(pick([-1, 1]) * rand(5, 9), gy + rand(3, 7), gz - rand(10, 30)), 10, 0xffffff, 3, 0.25); };
// bölge → [parça nesnesi, olay]. need: yer yetmezse olay gelmez (egSeg/zPick)
const EV_ZONES = {
  canal: [canalSegs, { t: 'lander', geo: 'cocuk', label: 'çocuğa', splash: true }], piazza: [piazzaSegs, { t: 'chain', geo: 'bayrak', col: 0x3ab06a }],
  pizza: [vicoSegs, { t: 'roller', geo: 'peynir', label: 'peynir tekerine' }], limoni: [groveSegs, { t: 'gust', geo: 'limon', label: 'limon kasalarına', cols: [0xf4e04a, 0x7ab83a, 0xffffff] }],
  via: [viaSegs, { t: 'topple', geo: 'sutun', label: 'sütuna' }], arena: [arenaSegs, { t: 'spout', pop: true, geo: 'aslan', ring: 'kapak', label: 'aslan heykeline' }],
  borgo: [borgoSegs, { t: 'lander', geo: 'kaya', label: 'kayaya', spin: 1.5 }], uliveto: [uliSegs, { t: 'chain', geo: 'ag', col: 0x8aa83a }],
  kutup: [kutSegs, { t: 'topple', geo: 'kitap', label: 'kitaplara' }], batik: [batSegs, { t: 'dark', geo: 'mercan', label: 'mercana', lamp: 0x6effd0, lv: 0.3, fx: inkFx }],
  carsi: [carSegs, { t: 'half', geo: 'kepenk', drop: true, label: 'kepenge' }], piramit: [colSegs, { t: 'gust', geo: 'kaya', label: 'kayaya', cols: [0xe8c890, 0xd4b070, 0xf4e0b0] }],
  karnak: [karSegs, { t: 'spout', geo: 'kum', label: 'kum sütununa', col: 0xe8d0a0 }], vadi: [vadSegs, { t: 'lander', geo: 'tas', label: 'taşa' }],
  abu: [abuSegs, { t: 'chain', geo: 'gunes', col: 0xffc83a }], nubya: [nubSegs, { t: 'half', geo: 'kilim', drop: true, label: 'kilime' }],
  samba: [samSegs, { t: 'chain', geo: 'samba', col: 0xf04aa8 }], stad: [stdSegs, { t: 'roller', geo: 'top', label: 'topa' }],
  orman: [ormSegs, { t: 'dark', geo: 'agac', label: 'ağaca', lamp: 0xd8ff5a, lv: 0.35, fx: rainFx }], opera: [oprSegs, { t: 'lander', geo: 'avize', label: 'avizeye', spin: 0.8 }],
  kelebek: [kelSegs, { t: 'half', geo: 'kelebek', label: 'kelebeklere' }], selale: [selSegs, { t: 'gust', geo: 'yosun', label: 'kayaya', cols: [0xe8f8ff, 0xbfe8ff, 0xffffff] }],
  yokus: [pelSegs, { t: 'topple', geo: 'kova', label: 'boya kovalarına' }], asansor: [asnSegs, { t: 'spout', geo: 'su', label: 'su sütununa', col: 0xe8f8ff }],
  cadde: [cadSegs, { t: 'dark', geo: 'isik', label: 'trafik lambasına', lamp: 0xff3a24, lv: 0.22 }], santiye: [sanSegs, { t: 'lander', geo: 'kiris', label: 'kirişe' }],
  caz: [cazSegs, { t: 'chain', geo: 'semsiye', col: 0xf2c23a }], bataklik: [baySegs, { t: 'spout', pop: true, geo: 'timsah', ring: 'dalga', label: 'timsaha' }],
  kizil: [kizSegs, { t: 'gust', geo: 'duba', label: 'dubaya', cols: [0xffffff, 0xdde8f0, 0xeef4f8] }], tyokus: [tykSegs, { t: 'roller', veh: true, geo: 'tram', label: 'tramvaya' }],
  lavyol: [lavSegs, { t: 'lander', geo: 'volkan', label: 'volkan taşına', spin: 2 }], luau: [luauSegs, { t: 'topple', geo: 'tiki', label: 'tiki totemine' }],
  ressam: [resSegs, { t: 'topple', geo: 'sovale', label: 'şövaleye' }], yaris: [yarSegs, { t: 'roller', geo: 'teker', label: 'tekerleğe', hw: 0.75 }],
  gelgit: [gelSegs, { t: 'gust', geo: 'kazik', label: 'kazığa', cols: [0xffffff, 0xcfefff, 0xe8f8ff] }], surici: [surSegs, { t: 'half', geo: 'parmaklik', drop: true, label: 'parmaklığa' }],
  lavanta: [lavaSegs, { t: 'chain', geo: 'balya', col: 0xa86ae8 }], festival: [fesSegs, { t: 'dark', geo: 'projektor', label: 'projektöre', lamp: 0xfff0c0, lv: 0.25, fx: flashFx }],
  satranc: [satSegs, { t: 'lander', geo: 'at', label: 'at taşına' }], metro: [metSegs, { t: 'roller', veh: true, geo: 'metro', label: 'metroya' }],
  mozaik: [mozSegs, { t: 'spout', geo: 'mozaik', label: 'çeşmeye', col: 0xe8f8ff }], fiesta: [fieSegs, { t: 'lander', geo: 'domates', label: 'domatese', splash: true }],
  noel: [noelSegs, { t: 'topple', geo: 'agac', label: 'Noel ağacına' }], guguk: [gugukSegs, { t: 'dark', geo: 'ladin', label: 'ağaca', lamp: 0xffa040, lv: 0.45, fx: mistFx }],
};
for (const [segs, c] of Object.values(EV_ZONES)) segs.olay = (u, z0, len, d) => EVR[c.t](u, z0, len, d, c);
// ?japanshow (yalnız yerelde): Japonya maketleri uçuşun ilk 300 birimine dizilir, gözle bakmak için (oyun kuralı yok, çarpmaz)
function japanShow() {
  if (QS.get('japanshow') === 'sapporo') { // ?japanshow=sapporo: kar caddesi, kayak pisti, buz heykeli, karlı adacık
    const put = (geo, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    put(snowAveGeo(160), 0, SNOW_Y, -20); put(snowGateGeo(), 0, SNOW_Y, -24);
    for (let i = 0; i < 3; i++) put(snowmanGeo(i), -3 + i * 3, SNOW_Y, -36 - i * 2);
    for (let i = 0; i < 3; i++) put(sledGeo(i), -3 + i * 3, SNOW_Y, -50 - i * 3);
    put(iceWallGeo(3), -6.2, SNOW_Y, -66); put(iceWallGeo(3.5), 1.8, SNOW_Y, -66);
    for (let i = 0; i < 4; i++) put(snowSculptGeo(i), i % 2 ? 23 : -23, SNOW_Y, -40 - i * 30, i % 2 ? Math.PI : 0);
    put(skiHillGeo(160), 0, SKI_Y, -180); put(jumpRampGeo(), -30, SKI_Y, -190);
    for (let i = 0; i < 5; i++) put(jumperGeo(i), -3 + i * 1.5, SKI_Y + JUMPER_Y, -200 - i * 3);
    for (const [x, v] of [[-2.15, 0], [2.15, 0]]) put(flagPoleGeo(v), x, SKI_Y, -220); for (const [x, v] of [[-0.15, 1], [4.15, 1]]) put(flagPoleGeo(v), x, SKI_Y, -236);
    for (let i = 0; i < 3; i++) put(snowPineGeo(i), -3 + i * 3, SKI_Y, -252);
    put(snowIsletGeo(0), 12, 0, -110); put(snowIsletGeo(1), -12, 0, -120);
    return put(iceArchGeo(), 0, 0, -140);
  }
  if (QS.get('japanshow') === 'osaka') { // ?japanshow=osaka: sushi bandı, kanal, yengeç, takoyaki teknesi
    const put = (geo, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    put(beltGeo(160), 0, SUSHI_Y, -20); put(norenGeo(), 0, SUSHI_Y, -24);
    for (let i = 0; i < 4; i++) put(plateGeo(i), -3 + i * 2, SUSHI_Y, -36 - i * 3);
    put(knifeGeo(6), BELT_HW + 1.2, SUSHI_Y, -55, Math.PI); put(wasabiGeo(0), -3, SUSHI_Y, -70); put(wasabiGeo(1), 0, SUSHI_Y, -72);
    put(canalGeo(160), 0, CANAL_Y, -190); put(cruiseGeo(false), 0, CANAL_Y, -200); put(cruiseGeo(true), -3, CANAL_Y, -215, Math.PI);
    put(wireGeo(), 0, FLY_Y, -230); for (let i = 0; i < 3; i++) put(chochinGeo(i), -2.6 + i * 2.6, FLY_Y, -230);
    put(canalBridgeGeo(0), 0, CANAL_Y, -250);
    const crab = put(crabGeo(), 0, 0, -130); for (const s of [1, -1]) { const m = put(crabClawGeo(), s * CRAB_CLAW[0], CRAB_CLAW[1], -130 + CRAB_CLAW[2]); m.scale.x = s; }
    put(takoBoatGeo(), 13.6, 0, -100); for (let i = 0; i < 5; i++) put(takoyakiGeo(), 3 + i, FLY_Y, -100);
    return crab;
  }
  if (QS.get('japanshow') === 'kyoto') { // ?japanshow=kyoto: torii yolu, bambu, geyik
    const put = (geo, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, vcMat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
    put(hillPathGeo(160), 0, 1, -20); put(toriiGeo('grand'), 0, 1, -24); for (let z = -34; z > -70; z -= 4.5) put(toriiGeo('path'), 0, 1, z);
    put(fenceGeo(4), -5.5, 1, -80); put(fenceGeo(3), 2.5, 1, -80); put(stoneLanternGeo(0), -2, 1, -95); put(stoneLanternGeo(1), 2.5, 1, -105);
    put(forestPathGeo(160), 0, 0.5, -190); for (let i = 0; i < 6; i++) { put(bambooWallGeo(i), PATH_HW + 0.5, 0.5, -200 - i * 20); put(bambooWallGeo(5 - i), -PATH_HW - 0.5, 0.5, -200 - i * 20, Math.PI); }
    put(bambooClumpGeo(0), -2, 0.5, -215); put(bambooPoleGeo(7), -PATH_HW, 0.5, -235); put(rickshawGeo(), 2, 0.5, -250);
    for (let i = 0; i < 3; i++) { put(deerGeo(), -3 + i * 3, 0.1, -140); const h = put(deerHeadGeo(), -3 + i * 3, 0.1 + DEER_NECK.y, -140 + DEER_NECK.z); h.rotation.x = i * 0.4; }
    return;
  }
  const J = { taxiGeo, busGeo, neonBlockGeo, neonSignGeo, crowdGeo, shinkansenGeo, railBedGeo, catenaryGeo, tunnelGeo, portalGeo, seaWallGeo }, put = (geo, x, y, z, ry = 0, mat = vcMat) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); };
  [0, 1, 2, 3].forEach(i => put(J.taxiGeo(i), -3 + i * 2, 0.6, -30)); put(J.busGeo(), 4, 0.6, -45);
  for (let i = 0; i < 3; i++) { put(J.neonBlockGeo(i), 20, 0, -40 - i * 22); put(J.neonSignGeo(i), 20, 0, -40 - i * 22, 0, neonMat); put(J.neonBlockGeo(i + 3), -20, 0, -40 - i * 22, Math.PI); put(J.neonSignGeo(i + 3), -20, 0, -40 - i * 22, Math.PI, neonMat); }
  put(J.portalGeo('neon'), 0, 0.6, -20); put(J.crowdGeo(16), -7, 0.6, -60);
  put(J.seaWallGeo(160), 0, 1.2, -120); put(J.railBedGeo(160), 0, 1.2, -120); put(J.catenaryGeo(), 0, 1.2, -140);
  put(J.shinkansenGeo(4), -2, 1.2, -170); put(J.shinkansenGeo(8), 2, 1.2, -200, Math.PI);
  put(J.portalGeo('tunnel'), 0, 1.2, -290); put(J.tunnelGeo(120), 0, 1.2, -290);
}
let zones = [], zoneN = 0, zoneRepZ = -Infinity, zoneHere = null, zoneLight = 1, turnLog = [];
// yolculuğun kendi sisi (K.fog: [renk, yakın, uzak]): girince sahnenin sisi ona döner, çıkınca havanın sisine geri gelir
let fogK = 0, fog0 = null, fogZ = null; const _fogC = new THREE.Color(), _fogW = new THREE.Color();
const fogMine = () => fog0 && scene.fog.color.equals(_fogW); // sisi en son biz mi yazdık (hava değiştiyse applyWeather yeni sisi koymuştur: taban o olur)
function zoneFogTick(dt) {
  const f = zoneHere && ZONE_KINDS[zoneHere.kind].fog; if (f) fogZ = f;
  if (!f && !fogK) return;
  if (!fogMine()) fog0 = { c: scene.fog.color.clone(), n: scene.fog.near, f: scene.fog.far };
  fogK = damp(fogK, f ? 1 : 0, 3.5, dt); if (!f && fogK < 0.01) fogK = 0;
  scene.fog.color.copy(fog0.c).lerp(_fogC.setHex(fogZ[0]), fogK); scene.fog.near = fog0.n + (fogZ[1] - fog0.n) * fogK; scene.fog.far = fog0.f + (fogZ[2] - fog0.f) * fogK;
  _fogW.copy(scene.fog.color); if (!fogK) fog0 = null;
}
function zoneFogReset() { if (fogMine()) { scene.fog.color.copy(fog0.c); scene.fog.near = fog0.n; scene.fog.far = fog0.f; } fogK = 0; fog0 = null; diveBub.visible = false; }
const zoneList = () => (ZONE_Q && ZONE_KINDS[ZONE_Q] ? [{ kind: ZONE_Q, m: 150, len: 600 }] : (city.zones || []).filter(d => ZONE_KINDS[d.kind]));
const mkZone = (kind, m, len) => ({ kind, z0: -2 * m, z1: -2 * (m + len), built: false, done: false, obj: null });
function planZones() { // resetWorld: rota baştan planlanır (seedAt('w') altında: günün uçuşunda aynı)
  for (const u of zones) if (u.obj) scene.remove(u.obj);
  const list = zoneList(); zones = list.map(d => mkZone(d.kind, d.m, d.len)); zoneN = 0; zoneHere = null; zoneCars = []; zoneCrowds = [];
  zoneRepZ = list.length ? -2 * (STOPS[STOPS.length - 1].m + rand(1200, 1600)) : -Infinity;
}
function extendZones(limit) { // son iskeleden sonraki tekrarlar, üretimin önünde (virajlar onları görsün)
  const list = zoneList();
  while (list.length && zoneRepZ > limit) {
    seedAt('z', zoneN); const d = list[zoneN++ % list.length], m = -zoneRepZ / 2;
    zones.push(mkZone(d.kind, m, d.len)); zoneRepZ = -2 * (m + d.len + rand(1800, 2600));
  }
}
const zoneAt = z => zones.find(u => z <= u.z0 && z >= u.z1) || null;
const zoneNear = (z, pad) => zones.some(u => z < u.z0 + pad && z > u.z1 - pad);
function buildZone(u) {
  u.built = true; u.obj = ZONE_KINDS[u.kind].ground(u); u.obj.userData.fogCut = true; scene.add(u.obj);
  for (const m of u.obj.children) if (m.geometry === ZONE_BOX && m.material.polygonOffset) m.position.y -= clamp(m.position.y - 0.62, 0, GROUND_DROP);
  const K = ZONE_KINDS[u.kind]; if (K.intro) K.intro(u); else spawnGap(false, 40, true); // giriş: kapının altı yalnız simit
}
// simit taşıyan araç (tabak, kızak, taksi...) martıya doğru kayarken aynı şeritteki engelin içinden geçmesin: önünde engel varsa o kadar yavaşlar
const _cb = new THREE.Box3();
function slowCars(from) {
  for (let i = from; i < zoneCars.length; i++) {
    const c = zoneCars[i]; if (!(c.r > 0) || c.o || c.sims || c.path) continue;
    c.mesh.updateMatrixWorld(true); _cb.setFromObject(c.mesh);
    const hw = (_cb.max.x - _cb.min.x) / 2, hd = (_cb.max.z - _cb.min.z) / 2, x = c.mesh.position.x;
    for (const o of obstacles) if (o.z > c.zm && Math.abs(o.x - x) < o.hw + hw && o.z - o.hd - hd - 0.4 < c.zm + 60 * c.r) c.r = Math.max(0, Math.min(c.r, (o.z - o.hd - hd - 0.4 - c.zm) / 60));
  }
}
// yolculukta açlık payı: tokluk çubuğu simit başına city.hunger / 4 saniye dayanır. Art arda iki simidin arası bundan belirgin uzunsa (kapı, atlı, küp gibi büyük
// oyunların önü) araya simit girer; ortada durur ki doğru yanı ele vermesin, orada engel varsa kenara kayar. Ölçümü: FOOD=1 node tests/passable.cjs
function feedGaps(u) {
  const zs = simits.filter(s => !s.person && s.z < u.z0 && s.z >= genZ && s.z <= (u.fedZ ?? u.z0)).map(s => s.z).sort((a, b) => b - a);
  if (genZ - u.z1 <= 20) zs.push(u.z1); // yolun sonu: çıkıştaki simitlere kadar olan boşluk da sayılır
  let a = u.fedZ ?? u.z0;
  for (const b of zs) {
    const step = genV() * (city.hunger || 8) / 4, n = a - b > step * 1.25 ? Math.ceil((a - b) / step) : 1;
    for (let i = 1; i < n; i++) {
      const z = a + (b - a) * i / n, x = [0, -2, 2].find(x => !movers.some(m => Math.abs(m.z - z) < m.R + 1) && !obstacles.some(o => Math.abs(o.x - x) < o.hw + 0.7 && Math.abs(o.z - z) < o.hd + 1.2));
      if (x !== undefined) addSimit(x, FLY_Y, z, false);
    }
    a = b;
  }
  u.fedZ = a;
}
// üretim: sıradaki bölgeye 130 birimden az kalınca önü düz suyla tam kapıya denk doldurulur, sonra bölge biter bitmez 30 birim sakin su
function zoneStep() {
  const u = zones.find(v => !v.done && v.z1 < genZ); if (!u) return false;
  if (!u.built) {
    const pz = pierI < STOPS.length ? -2 * STOPS[pierI].m + PIER_HALF : -Infinity;
    if (pz > u.z0 || genZ - u.z0 >= 130) return false; // önce iskele, ya da bölge daha uzakta
    if (genZ - u.z0 > 30) { spawnGap(segCount === 0, genZ - u.z0); return true; }
    buildZone(u); return true;
  }
  const left = genZ - u.z1;
  if (left > 20) { const n = zoneCars.length; ZONE_KINDS[u.kind].seg(u, left); slowCars(n); feedGaps(u); clearBusSims(u); return true; }
  u.done = true; genZ = u.z1; spawnGap(false, 30, true); return true;
}
function zoneTick(dt) { // her kare: martının bölgesi ve sahne ışığı (tünel karanlığı; şimşek bununla çarpılır)
  const gz = gull.position.z, was = zoneHere;
  zoneHere = zoneAt(gz);
  if (zoneHere && ZONE_KINDS[zoneHere.kind].tick && state === 'play') ZONE_KINDS[zoneHere.kind].tick(zoneHere, dt, gz); // yolculuğun kendi süsü (yapraklar)
  const cave = (grottos.length && grottaAt(gz + 4)) || (feners.length && fenerAt(gz - 20)); // Mavi Mağara ve deniz feneri gecesi de aynı uniformla kararır
  far.visible = !(zoneHere && ZONE_KINDS[zoneHere.kind].shut && gull.position.z > zoneHere.z1 + 150); // üstü kapalı yolculuk: ufuk çizgisi sisin içinden görünmesin
  zoneFogTick(dt); diveBub.visible = !!zoneHere && zoneHere.kind === 'batik' && state !== 'dead';
  if (diveBub.visible) { diveBub.position.copy(gull.position); diveBub.position.y += 0.1; diveBub.scale.set(1 + Math.sin(t * 5) * 0.03, 1 + Math.cos(t * 5) * 0.03, 1); }
  zoneLight = damp(zoneLight, zoneHere ? evLight(zoneHere, gz, ZONE_KINDS[zoneHere.kind].light(zoneHere, gz)) : cave ? (feners.includes(cave) ? FEN_DARK : GROT_DARK) : 1, 4, dt);
  if (Math.abs(zoneLight - 1) < 0.002 && !zoneHere && !cave) zoneLight = 1;
  if (zoneHere && zoneHere !== was && state === 'play') { // giriş: adı kısa bir an (ilk kez görenin ipucu kartı bunun yerine)
    const K = ZONE_KINDS[zoneHere.kind];
    if (K.title && hintSeen.includes(zoneHere.kind) && performance.now() - arriveAt > 2900) signCard(K.title);
  }
  if (zoneCars.length) {
    for (const c of zoneCars) {
      const z = c.zm + (c.r ? clamp(gz - c.zm, -60, 60) * c.r : 0);
      c.mesh.position.z = z;
      if (c.path) { const px = c.path(z); c.mesh.position.x = px; c.mesh.rotation.y = Math.atan2(c.path(z - 1) - px, 1) * -1; if (c.s && !c.s.taken && !c.s.pulled) { c.s.x = px; c.s.mesh.position.x = px; } } // rayda giden vagon
      if (c.o && Math.abs(gz - c.zm) < 70) c.o.z = z;
      if (c.s && !c.s.taken && !c.s.pulled) { c.s.z = z; c.s.mesh.position.z = z; }
      if (c.sims) for (const q of c.sims) if (!q.s.taken && !q.s.pulled) { q.s.z = z + q.off; q.s.mesh.position.z = q.s.z; }
      if (c.horn && gz - c.zm < 75 && state === 'play') { c.horn = false; sfx.trainHorn(); } // karşıdan gelen tren hareketlenmeden önce düdük
    }
    zoneCars = zoneCars.filter(c => c.zm < gz + 120);
  }
  if (zoneCrowds.length) {
    for (const w of zoneCrowds) w.mesh.position.x = w.x0 + w.dir * (60 - clamp(gz - w.zc, 0, 60)) * 0.17;
    zoneCrowds = zoneCrowds.filter(w => w.zc < gz + 120);
  }
}
function generate(limit) {
  try { generateIn(limit); } finally { Math.random = R0; }
}
// şehir baskısı özel parçada: İzmir/Antalya'da açık suyun yerini özel parçalar aldığı için rakip azalıyordu (8 km'de 81/64/53). Sonraki şehirde özel parçaya da ara sıra
// bir rakip girer (rivalClear simit/gevrek yolunu boş bırakır). Şelale, korsan ve paraşüt ipinde yok: oralar zaten dar kurulu
function spRiv(fn) {
  const z0 = genZ; fn(); const len = z0 - genZ;
  if (len > 40 && difficulty() > 0.6) for (let k = 0; k < 2; k++) if (Math.random() < cityG() * (k ? 0.35 : 0.7)) addRival(z0 - rand(14, len - 10), rand(-3, 3), rand(0.6, 1.4), undefined, z0 - 4);
}
function generateIn(limit) {
  extendZones(limit - 2000); planTurns(limit - 290); planTempo(limit - 200); Math.random = R0; spawnScenery(limit);
  let purgeFrom = obstacles.length;
  const purge = () => { if (obstacles.length > purgeFrom) purgeSimits(obstacles.slice(purgeFrom)); purgeFrom = obstacles.length; };
  while (genZ > limit) {
    purge(); // önceki parçanın engelleri ('continue' ile çıkılan iskele/viraj dalları dahil)
    seedAt('g', genN++);
    if (zoneStep()) continue; // uzun yolculuk: yaklaşırken dolgu, içindeyken kendi parçaları
    if (pierI < STOPS.length) { // sıradaki iskele yaklaştıysa önünü düz suyla tam kapıya denk gelecek şekilde doldur
      const pz = -2 * STOPS[pierI].m + PIER_HALF;
      if (genZ - pz < 130) { if (genZ - pz > 30) spawnGap(segCount === 0, genZ - pz); else spawnPier(); continue; }
    }
    const tn = turns.find(u => !u.built && u.z0 > genZ - 75); // yaklaşan virajın öncesini düz suyla doldur
    if (tn && tn.z1 - 6 >= genZ) { tn.built = true; continue; } // geride kalmış viraj üretimi geri sarmasın (kurulu parçaların üstüne vapur basılırdı)
    if (!tn) {
      if (segCount % 2 === 1) {
        spawnFerry();
        if (!convoy && difficulty() > 0.6 && Math.random() < 0.2 + heat() * 0.1 + endB() * 0.06 + cityG() * 0.1) { convoy = true; spawnGap(false, rand(18, 24), true); continue; } // konvoy: hemen ardından bir vapur daha
        convoy = false;
      // Rize: jet bölgesi kendi rakiplerini koyar (spRiv yok: itişin içinde kalabalık olmasın)
      } else if (genZ < egZ) spawnEg(); else if (genZ < bridgeZ) spawnBridge(); else if (genZ < imbatZ) { if (city.ucak || city.lav) spawnImbat(); else spRiv(spawnImbat); } else if (genZ < pirateZ) spawnPirate(); else if (genZ < horseZ) spawnHorse(); else if (genZ < hamsiZ) { if (city.grotta) spawnHamsi(); else spRiv(spawnHamsi); } else if (genZ < fallsZ) spawnFalls(); else if (genZ < beachZ) spRiv(spawnBeach); else if (genZ < regattaZ) spRiv(spawnRegatta); else if (genZ < balloonZ) spRiv(spawnBalloons); else if (genZ < flamingoZ) spRiv(spawnFlamingos); else if (genZ < chuteZ) spawnParasail(); else if (genZ < turtleZ) spRiv(spawnTurtles); else if (genZ < gliderZ) spawnGlider(); else if (genZ < beeZ) spawnHives();
      else {
        spawnGap(segCount === 0);
        if (segCount > 2 && !longSea && Math.random() < Math.max(0.05, 0.22 - heat() * 0.06 - cityG() * 0.05)) { longSea = true; continue; } // uzun açık su: vapur bu sefer gecikir
        longSea = false;
      }
      segCount++;
    }
    else if (genZ - tn.z0 > 30) spawnGap(segCount === 0, genZ - tn.z0);
    else { spawnTurn(tn); if (segCount % 2 === 0) segCount++; if (difficulty() > 0.6) spawnGap(false, Math.max(18, spdAt(-genZ / 2) * cityKAt(-genZ / 2) * 0.6), true); } // viraj çıkışında ~0,6 sn (şehir hızıyla: hızlı şehirde de 0,6 sn) engelsiz su: martı savrulmadan toparlansın, vapurun ilk bacası hemen gelmesin
  }
  purge();
}
// yeni kurulan engelin içine önceki parçadan sarkan simit kalmasın (ör. iskele simit yağmuru ardındaki vapurun cam salonu): alınamaz, alınsa çarptırır
function purgeSimits(os) {
  if (!os.length) return;
  simits = simits.filter(s => {
    if (s.person) return true;
    const x = s.th ? s.th.cx : s.x, z = s.th ? s.th.cz : s.z;
    if (!os.some(o => o.top < 30 && s.y < o.top && Math.abs(x - o.x) < o.hw + 0.35 && Math.abs(z - o.z) < o.hd + 0.35)) return true;
    scene.remove(s.mesh); dropThrown(s); return false;
  });
  powerups = powerups.filter(p => (os.some(o => o.top < 30 && Math.abs(p.x - o.x) < o.hw + 0.5 && Math.abs(p.z - o.z) < o.hd + 0.5) ? (scene.remove(p.g), false) : true));
}
let cleanZ = Infinity; // cleanup her karede ~20 dizi kopyalıyordu (çöp toplayıcı telefonda kare düşürür): martı 6 birim ilerledikçe bir kez
function cleanup(z, force = false) {
  if (!force && z > cleanZ - 6 && z <= cleanZ) return; cleanZ = z;
  const behind = z + 30;
  ferries = ferries.filter(f => (f.zFront > behind ? (scene.remove(f.group), false) : true));
  obstacles = obstacles.filter(o => o.z < behind);
  smokes = smokes.filter(s => s.z0 < behind);
  simits = simits.filter(s => (s.z > behind ? (s.free && scene.remove(s.mesh), dropThrown(s), false) : true));
  boats = boats.filter(b => b.z < behind);
  crossers = crossers.filter(c => (c.z > behind ? (scene.remove(c.mesh), false) : true));
  dolphins = dolphins.filter(f => (f.z > behind ? (scene.remove(f.mesh), false) : true));
  fishes = fishes.filter(f => (f.z > behind ? (scene.remove(f.mesh), false) : true));
  bridges = bridges.filter(b => (b.z > behind + 10 ? (scene.remove(b.g), false) : true));
  imbats = imbats.filter(b => ((b.jet ? b.z1 - 260 : b.z1) > behind ? (scene.remove(b.g), false) : true)); // uçak martının önünde kalkıp gidene kadar kalır
  pirates = pirates.filter(p => (p.z > behind + 10 ? (scene.remove(p.g), false) : true));
  horses = horses.filter(h => (h.z > behind + 20 ? (scene.remove(h.g), false) : true));
  hamsiSets = hamsiSets.filter(s => (s.z1 > behind + 20 ? (scene.remove(s.boat), false) : true));
  falls = falls.filter(f => (f.zB > behind + 20 ? (scene.remove(f.g), false) : true));
  beaches = beaches.filter(b => (b.z - BEACH_LEN / 2 > behind + 10 ? (scene.remove(b.g), false) : true));
  regattas = regattas.filter(r => (r.z1 > behind + 20 ? (scene.remove(r.g), false) : true));
  balloonSets = balloonSets.filter(b => (b.z1 > behind + 40 ? (scene.remove(b.g), false) : true)); // kaçan balonlar bir süre yükselirken görünsün
  flamFlocks = flamFlocks.filter(f => (f.z1 > behind + 60 ? (scene.remove(f.g), false) : true));
  chutes = chutes.filter(c => (c.z > behind + 20 ? (scene.remove(c.g), false) : true));
  sutuns = sutuns.filter(s => (s.z1 > behind + 20 ? (scene.remove(s.g), false) : true));
  founts = founts.filter(s => (s.z1 > behind + 20 ? (scene.remove(s.g), false) : true));
  lavs = lavs.filter(s => (s.z1 > behind + 20 ? (scene.remove(s.g), false) : true));
  grottos = grottos.filter(s => (s.z1 > behind + 40 ? (scene.remove(s.g), false) : true));
  cans = cans.filter(s => (s.z1 > behind + 20 ? (scene.remove(s.g), false) : true));
  feners = feners.filter(s => (s.z1 > behind + 40 ? (scene.remove(s.g), false) : true));
  egs = egs.filter(s => (s.z1 > behind + 20 ? (scene.remove(s.g), false) : true));
  movers = movers.filter(m => m.z < behind + 10);
  piers = piers.filter(p => (p.z > behind + 30 ? (scene.remove(p.g), false) : true));
  bins = bins.filter(b => b.z < behind); cats = cats.filter(c => c.z < behind);
  rivals = rivals.filter(r => (r.mesh.position.z > behind ? (scene.remove(r.mesh), false) : true));
  kites = kites.filter(k => (k.z > behind ? (scene.remove(k.g), false) : true));
  powerups = powerups.filter(p => (p.z > behind ? (scene.remove(p.g), false) : true));
  decor = decor.filter(d => (d.z > behind ? (scene.remove(d.mesh), false) : true));
  land = land.filter(l => (l.z > behind + 30 ? (scene.remove(l.mesh), false) : true));
  people = people.filter(p => p.wz < behind);
  turns = turns.filter(u => u.z1 < behind);
  for (const u of zones) if (u.obj && u.z1 > behind + 60) { scene.remove(u.obj); u.obj = null; }
}
// dev gemideki kalabalık (frame içinde 'land' başka anlamda kullanılıyor, o yüzden ayrı)
function animLand(gz) { for (const l of land) if (l.crowd && l.z > gz - 320 && l.z < gz + 60) animCrowd(l.mesh, t); }
// düşen martının zemini: vapur güvertesi, korsan/yelkenli teknesi ya da deniz (gövdenin içinden suya geçmesin)
function floorAt(x, z) {
  const zn = zoneAt(z); if (zn) { const k = ZONE_KINDS[zn.kind]; return (k.floorAt ? k.floorAt(x, z, zn) : k.groundY) + 0.12; } // uzun yolculuğun zemini
  if (deckUnder(x, z)) return DECK + 0.12;
  for (const h of horses) if (h.kale && Math.abs(z - h.z) < KALE_HZ + 1.6 && Math.abs(x - h.x) < 11) return KALE_FLOOR + 0.12; // Kızkalesi avlusu ve kaya kaidesi
  for (const h of horses) if (h.vapur && Math.abs(x - h.x) < 8 && Math.abs(z - h.z - (x - h.x) * h.c / h.sn) < 1.6) return BANDIRMA_DECK + 0.12; // vapurun güvertesi
  for (const p of pirates) if (!p.wave && Math.abs(z - p.z) < (p.ferry || p.mavna ? 2.4 : 1.9) && Math.abs(x - p.g.position.x) < (p.ferry ? 7.2 : p.mavna ? 7.9 : 6.6)) return p.ferry ? 1.3 : p.mavna ? MAVNA_DECK + 0.12 : 1.5;
  for (const c of crossers) if (Math.abs(z - c.z) < 1.3 && Math.abs(x - c.mesh.position.x) < 2.9) return 0.85;
  return waveAt(x, z, t) + 0.25;
}
function deckUnder(x, z) {
  for (const f of ferries) if (z < f.zBack - 1 && z > f.zFront + 2 && Math.abs(x - f.x) < 4) return true;
  return false;
}

// ---------------- oyun durumu ----------------
let state = 'loading';
let speed = 15, playT = 0, points = 0, simitCount = 0, goldCount = 0, combo = 0, bestCombo = 0, comboT = 0, dist = 0;
let crashObs = null, crashHead = true, crashT = 0, vy = 0, cause = '', trauma = 0, hitStop = 0, timeScale = 1, flapPh = 0, flapPow = 0.5, flapBurst = 0;
let campT = 0, campSide = 0; // kenara yapışan martı: o kenara rakip gönderilir (her köşe eşit zor)
let hicT = 0, hicY = 0; // Hıçkıran martı: sonraki hıçkırığa kalan süre, sıçrama yüksekliği
// puan, sol sütuna sığmazsa küçülür (uzun puan kombo halkasının altına taşıyordu). Yalnız hane sayısı değişince ölçülür
let scoreLen = -1;
function fitScore() { const el = ui.score; el.style.fontSize = ''; const w = el.parentElement.clientWidth - 6, fit = w > 0 && el.scrollWidth > w; el.classList.toggle('fit', fit); if (fit) el.style.fontSize = Math.floor(parseFloat(getComputedStyle(el).fontSize) * w / el.scrollWidth) + 'px'; } // sığdırılan uzun skor küçük zıplar: son rakam halkanın altına girmesin
addEventListener('resize', () => { scoreLen = -1; });
// oynama süresi (gerçek saniye, duraklatma sayılmaz): uçuşun süresi duraklatma ekranında, toplamı ayarlarda
let runReal = 0, lastEatD = 0, noEat = 0; // lastEatD: önceki karenin mesafesi, noEat: son simitten beri uçulan
const clock2 = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${m}:${String(ss).padStart(2, '0')}`; };
const hoursTxt = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${h} ${tr('sa')} ${m} ${tr('dk')}` : `${m} ${tr('dk')}`; };
let windW0 = 0; // önceki karenin rüzgâr itişi (azalan pay hedefe aktarılır)
const EASE_T = 1.6;
let easeT = 0, cdHold = 0, tx = 0, vx = 0, cryT = 4, invuln = 0, smokeT = 0, overLock = 0, countdown = 0, god = false, splashed = false, revives = 0, fishRev = 0, adRevived = false;
const pw = { magnet: 0, shield: 0, double: 0, tea: 0 };
let teaK = 1; // Çay Molası: simülasyon bu oranla akar (yumuşak geçiş)
// güçlendirme yükseltmeleri: simitle alınır, her seviye süreyi tabanın %25'i kadar uzatır (Subway Surfers usulü)
const UP_COST = [600, 1500, 3000, 5500, 9000, 12000];
const ups = { magnet: 0, shield: 0, double: 0, tea: 0 };
{ const u = store.get(KEY_UP, {}) || {}; for (const k in ups) ups[k] = clamp(u[k] | 0, 0, UP_COST.length); }
const dur = (k, lv = ups[k]) => POWER[k].dur * (1 + lv * 0.25) * (setIs('us') ? 1.15 : perk('tophat') ? 1.08 : perk('kovboy') ? 1.05 : 1) * (perk(PW_PERK[k]) ? (k === 'shield' ? 1.1 : 1.12) : 1); // Dev silindir: +%8
let best = +store.get(KEY_BEST, 0) || 0;
// simit cüzdanı: kapılan on iki simitte (48 parça) bir simit cüzdana girer (altın simit 5 sayılır); banked = bu uçuştan cüzdana geçen
const WALLET_RATE = 10; // kaç yakalanan simit cüzdana 1 simit eder (15'te 16 bin puanlık uçuş 30 simit getiriyordu, az bulundu)
const WALLET_M = 100; // ayrıca her bu kadar metre cüzdana 1 simit
let wallet = Math.max(0, +store.get(KEY_WALLET, 0) || 0), banked = 0, recPaid = 0, recBase = 0; // recPaid: bu uçuşta verilen rekor bonusu, recBase: bonusa sayılmış kazanç
// devreden: 20'ye tamamlanmayan simitler kaybolmaz, sonraki uçuşa geçer (eskiden her uçuşta artan kısım siliniyordu: 39 simit = 1)
const KEY_CARRY = 'simit-martisi-carry';
let carry0 = Math.max(0, +store.get(KEY_CARRY, 0) || 0);
// balık: ikinci para birimi (Subway'deki anahtar gibi). Zıplayan balıklardan nadiren gelir, yeniden doğmak için harcanır.
// Bir uçuşta her yeniden doğuş bir öncekinin iki katı balık ister (1, 2, 4...).
let fish = Math.max(0, +store.get(KEY_FISH, 0) || 0), fishRun = 0, fishTry = 0, fishSpawn = 0.12, fishCatch = 0.40, fishEarly = false;
const fishCost = () => (perk('snorkel') ? Math.max(1, 2 ** fishRev / 2) : 2 ** fishRev); // Dalgıç maskesi: 1, 1, 2, 4... balık
function setFish(n) { fish = Math.max(0, n); store.set(KEY_FISH, fish); }
// balık farmı olmasın: uçuşun ilk FISH_MIN_M metresinde balık çıkmaz (aç-kap uçuşlar kazanmaz), uçuşlardan günde en çok FISH_DAY balık
const FISH_MIN_M = 700, FISH_DAY = 2, KEY_FISHDAY = 'simit-martisi-fishday';
// sayaç sunucuda da tutulur (oyuncu kimliği, İstanbul günü): site verisini silmek ya da cihaz saatini ileri almak sınırı aşmaz; ağ yoksa yerel sayaç
let fishSrv = 0;
// ---------------- yılbaşı hediyeleri (24 Aralık - 6 Ocak, her yıl) ----------------
// Uçuşta yolun üstündeki simitlerden biri hediye kutusuna döner (yeni yer üretilmez: rota ve günün uçuşu herkeste aynı kalır, kutu hep ulaşılır yerdedir).
// Günde en çok XM_DAY kutu; XM_GOAL kutuda satılmayan yılbaşı şapkası. Her kutu cüzdana XM_SIM simit, puana etkisi yok.
const KEY_XMAS = 'simit-martisi-xmas', XM_DAY = 5, XM_GOAL = 15, XM_SIM = 10, XM_GAP = 240, XM_HAT = 'noelbaba';
let xmLeft = 0, xmNext = 0, xmRun = 0; // bu uçuşta çıkabilecek kutu, sıradakinin en erken metresi, bu uçuşta alınan
function xmSeason() { const d = new Date(nowMs()), m = d.getMonth(), g = d.getDate(); return m === 11 && g >= 24 ? d.getFullYear() : m === 0 && g <= 6 ? d.getFullYear() - 1 : 0; } // 0: etkinlik yok
function xmState() { // { all: bu yılbaşı toplam, n: bugün }
  const o = store.get(KEY_XMAS, {}) || {}, s = xmSeason(), cur = !!s && o.s === s;
  return { s, all: cur ? Math.max(0, +o.all || 0) : 0, n: cur && (o.day === dayKey() || ahead(o.day)) ? Math.max(0, +o.n || 0) : 0 };
}
function xmStart() { const x = xmState(); xmLeft = x.s && !tutorialPending ? Math.max(0, XM_DAY - x.n) : 0; xmNext = dist + 15; }
function xmTick(gz) {
  if (!xmLeft || dist < xmNext) return;
  const s = simits.find(q => q.free && !q.taken && !q.gold && !q.th && !q.bal && !q.beach && !q.bin && !q.person && !q.pulled && q.mesh.visible && q.mesh.parent === scene && gz - q.z > 130 && gz - q.z < 230 && Math.abs(q.y - FLY_Y) < 0.6);
  if (!s) { xmNext = dist + 6; return; }
  const m = new THREE.Mesh(giftBoxGeo(), vcMat); m.position.copy(s.mesh.position); scene.remove(s.mesh); scene.add(m); s.mesh = m; s.xmas = true;
  xmLeft--; xmNext = dist + XM_GAP;
}
function xmTake(s) {
  const x = xmState(); if (!x.s || x.n >= XM_DAY) return; xmRun++;
  store.set(KEY_XMAS, { s: x.s, day: dayKey(), n: x.n + 1, all: x.all + 1 }); wallet += XM_SIM; store.set(KEY_WALLET, wallet);
  const hat = x.all + 1 >= XM_GOAL && !look.owned.includes(XM_HAT);
  if (hat) { look.owned.push(XM_HAT); look.fresh.push(XM_HAT); store.set(KEY_LOOK, look); sfx.record(); } else sfx.power();
  vibrate(hat ? [20, 30, 20] : 20);
  sparkle(tmp.set(s.x, s.y, s.z), 30, 0xffd84a, 6, 0.8, 0.35); chunks.emit(tmp, 14, { speed: 5, life: 0.9, size: 0.1, color: [0xe0302f, 0xffd84a, 0xffffff], gravity: 7 });
  popText(hat ? `🎁 ${tr('Yılbaşı şapkası')}` : look.owned.includes(XM_HAT) ? `🎁 +${fmt(XM_SIM)}` : `🎁 ${fmt(x.all + 1)}/${fmt(XM_GOAL)}`, tmp2.set(s.x, s.y + 1.4, s.z), 'shout cheer');
}
function renderXmas() { // menüdeki satır: dokununca gardıropta şapka açılır
  const x = xmState(), own = look.owned.includes(XM_HAT), fresh = look.fresh.includes(XM_HAT), on = !!x.s && !tutorialPending && (!own || fresh) && $('vsPill').classList.contains('hidden');
  show('xmasPill', on); if (!on) return;
  const say = own ? [tr('Yeni'), tr('Yılbaşı şapkası')] : [`${fmt(Math.min(x.all, XM_GOAL))}/${fmt(XM_GOAL)}`, x.n >= XM_DAY ? tr('Yarın {n} yeni hediye').replace('{n}', fmt(XM_DAY)) : tr('Yılbaşı hediyeleri')];
  $('xmasPill').innerHTML = `🎁 ${esc(say[0])}<span> · ${esc(say[1])}</span>`; // kısa ekranda yalnız sayı kalır (yan düğmelere binmesin)
}
const fishLocal = () => { const f = store.get(KEY_FISHDAY, {}) || {}; return f.day === dayKey() || ahead(f.day) ? f.n || 0 : 0; };
const fishToday = () => Math.max(fishLocal(), fishSrv);
const fishSync = take => fishDayRpc(take).then(n => { if (typeof n === 'number') fishSrv = n; });
// martı rütbesi: her uçuşun simiti ve mesafesi XP olur (simit başına 1, 20 m başına 1); her seviye simit ödüller, belli seviyelerde unvan değişir.
// Uçuşta gösterilmez, yalnız oyun sonunda çubuk dolar; menüde rozet. Ayar: xpNeed, lvGift, RANKS
const KEY_RANK = 'simit-martisi-rank';
const RANKS = [[1, 'Yavru martı'], [3, 'Vapur martısı'], [6, 'Simit avcısı'], [10, 'Boğaz kurdu'], [15, 'İskele reisi'], [20, 'Kaptan martı'], [30, 'Efsane martı'], [40, 'Martılar kralı'], [50, 'Simit sultanı']];
// her seviye bir öncekinden belirgin zor: 150 + 25·Sv² (Sv 1→2: 180 XP, Sv 20→21: 10.150; Sv 1'den 50'ye toplam ~1 milyon XP)
const xpNeed = lv => Math.round((150 + 25 * lv * lv) / 10) * 10;
const lvGift = lv => 10 + lv * 3; // seviyenin simiti (Martı Yolu'nda elle alınır): Sv 2 → 16, Sv 20 → 70, Sv 50 → 160
const rank = Object.assign({ lv: 1, xp: 0 }, store.get(KEY_RANK, {}) || {});
const rankName = lv => tr(RANKS.filter(r => lv >= r[0]).pop()[1]);
// Martı Yolu (Ayarlar → Profil): her seviyenin ödülü yolda elle alınır. Her seviye lvGift simit; 10'un katlarında Sv/10 balık,
// 5/15/25'te yalnız yoldan çıkan kostüm, kalan 5'lerde büyük simit kesesi. Alınanlar rank.got'ta, geride kalan sonradan da alınır.
const ROAD_COS = { 5: 'fisher', 15: 'buoy', 25: 'pirate' };
if (!Array.isArray(rank.got)) rank.got = [];
function roadPrize(lv) { // geçilmiş seviyeler dahil hepsi elle alınır
  if (lv < 2) return [];
  let simit = lvGift(lv);
  const out = [];
  if (lv % 5 === 0 && lv % 10 && !ROAD_COS[lv]) simit += 50 + lv * 20; // kese: Sv 35 → 750, Sv 45 → 950
  if (simit) out.push({ k: 'simit', n: simit });
  if (lv % 10 === 0) out.push({ k: 'fish', n: lv / 10 });
  if (ROAD_COS[lv]) out.push({ k: 'cos', id: ROAD_COS[lv] });
  return out;
}
const roadReady = lv => lv <= rank.lv && !rank.got.includes(lv) && roadPrize(lv).length > 0;
const roadOpen = () => { let n = 0; for (let l = 2; l <= rank.lv; l++) if (roadReady(l)) n++; return n; };
let xpGot = 0; // bu uçuştan şimdiye dek yazılan XP (ikinci şansta iki kez sayılmasın)
const runXp = () => Math.round(simitCount + dist / 20);
function addXp(n) {
  let ups = 0, gift = 0;
  rank.xp += n;
  while (rank.xp >= xpNeed(rank.lv)) { rank.xp -= xpNeed(rank.lv); rank.lv++; ups++; gift += lvGift(rank.lv); } // ödül cüzdana değil yola düşer
  store.set(KEY_RANK, rank);
  return { ups, gift };
}
function renderRank() {
  $('lvlN').textContent = fmt(rank.lv); $('lvlName').textContent = rankName(rank.lv);
  $('lvlFill').style.transform = `scaleX(${clamp(rank.xp / xpNeed(rank.lv), 0, 1)})`;
  const dot = roadOpen() > 0; show('roadDot', dot); show('setDot', dot); show('profDot', dot);
}
// yol paneli: 5'in katları ve unvan seviyeleri; ödülü olan geçilmiş satırda "Al"
function roadPrizeHtml(p) {
  if (p.k === 'fish') return `<span class="road-p"><svg class="ico"><use href="#i-fish"/></svg>${fmt(p.n)}</span>`;
  if (p.k === 'simit') return `<span class="road-p"><svg class="ico"><use href="#i-simit"/></svg>${fmt(p.n)}</span>`;
  return `<span class="road-p"><span class="road-cos">${COSTUME_SVG[p.id]}</span>${esc(tr(COSTUMES.find(c => c.id === p.id).name))}</span>`;
}
function renderRoad() {
  const f = clamp(rank.xp / xpNeed(rank.lv), 0, 1);
  $('roadLvN').textContent = fmt(rank.lv); $('roadRank').textContent = rankName(rank.lv);
  $('roadBar').style.transform = `scaleX(${f})`; $('roadXp').textContent = `${fmt(rank.xp)}/${fmt(xpNeed(rank.lv))}`;
  const box = $('roadList'); box.textContent = '';
  const top = Math.max(50, Math.ceil((rank.lv + 10) / 5) * 5);
  let focus = null;
  for (let lv = 2; lv <= top; lv++) {
    const ps = roadPrize(lv), p = ps.length ? ps : null, title = RANKS.find(r => r[0] === lv), done = rank.lv >= lv, ready = roadReady(lv), big = lv % 5 === 0;
    const d = document.createElement('div');
    d.className = 'road-row' + (done ? ' done' : '') + (ready ? ' ready' : done ? ' got' : '') + (big ? ' big' : ''); // got: alınmış, yeşil
    d.innerHTML = `<b class="road-lv">${fmt(lv)}</b><span class="road-m"><b>${p ? p.map(roadPrizeHtml).join('') : ''}</b><small></small></span><span class="road-r"></span>`;
    d.querySelector('small').textContent = title ? tr(title[1]) : '';
    if (!p) d.querySelector('.road-m b').remove();
    if (!title) d.querySelector('small').remove();
    const r = d.querySelector('.road-r');
    if (ready) { const b = document.createElement('button'); b.className = 'road-get'; b.textContent = tr('Al'); b.addEventListener('click', e => { e.stopPropagation(); claimRoad(lv); }); r.appendChild(b); }
    else if (done && ROAD_COS[lv] && look.owned.includes(ROAD_COS[lv])) { const b = document.createElement('button'); b.className = 'road-get see'; b.textContent = tr('Gör'); b.addEventListener('click', e => { e.stopPropagation(); seeCostume(ROAD_COS[lv]); }); r.appendChild(b); }
    else if (done) r.innerHTML = '<span class="road-ok">✓</span>';
    if (!focus && (ready || !done)) focus = d;
    if (!done && !box.querySelector('.now')) d.classList.add('now'); // sıradaki seviye, alınacak ödül olsa da işaretli
    box.appendChild(d);
  }
  if (focus) requestAnimationFrame(() => { box.scrollTop = Math.max(0, focus.offsetTop - box.offsetTop - 6); });
}
function seeCostume(id) { // yoldan gelen kostüme git: gardırop o sekmede açılır, parça martıda önizlenir
  const c = COSTUMES.find(x => x.id === id); if (!c || state !== 'title') return;
  show('roadPanel', false); wardTab = tabOf(c); openWardrobe(); pickCostume(c);
  $('costumes').querySelector('.sel')?.scrollIntoView({ block: 'nearest' });
}
function claimRoad(lv) {
  if (!roadReady(lv)) return;
  const ps = roadPrize(lv);
  rank.got.push(lv); store.set(KEY_RANK, rank);
  for (const p of ps) {
    if (p.k === 'fish') setFish(fish + p.n);
    else if (p.k === 'simit') { wallet += p.n; store.set(KEY_WALLET, wallet); }
    else if (!look.owned.includes(p.id)) { look.owned.push(p.id); look.fresh.push(p.id); store.set(KEY_LOOK, look); }
  }
  sfx.record(); vibrate([20, 30, 20]); sparkle(gull.position, 30, 0xffd35a, 5, 0.7, 0.3);
  const top = $('roadList').scrollTop; renderRoad(); $('roadList').scrollTop = top;
  $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish); renderRank();
}
function renderXp(xp, f0, r) {
  const el = $('overXp'), f1 = clamp(rank.xp / xpNeed(rank.lv), 0, 1);
  el.innerHTML = (r.ups ? `<b class="up">${tr('Sv')} ${fmt(rank.lv)} · ${rankName(rank.lv)}</b>` : `<b>${tr('Sv')} ${fmt(rank.lv)}</b>`)
    + `<span class="lvl-bar"><i></i></span><small>+${fmt(xp)} XP</small>`; // seviye atlayınca ayrı satır yok: aynı satırda altın isim
  const bar = el.querySelector('.lvl-bar i'); bar.style.transition = 'none'; bar.style.transform = `scaleX(${r.ups ? 0 : f0})`;
  requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = ''; bar.style.transform = `scaleX(${f1})`; }));
  if (r.ups) setTimeout(() => { if (state === 'over') { sfx.record(); vibrate([20, 30, 20]); bump(el.querySelector('b.up'), 'popin'); } }, 900);
}
const look = { owned: [], on: [], fresh: [] };
{ const l = store.get(KEY_LOOK, {}), ok = id => COSTUMES.some(c => c.id === id);
  look.owned = (Array.isArray(l.owned) ? l.owned : []).filter(ok); look.on = (Array.isArray(l.on) ? l.on : []).filter(id => look.owned.includes(id));
  look.fresh = (Array.isArray(l.fresh) ? l.fresh : []).filter(id => look.owned.includes(id)); } // fresh: yoldan gelen, henüz bakılmamış kostümler
// sahibin cihazı: gizli bağlantı (#acik=…) o cihazda bütün şehirleri ve kostümleri açar. Kodda yalnız anahtarın SHA-256 özeti durur
const UNLOCK_H = 'bd373698a165561743a0b73ca4490d22060581f491e0cf1c0460f3afcaf67f16';
if (location.hash.startsWith('#acik=') && window.crypto && crypto.subtle) {
  const tok = decodeURIComponent(location.hash.slice(6)); history.replaceState(null, '', location.pathname + location.search); // anahtar adres çubuğunda kalmasın
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(tok)).then(b => {
    if ([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') !== UNLOCK_H) return;
    for (const c of CITIES) if (c.routeKey && !c.soon) store.set(c.routeKey, c.stops.length - 1);
    for (const c of COSTUMES) if (!look.owned.includes(c.id)) look.owned.push(c.id);
    store.set(KEY_LOOK, look); location.reload();
  }).catch(() => {});
}
// yalnız şehirler (#iller=…): Arda'nın ana hesabı (Penguu, PC) için. Simit, puan, kostüm vermez; önce eski rota kayıtları yedeklenir
const CITIES_H = '3d23c93cb9c2c6aaa35ac7a3397c454c4ac0d5f5654da131aa61e3e8118f2959';
if (location.hash.startsWith('#iller=') && window.crypto && crypto.subtle) {
  const tok = decodeURIComponent(location.hash.slice(7)); history.replaceState(null, '', location.pathname + location.search);
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(tok)).then(b => {
    if ([...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('') !== CITIES_H) return;
    const bk = 'simit-martisi-route-backup-2026-11-14';
    if (!store.get(bk, null)) store.set(bk, Object.fromEntries(CITIES.filter(c => c.routeKey).map(c => [c.routeKey, store.get(c.routeKey, null)])));
    for (const c of CITIES) if (c.routeKey && !c.soon) store.set(c.routeKey, Math.max(+store.get(c.routeKey, 0) || 0, c.stops.length - 1));
    location.reload();
  }).catch(() => {});
}
const KEY_HINT = 'simit-martisi-hints';
const hintSeen = QS.has('tut') ? [] : store.get(KEY_HINT, []);
let tutorialPending = QS.has('tut') || !store.get(KEY_TUT, false); // ?tut (yalnız yerelde) → öğretici, ders ve ipuçları baştan
const keys = {};
// tempo bölgeleri: hız eğrisi tek düze artmasın. Mesafeye bağlı, önceden planlanır (günün uçuşunda herkes için aynı).
// sakin su: hız ~%13 düşer, rakip/uçurtma yok, bol simit ya da yunus sürüsü. Arka rüzgâr: ~%14 hız patlaması, rüzgâr çizgileri.
// Ayar: TEMPO_GAP (iki bölge arası, z), TEMPO_LEN (bölge boyu, z), TEMPO_K (hız çarpanı)
const TEMPO_GAP = [520, 1100], TEMPO_LEN = { calm: [220, 320], tail: [170, 260] }, TEMPO_K = { calm: 0.87, tail: 1.14 };
let tempos = [], tempoZ = 0, tempoN = 0, tempoK = 1, tempoIn = null;
function planTempo(limit) {
  while (tempoZ > limit) {
    seedAt('p', tempoN++);
    const kind = tempos.length && tempos[tempos.length - 1].kind === 'calm' ? (Math.random() < 0.75 ? 'tail' : 'calm') : (Math.random() < 0.55 ? 'calm' : 'tail');
    const z0 = tempoZ - (tempos.length ? rand(...TEMPO_GAP) : rand(480, 700)), z1 = z0 - rand(...TEMPO_LEN[kind]);
    tempos.push({ kind, z0, z1 }); tempoZ = z1;
  }
}
const tempoAt = z => tempos.find(u => z < u.z0 && z > u.z1) || null;
// hava (weather.js): yağmurda rüzgâr esintisi martıyı yana iter, karda simit yemezsen üşürsün, siste ufuk kısalır
let full = 1, starve = false, shownFull = -1; // tokluk: simit yemeden uçan martı acıkır; çubuk biterse düşer (starve: son anlar, titrer)
let boltFx = 0;
let weather = 'clear', wind = 0, gustT = 0, gustDir = 1, gustNext = 8, boltNext = 10, hornNext = 12, warmth = 1, shownWarm = -1;
const GUST = 4.5, COLD_S = 8; // GUST: esinti gücü, COLD_S: hiç simit yemeden kaç saniyede donarsın
const run = { near: 0, power: 0, steal: 0, turn: 0, dolphin: 0, bridge: 0, feed: 0, piece: 0, fish: 0, fast: 0 }; // görevler ve başarımlar için uçuş sayaçları

function resetWorld(newWeather = true, at = AT_M) {
  seedAt('w'); genN = 0; turnN = 0; zoneFogReset();
  clearWorld(); genZ = -8; segCount = 0; convoy = longSea = false; lastGap = ''; lastPw = ''; pwWait = rand(...PW_REST); pwZ = 0; sceneryZ = 10; maidenZ = city.maiden ? rand(-500, -300) : -Infinity; cruiseZ = rand(-120, -40); anchorZ = rand(-60, -10);
  bridgeZ = !(city.bridges || city.kopru || city.gokkusagi) ? -Infinity : BRIDGE_SOON || KOPRU_SOON || GOKKUSAGI_SOON ? -90 : city.gokkusagi ? -rand(1700, 1900) : city.kopru ? -rand(2650, 2850) : -rand(1150, 1450); // ilk köprü Karaköy'den sonra, 1915 Köprüsü Köprübaşı'ndan önce (~1,35 km)
  imbatZ = !(city.imbat || city.mill || city.akinti || city.irmak || city.ucak || city.sakura || city.kar || city.konfeti || city.lav) ? -Infinity : IMBAT_SOON || MILL_SOON || AKINTI_SOON || IRMAK_SOON || UCAK_SOON || SAKURA_SOON || KAR_SOON || KONF_SOON || LAV_SOON ? -90 : city.lav ? -rand(640, 760) : city.sakura || city.kar || city.konfeti ? -rand(1150, 1350) : city.ucak ? -rand(1050, 1250) : city.mill ? -rand(3000, 3200) : city.akinti ? -rand(1350, 1550) : city.irmak ? -rand(1400, 1600) : -rand(800, 1000); // ilk imbat Göztepe'den sonra, ilk değirmenler ~0,65-0,75 km, ilk akıntı ~0,7 km, Kızılırmak ağzı ~0,7-0,8 km (Samsun'un ilk özelliği), kalkan uçak ~0,55-0,6 km (Rize'nin ilk özelliği)
  pirateZ = !(city.pirate || city.gulet || city.feribot || city.dalga || city.mavna) ? -Infinity : PIRATE_SOON || GULET_SOON || FERRY_SOON || DALGA_SOON || MAVNA_SOON ? -90 : city.dalga ? -rand(2400, 2600) : city.mavna ? -rand(1650, 1850) : city.gulet ? -rand(2600, 2800) : city.feribot ? -rand(950, 1150) : -rand(1050, 1300); // ilk korsan teknesi Kaleiçi'nden sonra, ilk gulet / feribot ~0,5 km (şehrin ilk özelliği), ilk dalga ~1,25 km, ilk çay mavnası ~0,85-0,9 km
  hamsiZ = !(city.hamsi || city.takoyaki || city.grotta) ? -Infinity : HAMSI_SOON || TAKO_SOON || GROTTA_SOON ? -90 : city.grotta ? -rand(1290, 1400) : city.takoyaki ? -rand(1150, 1350) : -rand(1420, 1600); // ilk hamsi sürüsü ~0,71-0,8 km (Trabzon'un ilk özelliği; balık şansı 700 m'den sonra)
  horseZ = !(city.truva || city.bandirma || city.kale || city.yengec || city.buz || city.ponte || city.kemer || city.can) ? -Infinity : TRUVA_SOON || BANDIRMA_SOON || KALE_SOON || YENGEC_SOON || BUZ_SOON || PONTE_SOON || KEMER_SOON || CAN_SOON ? -90 : city.can ? -rand(420, 520) : city.buz || city.ponte || city.kemer ? -rand(1900, 2100) : city.yengec ? -rand(2050, 2250) : city.kale ? -rand(2250, 2450) : -rand(1950, 2200); // ilk Truva Atı / Bandırma Vapuru ~1-1,1 km
  fallsZ = !(city.falls || city.diver || city.kule || city.tokyokule) ? -Infinity : FALLS_SOON || DIVER_SOON || KULE_SOON || TOKYOKULE_SOON ? -90 : city.tokyokule ? -rand(5100, 5300) : city.kule ? -rand(2050, 2250) : city.diver ? -rand(3500, 3700) : -rand(1600, 1900); // ilk şelale Mermerli'den önce, ilk dalgıç ~0,9-1 km, ilk çay bardağı kule ~1,05-1,15 km (uçak dolgusu bitene kadar bekler)
  beachZ = !(city.beach || city.horon || city.narenciye) ? -Infinity : BEACH_SOON || HORON_SOON || NAR_SOON ? -90 : city.narenciye ? -rand(1550, 1750) : city.horon ? -rand(1950, 2150) : -rand(550, 750); // ilk plaj Konyaaltı açıklarında, ilk horon teknesi ~1-1,1 km
  balloonZ = !city.balloons ? -Infinity : BALLOON_SOON ? -90 : city.marina ? -rand(700, 900) : -rand(1000, 1300); // ilk balonlar ~0,5-0,65 km (Kordon), Muğla'da ~0,35-0,45 km (ilk özellik)
  regattaZ = !(city.regatta || city.cup) ? -Infinity : REGATTA_SOON || CUP_SOON ? -90 : city.cup ? -rand(4000, 4300) : -rand(2500, 2800); // ilk yarış ~1,25-1,4 km (Bodrum Cup ~1,15-1,3 km)
  flamingoZ = !(city.flamingo || city.delta || city.geyik) ? -Infinity : FLAMINGO_SOON || DELTA_SOON || GEYIK_SOON ? -90 : city.geyik ? -rand(1950, 2100) : city.delta ? -rand(2450, 2650) : -rand(1700, 2000); // ilk flamingolar ~0,85-1 km: İzmir'in dört özelliği de ilk 1,4 km'de görünsün; delta kuşları ~1,25 km
  chuteZ = !(city.parasail || city.teleferik || city.vinc || city.sutun || city.fiskiye || city.fener) ? -Infinity : PARA_SOON || TELE_SOON || VINC_SOON || SUTUN_SOON || FISK_SOON || FENER_SOON ? -90 : city.fener ? -rand(1190, 1260) : city.fiskiye ? -rand(1250, 1450) : city.sutun ? -rand(1050, 1250) : city.teleferik || city.vinc ? -rand(2900, 3100) : -rand(1800, 2200); // ilk paraşüt ~0,9-1,1 km, ilk teleferik / liman vinci ~1,5 km
  turtleZ = !city.caretta ? -Infinity : TURTLE_SOON ? -90 : -rand(1100, 1250); // Muğla: ilk kaplumbağalar ~0,55-0,6 km
  gliderZ = !city.yamac ? -Infinity : GLIDER_SOON ? -90 : -rand(1550, 1700); // ilk yamaç paraşütü ~0,8 km
  beeZ = !city.ari ? -Infinity : BEE_SOON ? -90 : -rand(2050, 2250); // ilk kovanlar ~1,05 km
  egN = 0; egZ = !egList().length ? -Infinity : EG_Q ? -90 : -rand(380, 480); // Mısır parçaları: ilki ~0,2 km, sonra ~0,5 km'de bir sırayla
  turns = []; turnZ = 0; planYaw = 0; heading = 0; lean = 0; push = 0; sling = 0; slingV = 0; turnLog = [];
  planZones(); // uzun yolculuklar virajlardan önce bilinmeli
  gull.position.set(0, FLY_Y, 0); gull.rotation.set(0, 0, 0); tx = 0; vx = 0; windW0 = 0;
  runReal = 0; lastEatD = 0; noEat = 0; egg1818 = false; speed = 18; playT = 0; points = 0; simitCount = 0; goldCount = 0; banked = 0; recPaid = 0; recBase = 0; carry0 = Math.max(0, +store.get(KEY_CARRY, 0) || 0); combo = 0; bestCombo = 0; comboT = 0; dist = 0;
  crashObs = null; crashT = 0; vy = 0; trauma = 0; hitStop = 0; timeScale = 1; invuln = 0; easeT = 0; smokeT = 0; splashed = false; revives = 0; fishRev = 0; adRevived = false; fishRun = 0; fishTry = 0; fishEarly = false; xpGot = 0; xmLeft = 0; xmRun = 0;
  pw.magnet = pw.shield = pw.double = pw.tea = 0; teaK = 1;
  for (const k in run) run[k] = 0; tempos = []; tempoZ = 0; tempoN = 0; tempoK = 1; tempoIn = null; stopI = 1; pierI = 1; stopM = STOPS.map(s => s.m); shownStop = -1; newStop = 0; slowT = 0;
  Math.random = R0; setHeldSimit(ruleOn('giant') ? 2 : 1); // Dev simitler: yolcuların elindeki simit de dev
  if (newWeather) { weather = daily ? (ruleOn('fog') ? 'fog' : 'clear') : pickWeather(city.wx, (ach.st.runs || 0) < 3); applyWeather(weather); setWeatherFx(weather, city.rainK); } // başlıkta görülen hava uçuşta da sürer
  boltFx = 0; renderer.toneMappingExposure = 1;
  wind = 0; gustT = 0; gustNext = rand(6, 9); boltNext = rand(4, 9); hornNext = rand(15, 25); warmth = 1; shownWarm = -1;
  show('warm', false); $('warm').classList.remove('cold');
  full = 1; starve = false; shownFull = -1; markAt = 400; show('hungry', false); $('hungry').classList.remove('cold');
  if (at > 0) warpTo(at);
  generate(gull.position.z - 280); placeMarks(); chaseReset();
  camera.position.set(0, FLY_Y + 5.4, gull.position.z + 13.5);
}
// deneme: ?at=10000 → uçuş o metreden başlar. Hız (playT), zorluk ve üretim o mesafeye göre; geçilmiş iskeleler atlanır
function warpTo(m) {
  const z = -2 * m, far = (v, a, b) => (Number.isFinite(v) ? z - rand(a, b) : -Infinity);
  gull.position.z = z; dist = m; markAt = m + 400;
  genZ = z - 8; sceneryZ = z + 10; turnZ = z; tempoZ = z; cruiseZ = z - rand(40, 120); anchorZ = z - rand(10, 60); maidenZ = far(maidenZ, 300, 500);
  bridgeZ = far(bridgeZ, 300, 700); imbatZ = far(imbatZ, 300, 600); pirateZ = far(pirateZ, 300, 600); fallsZ = far(fallsZ, 400, 800); beachZ = far(beachZ, 300, 600);
  regattaZ = far(regattaZ, 300, 700); balloonZ = far(balloonZ, 200, 500); flamingoZ = far(flamingoZ, 400, 900); chuteZ = far(chuteZ, 300, 700); horseZ = far(horseZ, 300, 700); hamsiZ = far(hamsiZ, 300, 700); egZ = far(egZ, 120, 300);
  turtleZ = far(turtleZ, 200, 600); gliderZ = far(gliderZ, 300, 700); beeZ = far(beeZ, 300, 700);
  if (!resuming && AT_M > 0) { // deneme (?at): şehrin uzun bölümleri (Tokyo neon cadde, tren yolu...) rotanın başında kalıp arkada kalıyordu → aynı aralıklarla martının önüne taşınır
    const list = zoneList();
    if (list.length) { const k = m + 250 - list[0].m; zones = list.map(d => mkZone(d.kind, d.m + k, d.len)); const e = list[list.length - 1]; zoneRepZ = -2 * (e.m + k + e.len + rand(1800, 2600)); }
  }
  let t = 0, d = 0; // uçuş süresi: hız formülüyle o mesafeye kaç saniyede varılır
  while (d < m) { d += Math.min(SPD_CEIL, Math.min(spdCap(d), 15 + 14 * (1 - Math.exp(-t / 75)) + Math.min(t, SPD_T) * 0.032) * cityKAt(d)) / 2 / 30; t += 1 / 30; }
  playT = t;
  while (stopI < STOPS.length && stopM[stopI] <= m) stopI++;
  pierI = stopI;
  // yarım kalan uçuş: dünya yeniden kurulur, martının önü kısa bir süre boş başlar (kalkan yerine); iskele ya da yolculuk sınırı yakınsa olağan başlangıç
  if (resuming && !(pierI < STOPS.length && -2 * stopM[pierI] > z - 110) && !zones.some(u => [u.z0, u.z1].some(e => e < z + 10 && e > z - 110))) genZ = z - 45;
}
// suda bayraklı şamandıralar: altın olan en uzun uçuşun, mavi olan meydan okuyan arkadaşının metresi. Şeridin dışında durur, çarpmaz.
// Yanından geçmek: kendi rekorunda ses ve parıltı, arkadaşınınkinde ayrıca küçük bonus ve konfeti.
let marks = [];
const markMats = new Map(), MARK_POLE = new THREE.CylinderGeometry(0.08, 0.08, 6.6, 6), MARK_FLAG = new THREE.PlaneGeometry(2.6, 1.3), markPole = new THREE.MeshBasicMaterial({ color: 0xf3efe6 });
function markMat(text, bg) {
  const k = text + bg;
  if (!markMats.has(k)) markMats.set(k, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff8e8'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#fff8e8'; g.font = '800 56px "Baloo 2", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 4, w - 34);
  }) }));
  return markMats.get(k);
}
function addMark(m, text, bg, kind) {
  const side = kind === 'vs' ? -1 : 1, x = side * (LANE + 2.4), z = -2 * m, g = new THREE.Group();
  const b = new THREE.Mesh(BUOY, vcMat); b.scale.setScalar(1.35); g.add(b);
  const p = new THREE.Mesh(MARK_POLE, markPole); p.position.y = 3.7; g.add(p);
  const f = new THREE.Mesh(MARK_FLAG, markMat(text, bg)); f.position.set(side * 1.3, 6.3, 0); g.add(f);
  g.position.set(x, 0, z); scene.add(g);
  marks.push({ g, f, x, z, kind, passed: false });
}
function placeMarks() {
  for (const k of marks) scene.remove(k.g);
  marks = [];
  if (daily) return; // günün uçuşu herkes için aynı: rekor ve arkadaş şamandırası (bonusuyla) yok
  const own = Math.floor(((store.get(KEY_ACH, {}) || {}).st || {}).maxDist || 0);
  if (own >= 150) addMark(own, tr('Rekor'), '#d9952a', 'own');
  if (vs && !vs.won && vs.d >= 60 && vs.city === city.id) addMark(vs.d, fmt(vs.s), '#2f7fd6', 'vs');
}
// ---------------- sıralamadaki oyuncular uçuşta ----------------
// Sırada puanı geçilecek oyuncu, adı ve puanıyla şeridin üstünde önde uçan bir martı. Aradaki mesafe kalan puandır: puan yaklaştıkça
// yaklaşır, tam o puan geçilince geride kalır. Çarpmaz, puan vermez. Önce bu haftanın listesi, haftada olmayanlar için genel liste.
// Ayar: CH_GAP (iki martı arası sn), CH_SEE (kaç saniyelik puan kala görünür), CH_FAR (göründüğü uzaklık, birim)
const KEY_CHASE = 'simit-martisi-chase', CH_GAP = 16, CH_SEE = 10, CH_FAR = 70, CH_X = 2.6, CH_OUT = 5.2, CH_Y = FLY_Y + 3.6; // ufuk hizasında, engellerin üstünde; geçilirken CH_OUT kadar yana açılır
let chList = store.get(KEY_CHASE, null) || [], ch = null, chWait = 8, chRate = 0, chPrev = 0; // chList: [ad, puan] küçükten büyüğe; son liste cihazda kalır (ağ yokken de)
const chG = new THREE.Group(), chBird = makeGull(), chTex = canvasTex(512, 160, () => {});
const chTag = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 1.69), new THREE.MeshBasicMaterial({ map: chTex, transparent: true, depthWrite: false, fog: false }));
chBird.traverse(o => { o.castShadow = false; }); chBird.scale.setScalar(0.9); chTag.position.y = 2; chG.add(chBird, chTag); chG.visible = false; scene.add(chG);
function chaseFrom(b) {
  const seen = new Set(), out = [];
  for (const t of [...((b.wk && b.wk.on && b.wk.top) || []), ...(b.top || [])]) {
    if (seen.has(t.name)) continue; seen.add(t.name);
    if (!t.me && t.score >= 150) out.push([t.name, t.score]);
  }
  chList = out.sort((x, y) => x[1] - y[1]); store.set(KEY_CHASE, chList);
}
function chaseTag(name, score) {
  const c = chTex.image, g = c.getContext('2d'), w = c.width;
  g.clearRect(0, 0, w, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#17324d';
  const line = (txt, y, px, col) => { g.font = `800 ${px}px "Baloo 2", Arial, sans-serif`; g.lineWidth = px * 0.26; g.strokeText(txt, w / 2, y, w - 30); g.fillStyle = col; g.fillText(txt, w / 2, y, w - 30); };
  line(name, 50, 72, '#ffffff'); line(fmt(score), 120, 54, '#ffd36b');
  chTex.needsUpdate = true;
}
function chaseReset() { ch = null; chG.visible = false; chWait = 8; chRate = 0; chPrev = -1; }
function updateChase(dt, gz) {
  if (state === 'title') { if (ch) chaseReset(); return; }
  const s = total(), play = state === 'play';
  if (!play && state !== 'dead' && state !== 'over') return; // duraklatma ve geri sayım: olduğu yerde bekler
  if (play && dt > 0) {
    if (chPrev >= 0) chRate = damp(chRate, Math.max(0, s - chPrev) / dt, 0.25, dt); // saniyede kazanılan puan (~4 sn ortalama)
    chPrev = s; if (!ch) chWait -= dt;
  }
  if (!ch) {
    if (!play || chWait > 0 || tutorialPending || zoneShut() || chRate <= 0) return;
    const near = chList.filter(e => e[1] > s + chRate * 3 && e[1] <= s + chRate * CH_SEE && !blocked.has(e[0]));
    if (!near.length) return;
    const e = near.find(n => !/^Martı \d{4}$/.test(n[0])) || near[0]; // ad seçmiş oyuncu önce
    ch = { name: e[0], score: e[1], rem: e[1] - s, ahead: CH_FAR + 35, drop: 0, passed: false, side: Math.random() < 0.5 ? -1 : 1 };
    chaseTag(e[0], e[1]);
  }
  const rem = ch.score - s;
  if (!play) ch.ahead += speed * 0.5 * dt; // oyuncu düştü: önündeki uçup gider
  else if (rem > 0) ch.ahead = damp(ch.ahead, 28 + (CH_FAR - 28) * Math.min(1, rem / ch.rem), 3.5, dt);
  else { ch.drop ||= Math.max(16, ch.ahead / 1.1); ch.ahead -= ch.drop * dt; } // puanı geçildi: bir saniyede geride kalır
  if (!ch.passed && ch.ahead <= 0 && play) { ch.passed = true; sfx.near(); vibrate(15); sparkle(tmp2.set(ch.side * (CH_X + CH_OUT), CH_Y - 1.6, gz), 26, 0xffd36b, 6, 0.8); }
  if (ch.ahead < -16 || ch.ahead > 260) { chG.visible = false; ch = null; chWait = CH_GAP; return; }
  chG.visible = !zoneShut();
  const out = 1 - clamp(ch.ahead / 26, 0, 1), cx = ch.side * (CH_X + CH_OUT * out);
  chG.position.set(cx, CH_Y - out * 1.6 + Math.sin(t * 1.7) * 0.25, gz - ch.ahead);
  chTag.scale.setScalar(1 + clamp(ch.ahead / CH_FAR, 0, 1.4) * 2.1); // uzakta da okunsun
  chTag.position.set(-ch.side * 1.6 * (1 - clamp(ch.ahead / CH_FAR, 0, 1)), 1.1 + 0.85 * chTag.scale.x, 0); // yakınken ad içeri kayar: dar ekranda kenardan taşmasın
  flapGull(chBird, t * 10, 0.8); chBird.rotation.z = Math.sin(t * 1.1) * 0.12;
}
const zoneShut = () => !!zoneHere && !!ZONE_KINDS[zoneHere.kind].shut; // üstü kapalı yolculukta yanda uçacak yer yok

// ana menü arka sahnesi: şehrin tanıdık yerleri martının gerisinde onunla ilerler; uçuş başlayınca gizlenir
// üç katman (ön kıyı, orta yamaç, arka karşı kıyı) salınımı farklı oranda izler: ön çok kayar, arka gök gibi neredeyse durur (2.5D)
const titleSets = {};
const TITLE_LAYERS = { near: 0.12, mid: 0.28, far: 0.5 };
// vitrinde dünyanın büyük gemileri (yolcu gemisi, şilep, açıktan geçen gemi, Kız Kulesi) gizlenir: vitrin kıyısıyla aynı uzaklıkta durup karanın içine giriyorlardı
let titleHid = false;
function hideWorldShips(on) {
  if (!on && !titleHid) return; titleHid = on; // vitrindeyken her kare (dünya yeniden kurulunca gelen yeni gemi de gizlensin), çıkınca bir kez geri açılır
  for (const l of land) l.mesh.visible = !on;
  for (const d of decor) if (d.calm) d.mesh.visible = !on;
}
// şehrin vitrini ilk görüldüğünde kurulur. İlki (açılış) tek seferde; sonrakiler (haritada şehir değişince) tembel: kare başına birkaç ms
// kurulup hazır olunca görünür. Tek seferde kurmak telefonda 1-3 sn donduruyor, müzik de kesiliyordu.
function updateTitleSet(gz) {
  for (const id in titleSets) titleSets[id].visible = false;
  const want = state === 'title' && !!TITLE_SETS[city.id];
  let set = want && titleSets[city.id];
  if (want && !set) set = makeTitleSet();
  const ready = !!set && (set.userData.ready ||= kitIdle());
  hideWorldShips(ready); // vitrin hazır olana dek dünyanın gemileri ve kıyısı görünür kalır, boş deniz kalmaz
  if (!ready) return;
  if (set.userData.crowd) animCrowd(set.userData.crowd, t);
  // vitrin kamerası martıya önden bakar ve yavaşça salınır: her katman kameranın doğrultusunda martının arkasına oturur,
  // salınımın yalnız bir kısmını izler: uzak manzara gibi kayar, kameranın peşinden gelmez
  set.visible = true;
  for (const m of set.children) {
    const a = TITLE_A + (titleCamA - TITLE_A) * m.userData.follow;
    m.rotation.y = a - Math.PI; m.position.set(-Math.sin(a) * TITLE_D, 0, gz - Math.cos(a) * TITLE_D);
  }
}
function makeTitleSet() {
  const first = !Object.keys(titleSets).length, c = city; // açılışta ses henüz başlamadı: beklemeden kur
  const set = titleSets[c.id] = new THREE.Group(); scene.add(set); set.visible = false;
  const job = titleJob(set, c, !first);
  if (first) while (!job.next().done); else kitJob(job);
  set.userData.ready = first;
  return set;
}
function* titleJob(set, c, lazy) { // kurucu (models.js TITLE_SETS) büyük adımlar arasında durur; tembelken parçaları da kuyruğa atar
  const it = TITLE_SETS[c.id]();
  let r;
  for (;;) { kitLazy(lazy); try { r = it.next(); } finally { kitLazy(false); } if (r.done) break; yield; }
  const geos = r.value;
  for (const k in TITLE_LAYERS) { const m = new THREE.Mesh(geos[k], softMat); m.scale.setScalar(TITLE_SCALE); m.userData.follow = TITLE_LAYERS[k]; set.add(m); set.userData[k] = m; }
  if (geos.led) { const m = new THREE.Mesh(geos.led.geo, kuleLedMat); m.position.set(geos.led.x, geos.led.y, geos.led.z); set.userData[geos.led.layer].add(m); } // Rize: LED'li çay bardağı kule (kendi malzemesi)
  if (c.maiden) { const k = makeMaiden(); k.position.set(46, 0, -34); k.rotation.y = -Math.PI / 2 - 0.35; set.userData.near.add(k); set.userData.crowd = k; } // İstanbul: önde Kız Kulesi, terastakiler el sallar
}
const TITLE_A = Math.PI - 0.5, TITLE_D = 88, TITLE_SCALE = 0.4;
let titleCamA = TITLE_A;
function updateMarks(gz) {
  for (const k of marks) {
    k.g.position.y = waveAt(k.x, k.z, t) * 0.6;
    k.f.rotation.y = Math.sin(t * 2.3 + k.x) * 0.2;
    if (!k.passed && state === 'play' && gz < k.z) { k.passed = true; passMark(k); }
  }
}
function passMark(k) {
  const p = tmp2.set(k.x, 6.3, k.z);
  if (k.kind === 'vs') {
    points += 50 * mult(); flapBurst = 1; trauma = Math.min(1, trauma + 0.2);
    sfx.record(); vibrate([20, 30, 20]); confetti(); sparkle(p, 44, 0x6fb8ff, 7, 1);
  } else { sfx.near(); vibrate(15); sparkle(p, 30, 0xffd36b, 6, 0.8); }
}

// ---------------- arayüz ----------------
const ui = {
  score: $('score'), simits: $('simits'), dist: $('dist'), combo: $('combo'), mult: $('mult'), comboRing: $('comboRing'),
  hud: $('hud'), powers: $('powers'), vignette: $('vignette'), flash: $('flash'),
};
let shownFish = -1, shownScore = -1, shownSimit = -1, shownDist = -1, shownMult = 0, shownStop = -1, shownLeft = -1;
function show(id, on = true) { $(id).classList.toggle('hidden', !on); }
// animasyonu yeniden başlat: sınıfı bu kare kaldır, sonraki kare ekle. (Eskiden void el.offsetWidth ile düzen anında, zorla
// hesaplanıyordu: her simitte uçuşun ortasında senkron reflow → telefonda takılma.)
function bump(el, cls = 'bump') {
  if (!el) return;
  if (cls === 'on' && el.id === 'arrive') arriveAt = performance.now();
  el.classList.remove(cls);
  if (el._bumpRaf) cancelAnimationFrame(el._bumpRaf);
  el._bumpRaf = requestAnimationFrame(() => { el._bumpRaf = 0; el.classList.add(cls); });
}
const cityMult = () => city.mult || 1; // şehir puan çarpanı (cities.js mult; modlarda da şehrin kendi çarpanı)
const total = () => Math.floor((points + Math.floor(dist / 10)) * cityMult());
// sayı biçimleyici bir kez kurulur: toLocaleString her çağrıda yeni Intl nesnesi kurar (HUD her kare çağırıyor)
const NF = new Intl.NumberFormat(window.I18N.locale), fmt = n => NF.format(n);

// hat: oyun sonunda tek satır, ana menüde nokta nokta harita + hedef cümlesi
const toStop = (i, n) => tr('{to} {n} m kaldı').replace('{to}', STOPS[i].to).replace('{s}', STOPS[i].name).replace('{n}', fmt(n));
function renderRouteLine() {
  const el = $('overRoute');
  el.classList.toggle('new', newStop > 0);
  if (opened && newStop === STOPS.length - 1) el.innerHTML = `🎉 <b>${tr(opened.opened)}</b> +${fmt(STOPS[newStop].gift)} <svg class="ico"><use href="#i-simit"/></svg>`;
  else if (newStop) el.innerHTML = `${tr('Yeni iskele')}: <b>${STOPS[newStop].name}</b> +${fmt(STOPS[newStop].gift)} <svg class="ico"><use href="#i-simit"/></svg>`;
  else el.textContent = ''; // sonraki iskeleye kalan mesafe yazılmaz: ekran sade
}
function renderRouteMap() {
  const open = cityOpen(city);
  $('cityName').textContent = tr(city.name); // puan çarpanı adın yanında: rota bitince de cümleye yapışmaz
  if (city.mult > 1) $('cityName').insertAdjacentHTML('beforeend', ` <em class="mult-tag">×${city.mult}</em>`);
  $('cityPick').classList.toggle('fresh', mapUnseen().length > 0); // yeni şehir açıldı: harita düğmesi göz kırpar
  $('mapDot').classList.toggle('hidden', !newCities().length); // ve yazısız kırmızı nokta: haritada o şehre dokununca kalkar
  $('cityPick').classList.toggle('locked', !open); $('playBtn').classList.toggle('locked', !open); $('routeMap').classList.toggle('locked', !open);
  if (!open) {
    $('routeMap').innerHTML = STOPS.map(s => `<i title="${s.name}"></i>`).join('');
    $('routeGoal').textContent = '🔒 ' + tr(city.after);
    return;
  }
  const goal = Math.min(farStop + 1, STOPS.length - 1), done = farStop === STOPS.length - 1;
  $('routeMap').innerHTML = STOPS.map((s, i) => `<i class="${i <= farStop ? 'got' : i === goal ? 'goal' : ''}" title="${s.name}"></i>`).join('');
  $('routeGoal').innerHTML = (done ? tr(city.end) : `${tr('Hedef')}: <b>${STOPS[goal].name}</b> · ${fmt(STOPS[goal].m)} m`);
}
let dailyAuto = false; // kendiliğinden açılan ödül penceresi: sayfa açılışında bir kez
function showTitle() {
  recShowClose(); // rekor ekranı açık kaldıysa
  if (window.__reloadOnTitle && !window.__reloadFailed) { // yeni sürüm indi: menüye dönerken tazelen, ama önce gönderilmekte olan skor gitsin (en çok 3 sn)
    if (window.__reloading) return; window.__reloading = true;
    // tazeleme gerçekleşmezse (telefonda olabiliyor) oyuncu oyun sonu ekranında kilitli kalmasın: 2.5 sn sonra menüye normal yoldan dönülür
    Promise.race([Promise.resolve().then(sync).catch(() => {}), new Promise(r => setTimeout(r, 3000))]).finally(() => { reloadKeep(); setTimeout(() => { window.__reloadFailed = true; window.__reloading = false; showTitle(); }, 2500); });
    return;
  }
  if (daily) { daily = false; const c = cityOf(store.get(KEY_CITY, 'istanbul')), to = cityOpen(c) ? c : CITIES[0]; if (to !== city) useCity(to); } // mod uçuşu zaten seçili şehirde: yeniden kurma (takılır)
  if (opened && cityOpen(opened)) { useCity(opened); store.set(KEY_CITY, opened.id); applyWeather(weather); } // yeni açılan şehir menüde seçili gelir
  opened = null;
  state = 'title'; applyQUp(); applyShadows(); bank(); resetWorld(); refillMissions(); gullSize();
  document.querySelector('.legend').classList.toggle('hidden', !tutorialPending);
  document.querySelectorAll('.menu-side').forEach(n => n.classList.toggle('hidden', tutorialPending));
  show('profileBtn'); renderNameChip(); // yeni cihaz ilk uçuştan önce de hesabını taşıyabilsin
  renderMode();
  renderMissions($('titleMis')); renderMenuBadges(); renderRouteMap(); renderRank();
  show('missionsPanel', false); show('achPanel', false); show('dailyPanel', false); show('upPanel', false); show('boardPanel', false); show('profilePanel', false); show('dayRunPanel', false); show('roadPanel', false); show('shopPanel', false);
  ui.powers.textContent = '';
  dressing = false; show('wardrobe', false); show('wardSet', false); if (cosSel) { cosSel = null; applyLook(); }
  if (mapping) { mapping = false; map.on = false; show('worldMap', false); }
  $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish);
  show('title'); show('over', false); show('pause', false); show('hud', false); show('settings', false); show('countdown', false);
  const tb = $('titleBest'); if (best) tb.innerHTML = `<i class="best-lbl">${esc(tr('Rekor'))} </i>${fmt(best)}`; else tb.textContent = tr('İlk uçuşun!'); // dar ekranda "Rekor" sözü gizlenir, kupa yeter
  requestAnimationFrame(() => { if (best && tb.scrollWidth > tb.clientWidth + 1) tb.textContent = fmt(best); }); // dar ekranda sığmazsa kelime düşer, sayı tam kalır (kupa ikonu zaten rekor)
  show('vsPill', !!vs && !vs.won);
  if (vs && !vs.won) $('vsPill').textContent = tr('Bir arkadaşın {s} puan yaptı. Geçebilir misin?').replace('{s}', fmt(vs.s));
  renderXmas();
  audio.music(true);
  // günün ilk açılışında ödül kendiliğinden gelir; alınmadan geçilirse her oyun sonunda yeniden açılmaz (menüdeki nokta kalır)
  // adsız oyuncuya ad oturumda bir kez sorulur: kartta sorulduysa menüde yeniden açılmaz
  if (!tutorialPending && !nameAsked && netOn() && !myName()) setTimeout(() => { if (state === 'title' && !dressing && !menuModal() && !myName()) { nameAsked = true; openProfile(); } }, 700);
  else if (!tutorialPending && !dailyAuto && dailyState().ready && store.get(KEY_DAILY_AUTO, '') !== dayKey()) setTimeout(() => { if (state === 'title' && !dressing && !menuModal()) { dailyAuto = true; store.set(KEY_DAILY_AUTO, dayKey()); openDaily(); } }, 700);
}
function cityWeather() { // menüde şehir değişince o şehirde olmayan hava (İzmir'de kar) yeniden çekilir
  if (!daily && !weatherOk(weather, city.wx)) weather = pickWeather(city.wx, (ach.st.runs || 0) < 3);
  setWeatherFx(weather, city.rainK); // yağmur yoğunluğu şehre göre (Rize sağanak)
}
// yarım uçuş: durdurup menüye çıkan, telefonu kapatan ya da güncelleme gelen oyuncu kaldığı yerden sürdürür (günün uçuşu hariç).
// stashRun her yazışında tazeler (cüzdan da o an yazılır: simit iki kez sayılmaz); çarpınca ya da yeni uçuşta silinir.
const KEY_FLIGHT = 'simit-martisi-flight';
let resuming = null; // startGame bunu görünce yeni uçuş yerine kayıttakini kurar
const savedFlight = () => { const f = store.get(KEY_FLIGHT, null); return f && f.v === 1 && f.dist > 0 && CITIES.some(c => c.id === f.city && !c.soon) ? f : null; };
function saveFlight() {
  if (daily || tutorialPending || dist < 50 || (state !== 'play' && state !== 'paused')) return;
  store.set(KEY_FLIGHT, { v: 1, at: Date.now(), city: city.id, weather, ticket: runTicket(), score: total(), best, dist, points, simitCount, goldCount, banked, recPaid, recBase, carry0, bestCombo, playT, runReal, noEat, full, warmth,
    egg1818, revives, fishRev, adRevived, fishRun, fishTry, fishEarly, xpGot, recRun, run: { ...run }, ach: { ...achRun }, pw: { ...pw }, bag: bagUsed });
}
function restoreFlight(f) { // resetWorld dünyayı f.dist'ten kurduktan sonra uçuşun sayaçları
  ({ best, points, simitCount, goldCount, banked, recPaid, recBase, carry0, bestCombo, playT, runReal, noEat, full, warmth, egg1818, revives, fishRev, adRevived, fishRun, fishTry, fishEarly, xpGot, recRun } = f);
  Object.assign(run, f.run); achRun = { ...f.ach }; Object.assign(pw, f.pw); bagUsed = { ...f.bag };
  lastEatD = dist; tierN = Math.floor(tierAt(dist) + 1e-6);
}
function resumeFlight(end) {
  const f = savedFlight(); if (!f || state !== 'title') return;
  show('flightPanel', false);
  if (city.id !== f.city) { useCity(cityOf(f.city)); store.set(KEY_CITY, f.city); }
  resuming = f; startGame(); resuming = null;
  if (state !== 'play') return;
  if (end) { cause = 'quit'; showOver(); show('reviveBtn', false); show('fishBtn', false); return; }
  state = 'countdown'; countdown = CD_STEP * 3; cdShown = 0; easeIn(); show('countdown');
}
function startGame() {
  recShowClose();
  readView(); // boyut olayını kaçıran telefon olursa uçuş yine doğru genişlikle başlar
  if (!cityOpen(city)) { bump($('cityPick'), 'shake'); vibrate(30); return; }
  cdHold = 0; // haritada yeni seçilen şehrin yarım kalan ufku/vitrini geri sayımda kare kare biter (eskiden burada tek seferde: telefonda 1+ sn donma)
  show('giftPill', false);
  audio.unlock();
  sfx.click();
  const back = resuming;
  if (!back && !daily) store.set(KEY_FLIGHT, null);
  misPending = false; refillMissions(); if (back) resumeRun(Date.now() - back.at < 2e7 ? back.ticket : null); else startRun(); if (netOn() && Date.now() - boardAt > 6e5) refreshBoard(); fishSync(false); gullSize(); hicT = 2.5; hicY = 0; // sıralama bileti: skor uçuş süresine göre denetlenir
  achRun = {}; saidRun.clear(); recRun = false; recPend = 0; tierN = Math.floor(tierAt(AT_M) + 1e-6);
  if (!back) for (const m of missions) { m.p0 = misDef(m.k).total ? m.p || 0 : 0; m.wasDone = m.done; m.v = null; } // görevler panelinde çubuk buradan dolar
  misPending = true;
  if (back) { weather = back.weather; applyWeather(weather); setWeatherFx(weather, city.rainK); }
  resetWorld(!back && (daily || state !== 'title'), back ? back.dist : AT_M); state = 'play';
  bagUsed = {}; if (back) restoreFlight(back); renderBag(); xmStart();
  qWarm = 4; capStart();
  show('title', false); show('over', false); show('hud'); show('pause', false);
  for (const id of ['missionsPanel', 'achPanel', 'dailyPanel', 'upPanel', 'boardPanel', 'profilePanel', 'settings', 'dayRunPanel', 'roadPanel', 'shopPanel', 'giftPanel', 'flightPanel']) show(id, false);
  shownScore = shownSimit = shownDist = shownFish = -1; shownMult = 0; scoreLen = -1;
  ui.combo.classList.remove('on');
  renderPowers();
  if (tutorialPending) startTutorial();
  if (daily) { // kalkışta üstte kısa kart: günün kuralı (iskele kartıyla aynı yer, uçuşta başka yazı yok)
    $('arriveSub').textContent = tr('Günün uçuşu'); $('arriveName').textContent = tr(dayRule.name).toLocaleUpperCase(window.I18N.lang === 'tr' ? 'tr' : 'en'); $('arriveGain').textContent = '';
    bump($('arrive'), 'on');
  }
  sfx.horn(); sfx.cry(0.12, 0.6);
  audio.music(true); audio.duck(false);
  updateHud();
}
function crash(why) {
  if (state !== 'play' || invuln > 0 || god) return;
  if (pw.shield > 0) { // kalkan çarpmayı yutar
    pw.shield = 0; invuln = 1.3; hitStop = 0.07; trauma = Math.min(1, trauma + 0.45);
    sparkle(gull.position, 40, 0x8fd3ff, 7, 0.7, 0.6);
    flats.emit(gull.position, 16, { speed: 7, life: 0.8, size: 0.5, color: [0x8fd3ff, 0xffffff], gravity: 4 });
    sfx.shieldBreak(); vibrate(40); renderPowers();
    return;
  }
  if (!daily) store.set(KEY_FLIGHT, null);
  state = 'dead'; cause = why; crashT = 0; vy = 5.5; crashObs = null; ui.powers.textContent = '';
  hitStop = 0.14; timeScale = 0.3; trauma = 0.6; // çarpma anında kısa bir vuruş; sonrası sakin
  bump(ui.flash, 'flashing');
  sfx.crash(); vibrate([60, 40, 90]);
  audio.duck(true);
  flats.emit(gull.position, 26, { speed: 6, life: 1.6, size: 0.42, color: [0xffffff, 0xf0f0f0, 0xaab4c0], gravity: 2.5, drag: 2.4, flutter: 5 });
  sparkle(gull.position, 24, 0xffffff, 8, 0.4, 0.3);
  hideTutorial();
}
function showOver() {
  if (!daily) store.set(KEY_FLIGHT, null);
  show('warm', false); shownWarm = -1; show('hungry', false); shownFull = -1;
  state = 'over'; overLock = 0.8; capEnd(); applyQUp(); applyShadows();
  const final = total();
  const isBest = final > best, prevBest = best, askName = isBest && final > 0 && netOn() && !myName();
  if (isBest) { best = final; store.set(KEY_BEST, best); }
  const msg = { quit: 'Uçuş bitti', 'rakip martıya': 'Martı kavgası!', 'uçurtmaya': 'Uçurtmaya dolandın!', 'bacaya': 'Bacaya çarptın!', 'otobüse': 'Otobüse çarptın!', 'trene': 'Trene çarptın!', 'çite': 'Çite çarptın!', 'fenere': 'Taş fenere çarptın!', 'bambuya': 'Bambuya çarptın!', 'bıçağa': 'Bıçağa çarptın!', 'wasabiye': 'Wasabiye çarptın!', 'tekneye': 'Tekneye çarptın!', 'kağıt fenere': 'Kâğıt fenere çarptın!', 'köprü ayağına': 'Köprü ayağına çarptın!', 'yengece': 'Dev yengece çarptın!', 'dev kitaba': 'Dev kitaba çarptın!', 'amforaya': 'Amforaya çarptın!', 'ahtapot koluna': 'Ahtapota yakalandın!', 'batık heykele': 'Batık heykele çarptın!', 'hortuma': 'Hortuma kapıldın!', 'zincire': 'Zincire çarptın!', 'uçan halıya': 'Uçan halıya çarptın!', 'küpe': 'Küpe çarptın!', 'yanlış kapıya': 'Yanlış kapıya çarptın!', 'dikilitaşa': 'Dikilitaşa çarptın!', 'dev patiye': 'Kedinin patisine yakalandın!', 'lahde': 'Lahde çarptın!', 'papirüs sütununa': 'Sütuna çarptın!', 'yuvarlanan taşa': 'Yuvarlanan taşa çarptın!', 'kayaya': 'Kayaya çarptın!', 'teraziye': 'Teraziye çarptın!', 'sazlığa': 'Sazlığa çarptın!', 'timsaha': 'Timsaha yakalandın!', 'dev ayağa': 'Dev ayağa çarptın!', 'heykele': 'Heykele çarptın!', 'renkli kapıya': 'Kapalı kapıya çarptın!', 'çömleklere': 'Çömleklere çarptın!', 'baraj kapağına': 'Baraj kapağına çarptın!', 'granite': 'Kayaya çarptın!', 'dansçılara': 'Dansçılara çarptın!', 'davula': 'Davula çarptın!', 'kaleciye': 'Kaleci seni yakaladı!', 'defansa': 'Defansa takıldın!', 'havai fişeğe': 'Havai fişeğe çarptın!', 'dev dalgaya': 'Dalgaya kapıldın!', 'anakondaya': 'Anakondaya çarptın!', 'ağaca': 'Ağaca çarptın!', 'perdeye': 'Perdeye dolandın!', 'kontrbasa': 'Kontrbasa çarptın!', 'papağana': 'Papağana çarptın!', 'piranalara': 'Piranalara çarptın!', 'şelaleye': 'Şelaleye çarptın!', 'kelebeğe': 'Dev kelebeğe çarptın!', 'dev çiçeğe': 'Dev çiçeğe çarptın!', 'buluta': 'Buluta çarptın!', 'yıldırıma': 'Yıldırım çarptı!', 'capoeira ustasına': 'Tekmeye denk geldin!', 'meyve kulesine': 'Meyve kulesine çarptın!', 'asansöre': 'Asansöre çarptın!', 'çizgili fenere': 'Fenere çarptın!', 'yelkenliye': 'Yelkenliye çarptın!', 'balina kuyruğuna': 'Balina kuyruğuna çarptın!', 'kardan adama': 'Kardan adama çarptın!', 'buz duvarına': 'Buz duvarına çarptın!', 'bayrağa': 'Bayrağa çarptın!', 'çama': 'Çama çarptın!', 'buz heykeline': 'Buz heykeline çarptın!', 'taş köprüye': 'Taş köprüye çarptın!', 'vaporettoya': 'Vaporettoya çarptın!', 'kazığa': 'Kazığa çarptın!', 'kafe şemsiyesine': 'Kafe şemsiyesine çarptın!', 'güvercinlere': 'Güvercinlere daldın!', 'bayrak direğine': 'Bayrak direğine çarptın!', 'güvenlik ağına': 'Güvenlik ağına takıldın!', 'çamaşıra': 'Çamaşırlara dolandın!', 'pizza fırınına': 'Pizza fırınına çarptın!', 'limon ağacına': 'Limon ağacına çarptın!', 'çardak direğine': 'Çardak direğine çarptın!', 'serviye': 'Serviye çarptın!', 'antik sütuna': 'Antik sütuna çarptın!', 'kemer kalıntısına': 'Yıkık kemere çarptın!', 'yarış arabasına': 'Yarış arabasına çarptın!', 'heykele': 'Heykele çarptın!', 'mangala': 'Mangala çarptın!', 'su kemerine': 'Su kemerine çarptın!', 'lav taşına': 'Lav taşına çarptın!', 'çana': 'Çana çarptın!', 'kayalığa': 'Kayalığa çarptın!', 'renkli eve': 'Renkli eve çarptın!', 'zeytin ağacına': 'Zeytin ağacına çarptın!', 'değirmen taşına': 'Değirmen taşına çarptın!', 'mağara duvarına': 'Mağara duvarına çarptın!', 'fıskiyeye': 'Fıskiyeye çarptın!', 'kirişe': 'Kirişe çarptın!', 'tabelaya': 'Tabelaya çarptın!', 'direğe': 'Direğe çarptın!', 'yelkene': 'Yelkene takıldın!', 'dev taksiye': 'Taksiye çarptın!', 'sosis arabasına': 'Sosis arabasına çarptın!', 'çelik kirişe': 'Çelik kirişe çarptın!', 'su deposuna': 'Su deposuna çarptın!', 'dev balona': 'Dev balona çarptın!', 'köprü kanadına': 'Köprü kanadına çarptın!', 'trombona': 'Trombona çarptın!', 'dev saksofona': 'Saksofona çarptın!', 'dev kurbağaya': 'Kurbağaya çarptın!', 'mantarlı kütüğe': 'Kütüğe çarptın!', 'dev maskeye': 'Maskeye çarptın!', 'dönen çarka': 'Çarka çarptın!', 'boyacı iskelesine': 'Boyacı iskelesine çarptın!', 'dev huniye': 'Trafik hunisine çarptın!', 'geçen tramvaya': 'Tramvaya çarptın!', 'posta kutusuna': 'Posta kutusuna çarptın!', 'dev foka': 'Foka çarptın!', 'su ejderhasına': 'Ejderhaya çarptın!', 'lav fıskiyesine': 'Lav fıskiyesine çarptın!', 'bazalt sütuna': 'Bazalt sütuna çarptın!', 'ateş topuna': 'Ateş topuna çarptın!', 'ateş dansçısına': 'Ateş dansçısına çarptın!', 'tiki heykeline': 'Tiki heykeline çarptın!', 'dev dalgaya': 'Dalgaya çarptın!', 'kambur balinaya': 'Balinaya çarptın!', 'dev tabloya': 'Tabloya çarptın!', 'boya kavanozuna': 'Boya kavanozuna çarptın!', 'bisikletliye': 'Bisikletliye çarptın!', 'ilan sütununa': 'İlan sütununa çarptın!', 'makaron kulesine': 'Makaron kulesine çarptın!', 'aşk kilidine': 'Aşk kilidine çarptın!', 'atlı şövalyeye': 'Atlı şövalyeye çarptın!', 'kumdan kaleye': 'Kumdan kaleye çarptın!', 'sur duvarına': 'Sur duvarına çarptın!', 'kapalı kapıya': 'Kapalı kapıya çarptın!', 'şövalye zırhına': 'Şövalye zırhına çarptın!', 'dev uçurtmaya': 'Uçurtmaya çarptın!', 'dev ıstakoza': 'Istakoza çarptın!', 'petank topuna': 'Çelik topa çarptın!', 'ayçiçeğine': 'Ayçiçeğine çarptın!', 'dev klakete': 'Klakete çarptın!', 'projektöre': 'Projektöre çarptın!', 'dev flamingoya': 'Flamingoya çarptın!', 'parfüm şişesine': 'Parfüm şişesine çarptın!', 'satranç taşına': 'Satranç taşına çarptın!', 'metro trenine': 'Trene çarptın!', 'istasyon direğine': 'Tabelaya çarptın!', 'açılan kanada': 'Köprüye çarptın!', 'dev fincana': 'Fincana çarptın!', 'dev yelpazeye': 'Yelpazeye çarptın!', 'mozaik sütuna': 'Mozaik sütuna çarptın!', 'koşan boğaya': 'Boğaya çarptın!', 'dansçı heykeline': 'Dansçı heykeline çarptın!', 'dev dondurmaya': 'Dondurmaya çarptın!', 'dev plaj topuna': 'Plaj topuna çarptın!', 'atlıkarıncaya': 'Atlıkarıncaya çarptın!', 'dev fındıkkırana': 'Fındıkkırana çarptın!', 'sallanan sarkaca': 'Sarkaca çarptın!', 'dev mantara': 'Dev mantara çarptın!', 'asılı konteynere': 'Konteynere çarptın!', 'dev ördeğe': 'Dev ördeğe çarptın!', 'oltaya': 'Oltaya takıldın!', 'cama': 'Cama çarptın!', 'korsana': 'Korsan teknesine çarptın!', 'gulete': 'Gulete çarptın!', 'feribota': 'Feribota çarptın!', 'mavnaya': 'Çay mavnasına çarptın!', 'dalgaya': 'Dalgaya kapıldın!', 'teleferiğe': 'Teleferik halatına takıldın!', 'vapura': 'Bandırma Vapuruna çarptın!', 'vince': 'Vinç halatına takıldın!', 'truvaya': 'Truva Atına çarptın!', 'kaleye': 'Kızkalesi surlarına çarptın!', 'sütuna': 'Devrilen sütuna çarptın!', 'halata': 'Halata takıldın!', 'boyacıya': 'Boyacı iskelesine çarptın!', 'paraşüt ipine': 'Paraşüt ipine takıldın!', 'paraşütçüye': 'Paraşütçüye çarptın!', 'açlıktan': 'Açlıktan düştün!', 'soğuktan': 'Donup düştün!' };
  $('overTitle').textContent = tr(msg[cause] || 'Pat!');
  $('stSimit').textContent = fmt(Math.floor(simitCount));
  $('stDist').textContent = `${fmt(Math.round(dist))} m`;
  ui.powers.textContent = '';
  renderRouteLine();
  $('overBest').textContent = ''; // rekor yazılmaz; yeni rekorda ayrı rozet çıkar
  $('newRecord').classList.toggle('hidden', !isBest);
  if (daily) { // mod uçuşu: modun günlük en iyisi; günün ilk mod uçuşu seri ödülünü verir. Skor rekora ve sıralamaya da gider (aşağıda)
    const id = dayRule.id, d = dayRun(id), gift = d.paid ? 0 : dayGift(d.streak);
    dayRunSet(id, o => { o.best[id] = Math.max(d.best, final); o.runs[id] = Math.max(1, d.runs); o.paid = true; });
    if (gift) { wallet += gift; store.set(KEY_WALLET, wallet); }
  }
  { // haftalık sıra: sunucudan gelir; gelene kadar (ya da ağ yoksa) cihazdaki haftalık en iyi görünür
    recordRun(final);
    const seq = ++overSeq;
    $('overRank').textContent = daily ? `${tr(dayRule.name)} · ${fmt(dayLeft(dayRule.id))}/${DAY_RUNS} ${tr('hak')}` : ''; // sıra yazılmaz (sıralama panelinde görünür)
    submitScore(final, Math.floor(dist), city.id, runReal).then(r => {
      if (!r || seq !== overSeq) return;
      myRank = r;
      if (askName) $('overNameT').textContent = tr('Sıralamada {n}. oldun! Adın görünsün mü?').replace('{n}', fmt(r));
    });
  }
  // adsız oyuncu ("Martı 1234") rekor kırınca: sıralamada adı görünsün diye bitiş ekranında ad kutusu (gururlandığı an sorulur)
  show('overName', askName); show('overNameErr', false); if (askName) nameAsked = true;
  if (askName) { $('overNameT').textContent = tr('Sıralamada adın görünsün!'); $('overNameInput').value = ''; $('overNameInput').placeholder = tr('Adını yaz'); }
  { // meydan okuma: arkadaşını geçtiysen kaydedilir (paylaşım metni için); bitiş ekranında yazı yok (Arda istemedi)
    const beat = !daily && !!vs && !vs.won && final > vs.s;
    show('overVs', false);
    if (beat) { vs.won = true; store.set(KEY_VS, vs); }
    shareWon = beat; shareLbl = tr('Paylaş'); $('shareBtn').textContent = shareLbl;
  }
  const achBefore = achReady(), bdgBefore = badgesGot(); achRecord();
  if (!revives) countMission('runs');
  checkMissions(); for (const m of missions) m.v = misProgress(m); // menüye dönünce uçuş sayaçları sıfırlanır: panel bu uçuşun ilerlemesini buradan dolar
  store.set(KEY_MIS, missions); bank();
  // rekor bonusu: rekor kıran, bu uçuşta cüzdana kazandığı kadar bir daha alır (yeniden doğuşla ikinci rekorda yalnız yeni kısmı)
  const recNew = isBest ? Math.max(0, banked - recBase) : 0, recGain = Math.round(recNew * (perk('medal') ? 1.25 : perk('yaka') ? 1.15 : 1)); // Altın madalya: +%25
  if (recGain) { recBase += recNew; recPaid += recGain; wallet += recGain; store.set(KEY_WALLET, wallet); }
  { const xp = Math.max(0, runXp() - xpGot), f0 = rank.xp / xpNeed(rank.lv); xpGot += xp; renderXp(xp, f0, addXp(xp)); }
  { // sıradaki kostüm: en ucuz alınmamış parçaya ne kadar kaldı
    const next = COSTUMES.filter(c => !c.lv && !c.ev && !look.owned.includes(c.id)).map(c => [c, priceOf(c)]).sort((a, b) => a[1] - b[1])[0];
    show('overNext', false); // sıradaki kostüm çubuğu gösterilmez
    if (next) {
      const [c, p] = next, have = Math.min(wallet, p);
      $('overNext').innerHTML = `<span>${tr(wallet >= p ? 'Alabilirsin' : 'Sıradaki kostüm')}: <b>${esc(tr(c.name))}</b></span><span class="lvl-bar"><i style="transform:scaleX(${(have / p).toFixed(3)})"></i></span><small>${fmt(have)}/${fmt(p)}</small>`;
    }
  }
  { const n = achReady() - achBefore, nb = badgesGot() - bdgBefore; show('overAch', n > 0 || nb > 0);
    const part = (k, s) => (k > 0 ? `${tr(s)}${k > 1 ? ' ×' + k : ''}` : '');
    $('overAch').innerHTML = `<svg><use href="#i-medal"/></svg>${[part(n, 'Yeni başarım!'), part(nb, 'Yeni rozet!')].filter(Boolean).join(' · ')}`; }
  $('overEarn').innerHTML = `<span id="earnN">+0 <svg class="ico"><use href="#i-simit"/></svg></span>`
    + (fishRun ? `<span class="earn-fish">+${fmt(fishRun)} <svg class="ico"><use href="#i-fish"/></svg></span>` : '')
    + (xmRun && xmState().all <= XM_GOAL ? `<span class="earn-xmas">🎁 ${fmt(xmState().all)}/${fmt(XM_GOAL)}</span>` : '');
  show('hud', false); hideTutorial();
  // yeniden doğuş: balık harcayarak (her seferinde iki katı), portalda ayrıca uçuş başına bir kez ödüllü reklamla (iyi bir uçuşta)
  const canRevive = !!window.PF && !adRevived && final >= 250 && final >= prevBest * 0.4 && rewardReady();
  $('reviveLbl').textContent = tr('Reklam izle, devam et');
  $('reviveBtn').disabled = false;
  show('reviveBtn', canRevive); show('reviveNote', false);
  if (canRevive && window.PF.offerReward) window.PF.offerReward();
  renderFishBtn();
  const el = $('overScore');
  const reveal = () => { // bitiş kartı: puan sayar, cüzdana gelen (rekor bonusu dahil) tek sayaçta
    show('over'); setTimeout(() => state === 'over' && earnFlow(banked + recPaid), 700);
    const t0 = performance.now(), dur = Math.min(1400, 500 + final * 2);
    const step = (now) => {
      const k = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(final * e));
      if (k < 1) requestAnimationFrame(step);
      else { bump(el); if (isBest) { bump($('newRecord'), 'popin'); sfx.record(); confetti(); vibrate([30, 40, 30]); } }
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  };
  // rekor ekranı: uçuş başına bir kez, ilk birkaç uçuşun küçük rekorlarında yok (?rekor ile her uçuşta, yalnız yerelde)
  reveal(); if ((isBest && prevBest >= 150) || REC_TEST) recPend = final; // rekor ekranı uçuş gerçekten bitince (Tekrar uç / Ana menü): önce bitiş kartı, balıkla devam etme şansı
  audio.duck(false);
}
// oyun sonu: kazanılan simit sayarak artar, her adımda tıkırdar
function earnFlow(gain) {
  const n = $('earnN'); if (!n) return;
  const t0 = performance.now(), d = Math.min(1100, 300 + gain * 6);
  let last = 0;
  const step = now => {
    const k = clamp((now - t0) / d, 0, 1), v = Math.round(gain * (1 - Math.pow(1 - k, 2))); // rAF zamanı t0'dan önce olabilir: k eksiye düşüp '+-9' yazıyordu
    n.firstChild.nodeValue = `+${fmt(v)} `;
    if (v !== last && v % 3 === 0) sfx.catch(2 + (v / 3) % 6);
    last = v;
    if (k < 1) requestAnimationFrame(step); else bump(n);
  };
  if (gain > 0) requestAnimationFrame(step); else n.firstChild.nodeValue = '+0 ';
}
// ---------------- maç sonu rekor ekranı ----------------
// Rekor kırılınca bitiş kartından önce tam ekran: gün batımı gökyüzünde arkada yavaşça dönen dev altın simit, havada süzülen
// simit parçaları; martı (giydiği kostümle) uzaktan süzülüp gelir, takla atar, fıçı gibi döner. Üstte kurdelede "Yeni rekor!" ve
// sayan puan. Dokununca (ya da tuşla) bitiş kartı açılır.
// Kostüm podyumu gibi: martı her karenin sonunda bu sahneye taşınır, karenin başında dünyadaki yerine döner (oyun mantığı bozulmaz).
// Sis aynı türde ama çok uzakta: gölgelendiriciler dünyadakiyle aynı kalır, rekor anında yeniden derleme (telefonda takılma) olmaz.
let recRun = false, recPend = 0, tierN = 0; // recPend: bu uçuşun bekleyen rekoru (yeniden doğuşla daha da büyürse son hâli)
// bitiş kartından çıkış (Tekrar uç / Ana menü / tuş): rekor bekliyorsa önce rekor ekranı, dokununca seçilen yere
function leaveOver(next) { if (adWait) return; if (overLock > 0) return; if (!recPend) return next(); const f = recPend; recPend = 0; show('over', false); recShowStart(f, next); }
const recS = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(40, 1, 0.1, 200), on: false, t: 0, lock: 0, snap: [], parent: null, ring: null, bits: [], done: null, final: 0 };
recS.cam.layers.enable(1); // toplu çizime alınmış martı parçaları burada tek tek çizilir
{
  const s = recS.scene;
  s.fog = new THREE.Fog(0xffffff, 900, 1000);
  s.background = canvasTex(4, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256);
    r.addColorStop(0, '#24306a'); r.addColorStop(0.38, '#7a4f9a'); r.addColorStop(0.66, '#f08a7a'); r.addColorStop(0.86, '#ffc27a'); r.addColorStop(1, '#ffe2a8'); g.fillStyle = r; g.fillRect(0, 0, 4, 256); });
  s.add(new THREE.HemisphereLight(0xffe8d0, 0x5a3a6a, 1.45));
  const key = new THREE.DirectionalLight(0xfff2dc, 1.4); key.position.set(2, 4, 6); s.add(key);
  const rim = new THREE.DirectionalLight(0xffb070, 1.2); rim.position.set(-3, 2, -6); s.add(rim);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
    map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,214,140,.75)'); r.addColorStop(0.35, 'rgba(255,170,90,.28)'); r.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }) }));
  halo.position.set(0, 1.4, -15); s.add(halo);
  const ring = makeSimit(true); ring.scale.setScalar(7); ring.position.set(0, 1.4, -14); s.add(ring); recS.ring = ring; // arkada dev altın simit
  for (let i = 0; i < 16; i++) { const m = makeSimitPiece(i % 5 === 0); s.add(m); recS.bits.push({ m, x: 0, y: 0, z: 0, v: 0, w: 0, ph: 0 }); }
}
function recBit(q, first) { q.x = rand(-6, 6); q.y = first ? rand(-5, 6) : rand(6, 8); q.z = rand(-11, -3); q.v = rand(0.9, 2); q.w = rand(-2.5, 2.5); q.ph = Math.random() * 6; q.m.scale.setScalar(rand(1, 1.5)); }
for (const q of recS.bits) recBit(q, true);
function recSnap() { // martının (ve kostüm parçalarının) dünyadaki pozu: karenin başında geri yüklenir
  let i = 0;
  gull.traverse(o => { let e = recS.snap[i]; if (!e) e = recS.snap[i] = { o: null, p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(), v: true };
    e.o = o; e.p.copy(o.position); e.q.copy(o.quaternion); e.s.copy(o.scale); e.v = o.visible; i++; });
  recS.snap.length = i;
}
function recRestore() {
  for (const e of recS.snap) { e.o.position.copy(e.p); e.o.quaternion.copy(e.q); e.o.scale.copy(e.s); e.o.visible = e.v; }
  if (recS.parent && gull.parent !== recS.parent) recS.parent.add(gull);
}
function recShowStart(final, done) {
  recS.on = true; recS.t = 0; recS.lock = 0.7; recS.done = done; recS.final = final; recS.parent = gull.parent; recS.snap.length = 0;
  $('rsScore').textContent = '0'; show('recShow'); sfx.record(); setTimeout(() => recS.on && sfx.record(), 380); vibrate([30, 40, 30, 40, 70]);
}
function recShowClose() { if (!recS.on) return; recRestore(); recS.on = false; recS.done = null; show('recShow', false); }
function recShowDone() {
  if (!recS.on || recS.lock > 0) return;
  recRestore(); recS.on = false; show('recShow', false);
  const f = recS.done; recS.done = null; if (f) setTimeout(f, 60); // dokunuş bitsin, sonra bitiş kartı / menü / yeni uçuş
}
// dokunuşun tamamı burada yutulur: ekran parmak kalkınca (click) kapanır, sonraki yer bir sonraki karede açılır.
// pointerdown'da kapanınca parmağın kalkışı açılan ana menüye düşüyor, "ekrana dokun" uçuşu başlatıyordu
for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup']) $('recShow').addEventListener(ev, e => e.stopPropagation());
$('recShow').addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); recShowDone(); });
const easeIO = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
function recDraw(dt) {
  recS.t += dt; recS.lock -= dt; const t2 = recS.t;
  recSnap(); recS.scene.add(gull);
  $('rsScore').textContent = fmt(Math.round(recS.final * Math.min(1, t2 / 1.2)));
  // giriş: aşağı soldan süzülüp gelir; sonra 4 sn'lik döngü: takla (dikey tam tur), fıçı dönüşü (kendi ekseninde), süzülme
  const k = Math.min(1, t2 / 1.1), e = 1 - Math.pow(1 - k, 3);
  let x = -3.5 * (1 - e) + Math.sin(t2 * 1.3) * 0.3 * e, y = -2.2 * (1 - e) + Math.sin(t2 * 2.4) * 0.15, z = -16 * (1 - e), pitch = 0.15, roll = 0.5 * (1 - e) + Math.sin(t2 * 1.7) * 0.1, flap = 10;
  const c = t2 - 1.1;
  if (c > 0) {
    const u = c % 4.2;
    if (u < 1.1) { // takla: dikey düzlemde çember çizer, gövde de tam tur döner
      const a = easeIO(u / 1.1) * Math.PI * 2, R = 1.25;
      y += R * (1 - Math.cos(a)); z -= R * Math.sin(a) * 1.4; pitch -= a; flap = 14;
    } else if (u > 1.9 && u < 2.6) { // fıçı dönüşü: kendi ekseninde bir tur, hafif yana kayar
      const v = (u - 1.9) / 0.7, a = easeIO(v) * Math.PI * 2;
      roll += a; x += Math.sin(v * Math.PI) * 0.9; flap = 4;
    }
  }
  gull.rotation.set(pitch, Math.PI + Math.sin(t2 * 0.9) * 0.18, roll);
  gull.position.set(x, y, z);
  flapGull(gull, t2 * flap, flap > 6 ? 1 : 0.4, 0.1);
  const w = innerWidth, h = innerHeight, cam = recS.cam; cam.aspect = w / h;
  const d = Math.max(7, 5.6 / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect)); // telefonda takla da sığsın
  cam.position.set(0, 0.9, d); cam.lookAt(0, 0.7, 0); cam.updateProjectionMatrix();
  recS.ring.rotation.z += dt * 0.35; recS.ring.rotation.x = 0.25 + Math.sin(t2 * 0.6) * 0.08;
  for (const q of recS.bits) { q.y -= q.v * dt; q.m.rotation.set(t2 * q.w + q.ph, t2 * q.w * 0.7, q.ph); q.m.position.set(q.x + Math.sin(t2 + q.ph) * 0.3, q.y, q.z); if (q.y < -6) recBit(q, false); }
  renderer.render(recS.scene, cam);
}
// ---------------- haftalık sıralama (net.js: gerçek oyuncular) ----------------
let boardCache = null, boardAt = 0, boardSeq = 0, overSeq = 0, myRank = 0, nameAsked = false;
// sekme: solda genel (herkesin en iyi skoru), sağda haftalık (pazar 00:00 UTC'de sıfırlanır, haftalık ödül buna göre). Seçim cihazda kalır
let boardTab = store.get('simit-martisi-board-tab', 'all') === 'wk' ? 'wk' : 'all';
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const refreshBoard = () => fetchBoard().then(b => { if (b) { boardCache = b; boardAt = Date.now(); if (b.me) myRank = b.me.rank; chaseFrom(b); } return b; });
// şikâyet et / engelle (App Store 1.2: kullanıcı içeriği = sıralamadaki oyuncu adı). Başka birinin şeridine dokununca altında iki düğme açılır.
// Şikâyet: hazır e-posta (ad, ülke, sıra, liste). Engelle: o ad bu cihazda sıralamadan gizlenir (sunucuda kimlik gösterilmediği için ada göre).
const REPORT_MAIL = 'pengu6476@gmail.com', KEY_BLOCKED = 'simit-martisi-blocked';
let blocked = new Set(store.get(KEY_BLOCKED, []));
const setBlocked = s => { blocked = s; store.set(KEY_BLOCKED, [...s].slice(-200)); };
function reportName(name, cc, r) {
  const subj = tr('Simit Martısı: oyuncu adı şikâyeti'), body = `${tr('Şikâyet edilen ad')}: ${name}\n${tr('Ülke')}: ${cc}\n${tr('Sıra')}: #${r} (${boardTab === 'wk' ? tr('Haftalık') : tr('Genel')})\n${tr('Senin adın')}: ${shownName() || '-'}\n\n`;
  const a = document.createElement('a'); a.href = `mailto:${REPORT_MAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`; a.target = '_blank'; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
}
function boardRowTap(e) {
  const btn = e.target.closest('button[data-act]'), list = $('boardList');
  if (btn) {
    const row = btn.closest('li.acts'), name = row.dataset.n;
    if (btn.dataset.act === 'report') { reportName(name, row.dataset.cc, row.dataset.r); row.classList.add('sent'); row.querySelector('.acts-msg').textContent = tr('Teşekkürler! E-posta açılmadıysa {m} adresine yaz.').replace('{m}', REPORT_MAIL); }
    else if (btn.dataset.act === 'block') { const s = new Set(blocked); s.add(name); setBlocked(s); sfx.tick && sfx.tick(); renderBoard(); }
    return;
  }
  if (e.target.closest('#boardUnblock')) { setBlocked(new Set()); renderBoard(); return; }
  const li = e.target.closest('li[data-n]:not(.acts)'); if (!li) return;
  const open = list.querySelector('li.acts'), same = open && open.previousElementSibling === li;
  if (open) open.remove();
  if (same) return;
  const n = li.dataset.n;
  li.insertAdjacentHTML('afterend', `<li class="acts" data-n="${esc(n)}" data-cc="${esc(li.dataset.cc)}" data-r="${esc(li.dataset.r)}"><span class="acts-msg">${esc(n)}</span><button data-act="report">${esc(tr('Şikâyet et'))}</button><button data-act="block">${esc(tr('Engelle'))}</button></li>`);
  sfx.tick && sfx.tick();
}
function boardMsg(info, line, tier = '') {
  $('boardInfo').textContent = info;
  $('boardList').innerHTML = line ? `<li class="gap msg">${line}</li>` : '';
  $('boardTier').innerHTML = tier;
}
// haftalık ödül (sunucu: give_weekly_prizes, her pazar 00:00 UTC). Rakamlar SQL ile aynı kalmalı.
const WEEK_PRIZE = [['1.', 6000, 5], ['2.', 4000, 3], ['3.', 3000, 2], ['4–10.', 1500, 0], ['', 250, 0]];
const nextPrizeAt = (now = new Date()) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + ((7 - now.getUTCDay()) % 7 || 7)));
function renderPrize() {
  const sim = '<svg class="ico"><use href="#i-simit"/></svg>', fi = '<svg class="ico"><use href="#i-fish"/></svg>';
  const when = nextPrizeAt().toLocaleString(window.I18N.locale, { weekday: 'long', timeZone: 'UTC' }) + ' 00:00 UTC'; // saat dilimine çevrilmez: herkes aynı yazıyı görür
  $('boardPrize').innerHTML = `<h3>${esc(tr('Haftalık ödül'))}</h3><ul>` +
    WEEK_PRIZE.map(([r, s, f]) => `<li><b>${esc(r || tr('Diğerleri'))}</b>${sim}${fmt(s)}${f ? `<span class="f">${fi}</span>${fmt(f)}` : ''}</li>`).join('') +
    `</ul><p class="next">${esc(tr('Sonraki ödül: {t}').replace('{t}', when))}</p>`;
}
function togglePrize(on = $('boardPrize').classList.contains('hidden')) {
  if (on) renderPrize();
  show('boardPrize', on); show('boardList', !on); show('boardTier', !on); $('boardHelp').classList.toggle('on', on);
}
async function renderBoard() {
  togglePrize(false); show('boardHelp', boardTab === 'wk');
  const seq = ++boardSeq, bestLine = best > 0 ? `${tr('Rekor')} ${fmt(best)}` : '';
  $('boardName').textContent = myName() ? `${myName()} ✎` : tr('Ad seç');
  boardMsg(tr('Yükleniyor…'), '');
  const b = netOn() ? await refreshBoard() : null;
  if (seq !== boardSeq) return;
  if (!b) return boardMsg(tr('Bağlantı yok'), tr('Sıralama şu an açılamadı. İnternete bağlanınca tekrar dene.'), bestLine);
  const hasWk = !!b.wk, tab = hasWk ? boardTab : 'all', src = tab === 'wk' ? b.wk : b; // eski sunucu wk göndermezse yalnız genel
  show('boardTabs', hasWk); show('boardHelp', tab === 'wk'); // ödül haftalık listeye göre: "?" yalnız orada
  for (const el of $('boardTabs').children) { el.classList.toggle('on', el.dataset.t === tab); el.setAttribute('aria-selected', el.dataset.t === tab); }
  if (tab === 'wk' && !b.wk.on) { // ilk hafta henüz başlamadı
    const when = nextPrizeAt().toLocaleString(window.I18N.locale, { weekday: 'long', timeZone: 'UTC' }) + ' 00:00 UTC';
    return boardMsg('', esc(tr('Haftalık sıralama {t} itibarıyla başlıyor. Ondan sonra uçanlar burada görünür.').replace('{t}', when)));
  }
  $('boardInfo').textContent = tr('{n} oyuncu').replace('{n}', fmt(src.total));
  const li = (r, cc, name, score, cls = '', lv = 0) => `<li class="${cls}${r >= 1 && r <= 3 ? ' rk' + r : ''}"${/\bme\b/.test(cls) ? '' : ` data-n="${esc(name)}" data-cc="${esc(cc || '')}" data-r="${r}"`}><b>${r ? '#' + fmt(r) : '—'}</b><i class="blv">${lv > 0 ? fmt(lv) : ''}</i><img src="${flag(cc)}" alt=""><span>${esc(name)}</span><em>${score}</em></li>`; // seviye bayrağın solunda; başkasının şeridi dokununca şikâyet/engelle açar
  const me = src.me, all = src.top || [], top = all.filter(t => t.me || !blocked.has(t.name)); // engellenen adlar bu cihazda görünmez (sıra numaraları sunucununki)
  let html = top.map(t => li(t.rank, t.me ? ccOf() : t.cc, t.name, fmt(t.score), t.me ? 'me' : t.rank <= 3 ? 'top' : '', t.me ? rank.lv : t.lv)).join('');
  if (!top.length) html = `<li class="gap msg">${tr('Henüz kimse uçmadı. İlk sen ol!')}</li>`;
  if (me && !top.some(t => t.me)) html += `<li class="gap">⋮</li>` + li(me.rank, ccOf(), shownName(), fmt(me.score), 'me', rank.lv);
  if (!me) html += li(0, ccOf(), shownName() || tr('Sen'), tr('Henüz uçmadın'), 'me', rank.lv);
  const list = $('boardList'); list.innerHTML = html;
  const meEl = list.querySelector('.me'); if (meEl) setTimeout(() => meEl.scrollIntoView({ block: 'nearest' }), 0);
  $('boardTier').innerHTML = `<p class="board-ugc">${esc(tr('Uygunsuz bir ada dokun: şikâyet et ya da engelle.'))}` +
    (blocked.size ? ` <button class="link" id="boardUnblock">${esc(tr('{n} engelli oyuncu · engelleri kaldır').replace('{n}', fmt(blocked.size)))}</button>` : '') + '</p>';
}
// ---------------- profil: ad ----------------
function renderNameChip() { $('profileName').textContent = myName() || shownName() || tr('Ad seç'); $('profileFlag').src = flag(ccOf()); $('profLv').textContent = fmt(rank.lv); }
// ülke seçici: adlar oyuncunun dilinde, alfabetik; listede olmayan (dilden tahmin edilmiş) ülke de en üstte görünür
function fillCountries() {
  const sel = $('ccSelect'), cur = ccOf(), lang = (window.I18N && window.I18N.lang) || 'tr';
  let dn = null; try { dn = new Intl.DisplayNames([lang, 'en'], { type: 'region' }); } catch (e) {}
  const name = c => { try { return (dn && dn.of(c)) || c; } catch (e) { return c; } };
  const list = (COUNTRIES.includes(cur) ? COUNTRIES : [cur, ...COUNTRIES]).map(c => [c, name(c)]).sort((a, b) => a[1].localeCompare(b[1], lang));
  sel.innerHTML = list.map(([c, n]) => `<option value="${c}">${esc(n)}</option>`).join('');
  sel.value = cur; $('ccFlag').src = flag(cur);
}
function openProfile() {
  backTo.profilePanel = null;
  const inp = $('nameInput');
  inp.value = myName(); inp.placeholder = tr('Adını yaz'); show('nameErr', false); fillCountries(); accOpen(false); moveReset(); delReset(); invReset(); nameDirty();
  show('profilePanel');
  if (!inp.value) setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 60); // adı olana klavye fırlamasın: panel yarıya iniyordu
}
function nameDirty() { show('saveName', $('nameInput').value.trim() !== myName() || $('ccSelect').value !== ccOf()); } // Kaydet yalnız kaydedilecek bir şey varken
function accOpen(on) { show('accBox', on); $('accOpen').setAttribute('aria-expanded', on); }
function saveName(inp = $('nameInput'), err = $('nameErr')) {
  const v = inp.value;
  const rude = validName(v) && rudeName(v), tur = ((window.I18N && window.I18N.lang) || 'tr') === 'tr';
  const bad = !validName(v) ? 'En az 2 harf yaz.' : rude ? 'Bu ad kullanılamaz, başka bir ad seç.' : '';
  if (bad) {
    err.textContent = !(rude && tur) ? tr(bad) : oddName(v) ? 'Hile yok! 😤 Yalnızca Türkçe harf, rakam ve emoji kullanabilirsin.' : 'Ayıp! 😤 Burası martıların yeri, düzgün bir isim koy. Yoksa adını biz koyarız!';
    show(err.id); vibrate(rude ? [60, 40, 60] : 40); if (rude) inp.value = ''; return;
  }
  if (inp.id === 'nameInput' && $('ccSelect').value !== ccOf()) setCountry($('ccSelect').value);
  const wasOpen = !$('profilePanel').classList.contains('hidden');
  setName(v); inp.blur(); show('profilePanel', false); show('overName', false); renderNameChip(); sfx.gold();
  if (wasOpen) goBack('profilePanel');
  if (!$('boardPanel').classList.contains('hidden')) renderBoard();
}

// ---------------- cüzdan ve kostümler ----------------
function bank() {
  const units = carry0 + (simitCount + goldCount * (perk('pirate') ? 4 : 3)) * (setIs('fr') ? 1.2 : perk('golden') ? 1.12 : perk('ressamb') ? 1.05 : 1) + Math.max(0, dist - AT_M) / WALLET_M * WALLET_RATE * (setIs('eg') ? 1.2 : perk('sunset') ? 1.1 : perk('firavun') ? 1.08 : 1); // Gün batımı: mesafeden +%10 // Altın martı: +%12; mesafe de kazandırır
  const earned = Math.floor(units / WALLET_RATE), gain = earned - banked;
  if (gain > 0) { banked = earned; wallet += gain; store.set(KEY_WALLET, wallet); }
  store.set(KEY_CARRY, Math.round((units - earned * WALLET_RATE) * 100) / 100); // artan kısım sonraki uçuşa
}
// ids: giyili olanlar; kostüm panelinde seçilen parça önizleme olarak üstüne giydirilir
function applyLook(ids = look.on) {
  for (const c of COSTUMES) if (outfit[c.id]) outfit[c.id].visible = ids.includes(c.id);
  if (QS.has('gece3') && !ids.includes('night')) ids = withItem(ids, COSTUMES.find(c => c.id === 'night')); // deneme: kayda dokunmadan giydirir
  paintGull(gull, gull.userData.paint = COSTUMES.find(c => c.slot === 'body' && ids.includes(c.id))?.id || 'player'); // paint: gece 3 gözleri (tickEyeGlow)
  try { if (dressing) renderSet(ids); } catch (e) {} // açılışta applyLook, dressing tanımlanmadan çalışır
}
// set şeridi: en az iki parçası takılı olan set; tamamsa altın, değilse eksik parçayı söyler
let setShown = '';
function renderSet(ids) {
  const el = $('wardSet'), best = SETS.map(st => [st, st.ids.filter(id => ids.includes(id)).length]).sort((a, b) => b[1] - a[1])[0];
  if (!best || best[1] < 2) { show('wardSet', false); setShown = ''; return; }
  const [st, n] = best, done = n === st.ids.length, miss = st.ids.find(id => !ids.includes(id));
  el.innerHTML = done ? `✨ ${esc(tr(st.name))} · ${esc(tr(setPerk(st)))}`
    : `${esc(tr(st.name))} ${fmt(n)}/${fmt(st.ids.length)} <span class="n">· ${esc(tr(COSTUMES.find(c => c.id === miss).name))}</span>`;
  el.classList.toggle('done', done); show('wardSet');
  const key = done ? st.name : '';
  if (key && key !== setShown) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); sfx.setDone(); }
  setShown = key;
}
const slotOf = id => COSTUMES.find(x => x.id === id).slot;
const withItem = (ids, c) => ids.filter(id => slotOf(id) !== c.slot).concat(c.id); // aynı yuvada (baş, göz, boyun...) tek parça
applyLook();
// günün fırsatı: her gün alınmamış kostümlerden biri %40 indirimli; o gün alınınca yenisi ertesi gün gelir
function dealToday() { // günün indirimi: yalnızca tarihten seçilir (gece 00:00'da değişir); yenilemek, kayıt silinmesi ya da alım onu değiştirmez
  const day = dayKey(), d = store.get(KEY_DEAL, {}) || {};
  if (d.day === day) return d.id;
  const h = hash('deal', day), n = COSTUMES.length;
  let id = '';
  for (let i = 0; i < n; i++) { const c = COSTUMES[(h + i) % n]; if (!c.lv && !c.ev && !look.owned.includes(c.id)) { id = c.id; break; } }
  store.set(KEY_DEAL, { day, id });
  return id;
}
const priceOf = c => (c.id === dealToday() ? Math.round((c.price * 0.8) / 10) * 10 : c.price);
let dressing = false, showcase = 0, cosSel = null; // cosSel: panelde dokunulan (önizlenen) kostüm
// açılışta yalnız görünen kutular yerleşir, simgeleri ve kalan kutular kare kare eklenir (hepsi birden orta telefonda ~0,5 sn donduruyordu)
function lateTiles() {
  const tiles = [...$('costumes').children], late = [...$('costumes').querySelectorAll('.cos-i > svg, .set-i svg')].slice(0, 60).concat(tiles.slice(innerWidth > innerHeight ? 20 : 14)); // dikeyde iki sıra görünür
  for (const e of late) e.style.display = 'none';
  const more = () => { for (const e of late.splice(0, 8)) e.style.display = ''; if (late.length) requestAnimationFrame(more); };
  requestAnimationFrame(() => requestAnimationFrame(more));
}
function openWardrobe() {
  if (state !== 'title') return;
  dressing = true; cosSel = null; $('wardNote').textContent = '';
  for (const id of ['missionsPanel', 'achPanel', 'dailyPanel', 'upPanel', 'boardPanel', 'profilePanel', 'settings', 'dayRunPanel', 'roadPanel', 'shopPanel', 'giftPanel', 'flightPanel']) show(id, false);
  renderWardrobe(); lateTiles(); show('title', false); show('wardrobe'); podEnter(); setShown = setOf(look.on)?.name || ''; renderSet(look.on); // açılışta ses yok
}
function reloadKeep() { try { sessionStorage.setItem('simit-martisi-keepw', weather); } catch (e) {} location.reload(); }
// dünya haritası (worldmap.js): başlıkta şehir adına dokununca açılır; şehir seçimi buradan
let mapping = false;
let mapFirst = false; // açılışın ilk karesinde yalnız yerleşim yapılır, çizim bir sonraki karede (ikisi birden telefonda uzun donuyordu)
function mapFrame(dt) {
  if (mapFirst) { mapFirst = false; return; }
  if ($('worldMap').style.visibility) $('worldMap').style.visibility = '';
  if (renderer.getPixelRatio() !== POD_PR) renderer.setPixelRatio(POD_PR); // haritada uçuş yok: ekranın tam çözünürlüğü
  mapDraw(renderer, dt, t);
}
function openMap() {
  if (state !== 'title' || mapping) return;
  for (const id of ['missionsPanel', 'achPanel', 'dailyPanel', 'upPanel', 'boardPanel', 'profilePanel', 'settings', 'dayRunPanel', 'roadPanel', 'shopPanel', 'giftPanel', 'flightPanel']) show(id, false);
  mapping = true; map.on = true; mapHome(city.id); mapPick(city.id, true);
  mapLayer();
  show('title', false); show('worldMap'); mapFirst = true; $('worldMap').style.visibility = 'hidden';
}
// haritanın heves katmanı: bitirilen şehirde bayrak, kilitlide bulut; haritada henüz görülmemiş yeni şehrin bulutu bir kez dağılır
const KEY_MAPSEEN = 'simit-martisi-mapseen';
const mapCities = () => CITIES.filter(c => !c.soon);
const mapUnseen = () => { const seen = store.get(KEY_MAPSEEN, null); return Array.isArray(seen) ? mapCities().filter(c => cityOpen(c) && !seen.includes(c.id)) : []; };
// kırmızı nokta (9 Aralık, Arda: yeni şehir açıldığını anlamadım): açılmış ama haritada henüz dokunulmamış şehirler. Bulut harita açılınca dağılır, nokta şehre dokununca gider
const KEY_MAPTAP = 'simit-martisi-maptap';
const newCities = () => { const l = store.get(KEY_MAPTAP, null); return Array.isArray(l) ? mapCities().filter(c => cityOpen(c) && !l.includes(c.id)).map(c => c.id) : []; };
function mapLayer() {
  const st = {}; let next = false;
  for (const c of mapCities()) st[c.id] = !cityOpen(c) ? (next ? 'locked' : (next = true, 'next')) : routeOf(c) === c.stops.length - 1 ? 'done' : 'open';
  mapState(st);
  const fresh = mapUnseen();
  for (const c of fresh) mapReveal(c.id);
  mapNew(newCities());
  if (fresh.length) setTimeout(() => { if (mapping) sfx.gold(); }, 700);
  store.set(KEY_MAPSEEN, mapCities().filter(cityOpen).map(c => c.id)); // ilk açılışta sessizce kaydolur: eski oyuncuya bulut yağmuru olmaz
}
// haritada seçilen şehrin kartı: ad, çarpan, iskele noktaları, hedef; kilitliyse açılma şartı
let mapSel = null;
function mapPick(id, quiet) {
  const c = id && CITIES.find(q => q.id === id); if (!c) return;
  mapSel = c; mapSelect(id);
  if (c !== city && cityOpen(c)) { useCity(c, true); store.set(KEY_CITY, c.id); cityWeather(); applyWeather(weather); resetWorld(false); } // açık şehre dokunmak onu seçer (haritayı kapatınca da seçili kalır)
  renderMapCard();
  if (!quiet) { const l = store.get(KEY_MAPTAP, null); if (Array.isArray(l) && !l.includes(id)) { l.push(id); store.set(KEY_MAPTAP, l); mapNew(newCities()); $('mapDot').classList.toggle('hidden', !newCities().length); } }
  if (!quiet) { sfx.click(); const el = $('mapCard'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
}
function renderMapCard() {
  const c = mapSel, open = cityOpen(c), far = routeOf(c), n = c.stops.length, done = far === n - 1, goal = Math.min(far + 1, n - 1);
  $('mapCity').innerHTML = tr(c.name) + (c.mult > 1 ? ` <em class="mult-tag">×${c.mult}</em>` : '');
  $('mapDots').innerHTML = c.stops.map((s, i) => `<i class="${open && i <= far ? 'got' : open && i === goal && !done ? 'goal' : ''}"></i>`).join('');
  $('mapDots').classList.toggle('locked', !open);
  if (!open) $('mapGoal').textContent = '🔒 ' + tr(c.after);
  else if (done) $('mapGoal').textContent = tr(c.end);
  else $('mapGoal').innerHTML = `${tr('Hedef')}: <b>${c.stops[goal][0]}</b> · ${fmt(Math.round(c.stops[goal][1] * STOP_K))} m`;
  $('mapGo').classList.toggle('locked', !open);
}
function mapGo() {
  const c = mapSel;
  if (!c || !cityOpen(c)) { bump($('mapGo'), 'shake'); vibrate(30); return; }
  closeMap(); // Seç: şehir seçili kalır, ana menüye dönülür (uçuş oradan başlar; haritada geri tuşu yok)
}
function closeMap() {
  if (!mapping) return;
  mapping = false; map.on = false; show('worldMap', false);
  renderer.setPixelRatio(flightPR()); // uçuşun çözünürlüğüne dön
  if (window.__reloadOnTitle && state === 'title') return reloadKeep(); // bekleyen sürüm yenilemesi
  if (state === 'title') { renderRouteMap(); renderMenuBadges(); show('title'); }
}
function closeWardrobe() {
  closeShopAsk(); // Esc ile kapanınca "Emin misin?" menüde açık kalmasın
  seeTab(wardTab); dressing = false; show('wardrobe', false);
  if (window.__reloadOnTitle && state === 'title') return reloadKeep(); // bekleyen sürüm yenilemesi: menüye dönünce, hava aynı
  cosSel = null; applyLook(); // satın alınmayan önizleme çıkarılır
  if (state === 'title') { $('titleWallet').textContent = walletTxt(); renderMenuBadges(); show('title'); }
}
// sekmeler: Kıyafet (göz, boyun, yüz), Deri (tüy rengi), Şapka (baş)
const tabOf = c => (c.slot === 'head' ? 'sapka' : c.slot === 'body' ? 'deri' : 'kiyafet');
let wardTab = 'kiyafet';
// sekme değişince önizleme bırakılır: alttaki düğme yalnız bu sekmede dokunulan kostümle çalışır
// sekmedeki yeni kostümler: sekme rozetinde sayılır; sekmeye bakıp ayrılınca (ya da gardırop kapanınca) görülmüş sayılır, "Yeni" etiketi bakarken durur
const freshIn = t => look.fresh.filter(id => tabOf(COSTUMES.find(x => x.id === id)) === t).length;
function seeTab(t) { if (!freshIn(t)) return; look.fresh = look.fresh.filter(id => tabOf(COSTUMES.find(x => x.id === id)) !== t); store.set(KEY_LOOK, look); }
function setWardTab(t) { if (wardTab === t) return; seeTab(wardTab); wardTab = t; cosSel = null; applyLook(); $('wardNote').textContent = ''; sfx.click(); renderWardrobe(); }
for (const b of document.querySelectorAll('#wardTabs button')) b.addEventListener('click', e => { e.stopPropagation(); setWardTab(b.dataset.tab); });
function renderWardrobe() {
  $('walletN').textContent = fmt(wallet);
  for (const b of document.querySelectorAll('#wardTabs button')) {
    b.classList.toggle('on', b.dataset.tab === wardTab);
    const n = b.dataset.tab === wardTab ? 0 : freshIn(b.dataset.tab);
    let i = b.querySelector('.badge'); if (!i) { i = document.createElement('i'); i.className = 'badge'; b.appendChild(i); }
    const hint = b.dataset.tab === 'setler' && wardTab !== 'setler' && !store.get(KEY_SETSEEN, false); // setler sekmesine hiç bakılmadıysa "!"
    i.textContent = hint ? '!' : n; i.classList.toggle('hidden', !n && !hint);
  }
  renderSlots();
  const box = $('costumes'); box.textContent = '';
  if (wardTab === 'setler') { store.set(KEY_SETSEEN, true); renderSets(box); show('cosAct', false); return; }
  // Kıyafet: göz / surat / boyun başlıkları (aynı başlıktakiler birbirinin yerine geçer)
  const PARTS = { eyes: 'Göz', face: 'Surat', neck: 'Boyun' }, inTab = COSTUMES.filter(c => tabOf(c) === wardTab && (!c.ev || xmSeason() || look.owned.includes(c.id))), parts = wardTab === 'kiyafet';
  if (parts) { const p = document.createElement('p'); p.className = 'cos-tip'; p.textContent = tr('Her bölümden bir parça takılır'); box.appendChild(p); }
  let part = '';
  for (const c of parts ? Object.keys(PARTS).flatMap(k => inTab.filter(x => x.slot === k)) : inTab) {
    if (parts && c.slot !== part) { part = c.slot; const h = document.createElement('p'); h.className = 'cos-h'; h.innerHTML = `${PART_SVG[part]}<span>${esc(tr(PARTS[part]))}</span>`; box.appendChild(h); }
    const own = look.owned.includes(c.id), on = look.on.includes(c.id);
    const b = document.createElement('button');
    const price = priceOf(c), deal = !own && price < c.price;
    b.className = 'cos' + (on ? ' on' : '') + (own ? ' own' : c.lv || c.ev || wallet < price ? ' poor' : '') + (cosSel === c.id ? ' sel' : '') + (deal ? ' deal' : '');
    b.dataset.id = c.id;
    b.innerHTML = `<span class="cos-i">${COSTUME_SVG[c.id]}</span><b></b><small></small>`;
    b.querySelector('b').textContent = tr(c.name);
    const tag = b.querySelector('small');
    if (own) tag.textContent = on ? tr('Giyili') : tr('Giy');
    else if (c.lv) tag.textContent = `${tr('Sv')} ${fmt(c.lv)}`; // Martı Yolu'ndan açılır
    else if (c.ev) tag.textContent = `🎁 ${fmt(Math.min(xmState().all, XM_GOAL))}/${fmt(XM_GOAL)}`; // hediye kutularıyla kazanılır
    else tag.innerHTML = `<svg class="ico"><use href="#i-simit"/></svg>${fmt(price)}` + (deal ? `<s>${fmt(c.price)}</s>` : '');
    if (deal) b.insertAdjacentHTML('beforeend', '<em class="cos-deal">-20%</em>');
    if (look.fresh.includes(c.id)) b.insertAdjacentHTML('beforeend', `<em class="cos-deal cos-new">${esc(tr('Yeni'))}</em>`);
    if (PERKS[c.id]) b.insertAdjacentHTML('beforeend', '<i class="cos-perk">★</i>');
    b.addEventListener('click', e => { e.stopPropagation(); pickCostume(c); });
    box.appendChild(b);
  }
  // alttaki düğme seçilene göre: satın al (fiyatlı) / giy / çıkar
  const act = $('cosAct'), c = COSTUMES.find(x => x.id === cosSel);
  show('cosAct', !!c);
  if (!c) return;
  const own = look.owned.includes(c.id);
  act.classList.toggle('poor', !own && (c.lv || c.ev || wallet < priceOf(c)));
  if (!own && c.lv) act.textContent = `${tr('Martı Yolu')} · ${tr('Sv')} ${fmt(c.lv)}`;
  else if (!own && c.ev) act.textContent = `🎁 ${fmt(Math.min(xmState().all, XM_GOAL))}/${fmt(XM_GOAL)}`;
  else if (!own) act.innerHTML = `${tr('Satın al')} <svg class="ico"><use href="#i-simit"/></svg>${fmt(priceOf(c))}`;
  else act.textContent = look.on.includes(c.id) ? tr('Çıkar') : tr('Giy');
}
const KEY_SETSEEN = 'simit-martisi-setseen';
// Setler sekmesi: her set parçaları ve bonusuyla; hepsi alınmışsa dokunuş giydirir (giyiliyse çıkarır), eksikse yalnız önizler ve eksiği söyler
function renderSets(box) {
  const tip = document.createElement('p'); tip.className = 'set-tip'; tip.textContent = tr('Üç parçayı birlikte giy, bonusu kazan!'); box.appendChild(tip);
  for (const st of SETS) {
    const has = st.ids.filter(id => look.owned.includes(id)).length, on = st.ids.every(id => look.on.includes(id)), b = document.createElement('button');
    b.className = 'set-row' + (on ? ' on' : ''); b.dataset.set = st.ids[0];
    b.innerHTML = `<span class="set-i">${st.ids.map(id => `<i class="${look.owned.includes(id) ? '' : 'no'}">${COSTUME_SVG[id]}</i>`).join('')}</span><span class="set-t"><b>${esc(tr(st.name))}</b><small>★ ${esc(tr(setPerk(st)))}</small></span><em>${on ? '✓' : `${fmt(has)}/${fmt(st.ids.length)}`}</em>`;
    b.addEventListener('click', e => {
      e.stopPropagation(); flapBurst = 1;
      const worn = st.ids.reduce((l, id) => withItem(l, COSTUMES.find(c => c.id === id)), look.on), miss = st.ids.filter(id => !look.owned.includes(id));
      if (miss.length) { applyLook(worn); sfx.click(); $('wardNote').textContent = `${fmt(has)}/${fmt(st.ids.length)} · ${miss.map(id => { const c = COSTUMES.find(x => x.id === id); return tr(c.name) + (c.lv ? ` (${tr('Sv')} ${fmt(c.lv)})` : ''); }).join(', ')}`; return; }
      look.on = on ? look.on.filter(id => !st.ids.includes(id)) : worn; $('wardNote').textContent = '';
      store.set(KEY_LOOK, look); applyLook(); sfx.click(); renderWardrobe();
    });
    box.appendChild(b);
  }
}
const PART_SVG = {
  eyes: '<svg viewBox="0 0 24 24"><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>',
  face: '<svg viewBox="0 0 24 24"><path d="M12 11c-2-3-6-3-8-1-1 1-2 2-3 2 2 3 6 3 8 1 1-1 2-2 3-2s2 1 3 2c2 2 6 2 8-1-1 0-2-1-3-2-2-2-6-2-8 1z" fill="currentColor"/></svg>',
  neck: '<svg viewBox="0 0 24 24"><path d="M4 4c0 7 4 11 8 11s8-4 8-11" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="18" r="3" fill="currentColor"/></svg>',
};
// martının altındaki üç kutu: her sekmede giyili olanlar; parçaya dokununca çıkar, kutuya dokununca o sekme açılır
function renderSlots() {
  const row = $('wardSlots'); row.textContent = '';
  for (const t of ['kiyafet', 'deri', 'sapka']) {
    const d = document.createElement('div'), on = look.on.filter(id => tabOf(COSTUMES.find(x => x.id === id)) === t);
    d.className = 'ward-slot' + (t === wardTab ? ' cur' : '') + (on.length ? '' : ' empty');
    d.innerHTML = '<small></small><span class="slot-items"></span>';
    d.querySelector('small').textContent = document.querySelector(`#wardTabs [data-tab="${t}"]`).firstChild.textContent; // yalnız sekmenin adı: içindeki yeni kostüm rozeti ("0") yazıya karışmasın
    const box = d.querySelector('.slot-items');
    // Kıyafet üç ayrı yuva: göz, surat (bıyık/emzik), boyun (atkı/kolye); her birine bir parça. Boş yuvada o bölgenin silik ikonu durur
    const parts = t === 'kiyafet' ? ['eyes', 'face', 'neck'] : null;
    if (parts) d.classList.add('parts');
    if (!on.length && !parts) box.innerHTML = '<i class="slot-plus">+</i>';
    for (const id of parts ? parts.map(pt => on.find(x => slotOf(x) === pt) || pt) : on) {
      if (parts && parts.includes(id)) { const ph = document.createElement('i'); ph.className = 'slot-plus slot-part'; ph.innerHTML = PART_SVG[id]; box.appendChild(ph); continue; }
      const b = document.createElement('button'); b.className = 'slot-it'; b.setAttribute('aria-label', tr(COSTUMES.find(x => x.id === id).name));
      b.innerHTML = `${COSTUME_SVG[id]}<i class="slot-x">×</i>`;
      b.addEventListener('click', e => { e.stopPropagation(); look.on = look.on.filter(x => x !== id); if (cosSel === id) cosSel = null; store.set(KEY_LOOK, look); applyLook(); sfx.click(); flapBurst = 1; renderWardrobe(); });
      box.appendChild(b);
    }
    d.addEventListener('click', e => { e.stopPropagation(); setWardTab(t); });
    row.appendChild(d);
  }
}
// dokununca yalnızca önizleme: martı o parçayla gösterilir, cüzdana dokunulmaz
function pickCostume(c) {
  cosSel = c.id;
  if (look.fresh.includes(c.id)) { look.fresh = look.fresh.filter(x => x !== c.id); store.set(KEY_LOOK, look); }
  applyLook(look.on.includes(c.id) ? look.on : withItem(look.on, c));
  if (look.on.includes(c.id)) sfx.click(); else { sfx.wear(c.slot, c.id); podSpark(c, 16, 3); }
  flapBurst = 1;
  const own = look.owned.includes(c.id);
  const st = SETS.find(x => x.ids.includes(c.id)), note = $('wardNote');
  note.textContent = PERKS[c.id] ? `★ ${tr(PERKS[c.id])}` : ''; // özellik varsa yazar
  if (c.ev && !own) { const s = document.createElement('span'); s.className = 'cos-swap'; s.textContent = tr('Uçarken hediye kutularını topla: günde {a}, toplam {b}').replace('{a}', fmt(XM_DAY)).replace('{b}', fmt(XM_GOAL)); note.appendChild(s); }
  { const old = tabOf(c) === 'kiyafet' && !look.on.includes(c.id) && COSTUMES.find(x => x.slot === c.slot && look.on.includes(x.id)); // aynı bölümde takılı parça varsa almadan önce söyler
    if (old) { const s = document.createElement('span'); s.className = 'cos-swap'; s.textContent = `${tr('Yerine geçer')}: ${tr(old.name)}`; note.appendChild(s); } }
  if (st) { // hangi setin parçası: dokununca Setler sekmesi açılır
    const b = document.createElement('button'); b.className = 'set-link'; b.textContent = `${tr(st.name)} ${fmt(st.ids.filter(id => look.owned.includes(id)).length)}/${fmt(st.ids.length)} · ${tr(setPerk(st))} ›`;
    b.addEventListener('click', e => { e.stopPropagation(); setWardTab('setler'); }); note.appendChild(b);
  }
  renderWardrobe();
  eggTap(c.id);
}
// sürpriz: Dürüm (çiğ köfte) kartına art arda 18 dokunuş → ekrandan sarı Ar.Me.Ka yazıları fışkırır (Arda Mert Kayabaşı; A.M.K küfür sanılırdı).
// Başka karta dokunmak ya da 1,5 sn beklemek sayacı sıfırlar
let eggN = 0, eggT = 0;
function eggTap(id) {
  const now = performance.now();
  eggN = id === 'durum' && now - eggT < 1500 ? eggN + 1 : id === 'durum' ? 1 : 0; eggT = now;
  if (eggN < 18) return;
  eggN = 0; amkBurst();
}
// Ar.Me.Ka sürprizi yalnız üç yerde: Dürüm kartına 18 dokunuş, uçuşta 18.118 m'de çiğ köfte yağmuru + 18 simit (uçuşta bir kez),
// saat 18:18'de menüde (günde bir kez; Dürüm giyiliyse +18 simit). Başka tetik yok.
function amkBurst(o = {}) {
  const n = o.n || 34, txt = o.txt || 'Ar.Me.Ka', life = o.life || 3200;
  const box = document.createElement('div'); box.id = 'amkEgg'; box.className = 'amk-egg' + (o.rain ? ' rain' : '');
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'), a = rand(0, Math.PI * 2), d = rand(30, 62);
    s.textContent = txt;
    if (o.rain) { s.style.cssText = `left:${rand(2, 98).toFixed(1)}%;--r:${rand(-200, 200).toFixed(0)}deg;--s:${rand(0.8, 1.5).toFixed(2)};animation-delay:${rand(0, 1.2).toFixed(2)}s;animation-duration:${rand(1.6, 2.6).toFixed(2)}s`; box.appendChild(s); continue; }
    s.style.cssText = `--dx:${(Math.cos(a) * d).toFixed(1)}vmax;--dy:${(Math.sin(a) * d - 8).toFixed(1)}vmax;--r:${rand(-40, 40).toFixed(0)}deg;--s:${rand(0.7, 1.7).toFixed(2)};animation-delay:${rand(0, 0.5).toFixed(2)}s`;
    box.appendChild(s);
  }
  if (o.big !== '') { const big = document.createElement('b'); big.textContent = o.big || 'Ar.Me.Ka'; box.appendChild(big); }
  $('amkEgg')?.remove(); document.body.appendChild(box);
  if (o.quiet) sfx.click(); else { sfx.record(); setTimeout(() => sfx.record(), 300); vibrate([40, 30, 40, 30, 90]); }
  setTimeout(() => box.remove(), life);
}
const EGG_SIMIT = 18;
function eggGift() { wallet += EGG_SIMIT; store.set(KEY_WALLET, wallet); }
let egg1818 = false; // uçuş başına bir kez
const EGG_M = 18118;
function egg1818Tick() {
  if (egg1818 || dist < EGG_M) return;
  egg1818 = true; eggGift();
  amkBurst({ rain: true, txt: '🌯', n: 14, big: fmt(EGG_M) + ' m · +' + EGG_SIMIT + ' 🌯', life: 3600 });
}
const KEY_EGG_CLOCK = 'simit-martisi-egg-1818';
let eggClockT = 0;
function eggClockTick(dt) { // menüdeyken saniyede bir saate bakar; 18:18'de günde bir kez
  if ((eggClockT -= dt) > 0) return; eggClockT = 1;
  const d = new Date(); if (d.getHours() !== 18 || d.getMinutes() !== 18 || store.get(KEY_EGG_CLOCK, '') === dayKey()) return;
  store.set(KEY_EGG_CLOCK, dayKey());
  const gift = perk('durum'); if (gift) { eggGift(); $('titleWallet').textContent = walletTxt(); }
  amkBurst({ big: gift ? '18:18 · +' + EGG_SIMIT + ' 🌯' : '18:18 🌯' });
}
let cosLock = 0, cosLockId = null; // satın alınca düğme "Çıkar"a döner: hızlı ikinci dokunuş yeni alınanı çıkarmasın
function costumeAction() {
  const c = COSTUMES.find(x => x.id === cosSel);
  if (!c || (c.id === cosLockId && performance.now() < cosLock)) return;
  if (!look.owned.includes(c.id) && (c.lv || c.ev)) { sfx.click(); bump($('cosAct'), 'shake'); return; } // yoldan açılır, satılmaz
  if (!look.owned.includes(c.id)) {
    const price = priceOf(c);
    if (wallet < price) { sfx.click(); bump($('cosAct'), 'shake'); return; }
    sfx.click();
    return askBuy(`<span class="gv">−${SIM_ICO}${fmt(price)}</span><i class="ar">➜</i><span class="gt nm">${esc(tr(c.name))}</span>`, () => buyCostume(c));
  } else if (look.on.includes(c.id)) {
    look.on = look.on.filter(id => id !== c.id); sfx.click();
  } else {
    look.on = withItem(look.on, c); sfx.chime();
    podSpark(c, 26, 4);
  }
  store.set(KEY_LOOK, look); applyLook(); flapBurst = 1;
  renderWardrobe();
}
function buyCostume(c) {
  const price = priceOf(c);
  if (look.owned.includes(c.id) || wallet < price) return;
  wallet -= price; look.owned.push(c.id); store.set(KEY_WALLET, wallet); sfx.record(); vibrate([20, 30, 20]); cosLock = performance.now() + 400; cosLockId = c.id;
  look.on = withItem(look.on, c);
  podSpark(c, 40, 5);
  $('wardNote').textContent = '';
  store.set(KEY_LOOK, look); applyLook(); flapBurst = 1;
  renderWardrobe(); $('titleWallet').textContent = walletTxt();
}
// ---------------- güçlendirme yükseltmeleri ----------------
function renderUps() {
  $('upWallet').textContent = fmt(wallet);
  const box = $('ups'); box.textContent = '';
  for (const k of Object.keys(ups)) {
    const lv = ups[k], max = lv >= UP_COST.length, cost = UP_COST[lv];
    const d = document.createElement('div');
    d.className = 'up'; d.style.setProperty('--c', POWER[k].color);
    d.innerHTML = `<span class="up-i">${ICON_SVG[k]}</span><div class="up-m"><b></b><small></small><i class="up-pips">${UP_COST.map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</i></div><button class="up-buy"></button>`;
    d.querySelector('b').textContent = tr(POWER[k].name);
    d.querySelector('small').textContent = `${fmt(Math.round(dur(k)))} ${tr('sn')}` + (max ? '' : ` → ${fmt(Math.round(dur(k, lv + 1)))} ${tr('sn')}`);
    const b = d.querySelector('.up-buy');
    if (max) { b.textContent = tr('Tam'); b.disabled = true; }
    else { b.innerHTML = `<svg class="ico"><use href="#i-simit"/></svg>${fmt(cost)}`; b.classList.toggle('poor', wallet < cost); }
    b.addEventListener('click', e => { e.stopPropagation(); buyUp(k, d); });
    box.appendChild(d);
  }
}
function buyUp(k, el) {
  const lv = ups[k], cost = UP_COST[lv];
  if (lv >= UP_COST.length) return;
  if (wallet < cost) { sfx.click(); bump(el, 'shake'); vibrate(30); return; }
  sfx.click();
  askBuy(`<span class="gv">−${SIM_ICO}${fmt(cost)}</span><i class="ar">➜</i><span class="gt nm">${esc(tr(POWER[k].name))} ${fmt(lv + 1)}</span>`, () => upgrade(k, lv));
}
function upgrade(k, lv) {
  const cost = UP_COST[lv];
  if (ups[k] !== lv || wallet < cost) return;
  wallet -= cost; ups[k]++; store.set(KEY_WALLET, wallet); store.set(KEY_UP, ups);
  sfx.power(); vibrate([20, 30, 20]);
  renderUps(); $('titleWallet').textContent = walletTxt();
  bump($('ups').children[Object.keys(ups).indexOf(k)], 'bump');
}
// ---------------- mağaza ----------------
// Balık → simit: toplu satışta balık başı artar (253, 259, 269, 281). Simit → balık: 501, günde SHOP_DAY kez. Fiyatlar bilerek yuvarlak değil (sonu 0 olmasın)
// Alış (501) en iyi satıştan (281) pahalı: al-sat ile simit basılamaz. Çarkta 1 balık = 280 simit.
const SHOP_SELL = [253, 518, 807, 1124], SHOP_FISH = 501, SHOP_DAY = 3, KEY_SHOPDAY = 'simit-martisi-shopday';
const shopBought = () => { const f = store.get(KEY_SHOPDAY, {}) || {}; return f.day === dayKey() || ahead(f.day) ? f.n || 0 : 0; };
const SIM_ICO = '<svg class="ico"><use href="#i-simit"/></svg>', FISH_ICO = '<svg class="ico fish"><use href="#i-fish"/></svg>';
let askFn = null; // onay penceresi: "Satın al" bunu çalıştırır (mağaza, kostüm, yükseltme, seri kurtarma)
function askBuy(deal, fn) { askFn = fn; $('shopDeal').innerHTML = deal; show('shopAsk'); }
const pct = n => new Intl.NumberFormat(window.I18N.locale, { style: 'percent' }).format(n / 100); // tr %6, en 6%, de 6 %
function renderShop() {
  $('shopWallet').textContent = fmt(wallet); $('shopFish').textContent = fmt(fish);
  const box = $('shopGrid'); box.textContent = '';
  const card = (k, cls, html, poor, off = false) => {
    const b = document.createElement('button');
    b.className = 'shop-it' + cls + (poor ? ' poor' : ''); b.innerHTML = html; b.disabled = off;
    b.addEventListener('click', e => { e.stopPropagation(); shopTap(k, b); });
    box.appendChild(b);
  };
  // [ADS]
//~   adCard(card);
  // [/ADS]
  // [IAP]
//~   iapCards(card);
  // [/IAP]
  // kartın üstü = ne alırsın, alttaki krem şerit = ne ödersin
  SHOP_SELL.forEach((get, i) => {
    const n = i + 1, bonus = Math.round((get / n / SHOP_SELL[0] - 1) * 100);
    card('s' + n, '', `<span class="top"><span class="box">${SIM_ICO}</span><span class="nm">+${fmt(get)}</span></span><span class="pay">${FISH_ICO}${fmt(n)}</span>` + (bonus > 0 ? `<i class="rib">+${pct(bonus)}</i>` : ''), fish < n);
  });
  const left = SHOP_DAY - shopBought();
  card('b', ' wide', `<span class="top"><span class="box fishy">${FISH_ICO}<i>×1</i></span><span class="nm">+1<small>${esc(tr('Bugün {n}/{m} hak').replace('{n}', fmt(left)).replace('{m}', fmt(SHOP_DAY)))}</small></span></span><span class="pay">${SIM_ICO}${fmt(SHOP_FISH)}</span><i class="rib">${esc(tr('Günlük'))}</i>`, wallet < SHOP_FISH, left <= 0);
}
// alım tek dokunuşla olmaz: kart onay penceresi açar, "Satın al" takası yapar
function shopTap(k, el) {
  // [ADS]
//~   if (k === 'a') return adSimit();
  // [/ADS]
  // [IAP]
//~   if (k.startsWith('m:')) return iapBuy(k.slice(2));
  // [/IAP]
  const n = +k.slice(1) || 0, ok = k === 'b' ? wallet >= SHOP_FISH && shopBought() < SHOP_DAY : fish >= n;
  if (!ok) { sfx.click(); bump(el, 'shake'); vibrate(30); return; }
  sfx.click();
  const give = k === 'b' ? `${SIM_ICO}${fmt(SHOP_FISH)}` : `${FISH_ICO}${fmt(n)}`, get = k === 'b' ? `${FISH_ICO}1` : `${SIM_ICO}${fmt(SHOP_SELL[n - 1])}`;
  askBuy(`<span class="gv">−${give}</span>➜<span class="gt">+${get}</span>`, () => shopTrade(k));
}
function closeShopAsk() { askFn = null; show('shopAsk', false); }
function shopDo() { const f = askFn; closeShopAsk(); if (f) f(); }
function shopTrade(k) {
  const n = +k.slice(1) || 0;
  if (k === 'b') { if (wallet < SHOP_FISH || shopBought() >= SHOP_DAY) return; wallet -= SHOP_FISH; setFish(fish + 1); store.set(KEY_SHOPDAY, { day: dayKey(), n: shopBought() + 1 }); }
  else { if (fish < n) return; setFish(fish - n); wallet += SHOP_SELL[n - 1]; }
  store.set(KEY_WALLET, wallet);
  sfx.power(); vibrate([20, 30, 20]);
  renderShop(); bump($('shopWallet').parentNode, 'bump'); bump($('shopFish').parentNode, 'bump');
  $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish);
}
// ---------------- ads and purchases (store app) ----------------
// Switched off: the lines stay commented until `python app/money.py ads on` / `iap on`. Do not edit the markers.
// [ADS]
//~ // Rewarded ad in the shop: AD_SIMIT simits, AD_DAY times a day. Shown only when an ad is loaded (window.PF: app/monetize.js, or the portal).
//~ const AD_SIMIT = 120, AD_DAY = 3, KEY_ADDAY = 'simit-martisi-adday';
//~ const adSeen = () => { const f = store.get(KEY_ADDAY, {}) || {}; return f.day === dayKey() || ahead(f.day) ? f.n || 0 : 0; };
//~ const adOk = () => !!(window.PF && window.PF.canReward && window.PF.canReward());
//~ let adOn = false; // once seen in this session the card stays, greyed out while the next ad loads
//~ function adCard(card) {
//~   adOn = adOn || adOk(); if (!adOn) return;
//~   const left = Math.max(0, AD_DAY - adSeen());
//~   card('a', ' wide', `<span class="top"><span class="box">${SIM_ICO}</span><span class="nm">+${fmt(AD_SIMIT)}<small>${esc(tr('Bugün {n}/{m} hak').replace('{n}', fmt(left)).replace('{m}', fmt(AD_DAY)))}</small></span></span><span class="pay"><svg class="ad-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg></span><i class="rib">${esc(tr('Reklam izle'))}</i>`, false, left <= 0 || !adOk());
//~ }
//~ function adSimit() {
//~   if (!adOk() || adSeen() >= AD_DAY) return;
//~   window.PF.rewarded(ok => {
//~     if (ok) { store.set(KEY_ADDAY, { day: dayKey(), n: adSeen() + 1 }); wallet += AD_SIMIT; store.set(KEY_WALLET, wallet); sfx.power(); vibrate([20, 30, 20]); $('titleWallet').textContent = walletTxt(); }
//~     renderShop(); if (ok) bump($('shopWallet').parentNode, 'bump');
//~   });
//~ }
//~ setInterval(() => { const on = adOk(); if (on !== adSimit.was) { adSimit.was = on; if (state === 'title' && !$('shopPanel').classList.contains('hidden')) renderShop(); } }, 1000);
//~ if (window.PF && window.PF.app) {
//~   window.PF.bind({ mute: on => (on ? audio.suspend() : audio.resume()) });
//~   document.documentElement.classList.add('app-ads'); // the "watch and go on" button of the game over card gets its video icon
//~   $('profileBtn').addEventListener('click', () => { // Europe: ad choices can be changed later
//~     if (window.PF.adPrivacy && !$('adPriv')) window.PF.adPrivacy().then(need => {
//~       if (!need || $('adPriv')) return;
//~       const b = document.createElement('button'); b.id = 'adPriv'; b.className = 'acc-row'; b.textContent = tr('Reklam ayarları');
//~       b.addEventListener('click', e => { e.stopPropagation(); window.PF.openAdPrivacy(); }); $('privLink').before(b);
//~     });
//~   });
//~ }
// [/ADS]
// [IAP]
//~ // Real money packs. The store (app/monetize.js) takes the money and calls iapGrant; the list and the prices come from the store.
//~ // No fish for money: fish are second chances, and the leaderboard must not be bought.
//~ const KEY_IAP = 'simit-martisi-iap';
//~ const IAP = {
//~   starter_pack: { name: 'Başlangıç paketi', cos: ['fes', 'nazar', 'cini'], simit: 3000 },
//~   world_pack: { name: 'Dünya kostümleri', cos: ['samuray', 'can', 'gondol', 'maske', 'firavun', 'yaka', 'tuytac', 'cicekk', 'kovboy', 'fular', 'ressamb', 'baget', 'melon', 'monokl', 'montera', 'gul', 'tirol', 'kalpk'], simit: 0 },
//~   simit_5000: { cos: [], simit: 5000 }, simit_15000: { cos: [], simit: 15000 },
//~ };
//~ const iapBook = () => { const b = store.get(KEY_IAP, null) || {}; return { tx: Array.isArray(b.tx) ? b.tx : [], own: Array.isArray(b.own) ? b.own : [] }; }; // delivered purchases, owned packs
//~ // 2 = given now, 1 = was given before: the goods are in the save, the store may close the purchase. 0 = not saved, it stays open and comes back
//~ function iapGrant(id, kind, tx) {
//~   const p = IAP[id], b = iapBook(), key = String(tx).slice(-48);
//~   if (!p || !key || store.locked) return 0;
//~   const fresh = !b.tx.includes(key);
//~   const simit = fresh && !(kind === 'once' && b.own.includes(id)) ? p.simit : 0;
//~   if (fresh) b.tx.push(key);
//~   if (kind === 'once' && !b.own.includes(id)) b.own.push(id);
//~   store.set(KEY_IAP, { tx: b.tx.slice(-300), own: b.own }); // the book first: if only it failed, the simits would come again at every start
//~   if (!iapBook().tx.includes(key)) return 0;
//~   if (simit) { wallet += simit; store.set(KEY_WALLET, wallet); }
//~   const add = p.cos.filter(c => !look.owned.includes(c));
//~   if (add.length) { look.owned.push(...add); look.fresh.push(...add); store.set(KEY_LOOK, look); }
//~   if (state === 'title') { $('titleWallet').textContent = walletTxt(); renderMenuBadges(); if (!$('shopPanel').classList.contains('hidden')) renderShop(); }
//~   return fresh ? 2 : 1;
//~ }
//~ let iapBusy = false;
//~ function iapCards(card) {
//~   const own = iapBook().own, list = window.PF && window.PF.iap ? window.PF.iap.items() : [];
//~   for (const it of list) {
//~     const p = IAP[it.id]; if (!p) continue;
//~     const has = own.includes(it.id), once = it.kind === 'once';
//~     if (once && !has && !p.simit && p.cos.every(c => look.owned.includes(c))) continue; // nothing left in it for this player
//~     const pay = `<span class="pay money">${has ? '✓' : esc(it.price)}</span>`;
//~     if (once) card('m:' + it.id, ' wide pack', `<span class="top"><span class="pack-i">${p.cos.slice(0, 3).map(c => COSTUME_SVG[c]).join('')}</span><span class="nm">${esc(tr(p.name))}<small>${esc(tr('{n} kostüm').replace('{n}', fmt(p.cos.length)))}${p.simit ? ` + ${fmt(p.simit)} ${SIM_ICO}` : ''}</small></span></span>${pay}`, false, has || iapBusy);
//~     else card('m:' + it.id, '', `<span class="top"><span class="box">${SIM_ICO}</span><span class="nm">+${fmt(p.simit)}</span></span>${pay}`, false, iapBusy);
//~   }
//~   let r = $('iapRestore'); // Apple asks for it: one-time packs come back on a new phone
//~   if (!r && list.length) {
//~     r = document.createElement('button'); r.id = 'iapRestore'; r.className = 'link'; r.textContent = tr('Satın alımları geri yükle');
//~     r.addEventListener('click', e => { e.stopPropagation(); if (iapBusy) return; iapBusy = true; renderShop(); iapSay('…'); window.PF.iap.restore().then(n => { iapBusy = false; renderShop(); iapSay(tr(n > 0 ? 'Geri yüklendi' : n < 0 ? 'Bağlantı yok, sonra tekrar dene' : 'Geri yüklenecek bir şey yok')); }); });
//~     const s = document.createElement('p'); s.id = 'iapNote'; s.className = 'fine hidden'; $('shopGrid').after(s, r);
//~   }
//~ }
//~ function iapSay(t) { const n = $('iapNote'); if (n) { n.textContent = t; show('iapNote', !!t); } }
//~ function iapBuy(id) { // no "are you sure" of our own: the store's sheet asks, with the price
//~   if (iapBusy || !window.PF || !window.PF.iap) return;
//~   sfx.click(); iapBusy = true; iapSay(''); renderShop();
//~   window.PF.iap.buy(id).then(r => {
//~     iapBusy = false; renderShop();
//~     if (r === 'ok') { sfx.record(); vibrate([20, 30, 20]); if (IAP[id].simit) bump($('shopWallet').parentNode, 'bump'); }
//~     iapSay(r === 'ok' || r === 'cancel' ? '' : tr(r === 'pending' ? 'Ödeme onaylanınca gelecek' : 'Satın alma olmadı, sonra tekrar dene'));
//~   });
//~ }
//~ if (window.PF) window.PF.grant = iapGrant;
// [/IAP]
// ---------------- görevler ----------------
// Aynı anda üç görev; biten görev hemen simit kazandırır, yerine bir sonraki uçuşta yenisi gelir.
// total: uçuşlar boyunca birikir (p), diğerleri tek uçuşta tutturulmalı.
const MISSIONS = [
  { k: 'simit', text: 'Bir uçuşta {n} simit kap', n: [30, 45, 65, 90], r: [10, 15, 20, 30] },
  { k: 'near', text: 'Bir uçuşta {n} kez kıl payı geç', n: [5, 8, 12], r: [10, 15, 20], cap: 30 },
  { k: 'gold', text: 'Bir uçuşta {n} altın simit kap', n: [2, 3], r: [15, 25], cap: 5 },
  { k: 'dist', text: 'Bir uçuşta {n} m uç', n: [500, 800, 1200], r: [10, 15, 25] },
  { k: 'combo', text: '{n} simitlik seri yap', n: [15, 25, 40], r: [10, 15, 20], cap: 70 },
  { k: 'power', text: 'Bir uçuşta {n} güçlendirme topla', n: [3, 4], r: [10, 20], cap: 7 },
  { k: 'steal', text: 'Bir uçuşta yolcuların elinden {n} simit kap', n: [12, 20], r: [10, 20], cap: 45 },
  { k: 'score', text: 'Bir uçuşta {n} puan yap', n: [1500, 3000, 5000], r: [10, 20, 30] },
  { k: 'turn', text: 'Bir uçuşta {n} kusursuz viraj al', n: [3, 5, 7], r: [10, 15, 20], cap: 12 },
  { k: 'dolphin', text: 'Bir uçuşta {n} yunusun üstünden geç', n: [5, 8], r: [10, 20], cap: 14 },
  { k: 'stop', text: 'Bir uçuşta {n} iskeleye var', n: [2, 3, 4], r: [10, 20, 35], cap: 5 },
  { k: 'bridge', text: 'Bir uçuşta {n} kez köprü altından geç', n: [2, 3], r: [15, 30], cap: 5 },
  { k: 'feed', text: 'Bir uçuşta ikramcılardan {n} simit al', n: [3, 6], r: [10, 20], cap: 10 },
  { k: 'piece', text: 'Bir uçuşta atılan {n} simit parçası yakala', n: [12, 24], r: [10, 20], cap: 45 },
  { k: 'runs', text: '{n} kez uç', n: [4, 6], r: [5, 10], total: true, cap: 15 },
  { k: 'simitTotal', text: 'Toplam {n} simit topla', n: [150, 300], r: [15, 25], total: true },
];
const misDef = k => MISSIONS.find(d => d.k === k);
let missions = (store.get(KEY_MIS, []) || []).filter(m => m && misDef(m.k) && m.n > 0 && m.r > 0).slice(0, 3);
function runVal(k) {
  return { simit: Math.floor(simitCount), gold: Math.floor(goldCount), dist: Math.floor(dist), combo: bestCombo, score: total(), near: run.near, stop: stopI - 1, power: run.power, steal: run.steal, bridge: run.bridge, feed: run.feed, piece: run.piece, turn: run.turn, dolphin: run.dolphin }[k] || 0;
}
const misProgress = m => Math.floor(misDef(m.k).total ? m.p || 0 : runVal(m.k));
const misText = m => tr(misDef(m.k).text).replace('{n}', fmt(m.n));
// görev setleri: üç görev birlikte gelir, üçü de bitince sıradaki set gelir. Her set bir öncekinden zor (hedef %22, ödül %10 artar;
// cap: bir uçuşta yapılabilecek sınır). Günde en fazla MIS_SETS set; yeni gün takılı kalan seti de yeniler.
const KEY_MISLV = 'simit-martisi-mislv', MIS_SETS = 3;
const misLv = Object.assign({ lv: 0, day: '', sets: 0 }, store.get(KEY_MISLV, {}) || {});
const niceN = v => (v < 20 ? Math.round(v) : v < 200 ? Math.round(v / 5) * 5 : Math.round(v / 50) * 50);
function newMission(d, lv) {
  const i = (Math.random() * d.n.length) | 0;
  return { k: d.k, n: Math.min(d.cap || Infinity, niceN(d.n[i] * Math.min(3, 1 + lv * 0.22))), r: Math.round(d.r[i] * Math.min(2, 1 + lv * 0.1)), p: 0, done: false };
}
const misAllDone = () => missions.length > 0 && missions.every(m => m.done);
let misPending = false; // uçuştaki ilerleme henüz görevler panelinde gösterilmedi
function refillMissions() {
  if (misPending && misAllDone()) return; // biten set panelde görülmeden yenilenmesin
  const today = dayKey();
  if (misLv.day !== today && !ahead(misLv.day)) { misLv.day = today; misLv.sets = 0; if (!misAllDone()) missions = []; }
  if (misAllDone() && misLv.sets < MIS_SETS) { misLv.lv++; missions = []; }
  if (!missions.length) misLv.sets++;
  while (missions.length < 3) {
    const d = pick(MISSIONS.filter(x => (TURNS_ON || x.k !== 'turn') && !missions.some(m => m.k === x.k)));
    missions.push(newMission(d, misLv.lv));
  }
  store.set(KEY_MIS, missions); store.set(KEY_MISLV, misLv);
}
function countMission(k, n = 1) { for (const m of missions) if (!m.done && m.k === k) m.p = (m.p || 0) + n; }
function checkMissions() {
  for (const m of missions) {
    if (m.done || misProgress(m) < m.n) continue;
    m.done = true; wallet += Math.round(m.r * misK()); store.set(KEY_WALLET, wallet); store.set(KEY_MIS, missions); // Kurye: +%10, Tablası +%12
    if (state === 'play') {
      sfx.gold(); vibrate([20, 30, 20]);
    }
  }
}
// fill: oyun sonunda çubuklar uçuştan önceki yerden (m.p0) dolar; bu uçuşta biten görev parlar ve simiti sayılır
const misOpen = m => !m.done && misProgress(m) < m.n; // bu uçuşta tamamlanan da bitmiş sayılır
function renderMissions(box, fill = false, open = false) { // open: yalnız bitmemiş görevler (duraklatma ekranı)
  box.textContent = '';
  (open ? missions.filter(misOpen) : missions).forEach((m, i) => {
    const v = Math.min(m.n, m.done ? m.n : fill && m.v != null ? m.v : misProgress(m)), v0 = fill ? Math.min(v, m.p0 || 0) : v, now = fill && m.done && !m.wasDone;
    const d = document.createElement('div');
    d.className = 'mis' + (m.done && !now ? ' done' : '');
    d.innerHTML = `<span class="mis-t"></span><span class="mis-r">+${m.r}<svg class="ico"><use href="#i-simit"/></svg></span><i class="mis-bar"><b style="width:${(v0 / m.n) * 100}%"></b></i>`;
    d.querySelector('.mis-t').textContent = m.done || !v ? misText(m) : `${misText(m)} · ${fmt(v)}/${fmt(m.n)}`;
    box.appendChild(d);
    if (fill && v > v0) setTimeout(() => {
      d.querySelector('.mis-bar b').style.width = `${(v / m.n) * 100}%`;
      if (now) setTimeout(() => { d.classList.add('done', 'just'); sfx.gold(); vibrate(15); }, 850);
    }, 900 + i * 350);
  });
}
// görevler paneli: son uçuşun ilerlemesi burada dolar, biten görevin üstü çizilir, ödülü cüzdana tık tık sayılır
function openMissions() {
  const fill = misPending, gain = fill ? missions.filter(m => m.done && !m.wasDone).reduce((t, m) => t + Math.round(m.r * misK()), 0) : 0;
  renderMissions($('titleMis'), fill);
  $('misSet').textContent = `${tr('Bugünkü görev seti')} ${Math.min(Math.max(1, misLv.sets), MIS_SETS)}/${MIS_SETS}`; // günde üç set: kaçıncıdasın
  $('misWallet').textContent = fmt(wallet - gain);
  if (!fill) return;
  misPending = false;
  if (gain) setTimeout(() => {
    const from = wallet - gain, t0 = performance.now(), d = Math.min(1400, 400 + gain * 8);
    let last = from;
    const step = now => {
      const k = clamp((now - t0) / d, 0, 1), v = Math.round(from + gain * (1 - Math.pow(1 - k, 2)));
      if (v !== last) { last = v; $('misWallet').textContent = fmt(v); if (v % 3 === 0) sfx.click(); }
      if (k < 1) requestAnimationFrame(step); else bump($('misWallet').parentNode);
    };
    requestAnimationFrame(step);
  }, 1900);
  if (misAllDone()) setTimeout(() => { // set bitti: biraz bekle, sıradaki set gelsin
    refillMissions();
    if (!$('missionsPanel').classList.contains('hidden')) renderMissions($('titleMis'));
    renderMenuBadges(); $('titleWallet').textContent = walletTxt();
  }, 4200);
}
// menüdeki rozetler: biten görev sayısı, alınmamış günlük ödül
function openDayRun() {
  if (state !== 'title') return;
  const box = $('modeList'); box.textContent = '';
  for (const r of RULES) {
    const d = dayRun(r.id), left = Math.max(0, DAY_RUNS - d.runs), b = document.createElement('button');
    b.className = 'mode-card rule' + (left ? '' : ' spent'); b.dataset.mode = r.id;
    b.innerHTML = `<span class="mode-head"><svg class="dr-i"><use href="#${r.icon}"/></svg><b></b><i class="mode-on"></i></span><small class="mode-txt2"></small><span class="mode-meta"><b class="mode-left"></b><span class="mode-best"></span></span>`;
    b.querySelector('b').textContent = tr(r.name); b.querySelector('.mode-on').textContent = tr('Seçili'); b.querySelector('.mode-txt2').textContent = tr(r.text);
    b.querySelector('.mode-left').textContent = `${fmt(left)}/${DAY_RUNS} ${tr('hak')}`;
    b.querySelector('.mode-best').textContent = d.best ? `${tr('Günün en iyin')} ${fmt(d.best)}` : '';
    box.appendChild(b);
  }
  renderMode(); show('dayRunPanel');
}
// menüdeki mod seçici: Oyna seçili modu başlatır (Klasik ya da bir kural modu)
const KEY_MODE = 'simit-martisi-mode';
let playMode = store.get(KEY_MODE, 'classic');
const modeRule = () => ruleOf(playMode) || (playMode === 'daily' ? todayRule() : null); // eski kayıt 'daily' → günün kuralı (dayKey açılışta henüz yok: tembel)
function renderMode() {
  const r = modeRule(), left = r ? dayLeft(r.id) : 0;
  $('modeName').textContent = r ? `${tr(r.name)} ${fmt(left)}/${DAY_RUNS}` : tr('Klasik');
  $('playBtn').classList.toggle('spent', !!r && !left);
  $('modeIco').setAttribute('href', r ? '#' + r.icon : '#i-simit');
  $('modeBtn').classList.toggle('daily', !!r); $('title').classList.toggle('daily-mode', !!r);
  $('modeClassic').classList.toggle('on', !r);
  for (const b of $('modeList').children) b.classList.toggle('on', !!r && b.dataset.mode === r.id);
}
function pickMode(m) { playMode = m; store.set(KEY_MODE, m); renderMode(); show('dayRunPanel', false); }
function playSel() {
  if (modeRule()) return startDaily();
  const f = savedFlight(); if (!f || state !== 'title') return startGame();
  $('flightInfo').textContent = `${tr(cityOf(f.city).name)} · ${fmt(Math.floor(f.dist))} m · ${fmt(f.score)} ${tr('Puan')}`; show('flightPanel');
}
function startDaily(id = (modeRule() || todayRule()).id) {
  if (state !== 'title') return;
  if (!cityOpen(city)) { bump($('cityPick'), 'shake'); vibrate(30); return; }
  const d = dayRun(id);
  if (d.runs >= DAY_RUNS) { bump($('playBtn'), 'shake'); vibrate(30); openDayRun(); return; }
  dayRunSet(id, o => { o.runs[id] = d.runs + 1; }); // hak kalkışta düşer: yarıda bırakılan uçuş da sayılır
  daily = true; dayRule = RULE_Q || ruleOf(id); daySeed = hash('day', dayKey(), dayRule.id, city.id); // seçili şehirde: aynı gün, aynı mod, aynı şehir → herkese aynı rota
  startGame();
}
// bitiş ekranından tekrar uç: mod uçuşunda her deneme bir hak düşürür; hak bittiyse ya da gün döndüyse menüye
function replay() {
  if (overLock > 0) return;
  if (!daily) return startGame();
  const id = dayRule.id, d = dayRun(id);
  if (!d.done || d.runs >= DAY_RUNS) return showTitle();
  dayRunSet(id, o => { o.runs[id] = d.runs + 1; });
  startGame();
}
function renderMenuBadges() {
  const fresh = missions.filter(m => !m.done && !m.seen).length; // yeni gelen, henüz bakılmamış görevler
  $('misBadge').textContent = fresh; show('misBadge', fresh > 0);
  show('dailyDot', dailyState().ready || freeSpin()); tabDots();
  if (state === 'title') $('titleWallet').textContent = walletTxt();
  { const dot = roadOpen() > 0; show('roadDot', dot); show('setDot', dot); show('profDot', dot); }
  $('wardBadge').textContent = look.fresh.length; show('wardBadge', look.fresh.length > 0); // yeni kostüm
  const ar = achReady() + badgesNew(); $('achBadge').textContent = ar; show('achBadge', ar > 0); // alınmamış başarım + bakılmamış rozet
}
// ---------------- başarımlar ----------------
// Kalıcı; her biri üç kademe (bronz, gümüş, altın). Sayaçlar her uçuşun sonunda (showOver) toplanır,
// rekor ve en uzak iskele eski kayıtlardan gelir: önceden oynayan sıfırdan başlamaz. Ödül panelden alınır, uçuşta bildirim yok.
const ACH = [
  { id: 'simit', name: 'Simit avcısı', text: 'Toplam {n} simit kap', n: [10000, 50000, 200000, 400000, 700000, 1000000, 1500000, 2500000, 5000000] },
  { id: 'gold', name: 'Altın göz', text: 'Toplam {n} altın simit kap', n: [1000, 5000, 20000, 40000, 70000, 100000, 150000, 250000, 500000] },
  { id: 'maxDist', name: 'Boğaz yolcusu', text: 'Bir uçuşta {n} m uç', n: [1000, 3000, 6800, 15000, 25000, 35000, 50000, 75000, 120000] },
  { id: 'maxScore', name: 'Rekortmen', text: 'Bir uçuşta {n} puan yap', n: [50000, 150000, 500000, 1000000, 2000000, 3500000, 5000000, 8000000, 15000000] },
  { id: 'maxCombo', name: 'Seri ustası', text: '{n} simitlik seri yap', n: [100, 250, 500, 750, 1000, 1500, 2000, 3000, 5000] },
  { id: 'steal', name: 'Hınzır martı', text: 'Yolcuların elinden toplam {n} simit kap', n: [3000, 10000, 30000, 50000, 80000, 120000, 160000, 250000, 400000] },
  { id: 'near', name: 'Kıl payı', text: 'Toplam {n} kez kıl payı geç', n: [300, 1500, 5000, 8000, 12000, 18000, 25000, 40000, 60000] },
  { id: 'turn', name: 'Viraj ustası', text: 'Toplam {n} kusursuz viraj al', n: [1000, 3000, 10000, 15000, 25000, 40000, 60000, 90000, 150000] },
  { id: 'dolphin', name: 'Yunus dostu', text: 'Toplam {n} yunusun üstünden geç', n: [100, 600, 2000, 3000, 5000, 8000, 12000, 20000, 35000] },
  { id: 'bridge', name: 'Köprü altı', text: 'Toplam {n} kez köprü altından geç', n: [30, 150, 500, 800, 1200, 1800, 2500, 4000, 6000] },
  { id: 'runs', name: 'Sadık martı', text: '{n} kez uç', n: [100, 500, 2000, 3000, 5000, 7500, 10000, 15000, 25000] },
  { id: 'playH', name: 'Zaman yolcusu', text: 'Toplam {n} saat oyna', n: [1, 3, 5, 10, 20, 35, 50, 75, 100] },
  { id: 'owned', name: 'Moda martı', text: '{n} kostüm al', n: [3, 5, 8, 10, 12, 14, 15, 16, 17] },
];
// v3.9.3: üç evre (bronz, gümüş, altın), her evrede üç nokta: dokuz adım. Eski üç kademe = bronz evre (alınmış ödüller yerinde kalır)
const ACH_R = [25, 50, 75, 100, 150, 200, 300, 450, 700], ACH_STEPS = 9;
// her başarımın kendi simgesi (hepsi aynı madalya olunca liste şablon gibi duruyordu)
const ACH_ICON = { simit: 'i-simit', gold: 'i-sun', maxDist: 'i-pin', maxScore: 'i-trophy', maxCombo: 'i-bolt', steal: 'i-hand', near: 'i-near', turn: 'i-turn', dolphin: 'i-wave', bridge: 'i-bridge', runs: 'i-play', playH: 'i-clock', owned: 'i-hanger' };
const ach = Object.assign({ st: {}, got: {} }, store.get(KEY_ACH, {}));
let achRun = {}; // bu uçuşta istatistiğe eklenmiş olan (ikinci şansta iki kez sayılmasın)
function achVal(id) {
  const s = ach.st;
  if (id === 'maxScore') return Math.max(s.maxScore || 0, best);
  if (id === 'maxDist') return s.maxDist || 0; // varılan iskelenin metresi eklenmez: v3.3'te hat uzayınca uçulmamış metre sayılıyordu (eski varışlar taşımada kayda geçti)
  if (id === 'owned') return look.owned.length;
  if (id === 'playH') return Math.floor((s.playSec || 0) / 360) / 10; // saat, onda birlik
  return s[id] || 0;
}
const achTier = id => ACH.find(a => a.id === id).n.filter(n => achVal(id) >= n).length;
const achReady = () => ACH.reduce((k, a) => k + Math.max(0, achTier(a.id) - (ach.got[a.id] || 0)), 0);
function achRecord() { // uçuş sonu: farkı ekle, en iyileri güncelle
  const now = { simit: Math.floor(simitCount), gold: Math.floor(goldCount), steal: run.steal, near: run.near, turn: run.turn, dolphin: run.dolphin, bridge: run.bridge, runs: 1, distTot: Math.floor(dist), fish: fishRun, playSec: Math.floor(runReal) };
  for (const k in now) { ach.st[k] = (ach.st[k] || 0) + now[k] - (achRun[k] || 0); achRun[k] = now[k]; }
  ach.st.maxScore = Math.max(ach.st.maxScore || 0, total());
  ach.st.maxDist = Math.max(ach.st.maxDist || 0, Math.floor(dist));
  ach.st.maxCombo = Math.max(ach.st.maxCombo || 0, bestCombo);
  ach.st.fast = Math.max(ach.st.fast || 0, Math.floor(run.fast)); ach.st.nearRun = Math.max(ach.st.nearRun || 0, run.near); ach.st.goldRun = Math.max(ach.st.goldRun || 0, Math.floor(goldCount));
  { const h = new Date().getHours(); if (h < 5 && dist >= 200) ach.st.night = 1; } // gece yarısından sonra uçan (gizli)
  if (weather !== 'clear') ach.st['wx_' + weather] = Math.max(ach.st['wx_' + weather] || 0, Math.floor(dist)); // rozet: o havada en uzun uçuş
  store.set(KEY_ACH, ach);
}
function renderAch() {
  $('achWallet').textContent = fmt(wallet);
  const box = $('achList'); box.textContent = '';
  for (const a of ACH) {
    const tier = achTier(a.id), got = ach.got[a.id] || 0, v = achVal(a.id), L = a.n.length, stage = Math.min(2, Math.floor(got / 3)); // stage: 0 bronz, 1 gümüş, 2 altın
    const d = document.createElement('div');
    d.className = 'ach' + (got >= L ? ' done' : ''); d.dataset.t = Math.ceil(got / 3); d.dataset.next = stage;
    const goal = tier > got ? a.n[got] : a.n[Math.min(tier, L - 1)];
    d.innerHTML = `<span class="ach-i"><svg><use href="#${ACH_ICON[a.id] || 'i-medal'}"/></svg></span><div class="ach-m"><b></b><small></small><span class="ach-bar"><i style="width:${Math.min(1, v / goal) * 100}%"></i></span></div>`;
    d.querySelector('b').textContent = tr(a.name);
    d.querySelector('small').textContent = `${tr(a.text).replace('{n}', fmt(goal))} · ${fmt(Math.min(v, goal))}/${fmt(goal)}`;
    if (tier > got) {
      const b = document.createElement('button'); b.className = 'ach-get';
      b.innerHTML = `+${fmt(ACH_R[got])}<svg class="ico"><use href="#i-simit"/></svg>`;
      b.addEventListener('click', e => { e.stopPropagation(); claimAch(a.id); });
      d.appendChild(b);
    } else d.insertAdjacentHTML('beforeend', `<span class="ach-stub">${[0, 1, 2].map(i => `<i class="${i < got - stage * 3 ? 'on' : ''}"></i>`).join('')}</span>`); // içinde bulunulan evrenin üç noktası
    box.appendChild(d);
  }
}
function claimAch(id) {
  const got = ach.got[id] || 0;
  if (achTier(id) <= got) return;
  wallet += ACH_R[got]; ach.got[id] = got + 1;
  store.set(KEY_WALLET, wallet); store.set(KEY_ACH, ach);
  sfx.record(); vibrate([20, 30, 20]);
  renderAch(); renderMenuBadges(); $('titleWallet').textContent = walletTxt();
  const row = $('achList').children[ACH.findIndex(a => a.id === id)]; if (row) bump(row, 'got');
  setTimeout(() => achFocus(true), 380); // topladığın parlasın, sonra sıradakine kay
}
// toplanmayı bekleyen en üstteki başarımı listenin başına getir: oyuncu aramak için kaydırmasın
function achFocus(smooth) {
  const box = $('achList'), b = box.querySelector('.ach-get'); if (!b || box.classList.contains('hidden')) return;
  const top = b.closest('.ach').offsetTop - 4; // offsetTop: panelin açılış ölçeğinden etkilenmez (.achs position: relative)
  box.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
}
function openAch() { if (state !== 'title') return; renderAch(); achTab('ach'); $('achList').scrollTop = 0; show('achPanel'); requestAnimationFrame(() => achFocus(true)); }

// ---------------- günlük ödül ----------------
// Her gün bir kez; üst üste gelinen günler ödülü büyütür, bir gün kaçarsa seri baştan başlar.
const DAILY = [25, 35, 50, 70, 90, 120, 200];
// seri sayısı 7'den sonra da büyür (8, 9, 15…); ödül haftalık döner: n. günün ödülü DAILY[(n-1)%7], 7., 14., 21. gün balık
// simidin yanında ek ödül: 3. ve 5. gün çantaya güç, 7. gün kostüm (DAY_COS'ta sahip olunmayan ilk parça; hepsi varsa DAY_COS_SIM simit)
const DAY_PW = { 2: 'magnet', 4: 'double' }, DAY_COS = ['bigglasses', 'pacifier', 'bowtie', 'hearts'], DAY_COS_SIM = 300;
const dayCos = () => DAY_COS.find(id => !look.owned.includes(id)) || '';
const daySim = i => DAILY[i] + (i === DAILY.length - 1 && !dayCos() ? DAY_COS_SIM : 0);
const dayPos = n => (Math.max(1, n) - 1) % DAILY.length; // 0..6
const dayKey = (d = new Date(nowMs())) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
// seri kurtarma: en çok iki gün kaçırıldıysa kopan seri simitle geri alınır (STREAK_SAVE)
const STREAK_SAVE = 50;
const daysAgo = k => { const [a, b, c] = String(k).split('-').map(Number); return a ? Math.round((new Date(nowMs()).setHours(0, 0, 0, 0) - new Date(a, b - 1, c)) / 864e5) : 99; };
// kayıtlı gün bugünden ileride: telefonun saati ileri alınıp geri çekilmiş. O günün hakkı kullanılmış sayılır (ileri alarak alınan hak sonraki günden düşer, birikmez)
const ahead = k => !!k && daysAgo(k) < 0;
// sunucu durumu (varsa) esastır: yerel kayıt silinip yeniden girilince ödül tekrar alınamasın, seri de kaybolmasın
const srvOk = r => r && !r.rejected && typeof r.streak === 'number';
const srvN = r => Number.isInteger(r.n) && r.n > 0 ? r.n : r.streak; // n: 7'den sonra da büyüyen seri (streak eski istemciler için 1-7 döner)
function setSrvDaily(r) {
  srvDaily = { ready: !!r.ready, streak: srvN(r), lost: r.lost || 0, day: dayKey() };
  if (!r.ready) store.set(KEY_DAILY, { last: dayKey(), streak: srvN(r) }); // yerel kayıt da sunucuya uysun
}
let lastPeek = 0;
const peekDaily = () => { lastPeek = Date.now(); return dailyRpc('peek').then(r => { if (srvOk(r)) { setSrvDaily(r); fixFuture(); if (state === 'title') renderMenuBadges(); } }); };
peekDaily().finally(() => countVisit()); // giriş günü sunucu saati sorulduktan sonra sayılır
// uygulamaya dönünce (10 dakikadan uzun aradan sonra): sunucu saati tazelenir, gün döndüyse günlük ödül de yenilenir
document.addEventListener('visibilitychange', () => { if (!document.hidden && Math.abs(Date.now() - lastPeek) > 6e5) peekDaily().finally(() => countVisit()); }); // arka planda günlerce bekleyen uygulamada da giriş günü sayılsın
// sunucu saati gelince: telefon saati ileri alınıp kaydedilmiş günler en çok yarına çekilir. Yanlış kurulmuş saat günlük hakları
// (çark, görev, balık/mağaza sınırı, günün uçuşu, giriş) haftalarca kilitlemesin; ileri alarak alınan hak yine bugünden ve yarından düşer
function fixFuture() {
  const t = new Date(nowMs()); t.setDate(t.getDate() + 1); const tm = dayKey(t), far = k => !!k && daysAgo(k) < -1;
  for (const [key, f] of [[KEY_DAYRUN, 'day'], [KEY_FISHDAY, 'day'], [KEY_SHOPDAY, 'day'], [KEY_XMAS, 'day'], [KEY_DAILY, 'last']]) { const o = store.get(key, null); if (o && far(o[f])) { o[f] = tm; store.set(key, o); } }
  if (far(store.get(KEY_FREESPIN, ''))) store.set(KEY_FREESPIN, tm);
  if (far(misLv.day)) { misLv.day = tm; store.set(KEY_MISLV, misLv); }
  if (far(visit.last)) { visit.last = tm; store.set(KEY_VISIT, visit); }
}
function dailyState() {
  const s = store.get(KEY_DAILY, {}) || {}, today = dayKey(), y = new Date(nowMs()); y.setDate(y.getDate() - 1);
  // bugün cihazda alındıysa (sunucuya ulaşamadan) sunucunun "hazır" demesi ikinci kez verdirmesin; ertesi gün sunucu bu alımı cihazdan öğrenir (schema.sql daily)
  if (s.last === today || ahead(s.last)) return { ready: false, streak: s.streak || 1 };
  if (srvDaily && srvDaily.day === dayKey()) return { ready: srvDaily.ready, streak: srvDaily.streak, lost: srvDaily.ready ? srvDaily.lost : 0 };
  const streak = s.last === dayKey(y) ? (s.streak || 0) + 1 : 1;
  // kopan seri: 1-2 gün kaçmış ve seri en az 2 gündeyse simitle kurtarılır
  const ago = daysAgo(s.last), n = s.streak || 0;
  return { ready: true, streak, lost: ago >= 2 && ago <= 3 && n >= 2 ? n : 0 };
}
function askStreak() {
  const d = dailyState();
  if (!d.lost || dailyBusy) return;
  if (wallet < STREAK_SAVE) { bump($('saveStreak'), 'shake'); vibrate(30); $('dailyNote').textContent = `${tr('Yeterli simit yok')}: ${fmt(STREAK_SAVE - wallet)}`; return; }
  sfx.click();
  askBuy(`<span class="gv">−${SIM_ICO}${fmt(STREAK_SAVE)}</span><i class="ar">➜</i><span class="gt nm">${esc(tr('Seriyi kurtar'))}</span>`, saveStreak);
}
async function saveStreak() {
  const d = dailyState();
  if (!d.lost || dailyBusy) return;
  if (wallet < STREAK_SAVE) return;
  if (netOn()) {
    dailyBusy = true; const r = await dailyRpc('save'); dailyBusy = false;
    if (srvOk(r)) { setSrvDaily(r); if (!r.saved) return openDaily(); }
    else { $('dailyNote').textContent = tr('Bağlantı yok'); return; } // sunucu kurtarmayı duymadan simit alınmasın: ertesi alımda seri yine 1'e düşerdi
  }
  const y = new Date(nowMs()); y.setDate(y.getDate() - 1);
  wallet -= STREAK_SAVE; store.set(KEY_WALLET, wallet); store.set(KEY_DAILY, { last: dayKey(y), streak: d.lost }); srvDaily = null;
  sfx.power(); vibrate([20, 30, 20]); $('titleWallet').textContent = walletTxt();
  openDaily();
}
function openDaily() {
  if (state !== 'title' || dressing || mapping) return; // await sonrası çağrılar gardırop/haritanın üstüne açılmasın
  const d = dailyState(), box = $('days'), pos = dayPos(d.streak) + 1, wk = d.streak - pos; box.textContent = ''; // wk: bu haftadan önceki gün sayısı (kart etiketleri 8-14, 15-21…)
  DAILY.forEach((_, i) => {
    const got = i + 1 < pos || (!d.ready && i + 1 === pos), r = got ? DAILY[i] : daySim(i), pw = DAY_PW[i], cos = i === DAILY.length - 1 && !got ? dayCos() : '', el = document.createElement('div');
    el.className = 'day' + (got ? ' got' : '') + (d.ready && i + 1 === pos ? ' now' : '');
    el.innerHTML = `<span></span><b>${fmt(r)}<svg class="ico"><use href="#i-simit"/></svg></b>` + (i === DAILY.length - 1 ? '<b class="day-fish">+1<svg class="ico"><use href="#i-fish"/></svg></b>' : '')
      + (pw ? `<b class="day-pw" style="color:${POWER[pw].color}" title="${esc(tr(POWER[pw].name))}">${ICON_SVG[pw]}</b>` : '') + (cos ? `<b class="day-cos" title="${esc(tr(COSTUMES.find(c => c.id === cos).name))}">${COSTUME_SVG[cos]}</b>` : '');
    if (cos) el.classList.add('gift');
    el.querySelector('span').textContent = `${tr('Gün')} ${fmt(wk + i + 1)}`;
    box.appendChild(el);
  });
  $('dailyNote').textContent = ''; const sc = d.ready ? d.streak - 1 : d.streak; // şu ana kadar alınmış ardışık gün
  $('streakCount').textContent = sc >= 2 ? `🔥 ${tr('{n} gün seri').replace('{n}', fmt(sc))}` : ''; show('streakCount', sc >= 2);
  $('claimBtn').textContent = tr(d.ready ? 'Al' : 'Tamam');
  show('saveStreak', !!d.lost);
  if (d.lost) $('saveStreak').innerHTML = `${tr('Seriyi kurtar')}: ${tr('Gün')} ${fmt(d.lost + 1)} · <svg class="ico"><use href="#i-simit"/></svg>${fmt(STREAK_SAVE)}`;
  dailyTab(!d.ready && freeSpin() ? 'wheel' : 'daily'); $('dlWallet').textContent = fmt(wallet); $('dlFish').textContent = fmt(fish); // yalnız çark bekliyorsa doğrudan çarka
  show('dailyPanel');
}
async function claimDaily() {
  if (dailyBusy) return;
  const d = dailyState();
  if (d.ready && netOn()) { // sunucu onaylamadan ödül verilmez; sunucuya ulaşılamazsa yerel kayıtla devam
    dailyBusy = true; $('claimBtn').disabled = true;
    const r = await dailyRpc('claim');
    dailyBusy = false; $('claimBtn').disabled = false;
    if (srvOk(r)) {
      setSrvDaily({ ready: false, streak: r.streak, n: r.n });
      if (!r.claimed) { openDaily(); $('dailyNote').textContent = tr('Bugünkü ödülü zaten aldın'); renderMenuBadges(); return; }
      d.streak = srvN(r);
    }
  }
  if (d.ready) {
    const i = dayPos(d.streak), r = daySim(i), pw = DAY_PW[i], cos = i === DAILY.length - 1 ? dayCos() : '';
    if (pw) store.set(KEY_STARTPW, startPws().concat(pw));
    if (cos) { look.owned.push(cos); look.fresh.push(cos); store.set(KEY_LOOK, look); }
    wallet += r; store.set(KEY_WALLET, wallet); store.set(KEY_DAILY, { last: dayKey(), streak: d.streak }); srvDaily = null; // sunucuya ulaşılamadıysa eski 'hazır' bilgisi ödülü tekrar verdirmesin
    if (dayPos(d.streak) === DAILY.length - 1) { setFish(fish + 1); $('titleFish').textContent = fmt(fish); } // haftanın son günü bir balık
    $('titleWallet').textContent = walletTxt(); bump($('titleWallet').parentNode);
    sfx.gold(); vibrate([20, 30, 20]);
    // panel kapanmaz: ödül "alındı" olur, bugünkü bedava çevirme duruyorsa kısa bir an sonra çark sekmesine geçilir
    openDaily(); dailyTab('daily'); bump($('dlWallet').parentNode);
    if (pw) $('dailyNote').textContent = `${tr('Çantana girdi')}: ${tr(POWER[pw].name)}`;
    if (cos) { // kostüm kazanıldı: adı ve gardıropta gösteren düğme; çarka kendiliğinden geçilmez
      const b = document.createElement('button'); b.className = 'day-see'; b.textContent = tr('Gör'); b.addEventListener('click', () => { sfx.click(); seeCostume(cos); });
      $('dailyNote').innerHTML = `${COSTUME_SVG[cos]}<b>${esc(tr(COSTUMES.find(c => c.id === cos).name))}</b>`; $('dailyNote').appendChild(b); sfx.record();
    } else if (freeSpin()) setTimeout(() => { if (state === 'title' && !$('dailyPanel').classList.contains('hidden') && $('tabDaily').classList.contains('on')) dailyTab('wheel'); }, pw ? 1800 : 700);
    $('titleFish').textContent = fmt(fish); renderMenuBadges(); return;
  }
  show('dailyPanel', false);
  $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish); renderMenuBadges(); // çark sekmesinde kazanılan da menüye yansısın
}

// ---------------- şans çarkı (günlük ödül panelinin ikinci sekmesi) ----------------
// Balıkla ya da simitle çevrilir; ödül çevirir çevirmez cüzdana yazılır (panel kapansa da kaybolmaz), çark durunca gösterilir.
// Ayar: WHEEL (tür s=simit / f=balık / p=güç çantasına bu güç / r=değer kadar simit + çark kendiliğinden bir daha döner, değer, ağırlık %), SPIN_FISH, SPIN_SIMIT. Bedava ve ücretli çevirme aynı çark.
// Kumar kazandırmaz: ortalama dönüş simitle çevirmede ~%79, balıkla ~%88 (balık 253, güç 40 simit sayılır). Değiştirince node tests/wheel.cjs
const WHEEL = [['s', 150, 20], ['f', 1, 7], ['s', 200, 17], ['p', 'magnet', 8], ['s', 500, 6], ['s', 250, 15], ['r', 30, 6.8], ['s', 1000, 1], ['s', 300, 12], ['p', 'double', 7], ['s', 3000, 0.2]];
const KEY_EXTRA = 'simit-martisi-extraspin', KEY_STARTPW = 'simit-martisi-startpw'; // çarktan kazanılan ek çevirme sayısı; güç çantası (dizi, bkz. renderBag)
let hideExtra = 0; // çark dönerken kazanılan ek çevirme henüz görünmesin
const extraSpins = () => Math.max(0, (+store.get(KEY_EXTRA, 0) | 0) - hideExtra);
const startPws = () => { const l = store.get(KEY_STARTPW, []); return Array.isArray(l) ? l.filter(k => POWER[k]) : []; };
let spinArmT = 0, spinArmK = ''; // ücretli çevirme onayı bekliyor mu, hangi düğme ('f' balık, 's' simit) (aşağıda spinWheel)
// her ücretli çevirmeden önce sorulur; o gün kaçıncı çevirmeyse o laf gelir, liste bitince 4. laftan başa döner (kumardan tatlı bir uzak durma)
const SPIN_WARN = ['Emin misin?', 'Yapma!!?', 'Kumar kötüdür, git buradan -_-', 'Kasa hep kazanır :)', 'O simitle bir martı doyardı…', 'Annen bunu biliyor mu?', 'Bak, martılar sana bakıyor.', 'Çark döner, simit gider.', 'Dur, derin bir nefes al.', 'Git biraz uç, hava güzel.', 'Cüzdanın ağlıyor, duyuyor musun?', 'Bir çay iç, sakinleş.', 'Bu sefer kesin diyen çok martı gördüm.', 'Yine mi sen?', 'Simitçi amca üzüldü.', 'Çarkın da başı döndü artık.', 'Zengin olan tek şey bu çark.', 'Kaptan bile başını salladı.', 'Şans dediğin, uçana güler.', 'Bunu kimseye anlatmam, söz.', 'Son kez soruyorum: emin misin?', 'Tamam, ben karışmam ¯\_(ツ)_/¯'];
const SPIN_WARN_FISH = ['Simit bitti, balığa mı geçtin?', 'Simit yerine balık mı? Hadi ama!']; // günün ilk balıkla çevirmesi: simit yetmiyorsa ilki, yetiyorsa ikincisi (genel sırayı ilerletmez)
const KEY_SPINWARN = 'simit-martisi-spin-warn';
const spinWarnSt = () => { const w = store.get(KEY_SPINWARN, null); return w && w.d === dayKey() ? w : { d: dayKey(), n: 0 }; }; // n: genel sıra, f: bugün balık lafı söylendi
const spinWarn = pay => { const w = spinWarnSt(), n = w.n, L = SPIN_WARN.length; if (pay === 'f' && !w.f) return SPIN_WARN_FISH[wallet < SPIN_SIMIT ? 0 : 1]; return SPIN_WARN[n < L ? n : 3 + (n - L) % (L - 3)]; };
const SPIN_FISH = 1, SPIN_SIMIT = 280, WHEEL_COL = ['#f0a04b', '#fff4e2', '#3fb6a8', '#fff4e2', '#e5484d', '#fff4e2', '#6a5acd', '#ffc23a', '#3a8fd6', '#fff4e2', '#ffc23a'];
let wheelRot = 0, spinning = false, wheelBuilt = false;
const KEY_FREESPIN = 'simit-martisi-freespin';
const dayFree = () => { const k = store.get(KEY_FREESPIN, ''); return k !== dayKey() && !ahead(k); }; // günde bir bedava çevirme
const freeSpin = () => dayFree() || extraSpins() > 0;
function buildWheel() {
  if (wheelBuilt) return; wheelBuilt = true;
  const n = WHEEL.length, a = (Math.PI * 2) / n, pt = (r, t) => `${(Math.sin(t) * r).toFixed(2)} ${(-Math.cos(t) * r).toFixed(2)}`;
  let h = '<circle r="98" fill="#2a2552" stroke="#fff4e2" stroke-width="3"/>';
  WHEEL.forEach(([k, v], i) => {
    const t0 = i * a, t1 = t0 + a, mid = ((t0 + a / 2) * 180) / Math.PI, dark = WHEEL_COL[i] !== '#fff4e2' && WHEEL_COL[i] !== '#ffc23a';
    h += `<path d="M0 0 L${pt(94, t0)} A94 94 0 0 1 ${pt(94, t1)} Z" fill="${WHEEL_COL[i]}" stroke="#2a2552" stroke-width="1.5"/>`;
    const lbl = k === 'r' ? '+' + fmt(v) : k === 'p' ? '' : fmt(v), col = dark ? '#fff4e2' : '#2a1503';
    h += `<g transform="rotate(${mid})">${k === 'p' ? `<g color="${POWER[v].color}"><circle cy="-70" r="15" fill="#fff" stroke="#2a2552" stroke-width="1"/>${ICON_SVG[v].replace('<svg ', '<svg x="-11" y="-81" width="22" height="22" ')}</g>`
      : k === 'r' ? `<path d="M6.5 -81.5 A8 8 0 1 0 8 -75" fill="none" stroke="${col}" stroke-width="3"/><path d="M10.5 -86 L9.5 -77 L2.5 -81 Z" fill="${col}"/>` : `<use href="#${k === 'f' ? 'i-fish' : 'i-simit'}" x="-9" y="-88" width="18" height="18"/>`}`
      + `<text y="-56" text-anchor="middle" font-size="${lbl.length > 4 ? 11.5 : 14.5}" fill="${col}">${lbl}</text></g>`;
  });
  for (let i = 0; i < n; i++) h += `<circle cx="${pt(96, i * a).split(' ')[0]}" cy="${pt(96, i * a).split(' ')[1]}" r="2.6" fill="#fff4e2"/>`;
  $('wheel').innerHTML = `<g id="wheelRot">${h}</g>`;
}
function renderWheelUi(msg) {
  $('dlWallet').textContent = fmt(wallet); $('dlFish').textContent = fmt(fish);
  $('spinFishCost').textContent = spinArmK === 'f' ? tr('Emin misin?') : fmt(SPIN_FISH); $('spinSimitCost').textContent = spinArmK === 's' ? tr('Emin misin?') : fmt(SPIN_SIMIT);
  $('spinFish').classList.toggle('poor', fish < SPIN_FISH); $('spinSimit').classList.toggle('poor', wallet < SPIN_SIMIT);
  $('spinFish').classList.toggle('ok', fish >= SPIN_FISH && !spinning); $('spinSimit').classList.toggle('ok', wallet >= SPIN_SIMIT && !spinning); // yetiyorsa parlar, yetmiyorsa söner
  if (spinning) disarmSpin();
  $('spinFish').disabled = $('spinSimit').disabled = $('spinFree').disabled = spinning;
  show('spinFree', freeSpin() || (spinning && $('spinFree').dataset.on === '1')); tabDots();
  if (msg !== undefined) $('wheelNote').innerHTML = msg;
}
// sekme rozetleri: günlük ödül alınmadıysa / bugünkü bedava çevirme duruyorsa (menüdeki nokta hangisi için yandı, belli olsun)
function tabDots() { show('tabDailyDot', dailyState().ready); show('tabWheelDot', freeSpin()); }
function dailyTab(t) {
  tabDots();
  const w = t === 'wheel';
  $('tabDaily').classList.toggle('on', !w); $('tabWheel').classList.toggle('on', w);
  show('dailyBox', !w); show('wheelBox', w);
  if (w) { buildWheel(); renderWheelUi(spinning ? undefined : freeSpin() ? tr('Bugünkü bedava çevirmen hazır!') : ''); }
}
// ücretli çevirme (balık ya da simit): ilk dokunuş yalnız kurar ("Emin misin?"), 5 sn içinde aynı düğmeye ikinci dokunuş çevirir (yanlışlıkla harcanmasın)
function disarmSpin() { clearTimeout(spinArmT); spinArmT = 0; spinArmK = ''; $('spinSimit').classList.remove('arm'); $('spinFish').classList.remove('arm'); $('spinSimitCost').textContent = fmt(SPIN_SIMIT); $('spinFishCost').textContent = fmt(SPIN_FISH); }
function spinWheel(pay) {
  if (spinning) return;
  if (pay !== 'free' && (pay === 'f' ? fish >= SPIN_FISH : wallet >= SPIN_SIMIT) && spinArmK !== pay) {
    disarmSpin(); spinArmK = pay;
    $(pay === 'f' ? 'spinFish' : 'spinSimit').classList.add('arm'); vibrate(15); spinArmT = setTimeout(() => { disarmSpin(); renderWheelUi(freeSpin() ? tr('Bugünkü bedava çevirmen hazır!') : ''); }, 5000);
    const how = pay === 'f' ? tr('Bir daha bas: {n} balık harcanır').replace('{n}', fmt(SPIN_FISH)) : tr('Bir daha bas: {n} simit harcanır').replace('{n}', fmt(SPIN_SIMIT));
    return renderWheelUi(`<b>${esc(tr(spinWarn(pay)))}</b><br>${esc(how)}`);
  }
  disarmSpin();
  if (pay !== 'free' && (pay === 'f' ? fish >= SPIN_FISH : wallet >= SPIN_SIMIT)) { const w = spinWarnSt(); store.set(KEY_SPINWARN, pay === 'f' && !w.f ? { ...w, f: 1 } : { ...w, n: w.n + 1 }); }
  const btn = $(pay === 'f' ? 'spinFish' : pay === 'free' ? 'spinFree' : 'spinSimit');
  if (pay === 'free' ? !freeSpin() : pay === 'f' ? fish < SPIN_FISH : wallet < SPIN_SIMIT) {
    bump(btn, 'shake'); vibrate(30);
    return renderWheelUi(tr(pay === 'f' ? 'Yeterli balık yok' : 'Yeterli simit yok'));
  }
  $('spinFree').dataset.on = pay === 'free' ? '1' : '';
  if (pay === 'free') { if (dayFree()) store.set(KEY_FREESPIN, dayKey()); else store.set(KEY_EXTRA, extraSpins() - 1); } else if (pay === 'f') setFish(fish - SPIN_FISH); else wallet -= SPIN_SIMIT;
  let x = Math.random() * WHEEL.reduce((s, w) => s + w[2], 0), i = 0;
  while ((x -= WHEEL[i][2]) > 0) i++;
  const [k, v] = WHEEL[i];
  if (k === 'f') setFish(fish + v); else if (k === 's' || k === 'r') wallet += v;
  if (k === 'r') { store.set(KEY_EXTRA, extraSpins() + 1); hideExtra = 1; } else store.set(KEY_STARTPW, startPws().concat(v));
  store.set(KEY_WALLET, wallet);
  // dilim i'nin ortası iğneye (tepeye) gelsin: birkaç tam tur + dilim içinde küçük sapma
  const seg = 360 / WHEEL.length, c = i * seg + seg / 2 + rand(-seg * 0.32, seg * 0.32);
  const from = wheelRot, to = from + 360 * 5 + ((((-c - from) % 360) + 360) % 360), T = 4200, t0 = performance.now();
  spinning = true; renderWheelUi(tr('Dönüyor…'));
  $('dlWallet').textContent = fmt(wallet - (k === 's' || k === 'r' ? v : 0)); $('dlFish').textContent = fmt(fish - (k === 'f' ? v : 0));
  let lastTick = Math.floor(from / seg);
  const step = now => {
    const u = clamp((now - t0) / T, 0, 1), e = 1 - Math.pow(1 - u, 3.2);
    wheelRot = from + (to - from) * e;
    const g = document.getElementById('wheelRot'); if (g) g.setAttribute('transform', `rotate(${wheelRot.toFixed(2)})`);
    const tick = Math.floor(wheelRot / seg); if (tick !== lastTick) { lastTick = tick; sfx.click(); }
    if (u < 1) return requestAnimationFrame(step);
    wheelRot %= 360; spinning = false; hideExtra = 0; $('spinFree').dataset.on = '';
    const big = k === 's' && v >= 2500;
    sfx.gold(); vibrate(big ? [40, 40, 40, 40, 80] : [20, 30, 20]);
    const what = k === 'p' ? `${tr('Çantana girdi')}: <b>${esc(tr(POWER[v].name))} ×${startPws().filter(x => x === v).length}</b><br>${esc(tr('Uçuşta düğmesine bas, istediğin an kullan'))}` : k === 'r' ? `<b>+${fmt(v)}</b> ${tr('simit')} · <b>+1</b> ${tr('Bedava çevir')}` : k === 'f' ? `<b>+${fmt(v)}</b> ${tr('balık')}` : `<b>+${fmt(v)}</b> ${tr('simit')}`;
    renderWheelUi((big ? `${tr('Harika!')} ` : '') + what);
    $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish);
    // tekrar dilimi: çark açık kaldıysa kazanılan çevirmeyi kendisi kullanır (kapatıldıysa düğmede bekler)
    if (k === 'r') setTimeout(() => { if (!spinning && state === 'title' && !$('dailyPanel').classList.contains('hidden') && $('tabWheel').classList.contains('on') && extraSpins() > 0) spinWheel('free'); }, 1200);
  };
  requestAnimationFrame(step);
}

// ---------------- rozet koleksiyonu ----------------
// Ödülsüz, uzun soluklu koleksiyon: toplam yol, art arda giriş günü, uçuş, balık, simit, biten şehirler, zor havalar.
// Kazanılan rozet, Rozetler sekmesine bakılana dek menüde sayılır ve ızgarada parlar.
const KEY_VISIT = 'simit-martisi-visit';
const visit = Object.assign({ last: '', streak: 0, best: 0, days: 0 }, store.get(KEY_VISIT, {}) || {});
function countVisit() { // bugünün girişi: dün de girildiyse seri uzar, yoksa 1'den başlar (peekDaily sonrası: sunucu saatiyle)
  const today = dayKey(), y = new Date(nowMs()); y.setDate(y.getDate() - 1);
  if (visit.last !== today && !ahead(visit.last)) { visit.streak = visit.last === dayKey(y) ? visit.streak + 1 : 1; visit.days++; visit.best = Math.max(visit.best, visit.streak); visit.last = today; store.set(KEY_VISIT, visit); }
}
const kLab = n => (n >= 1e6 ? `${n / 1e6}M` : n >= 1000 ? `${n / 1000}k` : `${n}`);
const fam = (f, icon, list, text, v, lab = kLab) => list.map(([n, name]) => ({ id: f + n, fam: f, icon, n, name, text, v, lab: lab(n) }));
const COUNTRY_NAME = { '': 'Türkiye', jp: 'Japonya', it: 'İtalya', eg: 'Mısır', br: 'Brezilya', us: 'Amerika', fr: 'Fransa', gb: 'İngiltere', es: 'İspanya', de: 'Almanya' };
const BADGES = [
  ...fam('km', 'i-pin', [[1000, 'Kanat açtı'], [2500, 'Uzun yol'], [5000, 'Boğaz aşığı'], [10000, 'Kıtalar arası'], [25000, 'Efsane kanat']], 'Toplam {n} km uç', () => (ach.st.distTot || 0) / 1000, n => `${kLab(n)} km`),
  ...fam('day', 'i-gift', [[3, 'Üç gün'], [7, 'Bir hafta'], [30, 'Bir ay'], [80, 'Vazgeçmez'], [365, 'Bir yıl']], '{n} gün art arda gir', () => visit.best, n => `${n} ${tr('gün')}`),
  ...fam('run', 'i-play', [[1000, 'Bin uçuş'], [10000, 'On bin uçuş']], '{n} kez uç', () => ach.st.runs || 0),
  ...fam('fish', 'i-fish', [[100, 'Balıkçı'], [1000, 'Balık reisi']], 'Toplam {n} balık yakala', () => ach.st.fish || 0),
  ...fam('sim', 'i-simit', [[100000, 'Simit sevdalısı'], [1000000, 'Simit sarayı']], 'Toplam {n} simit kap', () => ach.st.simit || 0),
  // ülke rozetleri (16 Aralık, Arda: şehir şehir değil "Türkiye'yi uç, Japonya'yı uç"): ülkenin bütün şehirleri bitince kazanılır, bilgi satırında 3/9 gibi ilerleme
  ...[...new Set(CITIES.filter(c => !c.soon).map(c => c.country || ''))].map(k => {
    const list = CITIES.filter(c => !c.soon && (c.country || '') === k), name = COUNTRY_NAME[k];
    return { id: 'land-' + (k || 'tr'), fam: 'city', icon: 'i-trophy', n: list.length, name, text: 'Bu ülkedeki bütün şehirleri baştan sona uç', get lab() { return tr(name); }, v: () => list.filter(c => routeOf(c) === c.stops.length - 1).length };
  }),
  ...fam('nefes', 'i-trophy', [[1, 'Tek nefes'], [3, 'Güçlü kanat'], [9, 'Türkiye turu']], '{n} farklı şehri, her birini kendi uçuşunda ölmeden ve ikinci şanssız baştan sona uç', () => (ach.st.oneRun || []).length, n => `${n} ${tr('şehir')}`),
  { id: 'fun-perhiz', fam: 'fun', icon: 'i-simit', n: 90, name: 'Perhizkâr', text: 'Simit yemeden {n} m uç', lab: '90 m', v: () => ach.st.fast || 0 },
  { id: 'fun-kil', fam: 'fun', icon: 'i-near', n: 105, name: 'Kıl payı ustası', text: 'Bir uçuşta {n} kez kıl payı geç', lab: '105', v: () => ach.st.nearRun || 0 },
  { id: 'fun-altin', fam: 'fun', icon: 'i-medal', n: 250, name: 'Altın yağmuru', text: 'Bir uçuşta {n} altın simit kap', lab: '250', v: () => ach.st.goldRun || 0 },
  { id: 'fun-gece', fam: 'fun', icon: 'i-sun', n: 1, name: 'Gece kuşu', text: 'Gece yarısından sonra uç', lab: '?', v: () => ach.st.night || 0 },
  ...[['rain', 'i-drop', 'Yağmur kuşu', 'Yağmurda bir uçuşta {n} m uç'], ['snow', 'i-snow', 'Kar tanesi', 'Karda bir uçuşta {n} m uç'], ['fog', 'i-fog', 'Sis kaptanı', 'Siste bir uçuşta {n} m uç']]
    .map(([w, icon, name, text]) => ({ id: 'wx-' + w, fam: 'wx', icon, n: 20000, name, text, lab: '20 km', v: () => ach.st['wx_' + w] || 0 })),
];
ach.bseen ||= [];
const badgeOn = b => b.v() >= b.n;
const badgesGot = () => BADGES.filter(badgeOn).length;
const badgesNew = () => BADGES.filter(b => badgeOn(b) && !ach.bseen.includes(b.id)).length;
function renderBadges() {
  const box = $('badgeGrid'); box.textContent = '';
  for (const b of BADGES) {
    const on = badgeOn(b), el = document.createElement('button');
    el.className = `bdg f-${b.fam}` + (on ? ' on' : '') + (on && !ach.bseen.includes(b.id) ? ' new' : '');
    el.innerHTML = `<span class="bdg-c"><svg><use href="#${b.icon}"/></svg></span><em></em>`;
    el.querySelector('em').textContent = b.lab;
    el.addEventListener('click', () => { box.querySelectorAll('.sel').forEach(n => n.classList.remove('sel')); el.classList.add('sel'); badgeInfo(b); sfx.click(); });
    box.appendChild(el);
  }
  $('badgeCount').textContent = `${badgesGot()} / ${BADGES.length} ${tr('rozet')}`;
  badgeInfo(null);
}
function badgeInfo(b) {
  const el = $('badgeInfo');
  if (!b) { el.textContent = `${tr('Bir rozete dokun, nasıl kazanılır gör.')} :)`; return; }
  const v = b.v(), on = v >= b.n, cur = b.fam === 'km' ? (Math.floor(Math.min(v, b.n) * 10) / 10).toLocaleString(window.I18N.lang) : fmt(Math.floor(Math.min(v, b.n)));
  el.innerHTML = '<b></b><small></small>';
  el.querySelector('b').textContent = tr(b.name);
  el.querySelector('small').textContent = tr(b.text).replace('{n}', fmt(b.n)) + ' · ' + (on ? tr('Kazanıldı!') : `${cur}/${fmt(b.n)}`);
}
function achTab(t) {
  const bd = t === 'bdg';
  $('tabAch').classList.toggle('on', !bd); $('tabBdg').classList.toggle('on', bd);
  show('achList', !bd); show('bdgBox', bd);
  if (bd) { renderBadges(); ach.bseen = BADGES.filter(badgeOn).map(b => b.id); store.set(KEY_ACH, ach); renderMenuBadges(); }
  const nb = badgesNew(); $('bdgBadge').textContent = nb; show('bdgBadge', nb > 0);
}
function rewardReady() { return !window.PF || !window.PF.canReward || window.PF.canReward(); }
function renderFishBtn() {
  const cost = fishCost(), b = $('fishBtn');
  show('fishBtn', fish > 0 || fishRev > 0); // hiç balığı olmayana boş düğme gösterilmez
  b.classList.toggle('poor', fish < cost);
  $('fishCost').textContent = fmt(cost);
  $('fishHave').textContent = ''; // bitiş ekranında elindeki balık sayısı görünmez (Arda)
}
function fishRevive() {
  if (state !== 'over' || overLock > 0) return;
  const cost = fishCost();
  if (fish < cost) { bump($('fishBtn'), 'shake'); $('reviveNote').textContent = `${tr('Balık yetmiyor')}: ${fmt(fish)}/${fmt(cost)}`; show('reviveNote'); return; }
  setFish(fish - cost); fishRev++;
  revive();
}
let adWait = false;
function askRevive() {
  if (state !== 'over' || adRevived || overLock > 0) return;
  $('reviveBtn').disabled = adWait = true; // the ad opens in a moment: no other button may start a flight under it
  const done = ok => {
    adWait = false;
    if (state !== 'over') return;
    if (ok) { adRevived = true; revive(); return; }
    show('reviveBtn', false); $('reviveNote').textContent = tr('Reklam şu an yok, sonra tekrar dene'); show('reviveNote');
  };
  if (window.PF && window.PF.rewarded) window.PF.rewarded(done); else done(true);
}
// çarptığı yerden kalkanla devam: dünya aynı kalır, 3-2-1 sayımıyla başlar
function revive() {
  revives++; crashObs = null; full = 1; warmth = 1; starve = false;
  gull.position.y = FLY_Y; gull.rotation.set(0, 0, 0); gull.visible = true;
  { // çarptığı bacanın/direğin dibinde kalkmasın (kamera engelin içine girip baca bozuk görünüyordu): aynı hizada en boş şeride geçer
    const gz = gull.position.z, near = obstacles.filter(o => o.top > FLY_Y - 1 && Math.abs(o.z - gz) < o.hd + 8);
    const room = x => near.reduce((m, o) => Math.min(m, Math.abs(x - o.x) - o.hw), 99);
    let bx = gull.position.x, br = room(bx);
    for (let x = -EDGE; x <= EDGE + 1e-6; x += 0.25) { const r = room(x) - Math.abs(x - gull.position.x) * 0.02; if (r > br + 0.3) { br = r; bx = x; } }
    gull.position.x = bx;
  }
  tx = gull.position.x; vx = 0; windW0 = 0; crashT = 0; vy = 0; splashed = false; hitStop = 0; timeScale = 1; trauma = 0;
  combo = 0; comboT = 0;
  pw.shield = dur('shield') * (perk('pacifier') ? 1.2 : perk('maske') ? 1.15 : 1); invuln = 0.35; // kalkan bir sonraki gerçek çarpmada kırılır
  for (const o of obstacles) if (Math.abs(o.z - gull.position.z) < o.hd + 6) o.ghost = true; // çarptığı engelin içinden çıkarken kalkan harcanmasın
  for (const r of rivals) if (Math.abs(r.mesh.position.z - gull.position.z) < 6) { r.hit = true; r.spin = r.mesh.position.x > gull.position.x ? 1 : -1; } // yanındaki rakip savrulup gider
  for (const k of kites) if (Math.abs(k.z - gull.position.z) < 6) k.ghost = true;
  show('over', false); show('hud'); hideTutorial();
  shownScore = shownSimit = shownDist = -1; shownMult = 0; scoreLen = -1;
  ui.combo.classList.remove('on'); renderPowers(); updateHud();
  sfx.power(); audio.music(true); audio.duck(false);
  state = 'countdown'; countdown = CD_STEP * 3; cdShown = 0; easeT = EASE_T; show('countdown'); // ikinci şans: kalkan zaten korur, yalnız yavaş kalkış
}
function confetti(id = 'confetti', n = 46) {
  const box = $(id); box.textContent = '';
  const cols = ['#ffc23a', '#e5484d', '#2bb3a3', '#fff4e2', '#3aa7ff', '#f08a3a'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.style.cssText = `left:${rand(5, 95)}%;background:${pick(cols)};animation-delay:${rand(0, 0.35)}s;animation-duration:${rand(1.4, 2.4)}s;--dx:${rand(-80, 80)}px;--r:${rand(-720, 720)}deg`;
    box.appendChild(c);
  }
  setTimeout(() => (box.textContent = ''), 3000);
}
// Phones: any change on the page costs a style + paint pass of ~3-5 ms, and distance, ring, hunger bar and the little gull each used to
// change in frames of their own (almost every frame paid). Now they all change in the same frame, at most every HUD_STEP; a new score at once.
const HUD_STEP = MOBILE ? 0.1 : 0;
let hudT = 0, hudDue = true, hudN = 0;
let shownTrip = -1, shownLeftT = null, shownRing = -1;
function updateHud() {
  const s = total();
  if (s !== shownScore) { const txt = fmt(s); ui.score.textContent = txt; shownScore = s; if (txt.length !== scoreLen) { scoreLen = txt.length; fitScore(); } }
  if (Math.floor(simitCount) !== shownSimit) { shownSimit = Math.floor(simitCount); ui.simits.textContent = fmt(shownSimit); }
  if (fish !== shownFish) { shownFish = fish; $('fishN').textContent = fmt(fish); show('hudFish', false); } // uçuşta balık sayısı yazmaz (telefonda üst köşe kalabalıktı); yakalanınca "Balık!" balonu ve ses yeter
  const dm = Math.floor(dist);
  if (dm !== shownDist) { ui.dist.textContent = fmt(dm); shownDist = dm; }
  // rota çubuğu: şehrin baştan sona hattı. Noktalar iskeleler (geçilen altın), martı uçulan yolun oranında soldan sağa; sağda son iskeleye kalan yol
  const end = stopM[stopM.length - 1] || 1;
  if (stopI !== shownStop) {
    shownStop = stopI; shownLeft = -1;
    const box = $('tripDots');
    if (box._for !== stopM) { box._for = stopM; box.textContent = ''; for (const [i, m] of stopM.entries()) { const d = document.createElement('i'); d.style.left = `${(m / end) * 100}%`; if (i === stopM.length - 1) d.className = 'end'; box.appendChild(d); } }
    [...box.children].forEach((d, i) => d.classList.toggle('got', i < stopI));
    show('trip', stopM.length > 1);
  }
  const left = Math.max(0, Math.ceil(end - dist));
  if (left !== shownLeft) {
    shownLeft = left; const u = clamp(dist / end, 0, 1);
    { const q = Math.round(u * 400) / 400; if (q !== shownTrip) { shownTrip = q; $('tripFill').style.transform = `scaleX(${q})`; $('tripGull').style.left = `${q * 100}%`; } } // gözün seçeceği adımla: her yazış tarayıcıya yerleşim hesaplatır
    const lt = left > 0 ? (left >= 1000 ? `${Math.floor(left / 1000)} km` : `${fmt(left)} m`) : ''; if (lt !== shownLeftT) { shownLeftT = lt; $('tripLeft').textContent = lt; } // küsuratsız: 5,9 km → 5 km
  }
}
// çarpan yavaş dolar: x2 için 3, x3 için 12, x4 için 27, x5 için 48 simitlik seri
// simit kaçırınca seri biter: kombo yalnızca art arda toplanan simitle büyür
function missSimit() { if (combo > 0) comboDrop(); }
const COMBO_STEPS = [15, 36, 65, 100]; // x1.5, x2, x3, x4 için art arda simit (COMBO_MULT). v3.4: 12/30/55/85 ten bir tık daha zor (kombo + 2x ustaları metre başına ~2,5 kat puan alıyordu)
// v3.8.8: her kademe bir tık düşük (eskiden x2/x3/x4/x5): x5'te tutulan kombo Mersin'de 500 m'de 16 bin puan veriyordu. Ekranda yazan çarpan gerçek çarpandır
// v3.9.5: ekranda x2..x5 yazar (kademe), puana giden gerçek çarpan daha düşük: kaçırınca kombo sıfırlanmaz, bir kademe iner (x2-x4 arası gidip gelir), puan şişmesin
const COMBO_MULT = [1, 1.25, 1.5, 2, 2.5];
function comboDrop() { const tr = comboTier(); combo = tr >= 2 ? COMBO_STEPS[tr - 2] : 0; comboT = combo > 0 ? comboT0() : 0; } // bir kademe aşağı (ilk kademeden sıfıra)
const comboTier = () => COMBO_STEPS.filter(n => combo >= n).length; // 0..4: kuyruk izi, ses, zıplama bu kademeye bakar
const mult = () => COMBO_MULT[comboTier()];
function renderPowers() {
  ui.powers.textContent = '';
  for (const k of Object.keys(pw)) {
    if (pw[k] <= 0) continue;
    const d = document.createElement('div');
    d.className = 'pw'; d.dataset.k = k; d.style.setProperty('--c', POWER[k].color);
    d.innerHTML = `<span class="ico">${ICON_SVG[k]}</span><span class="bar"><i></i></span>`;
    ui.powers.appendChild(d);
  }
}
// güç çantası: çarktan kazanılan güçler birikir, oyuncu uçuşta istediği an düğmeye (ya da 1 / 2 tuşuna) basıp açar.
// Her türden uçuş başına bir tane (puan satın alınmasın); günün uçuşu herkese eşit, orada ve öğreticide çanta kapalı.
let bagUsed = {};
function renderBag() {
  const box = $('bag'); box.textContent = '';
  if (daily || tutorialPending) return;
  const l = startPws();
  for (const k of ['magnet', 'double']) {
    const n = l.filter(x => x === k).length; if (!n) continue;
    const b = document.createElement('button');
    b.className = 'bag-btn'; b.dataset.k = k; b.style.setProperty('--c', POWER[k].color); b.setAttribute('aria-label', tr(POWER[k].name));
    b.innerHTML = `${ICON_SVG[k]}<b>${n}</b>`;
    b.addEventListener('pointerdown', e => { e.preventDefault(); useBag(k); }); // click değil: öbür parmak yönlendirirken ikinci dokunuş click üretmez
    box.appendChild(b);
  }
}
// tek dokunuşta açılır (9 Aralık, Arda: basıyorum olmuyor): geri sayımda da çalışır, aynı güç zaten açıksa süresine eklenir (eskiden düğme yalnız sallanıyordu).
// Basılınca düğme kalkar: "0" ya da soluk düğme ekranda kalabalık yapıyordu; kalanlar sonraki uçuşta yine görünür
function useBag(k) {
  if ((state !== 'play' && state !== 'countdown') || daily || tutorialPending || bagUsed[k]) return;
  const l = startPws(), i = l.indexOf(k); if (i < 0) return;
  l.splice(i, 1); store.set(KEY_STARTPW, l); bagUsed[k] = true;
  pw[k] = Math.max(0, pw[k]) + dur(k); sfx.power(); vibrate(20); renderPowers();
  powerups = powerups.filter(p => { const d = gull.position.z - p.z; if (p.taken || d < 90 || d / Math.max(speed, 15) > pwLeft() + 1) return true; scene.remove(p.g); return false; }); // çantadan açılan güç sürerken uzaktaki baloncuk gelmesin (yakındaki göz önünde silinmez)
  const b = $('bag').querySelector(`[data-k=${k}]`); if (b) b.remove();
}
function tickPowers() {
  for (const el of ui.powers.children) {
    const k = el.dataset.k, f = pw[k] / dur(k);
    const w = Math.round(clamp(f, 0, 1) * 100) / 100; if (el._w !== w) { el._w = w; el.querySelector('i').style.transform = `scaleX(${w})`; }
    el.classList.toggle('ending', pw[k] < 2);
  }
}

// ---------------- öğretici (yalnızca ilk açılışta) ----------------
let tutT = 0, tutMoves = 0, tutLastSide = 0;
function startTutorial() { tutT = 3.6; tutMoves = 0; tutLastSide = 0; show('tutorial'); }
function hideTutorial() {
  if ($('tutorial').classList.contains('hidden') || lessonDir) return;
  show('tutorial', false);
  if (tutorialPending) { tutorialPending = false; store.set(KEY_TUT, true); }
}
// ders eli: dir -1 sola, 1 sağa kaydır; 0 kapalı
function lessonHand(dir) {
  if (dir === lessonDir) return;
  const el = $('tutorial');
  if (dir) { tutT = 0; hideTutorial(); $('tutGo').textContent = tr(dir < 0 ? 'Sola kaydır' : 'Sağa kaydır'); lessonWait = 0; }
  lessonDir = dir;
  el.classList.toggle('lesson', !!dir); el.classList.toggle('left', dir < 0);
  show('tutorial', !!dir);
}
function lessonTick() {
  const g = gull.position, r = rivals.find(r => r.lesson && !r.lessonDone);
  if (!r) { lessonOn = false; lessonHand(0); return; }
  const ahead = g.z - r.mesh.position.z, ok = g.x * r.lesson > 1;
  if (r.hit || ahead < -1 || (ahead < 24 && ok)) { r.lessonDone = true; lessonHand(0); if (ok && !r.hit) sfx.click(); return; }
  if (ahead < 24) lessonHand(r.lesson);
}
// yeni mekanik ipucu: ilk kez görünce iskele kartının yerinde bir kerelik kısa kart (kart veya viraj tabelası doluysa bekler)
const HINTS = [
  ['salon', g => ferries.some(f => f.salon && g.z - f.salon.z > 8 && g.z - f.salon.z < 46), () => 'Camlı salon', 'Geçitten geç'],
  ['wind', g => imbats.some(b => g.z - b.z0 > -2 && g.z - b.z0 < 30), g => (imbats.find(b => g.z - b.z0 > -2 && g.z - b.z0 < 30) || {}).bank ? 'Akıntı seni yana iter' : 'Rüzgâr seni yana iter', 'Karşı koy'],
  ['col', g => obstacles.some(o => o.kind === 'sütuna' && g.z - o.z > 0 && g.z - o.z < 42), () => 'Sütunlar devriliyor', 'Simitleri izle'],
  // yolculuklar: büyük yazı kısa ad, uyarı küçük satırda (9 Aralık, Arda: uzun uyarı büyük yazıyla bütün ekranı kaplıyordu)
  ['neon', g => (zoneAt(g.z - 30) || {}).kind === 'neon', () => 'Otobüs ve tabelalara dikkat', 'Neon cadde'],
  ['shinkansen', g => (zoneAt(g.z - 30) || {}).kind === 'shinkansen', () => 'Karşıdan gelen trene dikkat', 'Shinkansen'],
  ['torii', g => (zoneAt(g.z - 30) || {}).kind === 'torii', () => 'Dar kapılardan geç', 'Torii yolu'],
  ['bambu', g => (zoneAt(g.z - 30) || {}).kind === 'bambu', () => 'Bambulara dikkat', 'Bambu ormanı'],
  ['sushi', g => (zoneAt(g.z - 30) || {}).kind === 'sushi', () => 'Bıçak ve wasabiye dikkat', 'Sushi bandı'],
  ['dotonbori', g => (zoneAt(g.z - 30) || {}).kind === 'dotonbori', () => 'Fenerlerin arasından geç', 'Dotonbori kanalı'],
  ['snowfest', g => (zoneAt(g.z - 30) || {}).kind === 'snowfest', () => 'Kardan adamlara dikkat', 'Kar festivali'],
  ['skijump', g => (zoneAt(g.z - 30) || {}).kind === 'skijump', () => 'Bayrakların arasından geç', 'Kayak atlama'],
  ['canal', g => (zoneAt(g.z - 30) || {}).kind === 'canal', () => 'Vaporettoya dikkat', 'Büyük Kanal'],
  ['piazza', g => (zoneAt(g.z - 30) || {}).kind === 'piazza', () => 'Güvercinlere dikkat', 'San Marco meydanı'],
  ['pizza', g => (zoneAt(g.z - 30) || {}).kind === 'pizza', () => 'Çamaşırlara dikkat', 'Pizzacılar sokağı'],
  ['limoni', g => (zoneAt(g.z - 30) || {}).kind === 'limoni', () => 'Çardakların arasından geç', 'Limon bahçeleri'],
  ['lav', g => lavs.some(s => g.z - s.z0 < 34 && g.z > s.z1), () => 'Kızıl gölge kilitlenince kaç', 'Vezüv taşları'],
  ['grotta', g => grottos.some(q => g.z - q.z0 < 40 && g.z > q.z1), () => 'Kıvrılan yolu izle', 'Mavi Mağara'],
  ['via', g => (zoneAt(g.z - 30) || {}).kind === 'via', () => 'Sütunlara dikkat', 'Antik yol'],
  ['arena', g => (zoneAt(g.z - 30) || {}).kind === 'arena', () => 'Yarış arabalarına dikkat', 'Arena'],
  ['can', g => cans.some(s => g.z - s.z0 < 34 && g.z > s.z1), () => 'Çanın bıraktığı yandan geç', 'Eğik çan kuleleri'],
  ['fener', g => feners.some(s => g.z - s.z0 < 34 && g.z > s.z1), () => 'Işığın durduğu simidi kap', 'Deniz feneri'],
  ['borgo', g => (zoneAt(g.z - 30) || {}).kind === 'borgo', () => 'Trenin boşluğundan geç', 'Uçurum köyü'],
  ['uliveto', g => (zoneAt(g.z - 30) || {}).kind === 'uliveto', () => 'Dönen taşın ters yanından geç', 'Zeytinlik'],
  ...[['kutup', 'Sayfanın açık bıraktığı yandan geç', 'Büyük kütüphane'], ['batik', 'Kolların arasından geç', 'Batık şehir'], ['carsi', 'Uçan halılara dikkat', 'Han çarşısı'], ['piramit', 'Levhadaki işaretin kapısından geç', 'Piramitler'], ['karnak', 'Açılan kapağın ters yanından geç', 'Karnak salonu'], ['vadi', 'Yuvarlanan taştan kaç', 'Krallar Vadisi'], ['abu', 'Dev ayakların boş bıraktığı yerden geç', 'Abu Simbel'], ['nubya', 'Aldığın rengin kapısı açılır', 'Nubya köyü'], ['samba', 'Dansçıların arasından kıvrıl', 'Samba geçidi'], ['stad', 'Kalecinin uçmadığı yandan geç', 'Büyük stat'], ['orman', 'Yılanın kuyruğunun arkasından geç', 'Yağmur ormanı'], ['opera', 'Işığın durduğu yerden geç', 'Amazon operası'], ['selale', 'Suyun kesildiği yerden geç', 'Şelale vadisi'], ['kelebek', 'Kelebeğin konmadığı yandan geç', 'Kelebek bahçesi'], ['yokus', 'Tekmenin ters yanından geç', 'Renkli yokuş'], ['asansor', 'Yukarı çıkan kabinin altından geç', 'Asansörlü liman'], ['cadde', 'Sinyal veren taksinin bıraktığı şeritten geç', 'Işıklı cadde'], ['santiye', 'Kirişin boş bıraktığı yandan geç', 'Gökdelen şantiyesi'], ['caz', 'Trombonların arasındaki boşluktan geç', 'Caz sokağı'], ['bataklik', 'Kurbağaların boş bıraktığı yerden geç', 'Ateş böcekli bataklık'], ['kizil', 'Sisin içinde kırmızı ışık yanmayan yerden geç', 'Kızıl köprü'], ['tyokus', 'Tramvayların arasındaki boşluğu yakala', 'Tramvay yokuşu'], ['lavyol', 'Sönen lav fıskiyesinin üstünden geç', 'Yanardağ yolu'], ['luau', 'Ateş topunun ters yanından geç', 'Ateş dansı gecesi'], ['ressam', 'Fırçanın boyadığı izi takip et', 'Ressamlar yokuşu'], ['yaris', 'Bisikletlileri boş şeritten solla', 'Bisiklet yarışı'], ['gelgit', 'Arkadan gelen atlılara yol ver', 'Gelgit kumsalı'], ['surici', 'Yeşil flamalı açık kapıyı seç', 'Kale sokağı'], ['lavanta', 'Atılan topun açtığı yerden geç', 'Lavanta tarlası'], ['festival', 'Sırtüstü devrilen klaketin üstünden geç', 'Sinema festivali'], ['satranc', 'Atın zıplayıp bıraktığı kareden geç', 'Satranç bahçesi'], ['metro', 'Yeşil ışıklı raydan geç', 'Londra metrosu'], ['mozaik', 'Açılan yelpazenin ters yanından geç', 'Mozaik parkı'], ['fiesta', 'Pelerinsiz şeritten geç', 'Fiesta sokağı'], ['noel', 'Atlıkarıncanın atsız yanından geç', 'Noel pazarı'], ['guguk', 'Sarkacın ayrıldığı yandan geç', 'Guguklu orman']].map(([k, s, n]) => [k, g => (zoneAt(g.z - 30) || {}).kind === k, () => s, n]),
  ...[['hortum', 'Seni çekiyor, ters yana kır', 'Su hortumu'], ['zincir', 'Halkalı simidi kap, zincir insin', 'Liman zinciri'], ['kedi', 'Patinin ters yanından geç', 'Dev kediler'], ['sahin', 'Şahinin izinden git', 'Şahinin yolu'], ['terazi', 'Simit yediğin yan açılır', 'Dev terazi'], ['saz', 'Kabarcıksız koldan geç', 'Timsahlı sazlık'], ['baraj', 'Kayan geçidi izle', 'Asvan barajı'], ['fil', 'Su seni iter, file doğru kır', 'Yıkanan filler'], ['havai', 'Yeşil işaretli mavnadan geç', 'Havai fişekler'], ['dalga', 'Dalganın ters yanından geç', 'Sörf dalgası'], ['papagan', 'Sürünün boş bıraktığı yerden geç', 'Papağan sürüsü'], ['pirana', 'Nilüferin üstünden geç', 'Pirana akını'], ['gokkusagi', 'Gökkuşağının üstünde kal', 'Gökkuşağı yolu'], ['firtina', 'Güneşin altından geç', 'Fırtına'], ['yelken', 'Yelkensiz salı gözünle izle', 'Gezen yelkenler'], ['balina', 'Kuyruğun ters yanından geç', 'Balinalar'], ['sisme', 'Yükselen balonun altından geç', 'Geçit balonları'], ['baskul', 'Kalkan kanadın altından geç', 'Açılan köprü'], ['maske', 'Gülen maskenin ağzından geç', 'Karnaval maskeleri'], ['cark', 'Çarkın boşluğundan geç', 'Yandan çarklı gemi'], ['fok', 'Dalan fokun üstünden geç', 'İskeledeki foklar'], ['ejder', 'Ejderhanın ters yanından kıvrıl', 'Su ejderhası'], ['tup', 'Dalganın tünelinden geç', 'Dev dalga'], ['kambur', 'Balinanın atladığı yandan geç', 'Zıplayan balinalar'], ['makaron', 'Kulenin devrildiği yanın tersinden geç', 'Makaron kulesi'], ['kilit', 'Açılıp suya düşen kilidin yerinden geç', 'Aşk kilitleri'], ['ucurtma', 'Uçurtmaların boş bıraktığı yerden geç', 'Dev uçurtmalar'], ['istakoz', 'Istakozun indirdiği kıskacın üstünden geç', 'Dev ıstakoz'], ['flamingo', 'Havalanan flamingonun altından geç', 'Dev flamingolar'], ['parfum', 'Parfüm bulutunun ters yanından geç', 'Parfüm şişeleri'], ['acilir', 'Köprünün kalkan kanadından geç', 'Açılan köprü'], ['fincan', 'Batan fincanın üstünden geç', 'Dev çay fincanları'], ['dondurma', 'Eriyen dondurmanın üstünden geç', 'Dev dondurmalar'], ['plajtop', 'Havaya fırlayan topun altından geç', 'Plaj topları'], ['vinc', 'Vincin boşalttığı yerden geç', 'Liman vinçleri'], ['ordek', 'Eksik ördeğin yerinden geç', 'Dev ördekler']].map(([k, s, n]) => [k, g => egs.some(q => q.kind === k && g.z - q.z0 < 34 && g.z > q.z1), () => s, n]),
];
const pierLoc = c => (c.country === 'it' || c.country === 'eg' || c.country === 'br' || c.country === 'us' || c.country === 'fr' || c.country === 'gb' || c.country === 'es' || c.country === 'de' ? 'en' : 'tr'); // iskele adının büyük harfi: Türkçede i → İ, İtalyancada i → I
const upSign = s => s.split(' ').map(w => w.toLocaleUpperCase(/^(Shinkansen|Torii|Sushi|Dotonbori)$/.test(w) ? 'en' : window.I18N.locale)).join(' '); // Japonca adlar Türkçede de İ olmadan: SUSHI BANDI
function signCard(name, sub = '') { // üstteki tabela: büyük ad, varsa küçük uyarı
  $('arriveSub').textContent = sub; $('arriveName').textContent = upSign(tr(name)); $('arriveGain').textContent = '';
  bump($('arrive'), 'on');
}
function hintTick() {
  if (state !== 'play' || shownSign || lessonDir || performance.now() - arriveAt < 2900) return;
  const g = gull.position;
  for (const [id, near, sub, name] of HINTS) {
    if (hintSeen.includes(id) || !near(g)) continue;
    hintSeen.push(id); if (!QS.has('tut')) store.set(KEY_HINT, hintSeen);
    signCard(name, tr(sub(g)));
    return;
  }
}

// ---------------- duraklatma ----------------
function pause() {
  if (state !== 'play' && state !== 'countdown') return;
  state = 'paused'; show('pause'); show('countdown', false); $('pauseTime').textContent = clock2(runReal);
  $('pauseWallet').textContent = fmt(Math.floor(wallet)); $('pauseFish').textContent = fmt(fish); // cüzdan: elindeki simit ve balık
  { // kalan görevler: bu uçuşun ilerlemesiyle birlikte
    $('pauseMis').parentElement.classList.toggle('hidden', !missions.some(misOpen)); // biten görev listede durmaz; hepsi bittiyse başlık da gizlenir
    renderMissions($('pauseMis'), false, true); // bu çağrı yorumun içine kaymıştı: duraklatmada liste boş kalıyordu
  }
  audio.suspend();
}
function resume() {
  if (state !== 'paused') return;
  show('pause', false); audio.resume();
  state = 'countdown'; countdown = CD_STEP * 3; cdShown = 0; easeIn();
  show('countdown');
}
let cdShown = 0, shownSign = 0;
const CD_STEP = 2.5 / 3; // 3-2-1'de her rakam kaç saniye
// kaçış payı (9 Aralık, Arda: devam edince tam hızla engele çakılıyordum): duraklatma, yarım kalan uçuş ya da ikinci şanstan sonra
// 3-2-1 bitince martı yarım hızdan EASE_T saniyede tam hıza çıkar. Koruma yok: durdurup devam etmek bedava kalkan oluyordu (12 Aralık, Arda)
function easeIn() { easeT = EASE_T; }

// ---------------- girdi ----------------
// Fare: ekranın X konumu = martının hedefi. Dokunmatik: göreli sürükleme — parmak nereye konursa konsun martı
// sıçramaz, yalnızca kaydırılan kadar gider; bırakınca olduğu yerde kalır. Alttaki çubuk (#pad) konumu gösterir.
// Ayar: PAD_SPAN (şeridin bir ucundan öbürüne gitmek için ekran genişliğinin ne kadarı sürüklenir)
// Çubuk bu sürükleme boyundadır: top normalde parmakla birebir gider.
const PAD_SPAN = 0.5, STEER_M = 18; // STEER_M: ekran kenarından bu kadar px içerisi = şeridin kenarı
let padId = -1, padX0 = 0, padV = 0;
const padSpan = () => clamp(view.w * PAD_SPAN, 160, 320);
function steerFromX(clientX) {
  // ekranın ortadaki %80'i tüm şeridi kapsar → kenara doğru biraz daha yaslanmak virajda savrulmayı yener
  setTx(clamp((clientX / view.w - 0.5) / 0.35, -1, 1) * EDGE);
}
function steerDrag(clientX) {
  // kenarı geçen sürükleme biriktirilmez (ters yöne çekince martı anında döner, ölü bölge yok);
  // parmağın o yönde ekranda kalan yolu şeridin kalanına yetmiyorsa hassasiyet o yönde artar → ekran kenarına varan parmak martıyı da kenara götürür
  const dx = clientX - padX0, base = 2 * EDGE / padSpan();
  let g = base;
  if (dx > 0) g = Math.max(base, (EDGE - padV) / Math.max(4, view.w - STEER_M - padX0));
  else if (dx < 0) g = Math.max(base, (EDGE + padV) / Math.max(4, padX0 - STEER_M));
  padV = clamp(padV + dx * g, -EDGE, EDGE); padX0 = clientX;
  setTx(padV);
}
function setTx(v) {
  tx = v;
  if (tutT > 0) {
    const side = Math.sign(tx) * (Math.abs(tx) > 2 ? 1 : 0);
    if (side && side !== tutLastSide) { tutMoves++; tutLastSide = side; }
  }
}
const menuModal = () => !$('flightPanel').classList.contains('hidden') || !$('giftPanel').classList.contains('hidden') || !$('dayRunPanel').classList.contains('hidden') || !$('achPanel').classList.contains('hidden') || !$('upPanel').classList.contains('hidden') || !$('missionsPanel').classList.contains('hidden') || !$('dailyPanel').classList.contains('hidden') || !$('settings').classList.contains('hidden') || !$('boardPanel').classList.contains('hidden') || !$('profilePanel').classList.contains('hidden') || !$('roadPanel').classList.contains('hidden') || !$('shopPanel').classList.contains('hidden');
// ön ısıtma günlük ödül paneli açıkken de sürer: panel günün ilk açılışında kendiliğinden gelir, oyuncu onu okurken gardırop ve harita hazırlanır (yoksa kapatıp hemen basan oyuncu ~0,5 sn takılıyordu)
const warmWait = () => menuModal() && $('dailyPanel').classList.contains('hidden');
const isUi = e => e.target.closest && e.target.closest('button, .card, .no-steer');
addEventListener('pointerdown', e => {
  audio.unlock();
  if ((state !== 'play' && state !== 'countdown') || (isUi(e) && !e.target.closest('.bag-btn'))) return; // çanta düğmesine basan parmak da yönlendirir
  if (e.pointerType === 'mouse') { if (state === 'play') steerFromX(e.clientX); return; }
  if (padId >= 0 && !e.isPrimary) return; // ikinci parmak, yönlendiren parmağı çalmasın (yeni birincil parmak = öncekiler kalkmış)
  padId = e.pointerId; padX0 = e.clientX; padV = tx; // yeni parmak: o anki konumdan devam
});
addEventListener('pointermove', e => {
  if (state === 'countdown' && e.pointerId === padId) { padX0 = e.clientX; padV = tx; return; } // geri sayımda kayan parmak kalkışta sıçratmasın
  if (state !== 'play') return;
  if (e.pointerType === 'mouse') steerFromX(e.clientX);
  else if (e.pointerId === padId) steerDrag(e.clientX);
});
const padUp = e => { if (e.pointerId === padId) padId = -1; };
addEventListener('pointerup', padUp);
addEventListener('pointercancel', padUp);
$('title').addEventListener('pointerup', e => { if (state === 'title' && !isUi(e) && !menuModal()) playSel(); });
addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT' && e.target.type === 'text') { if (e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (e.target.id === 'overNameInput') saveName(e.target, $('overNameErr')); else if (e.target.id === 'moveInput') moveGo(); else saveName(); } else if (e.code === 'Escape') show('profilePanel', false); return; }
  keys[e.code] = true;
  if (dressing) { if (e.code === 'Escape') closeWardrobe(); return; }
  if (mapping) { if (e.code === 'Escape') closeMap(); else if (e.code === 'Equal' || e.code === 'NumpadAdd') mapZoom(0.8); else if (e.code === 'Minus' || e.code === 'NumpadSubtract') mapZoom(1.25); return; }
  if (recS.on) { if (!e.repeat) recShowDone(); return; } // rekor ekranı: tuş da geçer
  if (state === 'play' && !e.repeat) { if (e.code === 'Digit1') useBag('magnet'); else if (e.code === 'Digit2') useBag('double'); }
  if (e.code === 'KeyM') { settings.sfx = settings.music = !(settings.sfx || settings.music); saveSettings(); }
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (state === 'play' || state === 'countdown') pause(); else if (state === 'paused') resume(); }
  if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) {
    if (state === 'title' && !menuModal()) { e.preventDefault(); playSel(); }
    else if (state === 'over' && overLock <= 0) { e.preventDefault(); leaveOver(replay); }
    else if (state === 'paused') { e.preventDefault(); resume(); }
  }
});
addEventListener('keyup', e => (keys[e.code] = false));
addEventListener('blur', () => { for (const k in keys) keys[k] = false; }); // pencere odağı giderken basılı kalan ok tuşu martıyı kenara sürüklemesin
const onBtn = (id, fn) => $(id).addEventListener('click', e => { e.stopPropagation(); sfx.click(); fn(e); });
onBtn('againBtn', () => leaveOver(replay));
onBtn('homeBtn', () => leaveOver(showTitle));
onBtn('reviveBtn', () => askRevive());
onBtn('fishBtn', () => { if (!adWait) fishRevive(); });
onBtn('wardrobeBtn', () => openWardrobe());
onBtn('playBtn', () => { if (state === 'title') playSel(); });
$('cityPick').addEventListener('click', e => { e.stopPropagation(); sfx.click(); openMap(); }); // şehir adı haritanın düğmesi: şehir seçimi haritadan
onBtn('mapGo', mapGo); map.onTap = id => mapPick(id); onBtn('mapIn', () => mapZoom(0.75)); onBtn('mapOut', () => mapZoom(1.33));
bindMapInput($('worldMap'), isUi);
buildCities(CITIES.map(c => ({ id: c.id, name: tr(c.name) })), $('mapLabels'));
const FAR_NAMES = { canada: 'Kanada', mexico: 'Meksika', argentina: 'Arjantin', greece: 'Yunanistan', russia: 'Rusya', azerbaijan: 'Azerbaycan', china: 'Çin', korea: 'Kore', india: 'Hindistan', saudi: 'Arabistan', africa: 'Afrika', indonesia: 'Endonezya', australia: 'Avustralya', nz: 'Yeni Zelanda' }; // haritadaki gelecek ülkeler (worldmap.js FAR)
buildFar(Object.entries(FAR_NAMES).map(([id, n]) => ({ id, name: tr(n), sub: tr('Yakında') }))); // uzaklaşınca görünen, henüz açılmayan ülkeler
landTag(tr('Japonya')); landTag(tr('İtalya'), 'it'); landTag(tr('Mısır'), 'eg'); landTag(tr('Brezilya'), 'br'); landTag(tr('Amerika'), 'us'); landTag(tr('Fransa'), 'fr'); landTag(tr('İngiltere'), 'gb'); landTag(tr('İspanya'), 'es'); landTag(tr('Almanya'), 'de'); // Japonya şehirli ada: uzaklaşınca şehir adları gizlenir, ülke adı görünür
// haritanın gölgelendiricileri menüde boşken arka planda derlenir (compileAsync): ilk açılış telefonda yarım saniye donmasın
function warmMap() {
  if (mapping || !renderer.compileAsync) return;
  if (state !== 'title' || !kitIdle() || document.hidden) { setTimeout(warmMap, 3000); return; }
  try { mapHome(); renderer.compileAsync(map.scene, map.cam).then(warmMapList, () => {}); } catch (e) {}
}
// derlemek yetmiyor: ilk gerçek çizim (GPU'ya ilk yükleme, programın ilk kullanımı, gölge haritası) ve harita DOM'unun ilk yerleşimi
// açılışta telefonda ~0,4 sn tutuyordu. Menüde her karede birkaç nesne görünmeden çizilir (aynı karede menü sahnesi üstüne çizer), sonra DOM bir kez yerleşir.
let mapWarm = null;
function warmMapList() {
  if (mapping) return;
  const all = [], list = [];
  map.scene.traverse(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) all.push(o); });
  map.scene.traverseVisible(o => { if (o.isMesh || o.isPoints || o.isLine || o.isSprite) list.push(o); });
  mapWarm = { all, list };
}
function warmMapStep(t) {
  if (state !== 'title' || dressing || warmWait() || document.hidden) return;
  const part = mapWarm.list.splice(0, 6), keep = new Set();
  for (const o of part) for (let p = o; p; p = p.parent) keep.add(p); // çizilecek nesnenin ataları da açık kalmalı
  const was = mapWarm.all.map(o => o.visible);
  for (const o of mapWarm.all) if (!keep.has(o)) o.visible = false;
  try { mapDraw(renderer, 0, t); } catch (e) {}
  mapWarm.all.forEach((o, i) => { o.visible = was[i]; });
  if (!mapWarm.list.length) { mapWarm = null; setTimeout(warmMapDom, 400); }
}
function warmMapDom() {
  if (mapping) return;
  if (state !== 'title' || dressing || warmWait() || document.hidden) { setTimeout(warmMapDom, 1000); return; }
  const e = $('worldMap'); e.style.visibility = 'hidden'; e.classList.remove('hidden'); void e.offsetHeight; e.classList.add('hidden'); e.style.visibility = '';
}
// gardırop/ayarlar haritadan önce ısınır: menüye gelen oyuncu çoğu zaman önce onları açar (zayıf telefonda harita sırası geç geliyordu)
setTimeout(warmPanels, 1200); setTimeout(warmMap, 5000);
// gardırop ve ayarlar da ilk açılışta takılıyordu (telefonda ~0,3 sn): podyum sahnesinin gölgelendiricileri martıyla birlikte
// arka planda derlenir, iki panel görünmez açılıp aynı anda kapanır (ilk stil/yerleşim işi önceden yapılır). Yalnız menüde, boşken, bir kez.
function warmPanels() {
  if (state !== 'title' || dressing || mapping || warmWait() || document.hidden) { setTimeout(warmPanels, 1000); return; }
  // tekneler, şehir silueti, gök ve giyme parıltısı da podyumun ışığında (sissiz) ayrıca derlenir. compile yalnız görünenleri derler:
  // gizli kostüm parçaları bir anlığına açılır (yoksa ilk açılışta telefonda ~0,5 sn takılıyordu)
  try {
    podBoats(); const par = gull.parent, hid = []; gull.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true; } });
    pod.scene.add(gull, sky, far, sparkPts); renderer.compileAsync(pod.scene, pod.cam).then(() => { podWarm = null; warmPodList(); }, () => {});
    scene.add(sky, far, sparkPts); for (const o of hid) o.visible = false; if (par) par.add(gull);
  } catch (e) {}
  if (wardTab !== 'setler') renderWardrobe(); // kutular boşken yerleşim ısınmıyordu: ~100 kostüm çizimi de şimdiden kurulur
  const els = ['settings', 'wardrobe'].map($).filter(e => e && e.classList.contains('hidden'));
  for (const e of els) { e.style.visibility = 'hidden'; e.classList.remove('hidden'); void e.offsetHeight; e.classList.add('hidden'); e.style.visibility = ''; } // aynı adımda geri: oyuncunun açtığı paneli kapatma riski yok
  setTimeout(warmTiles, 200);
}
// kutular content-visibility: auto olduğundan yukarıdaki gizli yerleşim içlerini atlar (yazılar ilk açılışta ölçülüyordu): altışar altışar, her adımda gizli yerleşir
function warmTiles(i = 0) {
  if (dressing) return; // panel açıldı: kutular zaten yerleşti
  if (state !== 'title' || mapping || warmWait() || document.hidden) { setTimeout(warmTiles, 1000, i); return; }
  const e = $('wardrobe'), tiles = [...$('costumes').children], part = tiles.slice(i, i + 6); if (!part.length || !e.classList.contains('hidden')) return;
  for (const x of tiles) x.style.display = 'none';
  for (const x of part) { x.style.display = ''; x.style.contentVisibility = 'visible'; }
  e.style.visibility = 'hidden'; e.classList.remove('hidden'); void e.offsetHeight; e.classList.add('hidden'); e.style.visibility = '';
  for (const x of tiles) { x.style.display = ''; x.style.contentVisibility = ''; }
  setTimeout(warmTiles, 60, i + 6);
}
// derlemek yetmiyor (haritadaki gibi): podyumun ilk gerçek çizimi de menüde birkaç nesnelik parçalar hâlinde önceden yapılır, aynı karede menü sahnesi üstüne çizer
let podWarm = null;
const podMeshes = vis => { const l = [], f = o => { if (o.isMesh || o.isPoints || o.isSprite || o.isLine) l.push(o); }; for (const r of [pod.scene, gull, far, sky, sparkPts]) vis ? r.traverseVisible(f) : r.traverse(f); return l; };
function warmPodList() { if (!dressing) podWarm = podMeshes(true); }
function warmPodStep() {
  if (state !== 'title' || dressing || mapping || document.hidden) return; // adımlar küçük: oyuncu başka bir paneldeyken de sürer
  const part = podWarm.splice(0, 5), keep = new Set(), all = podMeshes(false), was = all.map(o => o.visible), cull = part.map(o => o.frustumCulled), gp = gull.parent, fp = far.parent;
  for (const o of part) for (let p = o; p; p = p.parent) keep.add(p);
  for (const o of all) if (!keep.has(o)) o.visible = false;
  for (const o of part) o.frustumCulled = false; // kameranın dışında kalan parça çizilmez, ısınmazdı
  try { pod.scene.add(gull, far, sky, sparkPts); renderer.render(pod.scene, pod.cam); } catch (e) {}
  part.forEach((o, i) => { o.frustumCulled = cull[i]; }); scene.add(sky, sparkPts);
  if (gp) gp.add(gull); if (fp) fp.add(far); all.forEach((o, i) => { o.visible = was[i]; });
  if (!podWarm.length) podWarm = null;
}
if (!Array.isArray(store.get(KEY_MAPSEEN, null))) store.set(KEY_MAPSEEN, mapCities().filter(cityOpen).map(c => c.id)); // bundan sonra açılan şehir 'yeni' sayılır
if (!store.get(KEY_MAPTAP, null)) store.set(KEY_MAPTAP, mapCities().filter(cityOpen).map(c => c.id)); // kırmızı nokta da yalnız bundan sonra açılana
if (QS.has('yenisehir')) { store.set(KEY_MAPSEEN, mapCities().filter(cityOpen).slice(0, -1).map(c => c.id)); store.set(KEY_MAPTAP, mapCities().filter(cityOpen).slice(0, -1).map(c => c.id)); } // deneme: son açılan şehir haritada henüz görülmemiş sayılır (bulut dağılır)
if (QS.has('harita')) setTimeout(openMap, 1500); // deneme: harita açılışta açılır
onBtn('missionsBtn', () => { openMissions(); show('missionsPanel'); for (const m of missions) m.seen = true; store.set(KEY_MIS, missions); renderMenuBadges(); });
onBtn('closeMissions', () => show('missionsPanel', false));
onBtn('roadOpen', () => { if (state !== 'title') return; backTo.roadPanel = $('profilePanel').classList.contains('hidden') ? null : 'profilePanel'; show('profilePanel', false); renderRoad(); show('roadPanel'); });
onBtn('closeRoad', () => { show('roadPanel', false); renderRank(); renderMenuBadges(); goBack('roadPanel'); });
onBtn('achBtn', () => openAch());
onBtn('closeAch', () => show('achPanel', false));
onBtn('tabAch', () => achTab('ach'));
onBtn('tabBdg', () => achTab('bdg'));
onBtn('upsBtn', () => { renderUps(); show('upPanel'); });
onBtn('boardHelp', () => togglePrize());
onBtn('shopBtn', () => { closeShopAsk(); renderShop(); show('shopPanel'); });
onBtn('shopNo', () => closeShopAsk());
$('shopYes').addEventListener('click', e => { e.stopPropagation(); shopDo(); });
$('shopAsk').addEventListener('click', e => { e.stopPropagation(); if (e.target === e.currentTarget) closeShopAsk(); });
onBtn('closeShop', () => { closeShopAsk(); show('shopPanel', false); $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish); });
onBtn('closeUps', () => { show('upPanel', false); $('titleWallet').textContent = walletTxt(); });
onBtn('dailyBtn', () => openDaily());
onBtn('xmasPill', () => seeCostume(XM_HAT));
onBtn('modeBtn', () => openDayRun());
onBtn('modeClassic', () => pickMode('classic'));
$('modeList').addEventListener('click', e => { const b = e.target.closest('[data-mode]'); if (b) { sfx.click(); pickMode(b.dataset.mode); } });
onBtn('closeDayRun', () => show('dayRunPanel', false));
onBtn('boardBtn', () => { renderBoard(); show('boardPanel'); });
$('boardList').addEventListener('click', boardRowTap); $('boardTier').addEventListener('click', boardRowTap);
for (const el of $('boardTabs').children) el.addEventListener('click', () => { if (boardTab === el.dataset.t) return; boardTab = el.dataset.t; store.set('simit-martisi-board-tab', boardTab); sfx.tick && sfx.tick(); renderBoard(); });
onBtn('closeBoard', () => show('boardPanel', false));
// geri zinciri: alt panelin Tamam/Kapat'ı bir adım geri götürür (Martı Yolu → Profil → Ayarlar); karartılmış boşluğa dokunmak hepsini kapatır
const backTo = {};
function goBack(id) {
  const p = backTo[id]; backTo[id] = null;
  if (!p || state !== 'title') return;
  show(p); if (p === 'settings') syncToggles();
}
onBtn('profileBtn', () => { show('settings', false); openProfile(); backTo.profilePanel = 'settings'; });
onBtn('boardName', () => openProfile());
onBtn('saveName', () => saveName());
$('ccSelect').addEventListener('change', e => { $('ccFlag').src = flag(e.target.value); nameDirty(); }); $('nameInput').addEventListener('input', nameDirty); // ülke yalnız Kaydet'le kaydolur; Kapat'ta panel açılırken eski ülkeye döner
onBtn('skipName', () => { show('profilePanel', false); goBack('profilePanel'); });
// hesap taşıma (net.js): her cihaz tek şey görür. Uçmuş cihaz yalnız kod alır; hiç uçmamış (rekoru 0) cihaz yalnız kod girer.
// Böylece uçmuş cihaza başka hesap gelmez, sıralamada ikinci satır açılmaz (sunucu da reddeder).
const MOVE_NET = 'Bağlantı yok, biraz sonra yeniden dene.', MOVE_NEW = 'Eski cihazından aldığın kodu yaz.';
let moveBusy = false;
const moveFresh = () => !(best > 0);
function moveNote(t, err = false) { const n = $('moveNote'); n.textContent = tr(t); n.classList.toggle('err', err); }
function moveReset() {
  const fresh = moveFresh();
  show('moveBox', false); show('moveCode', false); show('moveOld', !fresh); show('moveNew', fresh);
  $('moveInput').value = ''; $('moveInput').placeholder = 'XXXX-XXXX'; moveNote(fresh ? MOVE_NEW : '');
}
onBtn('accOpen', () => accOpen($('accBox').classList.contains('hidden')));
onBtn('moveOpen', () => show('moveBox', $('moveBox').classList.contains('hidden')));
onBtn('moveMake', async () => {
  if (moveBusy) return;
  moveBusy = true; $('moveMake').disabled = true;
  const r = await makeMoveCode();
  moveBusy = false; $('moveMake').disabled = false;
  if (r === 'net' || r === 'err') { moveNote(r === 'net' ? MOVE_NET : 'Kod alınamadı, biraz sonra yeniden dene.', true); return; }
  const c = $('moveCode'), sm = document.createElement('small');
  c.textContent = fmtCode(r); sm.textContent = tr("15 dakika geçerli. Yeni cihazında uçmadan önce Profil'e gir ve bu kodu yaz."); c.appendChild(sm);
  show('moveCode'); moveNote(''); sfx.gold();
});
async function moveGo() {
  const v = $('moveInput').value.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
  if (v.length !== 8) { moveNote('Kod 8 harf ve rakamdan oluşur.', true); vibrate(40); return; }
  if (moveBusy || !moveFresh()) return;
  if (state !== 'title') { moveNote('Ana menüye dön, oradan taşı.', true); return; }
  moveBusy = true;
  const r = await claimMoveCode(v);
  moveBusy = false;
  if (r === 'ok') { store.set(KEY_FLIGHT, null); moveNote('Hesap geldi! Yükleniyor…'); sfx.gold(); setTimeout(() => location.reload(), 700); return; }
  moveNote(r === 'net' ? MOVE_NET : 'Kod yanlış ya da süresi dolmuş. Eski cihazında yeni kod al.', true); vibrate(40);
}
onBtn('moveGo', () => moveGo());
const DEL_INFO = 'Sıralamadaki kaydın, skorların ve oyuncu adın sunucudan silinir. Simitlerin, kostümlerin ve ilerlemen bu cihazda kalır. Geri alınamaz.';
let delBusy = false;
function delNote(t, err = false) { const n = $('delNote'); n.textContent = tr(t); n.classList.toggle('err', err); }
function delReset() { show('delBox', false); show('delGo'); $('delGo').disabled = false; delNote(DEL_INFO); }
onBtn('delOpen', () => { const open = $('delBox').classList.contains('hidden'); delReset(); show('delBox', open); });
onBtn('delGo', async () => {
  if (delBusy) return;
  delBusy = true; $('delGo').disabled = true;
  const r = await deleteAccount();
  delBusy = false; $('delGo').disabled = false;
  if (r !== 'ok') { delNote(r === 'net' ? MOVE_NET : 'Silinemedi, biraz sonra yeniden dene.', true); vibrate(40); return; }
  show('delGo', false); delNote('Hesabın silindi.'); $('nameInput').value = '';
});
onBtn('overNameSave', () => saveName($('overNameInput'), $('overNameErr')));
// uygulamada sayfa adresi yerel sunucudur (localhost): paylaşılan link her zaman sitenin kendisi
// Android uygulamasından paylaşılan link Google Play sayfası (arkadaş basınca indirsin); iOS'ta (App Store linki gelene kadar) site
const appOS = () => (window.Capacitor?.isNativePlatform?.() ? window.Capacitor.getPlatform() : '');
const shareBase = () => (appOS() === 'android' ? 'https://play.google.com/store/apps/details?id=com.simitmartisi.game' : appOS() ? 'https://ardazeybek-dev.github.io/simit-martisi/' : location.href.split('#')[0].split('?')[0]);
// ---------------- arkadaş daveti ----------------
// Paylaşılan link sitede ?davet=KOD: açan kişinin kodu kendiliğinden saklanır. Android'den Play linki gider (Play adres parametresini
// oyuna taşımaz): kod metinde yazar, arkadaş Profil → "Davet kodun var mı?"a yazar. Ödülü sunucu verir (invite_claim)
const SITE = 'https://ardazeybek-dev.github.io/simit-martisi/';
let invCode = profile().ref || '', invBusy = false;
async function shareInvite(id) {
  if (!invCode) { const r = await inviteInfo(); if (r !== 'net') invCode = r.code; }
  const text = tr('Simit Martısı sıralamasında benimle yarış!') + (invCode ? ' ' + tr('Davet kodum: {c} · 500 m uç, 500 simit kazan!').replace('{c}', invCode) : '');
  const url = appOS() === 'android' || !invCode ? shareBase() : `${SITE}?davet=${invCode}`;
  try {
    if (navigator.share) await navigator.share({ title: document.title, text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); const b = $(id), l = b.textContent; b.textContent = tr('Kopyalandı'); setTimeout(() => (b.textContent = l), 1800); }
  } catch (e) {}
}
onBtn('inviteBtn', () => shareInvite('inviteBtn'));
onBtn('invShare', () => shareInvite('invShare'));
const INV_NOTE = {
  ok: 'Kod kullanıldı! Ödülün geliyor.', fly: 'Kod kaydedildi. Bir uçuşta 500 m uçunca ikiniz de ödülü alırsınız.',
  bad: 'Böyle bir kod yok. Harfleri kontrol et.', self: 'Kendi kodunu kullanamazsın.', used: 'Zaten bir davet kodu kullandın.',
  old: 'Davet kodu yalnız yeni oyuncular için.', net: 'Bağlantı yok, biraz sonra yeniden dene.',
};
function invNote(k) { const n = $('invNote'); n.textContent = k ? tr(INV_NOTE[k] || INV_NOTE.net) : ''; n.classList.toggle('err', !!k && k !== 'ok' && k !== 'fly'); }
function invShow(r) {
  $('invCode').textContent = invCode || '······';
  const n = r && r !== 'net' ? r.n : 0;
  $('invN').textContent = n ? tr('Davetinle katılan: {n}').replace('{n}', fmt(n)) : r === 'net' && !invCode ? tr('İnternete bağlanınca kodun burada görünür.') : '';
  show('invN', !!$('invN').textContent);
  const used = !!profile().refUsed;
  show('invOpen', !used); if (used) show('invBox', false);
}
function invReset() {
  const pend = pendingInvite();
  show('invBox', !!pend); $('invInput').value = pend; $('invInput').placeholder = 'XXXXXX'; invNote(pend ? 'fly' : '');
  invShow(null);
  inviteInfo().then(r => { if (r !== 'net') invCode = r.code; invShow(r); });
}
onBtn('invOpen', () => show('invBox', $('invBox').classList.contains('hidden')));
async function invGo() {
  const v = cleanInvite($('invInput').value);
  if (v.length !== 6) { invNote('bad'); vibrate(40); return; }
  if (invBusy) return;
  invBusy = true; $('invGo').disabled = true;
  const r = await useInvite(v);
  invBusy = false; $('invGo').disabled = false;
  invNote(r);
  if (r === 'ok' || r === 'fly') sfx.gold(); else vibrate(40);
  if (r === 'ok' || r === 'used') invShow(null);
}
onBtn('invGo', () => invGo());
$('invInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); invGo(); } });
onBtn('claimBtn', () => claimDaily());
onBtn('tabDaily', () => dailyTab('daily'));
onBtn('tabWheel', () => dailyTab('wheel'));
onBtn('spinFish', () => spinWheel('f'));
onBtn('spinSimit', () => spinWheel('s'));
onBtn('spinFree', () => spinWheel('free'));
onBtn('saveStreak', () => askStreak());
onBtn('closeWheel', () => { show('dailyPanel', false); $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish); renderMenuBadges(); });
onBtn('closeWardrobe', () => closeWardrobe());
onBtn('cosAct', () => costumeAction());
onBtn('wardTurn', () => { pod.goal = pod.goal === 0 ? Math.PI : 0; turnLabel(); }); // arkadan: uçuştaki gibi sırtı görünür
onBtn('pauseBtn', () => pause());
onBtn('resumeBtn', () => resume());
// duraklatmadan çıkış uçuşu bitirir: skor sıralamaya gider, simitler cüzdana, görevler sayılır (eskiden hepsi kayboluyordu)
onBtn('flightGo', () => resumeFlight(false)); onBtn('flightEnd', () => resumeFlight(true));
let quitArm = 0; // 4 km'yi geçen uçuşta Ana menü önce "Emin misin?" sorar (4 sn)
const quitReset = () => { clearTimeout(quitArm); quitArm = 0; $('quitBtn').textContent = tr('Ana menü'); $('quitBtn').classList.remove('arm'); };
onBtn('quitBtn', () => { if (dist >= 4000 && !quitArm) { $('quitBtn').textContent = tr('Emin misin?'); $('quitBtn').classList.add('arm'); vibrate(30); quitArm = setTimeout(quitReset, 4000); return; } quitReset(); if (!daily && !tutorialPending && dist >= 50) { stashRun(); audio.resume(); show('pause', false); smokeT = 0; showTitle(); sync(); return; } audio.resume(); show('pause', false); for (const k of Object.keys(pw)) pw[k] = 0; smokeT = 0; invuln = 0; crashObs = null; renderPowers(); if (total() > 0 && !tutorialPending) { cause = 'quit'; showOver(); show('reviveBtn', false); show('fishBtn', false); } else showTitle(); });
onBtn('settingsBtn', () => { show('settings'); syncToggles(); $('setPlayTime').textContent = hoursTxt((ach.st.playSec || 0) + (state === 'play' || state === 'paused' ? runReal - (achRun.playSec || 0) : 0)); });
onBtn('closeSettings', () => show('settings', false));
// panelin dışına (karartılmış boşluğa) dokunmak paneli kapatır; kendi kapatma düğmesine basılmış gibi, oyun başlamaz
for (const [panel, btn] of Object.entries({ roadPanel: 'closeRoad', missionsPanel: 'closeMissions', achPanel: 'closeAch', upPanel: 'closeUps', shopPanel: 'closeShop', boardPanel: 'closeBoard', profilePanel: 'skipName', dailyPanel: 'closeWheel', dayRunPanel: 'closeDayRun', settings: 'closeSettings' }))
  $(panel).addEventListener('click', e => { if (e.target === e.currentTarget) { e.stopPropagation(); for (const k in backTo) backTo[k] = null; $(btn).click(); } });
// paylaşım kartı: o anki sahnenin karesi üstüne puan, simit, metre ve şehir (1080x1080). Telefonda görsel olarak paylaşılır.
function scoreCard() {
  syncBatches(scene, camera); renderer.render(scene, camera); // çizim tamponu korunmuyor: aynı görevde çizip hemen kopyala
  const S = 1080, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), src = renderer.domElement, k = Math.max(S / src.width, S / src.height);
  g.drawImage(src, (S - src.width * k) / 2, (S - src.height * k) / 2, src.width * k, src.height * k);
  const sh = g.createLinearGradient(0, 0, 0, S); sh.addColorStop(0, 'rgba(27,24,56,.55)'); sh.addColorStop(0.45, 'rgba(27,24,56,.15)'); sh.addColorStop(1, 'rgba(27,24,56,.85)');
  g.fillStyle = sh; g.fillRect(0, 0, S, S);
  const txt = (s, x, y, size, col, w = 800) => { g.font = `${w} ${size}px "Baloo 2", Arial, sans-serif`; g.fillStyle = 'rgba(27,24,56,.55)'; g.fillText(s, x, y + size * 0.07); g.fillStyle = col; g.fillText(s, x, y); };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  txt(tr('Simit'), S / 2, 120, 104, '#fff4e2'); txt(tr('Martısı'), S / 2, 220, 104, '#f0a04b');
  txt(fmt(total()), S / 2, 640, 230, '#fff4e2');
  txt(`${fmt(Math.floor(simitCount))} ${tr('simit')}  ·  ${fmt(Math.floor(dist))} m  ·  ${tr(city.name)}`, S / 2, 790, 50, '#f6dcc0', 700);
  g.fillStyle = '#ffc23a'; const bw = 760, bh = 108; g.beginPath(); g.roundRect((S - bw) / 2, 880, bw, bh, 54); g.fill();
  g.font = '800 52px "Baloo 2", Arial, sans-serif'; g.fillStyle = '#1b1838'; g.fillText(tr(shareWon ? 'Rövanş?' : 'Beni geçebilir misin?'), S / 2, 936);
  return new Promise(r => c.toBlob(r, 'image/png'));
}
// paylaşılan link meydan okumadır: açan kişi bu puanı ve metreyi hedef olarak görür
let shareLbl = '', shareWon = false;
onBtn('shareBtn', async () => {
  const text = tr(shareWon ? 'Simit Martısı\'nda seni {s} puanla geçtim! Rövanş?' : 'Simit Martısı\'nda {s} puan yaptım, {n} simit kaptım! Sen kaç yaparsın?').replace('{s}', fmt(total())).replace('{n}', fmt(Math.floor(simitCount)));
  const url = shareBase() + (daily || appOS() === 'android' ? '' : `#c=${total()}-${Math.floor(dist)}-${city.id}`); // günün uçuşu meydan okuma linki taşımaz
  try {
    let files = null;
    if (navigator.share && navigator.canShare) { const b = await scoreCard(); const f = b && new File([b], 'simit-martisi.png', { type: 'image/png' }); if (f && navigator.canShare({ files: [f] })) files = [f]; }
    if (files) await navigator.share({ files, text: `${text} ${url}` }); // görselle paylaşınca bazı uygulamalar url alanını atar: metnin içinde gider
    else if (navigator.share) await navigator.share({ title: document.title, text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); $('shareBtn').textContent = tr('Kopyalandı'); setTimeout(() => ($('shareBtn').textContent = shareLbl || tr('Paylaş')), 1800); }
  } catch (e) {}
});
for (const el of document.querySelectorAll('[data-toggle]')) {
  el.addEventListener('click', e => { e.stopPropagation(); const k = el.dataset.toggle; settings[k] = !settings[k]; saveSettings(); sfx.click(); if (k === 'vibe') vibrate(30); });
}
for (const el of document.querySelectorAll('[data-vol]')) {
  const k = el.dataset.vol;
  el.addEventListener('click', e => e.stopPropagation());
  el.addEventListener('pointerdown', e => e.stopPropagation());
  el.addEventListener('input', () => { if (el.value > 0) settings[k + 'Vol'] = el.value / 100; settings[k] = el.value > 0; saveSettings(); });
  el.addEventListener('change', () => { if (k === 'sfx') sfx.catch(1); }); // bırakınca örnek ses
}
// hoparlöre dokun: sessize al; tekrar dokun: kaydırıcı eski yerine döner
for (const el of document.querySelectorAll('[data-mute]')) {
  el.addEventListener('click', e => { e.stopPropagation(); const k = el.dataset.mute; settings[k] = !settings[k]; saveSettings(); sfx.click(); });
}
{ // dil: açılır menü, her dil kendi adıyla; seçince sayfa o dille yeniden açılır
  const sel = $('langSel');
  for (const c of window.I18N.langs) { const o = document.createElement('option'); o.value = c; o.textContent = window.I18N.names[c]; sel.appendChild(o); }
  sel.value = window.I18N.lang;
  sel.addEventListener('click', e => e.stopPropagation()); sel.addEventListener('pointerdown', e => e.stopPropagation());
  sel.addEventListener('change', () => { if (sel.value === window.I18N.lang) return; settings.lang = sel.value; store.set(KEY_SET, settings); sfx.click(); location.reload(); });
}
function saveSettings() {
  for (const k of ['sfx', 'music']) if (settings[k] && !(settings[k + 'Vol'] > 0)) settings[k + 'Vol'] = 0.8; // sessizden açınca kaydırıcı sıfırda kalmasın
  store.set(KEY_SET, settings); audio.set(soundOpts()); syncToggles();
}
function syncToggles() {
  for (const el of document.querySelectorAll('[data-toggle]')) el.setAttribute('aria-pressed', settings[el.dataset.toggle] ? 'true' : 'false');
  for (const el of document.querySelectorAll('[data-mute]')) { const on = !!settings[el.dataset.mute]; el.classList.toggle('off', !on); el.querySelector('use').setAttribute('href', on ? '#i-sound' : '#i-mute'); }
  for (const el of document.querySelectorAll('[data-vol]')) el.value = settings[el.dataset.vol] ? Math.round(settings[el.dataset.vol + 'Vol'] * 100) : 0;
}
syncToggles();
// sekme arka plana geçince otomatik duraklat
// otomatik kayıt: yarıda kalan uçuş (sekme gizlendi, sayfa yenilendi/kapandı, tarayıcı çöktü) hiçbir şeyini kaybetmesin.
// Skor sıralamaya bekleyen olarak, simitler cüzdana, rekor cihaza, başarım sayaçları ve görevler kayda. Hepsi farkla çalışır: uçuş sürerse iki kez sayılmaz
const stashRun = () => {
  if (state !== 'play' && state !== 'paused' && state !== 'dead') return;
  stashScore(total(), Math.floor(dist), city.id, runReal); bank(); achRecord(); store.set(KEY_MIS, missions); saveFlight();
  if (total() > (+store.get(KEY_BEST, 0) || 0)) store.set(KEY_BEST, total()); // ekrandaki 'yeni rekor' rozeti bozulmasın diye yalnız kayda yazılır
};
setInterval(() => { if (state === 'play') stashRun(); }, 10000); // çökme ya da zorla kapatmaya karşı 10 sn'de bir
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); audio.suspend(); stashRun(); } else if (state !== 'paused') audio.resume(); });
addEventListener('pagehide', () => { pause(); stashRun(); });

// ---------------- kalite: zayıf cihazda kendini kısar ----------------
const DPR = Math.min(2, devicePixelRatio || 1);
// Ölçüm yalnızca uçuşta ve kalkıştan 4 sn sonra: yükleme ve ilk gölgelendirici derlemesi telefonu yavaş sanmasın.
// Kalite düşerse, uzun süre akıcı kalınca geri çıkar; geri çıktıktan sonra yine düşerse orada kilitlenir.
// Uçuşta yalnızca çözünürlük değişir. Gölgeyi açıp kapamak bütün shader'ları yeniden derletir (telefonda saniyelerce donma):
// o yüzden gölge kararı bekletilir, menüye ya da oyun sonuna dönünce uygulanır.
// Telefon orta kaliteden başlar, çözünürlük basamakları daha dar: en düşükte de bulanıklaşmasın.
// telefonda en düşük kalite bile keskin kalsın: 1.3'te görüntü hızlı geçişlerde bulanık/pikselli ("sansürlü") görünüyordu.
// Kasmanın asıl sebebi çizim çağrısıydı (simitler toplu çizilince yarıya indi), çözünürlük değil.
// en alttaki basamak yalnız 1.5'te de 42 fps altında kalan telefon için: biraz yumuşak görüntü kasmaktan iyidir (1.6 → 1.5 dolumu yalnız %12 azaltıyordu, zayıf telefon kasmaya devam ediyordu)
const PR = MOBILE ? [1.2, 1.5, 1.6, 1.75] : [1, 1.15, 1.5, 2], QTOP = PR.length - 1;
let shadowWant = true;
let quality = QTOP, qFrames = 0, qTime = 0, fpsSmooth = 60, qWarm = 4, qGood = 0, qMax = QTOP;
// ?q=0|1|2|3 kaliteyi sabitler (otomatik ayar kapanır) — ölçüm ve test için
const qLock = /^[0123]$/.test(QS.get('q') || '') ? +QS.get('q') : -1;
// öğrenilen kalite saklanır: zayıf telefon her açılışta ağır ayardan başlayıp ilk uçuşta yeniden düşmesin. max (çıkılamayan basamak) 3 gün sonra unutulur, yeniden denenir
const KEY_Q = 'simit-martisi-quality';
// En alt basamakta da yavaş kalan telefon: süreyi ekran kartı yiyorsa (kodun payı küçük) çözünürlük bir kez daha iner (PR_DEEP);
// işlemci yiyorsa ya da o da yetmediyse uçuş sabit 30 kareye geçer: 60 ile 30 arasında gidip gelen hız, sabit 30'dan daha takılmalı görünür.
// Bir kerelik yavaşlık (arka plan işi) telefonu 30'da bırakmasın: her uçuş serbest başlar, ancak üst üste iki uçuş 30'a düşerse bir gün boyunca 30'la kalkılır.
const PR_DEEP = 1, SLOW_FPS = 40, CAP_MS = 1000 / 30 - 6, KEY_CAP = 'simit-martisi-cap'; // 6 ms pay: ekran 60, 90, 120 Hz de olsa 33 ms'ye denk gelen kare kaçmasın
let deep = false, cap30 = false, qSlow = 0, capAt = 0, jsT = 0;
const flightPR = () => Math.min(DPR, deep && quality === 0 ? PR_DEEP : PR[quality]);
const capSaved = () => { const c = store.get(KEY_CAP, null); return c && Number.isInteger(c.n) && Date.now() - c.t < 864e5 ? c : { n: 0, t: 0 }; };
function capStart() { qSlow = 0; cap30 = MOBILE && qLock < 0 && quality === 0 && capSaved().n >= 2; } // her kalkışta
function capEnd() { if (!MOBILE || qLock >= 0 || runReal < 12) return; const c = capSaved(); if (!cap30) { if (c.n) store.set(KEY_CAP, { n: 0, t: 0 }); } else if (c.n < 2) store.set(KEY_CAP, { n: c.n + 1, t: Date.now() }); }
function slowStep(js) { // en alt basamakta bir ölçüm penceresi (2,5 sn) daha yavaş geçti; js: kare süresinde kodun payı
  if (++qSlow < 2 || cap30) return;
  qSlow = 0;
  if (!deep && js < 0.5 && DPR > PR_DEEP) { deep = true; setQuality(0); } else cap30 = true;
}
let qUp = -1; // uçuşta yükseltme yapılmaz (tampon yeniden ayrılırken kare düşer): menüye ya da oyun sonuna dönünce uygulanır
function saveQ() { if (qLock < 0 && MOBILE) store.set(KEY_Q, { q: quality, max: qMax, t: Date.now() }); }
function applyQUp() { if (qUp > quality) { setQuality(qUp); qGood = -1; saveQ(); } qUp = -1; }
function setQuality(q) {
  quality = q;
  renderer.setPixelRatio(flightPR());
  const size = q === QTOP && !MOBILE ? 1024 : 512; // orta kalitede de gölge var, sadece daha kaba
  if (sunLight.shadow.mapSize.x !== size) { sunLight.shadow.mapSize.set(size, size); sunLight.shadow.map?.dispose(); sunLight.shadow.map = null; }
  shadowWant = MOBILE ? q > 2 : q > 1; // telefonda gölge haritası yalnız en yüksek kalitede (martının altında blob gölge hep var)
  if (state !== 'play' && state !== 'countdown' && state !== 'dead') applyShadows();
  resize();
}
function applyShadows() {
  setPooled(!shadowWant, renderer);
  if (renderer.shadowMap.enabled === shadowWant) return;
  renderer.shadowMap.enabled = shadowWant; sunLight.castShadow = shadowWant;
  scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => (m.needsUpdate = true)); });
  parkFar(true); syncBatches(scene); try { renderer.compile(scene, camera); } catch (e) {} // kamera elemesi yok: hepsi derlensin (park edilenler de)
}

// dokunmatik kaydırma çubuğu: yalnız uçuşta görünür, topuz parmağın verdiği hedefi gösterir (rüzgârla titremez, bırakınca yerinde kalır)
let padOn = false, padK = 2;
function padTick() {
  const on = MOBILE && (state === 'play' || state === 'countdown');
  if (on !== padOn) { padOn = on; show('pad', on); }
  if (!on) return;
  const k = Math.round((tx / EDGE) * 1000) / 1000;
  $('pad').classList.toggle('held', padId >= 0); // parmak kalkınca basılı görünümü hemen gitsin
  if (k === padK) return;
  padK = k; $('padKnob').style.left = `${50 + clamp(k, -1, 1) * 50}%`;
}


// ---------------- kostüm podyumu ----------------
// Kostüm paneli açıkken dünya çizilmez: martı ayrı bir sahnede, gün batımında Boğaz'a bakan ahşap bir iskele babasının üstünde durur.
// Kendi kendine yavaşça döner; parmak/fare ile sürüklenince elle çevrilir, bırakınca savrulup yavaşlar.
// Oyun mantığı martıyı dünyadaki yerinde sürmeye devam eder; her karede o yer saklanır, çizimden sonra geri konur.
const pod = { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(30, 1, 0.1, 1600), dusk: 0, boats: null, on: false, parent: null, yaw: 0.6, vel: 0.55, drag: -1, dx: 0, lx: 0, idle: 99, goal: null, // goal: düğmeyle istenen yön (0 arkası, π önü) // idle: parmak kalkalı kaç sn oldu
 
  home: { p: new THREE.Vector3(), q: new THREE.Quaternion() }, box: new THREE.Box3(), size: new THREE.Vector3(), ctr: new THREE.Vector3(), f: { ok: false, cx: 0, cz: 0, my: 0 } };
const _podB = new THREE.Box3(), _podS = new THREE.Vector3(), _podC = new THREE.Vector3();
pod.cam.layers.enable(1); // toplu çizime alınmış parçalar (models.js syncBatches) burada tek tek çizilir
{
  const s = pod.scene;
  // arka plan seçili şehrin kendisi: oyunun gök kubbesi ve uzak dekoru (siluet + ufuk gemileri) her karede ödünç alınır (podDraw).
  // Deniz ve ışıklar podEnter'da şehrin paletine (akşamsa alacakaranlığa) boyanır; önden iki tekne geçer.
  pod.hemi = new THREE.HemisphereLight(0xffd8b8, 0x4a3a6a, 1.15); s.add(pod.hemi);
  const front = new THREE.DirectionalLight(0xfff0dc, 1.25); front.position.set(1.5, 3, 6); s.add(front); pod.front = front;
  const back = new THREE.DirectionalLight(0xffa860, 1.6); back.position.set(-2, 2.5, -6); s.add(back); pod.back = back; // güneşten kontur
  const SEA_Y = -0.72; pod.seaY = SEA_Y;
  pod.sea = new THREE.Mesh(new THREE.PlaneGeometry(3000, 1000), new THREE.MeshBasicMaterial({ fog: false, map: canvasTex(1, 1, (g) => { g.fillStyle = '#07607e'; g.fillRect(0, 0, 1, 1); }) })); // doku baştan var: ısınmada derlenir, sonra yalnız değişir
  pod.sea.rotation.x = -Math.PI / 2; pod.sea.position.set(0, SEA_Y, -480); s.add(pod.sea);
  // iskele babası: ahşap kalas tepeli kalın direk, üstünde halat sarılı
  const plank = canvasTex(256, 256, (g) => { g.fillStyle = '#9a6a3e'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#a7764a' : '#8e5f36'; g.fillRect(0, i * 32, 256, 30); g.fillStyle = '#5e3c1f'; g.fillRect(0, i * 32 + 30, 256, 2);
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(70,40,18,.25)'; g.fillRect(Math.random() * 256, i * 32 + 4 + Math.random() * 22, 30 + Math.random() * 60, 1.5); } } });
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a5232, roughness: 0.85 });
  const top = new THREE.MeshStandardMaterial({ map: plank, roughness: 0.8 });
  const rope = new THREE.MeshStandardMaterial({ color: 0xd8bf88, roughness: 0.95 });
  const PR = 1.2; // podyum yarıçapı: martıdan biraz geniş, ekranı kaplamasın (kostüm kutularına yer kalsın)
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(PR, PR + 0.05, 0.3, 40), [wood, top, wood]); p1.position.y = -0.15;
  const p2 = new THREE.Mesh(new THREE.TorusGeometry(PR + 0.03, 0.06, 6, 48), rope); p2.rotation.x = Math.PI / 2; p2.position.y = -0.03;
  const p2b = new THREE.Mesh(new THREE.TorusGeometry(PR + 0.06, 0.05, 6, 48), rope); p2b.rotation.x = Math.PI / 2; p2b.position.y = -0.15;
  const p3 = new THREE.Mesh(new THREE.CylinderGeometry(PR - 0.15, PR - 0.1, 0.45, 32), wood); p3.position.y = -0.52;
  const glow = new THREE.Mesh(new THREE.CircleGeometry(2.8, 48), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    map: canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,190,130,.35)'); r.addColorStop(1, 'rgba(255,190,130,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }) }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = SEA_Y + 0.01;
  s.add(p1, p2, p2b, p3, glow);
}
// sürükleyerek döndürme: panelin dışında basılan parmak/fare martıyı çevirir
{
  const el = $('wardrobe');
  el.addEventListener('pointerdown', e => { if (!dressing || isUi(e) || pod.drag >= 0) return; pod.goal = null; turnLabel(); pod.drag = e.pointerId; pod.lx = e.clientX; pod.dx = 0; pod.vel = 0; try { el.setPointerCapture(e.pointerId); } catch (_) {} });
  el.addEventListener('pointermove', e => { if (e.pointerId !== pod.drag) return; pod.dx += e.clientX - pod.lx; pod.lx = e.clientX; });
  const up = e => { if (e.pointerId === pod.drag) { pod.drag = -1; pod.idle = 0; } };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
}
function podEnter() {
  pod.on = true; pod.parent = gull.parent; pod.yaw = 0.6; pod.vel = 0.55; pod.drag = -1; pod.idle = 99; pod.goal = null; turnLabel(); pod.f.ok = false;
  pod.home.p.copy(gull.position); pod.home.q.copy(gull.quaternion);
  podLook();
}
// podyumun arka planı: seçili şehrin paleti; 19:00'dan sabah 6'ya akşam (gök, siluet, deniz ve ışık alacakaranlığa döner)
const _pc1 = new THREE.Color(), _pc2 = new THREE.Color();
function podLook() {
  const h = new Date().getHours(), dk = h >= 19 || h < 6 ? 1 : 0;
  pod.dusk = dk; duskLook(dk);
  const css = (hex, to, a) => '#' + _pc1.setHex(hex).lerp(_pc2.setHex(to), a).getHexString();
  const old = pod.sea.material.map;
  pod.sea.material.map = canvasTex(4, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256);
    r.addColorStop(0, css(PAL.seaFar, dk ? 0xd8746c : PAL.horizon, dk ? 0.7 : 0.25)); r.addColorStop(0.05, css(PAL.seaFar, 0x40305e, dk * 0.75));
    r.addColorStop(0.3, css(PAL.seaShallow, 0x141a40, dk * 0.82)); r.addColorStop(1, css(PAL.seaDeep, 0x0a0f2a, dk * 0.82)); g.fillStyle = r; g.fillRect(0, 0, 4, 256); });
  if (old) old.dispose();
  pod.hemi.color.setHex(dk ? 0xffc8b0 : 0xfff2e2); pod.hemi.groundColor.setHex(dk ? 0x3a3060 : 0x5a7394); pod.hemi.intensity = dk ? 1.0 : 1.3;
  pod.front.intensity = dk ? 0.95 : 1.3; pod.back.color.setHex(dk ? 0xff9a58 : 0xffe2b8); pod.back.intensity = dk ? 1.6 : 1.1;
  podBoats();
}
function podBoats() { // önden geçen iki tekne: yelkenli soldan sağa, balıkçı ters yönde, uzakta
  if (!pod.boats) pod.boats = [[makeSailboat(), -150, 3.2], [makeFishingBoat(1), -200, -2.6]].map(([b, z, v], i) => { b.position.set(i ? 16 : -12, pod.seaY, z); b.rotation.y = v > 0 ? -Math.PI / 2 : Math.PI / 2; b.userData.v = v; pod.scene.add(b); return b; });
}
// martının dönmemiş hâline göre yuvanın yüksekliği: parıltı parçanın çıktığı yerden saçılır
const POD_SPK_Y = { head: 0.86, eyes: 0.72, face: 0.6, neck: 0.5, body: 0.55 };
const cosColor = id => parseInt((COSTUME_SVG[id].match(/fill="#([0-9a-f]{6})"/i) || [0, 'ffe7a8'])[1], 16); // simgenin ilk rengi
function podSpark(c, n, speed) {
  if (!pod.on) return sparkle(gull.position, n, cosColor(c.id), speed, 0.6, 0.3);
  sparkle(new THREE.Vector3(0, pod.size.y * POD_SPK_Y[c.slot], 0), n, cosColor(c.id), speed, 0.65, 0.35);
  sparkle(new THREE.Vector3(0, pod.size.y * POD_SPK_Y[c.slot], 0), Math.round(n / 3), 0xfff6d8, speed * 0.7, 0.5, 0.25);
}
function turnLabel() { const b = $('wardTurn'); if (!b) return; const back = pod.goal === 0; b.classList.toggle('back', back); $('wardTurnT').textContent = tr(back ? 'Önden' : 'Arkadan'); }
function podRestore() { // karenin başında: martı dünyadaki yerine döner, oyun mantığı onu oradan sürer
  gull.position.copy(pod.home.p); gull.quaternion.copy(pod.home.q);
  if (gull.parent !== pod.parent && pod.parent) pod.parent.add(gull);
  if (!dressing && pod.on) { pod.on = false; renderer.setPixelRatio(flightPR()); if (pod.dusk) { pod.dusk = 0; duskLook(0); } } // uçuşun çözünürlüğüne, havanın kendi tonuna dön
}
const POD_PR = Math.min(3, devicePixelRatio || 1); // podyumda yalnız martı çizilir: ekranın tam çözünürlüğü bedava (telefonda uçuş çözünürlüğüyle martı bulanık görünüyordu)
function podDraw(dt) {
  if (renderer.getPixelRatio() !== POD_PR) renderer.setPixelRatio(POD_PR);
  pod.home.p.copy(gull.position); pod.home.q.copy(gull.quaternion);
  pod.scene.add(gull);
  if (pod.drag >= 0) { // elle çevirme: kayma kadar döner, hız savrulma için saklanır
    // piksel başına dönüş telefonda da masaüstündeki gibi sakin: dar ekranda parmak az kayınca martı fırıl fırıl dönmesin
    const k = 7 / Math.max(innerWidth, 1000), dy = pod.dx * k; pod.dx = 0; pod.yaw += dy;
    pod.vel = THREE.MathUtils.lerp(pod.vel, dt > 0 ? THREE.MathUtils.clamp(dy / dt, -5, 5) : 0, 0.25);
  } else { // bırakınca savrulma söner, martı durur; 3 sn dokunulmazsa yavaşça hızlanıp kendi dönüşüne geçer
    if (pod.goal !== null) { // düğme: en kısa yoldan istenen yöne döner ve orada durur
      const tg = pod.goal + Math.PI * 2 * Math.round((pod.yaw - pod.goal) / (Math.PI * 2));
      pod.yaw = damp(pod.yaw, tg, 5, dt); pod.vel = 0; pod.idle = 0;
    } else {
      pod.idle += dt;
      pod.vel = pod.idle < 3 ? damp(pod.vel, 0, 2.5, dt) : damp(pod.vel, 0.55, 0.7, dt);
      pod.yaw += pod.vel * dt;
    }
  }
  // çerçeve martının dönmemiş hâlinden ölçülür ve yumuşatılır: döndükçe kutu değişip ekran zıplamasın
  gull.position.set(0, 0, 0); gull.rotation.set(0, 0, 0);
  flapGull(gull, 0, 0, 0.32); // ölçü sabit kanat pozunda: çırpış çerçeveyi oynatmasın
  gull.updateMatrixWorld(true);
  pod.box.makeEmpty(); // yalnızca görünen parçalar: gizli kostüm parçaları kutuyu şişirip martıyı havaya kaldırmasın
  gull.traverseVisible(o => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); pod.box.union(_podB.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); });
  const f = pod.f, k = f.ok ? 1 - Math.exp(-3 * dt) : 1; f.ok = true;
  pod.box.getSize(_podS); pod.box.getCenter(_podC);
  f.cx += (_podC.x - f.cx) * k; f.cz += (_podC.z - f.cz) * k; f.my += (pod.box.min.y - f.my) * k;
  pod.size.x += (_podS.x - pod.size.x) * k; pod.size.y += (_podS.y - pod.size.y) * k; pod.size.z += (_podS.z - pod.size.z) * k;
  const cs = Math.cos(pod.yaw), sn = Math.sin(pod.yaw);
  gull.rotation.set(0, pod.yaw, 0);
  flapGull(gull, t * 1.6, 0.1, 0.32); // kanatlar hafif kalkık, nefes alır gibi oynar
  gull.position.set(-(f.cx * cs + f.cz * sn), -f.my + 0.02, -(-f.cx * sn + f.cz * cs)); // dönme ekseni martının ortası, ayakları podyumda
  const w = innerWidth, h = innerHeight, land = w > h, cam = pod.cam;
  cam.aspect = w / h;
  // martı ekranın boş kısmına: dikeyde üst yarıya, yatayda sol yarıya
  const span = Math.max(pod.size.x, pod.size.z, 2.4), H = pod.size.y + 0.6;
  const vis = land ? 0.5 : 0.46, fit = Math.max(H / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * vis), span / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.aspect * (land ? 0.42 : 0.86)));
  const d = fit * 0.95 + 1;
  cam.near = Math.max(0.1, Math.min(d * 0.3, (H * 0.5 - pod.seaY) * 1.6)); // martının önü, ama ekranın altındaki yakın deniz kesilmesin. 0.1'de kalınca derinlik 150 m ötedeki tekneye yetmiyor, yelken deseni ve güverte titriyordu
  cam.position.set(0, H * 0.5, d); cam.lookAt(0, H * 0.48, 0); // neredeyse yandan: ufuk ve karşı kıyı görünsün
  if (land) cam.setViewOffset(w, h, w * 0.24, 0, w, h); else cam.setViewOffset(w, h, 0, h * 0.35, w, h); // dikeyde martı yukarıda; podyum küçük olduğundan altındaki büyük kutular martıya yakın durur
  cam.updateProjectionMatrix();
  for (const b of pod.boats || []) { b.position.x += b.userData.v * dt; if (Math.abs(b.position.x) > 48) b.position.x = -Math.sign(b.userData.v) * 48; b.position.y = pod.seaY + Math.sin(t * 1.7 + b.position.z) * 0.06; b.rotation.z = Math.sin(t * 1.3 + b.position.z) * 0.04; }
  // şehrin gök kubbesi ve uzak dekoru bu kare için podyuma taşınır, sonra yerine döner
  const fp = far.parent, fx = far.position.clone(), fry = far.rotation.y, sp = sky.position.clone();
  if (pod.dusk) duskLook(pod.dusk); // uçuş tarafı havayı yeniden boyadıysa akşam kalsın
  far.position.set(0, pod.seaY, -220); far.rotation.y = 0; // biraz geride: siluet alçalır, gök görünür
  sky.position.copy(cam.position);
  pod.scene.add(sky, far, sparkPts); renderer.render(pod.scene, cam); scene.add(sparkPts, sky); fp.add(far); far.position.copy(fx); far.rotation.y = fry; sky.position.copy(sp); // giyme parıltısı podyumda da görünsün
  // cam kutular martının ayağının altında (podyumun önünde); dikeyde alttaki panelin üstüne binmez
  const sl = $('wardSlots'), card = sl.nextElementSibling;
  _podC.set(0, -0.75, 1.15).project(cam); // podyumun ön alt kenarı: kutular onun altından başlar, podyuma değmez
  let y = (1 - _podC.y) / 2 * h + 10; const x = w / 2 + (land ? -w * 0.24 : 0), sh = sl.offsetHeight;
  y = Math.min(y, land ? h - sh - 12 : card.getBoundingClientRect().top - sh - 8); // ekrandan / alttaki panelden taşmasın
  sl.style.left = `${x.toFixed(1)}px`; sl.style.top = `${y.toFixed(1)}px`;
}

// ---------------- döngü ----------------
const clock = new THREE.Clock();
let t = 0;
const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
const FAR_SIDE_Z = -170; // yan ufuk gemisinin en ileri z'si (ön sıra −240'ta, gövde yarı boyu ~45)
const _frustum = new THREE.Frustum(), _fw = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _qy = new THREE.Quaternion(), _m4 = new THREE.Matrix4();
const HITCH_T = 0.12, HITCH_EASE = 0.6, FREEZE_T = 0.7; let hitchT = 0; // saniye: kısa donma, ağır çekimin süresi, uzun donma
let firstFrame = true;
function frame(now) {
  requestAnimationFrame(frame);
  if (cap30 && state === 'play' && now - capAt < CAP_MS) return; // sabit 30: aradaki ekran yenilemesi boş geçer, süre sonraki kareye eklenir
  capAt = now;
  const a = performance.now(); tick(); jsT += performance.now() - a;
}
function tick() {
  kitStep(25); // haritadan seçilen şehrin ufku ve vitrini: kare başına en çok ~25 ms kurulur (kuyruk boşsa iş yok; müzik 0,5 sn ileriye planlı, kesilmez)
  const rawDt = clock.getDelta(), realDt = Math.min(0.05, rawDt);
  hudT += rawDt; hudDue = hudT >= HUD_STEP;
  if (state === 'play' && runReal > 2) { // telefon dondu (bildirim, arka plan işi): oyuncu görmeden çarpmasın. Kısa donmada bir an ağır çekim, uzun donmada 3-2-1
    if (rawDt > FREEZE_T) { state = 'countdown'; countdown = CD_STEP * 3; cdShown = 0; easeIn(); show('countdown'); }
    else if (rawDt > HITCH_T && hitchT <= 0) hitchT = HITCH_EASE;
  }
  if (pod.on) podRestore();
  if (recS.on) recRestore();
  // FPS ölçümü + otomatik kalite
  fpsSmooth = fpsSmooth * 0.95 + (1 / Math.max(realDt, 1e-3)) * 0.05;
  if (state === 'play') { runReal += realDt; const dd = Math.min(5, Math.max(0, dist - lastEatD)); lastEatD = dist; if (dist >= 50) { noEat += dd; run.fast = Math.max(run.fast, noEat); } } // simitsiz en uzun yol: kare kare birikir (ışınlanma sayılmaz), açlık 50 m'de başlar
  if (state === 'play' && (qWarm -= realDt) < 0) {
    qFrames++; qTime += realDt;
    if (qTime > 2.5) {
      const f = qFrames / qTime;
      const js = jsT / (qTime * 1000);
      if (qLock >= 0) {}
      else if (MOBILE && quality === 0 && f < SLOW_FPS) { qGood = 0; slowStep(js); }
      else if (f < 42 && quality > 0) { if (qGood < 0) qMax = quality - 1; qUp = -1; setQuality(quality - 1); qGood = 0; saveQ(); }
      else if (f > 56 && quality < qMax && ++qGood >= 4) { if (MOBILE) { qUp = quality + 1; qGood = 0; } else { setQuality(quality + 1); qGood = -1; } } // -1: yeni çıkıldı
      else if (f <= 56 && qGood > 0) qGood = 0;
      if (f >= SLOW_FPS) qSlow = 0;
      qFrames = 0; qTime = 0; jsT = 0;
    }
  } else { jsT = 0; if (state !== 'play') { qFrames = 0; qTime = 0; } }
  padTick();
  if (state === 'paused') { syncBatches(scene, camera); renderer.render(scene, camera); return; }

  // hit-stop: simülasyon donar, kamera sarsıntısı ve arayüz sürer
  let dt = realDt;
  if (hitStop > 0) { hitStop -= realDt; dt = 0; }
  timeScale = damp(timeScale, 1, 2.2, realDt);
  dt *= state === 'dead' ? timeScale : 1;
  if (slowT > 0) { slowT -= realDt; dt *= 0.4; }
  if (hitchT > 0) { dt *= 1 - 0.6 * hitchT / HITCH_EASE; hitchT -= realDt; }
  // şimşek sahnenin pozlamasıyla çakar (tek uniform): tam ekran beyaz DOM katmanı telefonda her şimşekte takılma yapıyordu
  if (boltFx > 0) boltFx = Math.max(0, boltFx - realDt * 2.4);
  zoneTick(realDt); // tünel karanlığı ve şimşek aynı uniformda çarpılır
  { const ex = zoneLight * (1 + 1.5 * boltFx * boltFx); if (ex !== renderer.toneMappingExposure) renderer.toneMappingExposure = ex; }
  lessonK = damp(lessonK, lessonDir && lessonWait < 3.5 && state === 'play' ? 0.35 : 1, 5, realDt); if (lessonDir && state === 'play') lessonWait += realDt; else if (lessonDir && state !== 'paused' && state !== 'countdown') lessonHand(0); dt *= lessonK; // ilk uçuş dersi: el yönü gösterirken ağır çekim
  teaK = damp(teaK, pw.tea > 0 && state === 'play' ? 0.6 : 1, 3, realDt); dt *= teaK; // Çay Molası: her şey yavaşlar, engeller ve simitler kolay tutturulur
  if (state === 'countdown') {
    if (!kitIdle()) { kitStep(35); cdHold += realDt; if (cdHold > 4) kitStep(1e9); } // ufuk bitmeden kalkış yok: gerekirse "1" biraz uzar
    countdown -= realDt;
    if (countdown <= 0 && !kitIdle()) countdown = 0.001;
    const n = Math.ceil(countdown / CD_STEP);
    if (n !== cdShown && n > 0) { cdShown = n; $('countdown').textContent = Math.min(3, n); bump($('countdown')); sfx.count(); }
    if (countdown <= 0) { state = 'play'; show('countdown', false); sfx.go(); }
    dt = 0;
  }
  t += dt;
  const g = gull.position;

  if (state === 'play' || state === 'title') {
    if (state === 'play') {
      playT += dt;
      sling = Math.max(0, sling - dt);
      const slingMax = 17;
      slingV = damp(slingV, sling > 0 ? slingMax : 0, sling > 0 ? 8 : 1.6, dt); // virajdan fırlama hissi (hıza eklenmez)
      // ilerledikçe hızlanır: önce hızlı tırmanır, sonra tavana (SPEED_MAX) kadar yavaşça artmayı sürdürür
      const tz = tempoAt(gull.position.z);
      if (tz !== tempoIn) { tempoIn = tz; if (tz && tz.kind === 'tail') gearUp(); } // efekt yalnız gerçek hız sıçramasında
      tempoK = damp(tempoK, tz ? (tz.kind === 'tail' ? 1 + (TEMPO_K.tail - 1) * (1 - 0.6 * Math.min(1, overAt(dist))) : TEMPO_K[tz.kind]) : 1, 0.9, dt); // arka rüzgâr geç oyunda yumuşar (×1,14 → ×1,06) // ~2,5 sn'de oturur
      // başlangıç 18 m/sn (eskiden 15, sıkıcıydı); 11'lik tırmanış (zaman sabiti 75 → 65 sn: başta biraz daha çabuk hızlanır) 2,5 dk'da eski eğriye (15 + 14) oturur: geç oyun hızı ve zorluk aynı
      const pT = HIZ_MAX ? 1e4 : playT, base = Math.min(spdCap(HIZ_MAX ? Math.max(dist, SPD_STOP) : dist) * (ruleOn('fast') ? 1.1 : 1), (18 + 11 * (1 - Math.exp(-pT / 65)) + Math.min(pT, SPD_T) * 0.032) * (ruleOn('fast') ? 1.15 : 1));
      speed = Math.min(SPD_CEIL * (ruleOn('fast') ? 1.1 : 1), base * cityKAt(dist) * (1 + END_SPD * endBm(dist)) * (1 + TIER_SPD * tierAt(dist))) * tempoK; // tavan: 10 km sonrası ve geç şehirler 56'yı aşmaz; arka rüzgâr yine hissedilir
      if (easeT > 0) { easeT = Math.max(0, easeT - dt); speed *= 1 - 0.5 * easeT / EASE_T; } // devamdan sonra yarım hızdan kalkış
      { const tn = Math.floor(tierAt(dist) + 1e-6); if (tn > tierN) { tierN = tn; gearUp(); } } // basamağa girerken vites // virajdan fırlama (slingV) yalnız görüntü: görüş açısı ve hız çizgileri. Gerçek hız eklenince viraj çıkışındaki baca geçilmez oluyordu // Hızlı vapurlar: %15 hızlı
      if (stopI < STOPS.length && dist >= stopM[stopI]) arrive();
    } else { speed = 15; autopilot(); }
    // viraj: içindeyken martı dışa savrulur (push), gövde ve kamera içe yatar (lean)
    const cur = turns.find(u => g.z < u.z0 && g.z > u.z1);
    lean = damp(lean, cur ? cur.dir : 0, 3, dt);
    push = Math.abs(lean) * (0.9 + speed * 0.045) * PUSH * (MOBILE ? 0.4 : 1); // telefonda savrulma hafif: başparmakla düzeltmek zor
    // savrulma, viraj içine yaslandıkça söner: içe tam yaslanan martı tepe noktasındaki simitlere ulaşır
    if (state === 'play') { weatherTick(dt); hungerTick(dt); egg1818Tick(); } else if (state === 'title') eggClockTick(dt);
    if (state === 'play') { const sd = Math.abs(g.x) > 2.6 ? Math.sign(g.x) : 0; if (sd && sd === campSide) campT += dt; else { campSide = sd; campT = 0; } }
    const txl = EDGE; // martı vapur küpeştesinin içinde kalır: kapalı salonun dışından dolaşılamaz
    if (keys.ArrowLeft || keys.KeyA) tx = clamp(tx - 17 * dt, -txl, txl);
    if (keys.ArrowRight || keys.KeyD) tx = clamp(tx + 17 * dt, -txl, txl);
    const dz = speed * dt; g.z -= dz; if (state === 'play') { dist += dz / 2; if (dist >= markAt) { markAt = dist + 400; markRun(dist); } } // 400 m'de bir sunucuya kontrol noktası
    if (cur) heading += cur.k * dz * bendOn; else heading *= Math.exp(-dt / 30); // ufuk, düzlükte yavaşça toparlanır
    // kritik sönümlü yay: hızlı ama yumuşak takip (çevik: engelden son anda kaçılabilsin)
    // alt adımlar (en çok 1/60 sn): kare hızı düşen telefonda sert yay titremesin
    if (ruleOn('hiccup') && state === 'play') { // hıçkırık: ani yan sıçrama + zıplama, martı bir an şişer
      if ((hicT -= dt) <= 0) { hicT = 2 + R0() * 2.5; vx += (R0() < 0.5 ? -1 : 1) * (10 + R0() * 5); hicY = 1; vibrate(15); sfx.click(); }
      hicY = damp(hicY, 0, 5, dt); gullSize(hicY);
    }
    // rüzgâr (imbat, akıntı, jet, şelale) martıyı iter; azalırken ya da biterken geri fırlatmaz: azalan pay hedefe (tx) aktarılır, martı rüzgârın bıraktığı yerde kalır.
    // Eskiden hedef = tx + rüzgârdı: rüzgâra karşı sağa basan oyuncu rüzgâr kesilince bir anda sağa kayıyordu. padV (kaydırma çubuğu) da yeni hedefi bilir: parmak oynayınca sıçrama olmaz
    // camlı salonun geçidindeyken savrulma yok: martı iki cam duvarın arasına girdiyse hedef geçidin içinde tutulur, viraj savurması ve rüzgâr işlemez (dar geçitte savrulan martı ölüyordu)
    let inLo = -EDGE, inHi = EDGE, inSalon = false;
    for (const o of obstacles) if (o.kind === 'cama' && Math.abs(o.z - g.z) < o.hd + 0.6) { const a = o.x - o.hw, b = o.x + o.hw; if (b <= g.x + 0.05) { inLo = Math.max(inLo, b + 0.45); inSalon = true; } else if (a >= g.x - 0.05) { inHi = Math.min(inHi, a - 0.45); inSalon = true; } }
    // rüzgârlar (imbat, akıntı, jet, şelale, yağmur esintisi) tek itiş: azalan pay hedefe aktarılır (rüzgâr kesilince geri fırlatmaz). Salonun içinde rüzgâr donar:
    // ne iter ne bırakır (girişte tüm itişi bir kerede hedefe aktarmak martıyı dar geçitte yana sıçratıyordu); hedef geçidin içinde tutulur
    const salonIn = inSalon && inLo < inHi && state === 'play';
    let W;
    if (salonIn) { W = windW0; tx = clamp(tx, inLo - W, inHi - W); padV = clamp(tx, -EDGE, EDGE); }
    else {
      W = state === 'play' ? imbatW + fallsW + egW + wind * (MOBILE ? 0.16 : 0.32) * (perk('night') ? 0.85 : perk('gondol') ? 0.9 : 1) : 0;
      if (state === 'play') { const keep = Math.sign(W) === Math.sign(windW0) ? (Math.abs(W) < Math.abs(windW0) ? windW0 - W : 0) : windW0; if (keep) { tx = clamp(tx + keep, -txl, txl); padV = clamp(tx, -EDGE, EDGE); } }
      windW0 = W;
    }
    const k = ruleOn('chubby') ? 120 : 230, c = 2 * Math.sqrt(k) * 0.95, aim0 = clamp(tx - Math.sign(lean) * push * (1 - clamp(Math.sign(lean) * tx / EDGE, 0, 1)) + W, -EDGE, EDGE);
    const aim = salonIn ? clamp(tx + W, inLo, inHi) : aim0;
    for (let i = 0, n = Math.ceil(dt * 60), h = dt / Math.max(1, n); i < n; i++) { vx += ((aim - g.x) * k - vx * c) * h; g.x += vx * h; }
    if (salonIn && (g.x < inLo - 0.3 || g.x > inHi + 0.3)) { g.x = clamp(g.x, inLo - 0.3, inHi + 0.3); vx = 0; } // hızlı girişte bile cama savrulmaz
    gull.rotation.z = damp(gull.rotation.z, clamp(-vx * 0.07 - lean * 0.5, -0.85, 0.85), 10, dt) + (((weather === 'snow' && warmth < 0.25) || starve) && state === 'play' ? Math.sin(t * 55) * 0.05 : 0); // titreme (üşüyen ya da aç martı)
    gull.rotation.y = damp(gull.rotation.y, clamp(-vx * 0.025 - lean * 0.28, -0.45, 0.45), 10, dt);
    gull.rotation.x = damp(gull.rotation.x, -0.05 + Math.sin(t * 1.1) * 0.03 + (starve && state === 'play' ? 0.22 : 0), 4, dt); // aç martının başı düşer
    g.y = FLY_Y + Math.sin(t * 2.2) * 0.12 + fallsLift + hicY * 0.7;
    // çırpış: aralıklı patlamalar + dönüşte fazladan; arada süzülme
    if (flapBurst <= 0 && Math.random() < dt * 0.6) flapBurst = rand(0.8, 1.6);
    flapBurst -= dt;
    const want = flapBurst > 0 || Math.abs(vx) > 6 ? 1 : 0.18;
    flapPow = damp(flapPow, want, 5, dt);
    flapPh += dt * (9 + speed * 0.18) * (0.6 + flapPow * 0.4);
    flapGull(gull, flapPh, flapPow, 0.1 + (1 - flapPow) * 0.08);
  } else if (state === 'dead' || state === 'over') {
    crashT += dt; lean = damp(lean, 0, 3, dt);
    if (crashObs && crashHead) { // önden çarptığı direğin/yelkenin içine kaymaz: ön yüzünden geri seker
      const zOut = crashObs.z + crashObs.hd + 0.7;
      if (g.z < zOut) g.z = Math.min(zOut, g.z + 9 * dt);
    } else if (crashObs) { // yandan değdiği camın/yelkenin içinde kalmaz: geldiği yana itilir
      const o = crashObs, xOut = o.x + (g.x < o.x ? -1 : 1) * (o.hw + 0.4);
      if (Math.abs(g.x - o.x) < o.hw + 0.4) g.x += clamp(xOut - g.x, -6 * dt, 6 * dt);
    }
    const floor = floorAt(g.x, g.z);
    if (g.y > floor + 0.01) {
      vy -= 18 * dt; g.y = Math.max(floor, g.y + vy * dt); if (!crashObs || !crashHead) g.z -= Math.max(0, 7 - crashT * 7) * dt;
      gull.rotation.x += dt * 7; gull.rotation.z += dt * 10;
    } else {
      g.y = floor;
      gull.rotation.x = damp(gull.rotation.x, Math.PI * 0.9, 3, dt); gull.rotation.z = damp(gull.rotation.z, 0.3, 3, dt);
      if (!splashed && zoneAt(g.z)) { // uzun yolculukta yere düşer: su yerine toz
        splashed = true; sfx.splash();
        chunks.emit(tmp.set(g.x, floor + 0.2, g.z), 22, { speed: 5, up: 0.8, life: 0.9, size: 0.16, color: [0x9a9a9a, 0x7d7d7d, 0xb8b0a0], gravity: 14, spin: 0.3 });
      } else if (!splashed) {
        splashed = true; sfx.splash(); // bitiş ekranı açılırken ekran yeniden sallanmasın
        chunks.emit(tmp.set(g.x, 0.3, g.z), 26, { speed: 6, up: 1, life: 1, size: 0.16, color: [0xffffff, 0xcfe9f2, 0x8cc7da], gravity: 14, spin: 0.3 });
        sparkle(tmp, 14, 0xdff6ff, 5, 0.5, 0.4);
      }
    }
    if (splashed) flapGull(gull, 0, 0, -0.35); // ölü martı kanatları açık, kıpırtısız yatar; yalnız dalgayla iner kalkar
    else flapGull(gull, t * 3, 0.2, -0.3);
    if (state === 'dead' && crashT > 1.4) showOver();
  }
  if (overLock > 0) overLock -= realDt;

  generate(g.z - 280); cleanup(g.z);
  flySimits(dt); updateBalloons(dt, g.z); updateImbat(dt, g.z);

  // ---- toplama, güçlendirme, çarpışma ----
  if (state === 'play' || state === 'title') {
    const magnet = pw.magnet > 0 && state === 'play';
    for (const s of simits) {
      if (s.taken || (s.th && s.th.u < 0) || (s.bin && s.bin.u < 0) || (s.bal && s.bal.u < 0)) continue; // henüz atılmamış simit tepside / kapalı çöp kutusunda
      const dzs = g.z - s.z;
      // geride kalan simit = kaçırıldı: seri biter (yolcunun elindeki, çöp kutusundaki ve martının boyunda olmayan sayılmaz; atılan parçalar suya düşünce)
      // atılan parça da sayılır (inerken martının yanından kaçarsa): yoksa simitlerin yarısı seriyi hiç bozmuyor, kombo hiç düşmüyordu
      if (!s.missed && dzs < -HIT.simZ - 0.4 && !s.pulled && !s.person && !s.bin && !(s.th && s.th.u < 0.5) && !(s.bal && s.bal.u < 0.5) && !(s.beach && s.beach.id === beachRun.id && s.beach.pair === beachRun.pair)) { s.missed = true; if (state === 'play' && Math.abs(s.y - g.y) < HIT.simY * 1.5 && Math.abs(s.x - g.x) < LANE * 0.5) { missSimit(); if (s.beach) beachMiss++; } } // yalnızca martının önünden geçen; yan şeritteki seriyi bozmaz // plaj/horon/narenciye: o çiftten bir renk seçtiysen öbür renk (ve seçtiğinin kaçanı) seriyi bozmaz
      if (magnet && dzs > -2 && dzs < 16 && Math.abs(s.x - g.x) < 7) {
        if (!s.free) { // yolcunun elinden kopar
          s.mesh.getWorldPosition(tmp); s.mesh.removeFromParent(); s.mesh.position.copy(tmp); scene.add(s.mesh);
          s.x = tmp.x; s.y = tmp.y; s.z = tmp.z; s.free = true; if (Math.random() < 0.4) angry(s.person);
        }
        s.pulled = true;
      }
      if (s.pulled) {
        const k = 1 - Math.exp(-dt * 9);
        s.x += (g.x - s.x) * k; s.y += (g.y - s.y) * k; s.z += (g.z - s.z) * k - speed * dt * 0.6;
        s.mesh.position.set(s.x, s.y, s.z);
      }
      if (Math.abs(s.z - g.z) > HIT.simZ * catchK || Math.abs(s.x - g.x) > HIT.simX * catchK || Math.abs(s.y - g.y) > HIT.simY * catchK) continue;
      s.taken = true;
      if (s.free) scene.remove(s.mesh); else s.mesh.visible = false;
      if (state === 'play') takeSimit(s);
    }
    if (state === 'play') {
      for (const p of powerups) {
        if (p.taken || Math.abs(p.z - g.z) > HIT.power || Math.abs(p.x - g.x) > HIT.power) continue;
        p.taken = true; scene.remove(p.g);
        pw[p.kind] = dur(p.kind); renderPowers(); run.power++;
        hitStop = 0.05; trauma = Math.min(1, trauma + 0.2);
        sparkle(tmp.set(p.x, p.y, p.z), 40, new THREE.Color(POWER[p.kind].color).getHex(), 7, 0.8, 0.5);
        sfx.power(); vibrate(25);
      }
      const gz0 = g.z + speed * dt; // bu karede martının geçtiği z aralığı: [g.z, gz0]
      const swept = (z, h) => g.z < z + h && gz0 > z - h;
      // kayan teknelerin kutusu bu karenin martı konumuyla: çizilen yelkenle aynı yerde (bir kare geriden gelmesin)
      for (const c of crossers) sailBox(c, sailX(c, g.z), g.y);
      for (const p of pirates) { const x = p.xa + p.side * Math.max(-40, g.z - p.z) * p.k; for (const q of p.os) q.o.x = x + q.off; }
      for (const c of chutes) placeChute(c, g.z, g.y);
      updateMovers(dt, g.z);
      for (const o of obstacles) {
        const dx = Math.abs(g.x - o.x);
        if (g.y < o.top && !o.ghost && dx < o.hw + obsK && swept(o.z, o.hd + obsK)) { crash(o.kind); if (state === 'dead') { crashObs = o; crashHead = gz0 > o.z + o.hd - 0.3; } } // yalnız önden çarpışta (önceki karede engelin önündeydi) geri seker (salon camına yandan değen geri fırlamaz)
        else if (!o.passed && g.z < o.z - o.hd) {
          o.passed = true;
          if (dx >= o.hw + obsK && dx < o.hw + HIT.near * nearK && state === 'play') nearMiss(o.x); // içinden geçene (kalkan/dokunulmazlık) sıyırma bonusu yok
        }
      }
      for (const r of rivals) {
        if (r.hit) continue;
        const rp = r.mesh.position, rel = rp.z - g.z, rel0 = r.rel ?? rel, dxr = Math.abs(rp.x - g.x); r.rel = rel;
        if (!r.passed && rel > 0) { r.passed = true; if (dxr < HIT.rival + 1.1 && dxr >= HIT.rival && state === 'play') nearMiss(rp.x); } // yanından sıyırdın
        if (dxr < HIT.rival && Math.min(rel, rel0) < HIT.rival && Math.max(rel, rel0) > -HIT.rival) {
          if (pw.shield > 0 || invuln > 0 || god) { // kalkanla rakibi savur
            if (pw.shield > 0) crash('rakip martıya');
            r.hit = true; r.spin = rp.x > g.x ? 1 : -1;
            flats.emit(rp, 12, { speed: 5, life: 1.2, size: 0.4, color: [0x6f7682, 0x474d58], gravity: 2, flutter: 4 });
          } else crash('rakip martıya');
        }
      }
      for (const k of kites) if (!k.ghost && Math.abs(k.g.position.x - g.x) < HIT.kiteX && swept(k.z, HIT.kiteZ)) crash('uçurtmaya');
      for (const s of smokes) {
        if (!s.hit && g.z < s.z1 && g.z > s.z0 && Math.abs(g.x - s.x) < s.hw) {
          s.hit = true; if (!perk('mint')) { smokeT = 1.4; sfx.cough(); vibrate(30); } // öksürük ve buğu: kombo bozulmaz (Nane martı öksürmez)
        }
      }
      for (const u of turns) {
        if (!u.entered && g.z < u.z0) { u.entered = true; sfx.whoosh(); trauma = Math.min(1, trauma + 0.12); }
        if (!u.done && g.z < u.z1) { u.done = true; judgeTurn(u); }
      }
      if (comboT > 0) { comboT -= dt * (pw.tea > 0 ? 0.5 : 1); if (comboT <= 0) comboDrop(); } // Çay Molası: dünya %60'a iner, kombo halkası ayrıca yarı hızda boşalır (simitlerle aynı oranda yavaşlayınca fark edilmiyordu)
      if ((cryT -= dt) < 0) { cryT = rand(6, 12); sfx.cry(0.08 + Math.random() * 0.05); }
      for (const k in pw) if (pw[k] > 0) { pw[k] -= k === 'tea' ? dt / teaK : dt; if (pw[k] <= 0) { pw[k] = 0; renderPowers(); } } // çayın kendi süresi gerçek zamanla iner, diğer güçler yavaşlar
      if (pwWait > 0 && !pwLeft() && !pwAhead()) pwWait -= dt;
      if (invuln > 0) invuln -= dt;
      if (smokeT > 0) smokeT -= dt;
      // öğretici
      if (tutT > 0) { tutT -= dt; if (tutT <= 0 || tutMoves >= 3) { tutT = 0; hideTutorial(); } }
      if (lessonOn) lessonTick();
      if ((hintT -= dt) < 0) { hintT = 0.25; hintTick(); }
    }
  }

  // ---- canlılar ----
  for (const r of rivals) {
    const p = r.mesh.position;
    if (r.hit) { p.x += r.spin * 14 * dt; p.y += 6 * dt; r.mesh.rotation.z += r.spin * 12 * dt; continue; }
    const go = g.z - p.z < Math.max(35, speed * 1.4) ? 1 : 0; // martı yaklaşınca harekete geçer: önceden kayıp başka bölgeye (vapur salonuna) girmez
    if (r.kind === 'red') { // dalış: hızlı ve düz, hafif kayar
      p.z = Math.min(p.z + r.dive * dt * go, r.zMax);
      p.x = r.bx + Math.sin(t * 0.9 + r.ph) * 0.5; r.mesh.rotation.z = Math.cos(t * 0.9 + r.ph) * 0.15; r.mesh.rotation.x = 0.18;
      flapGull(r.mesh, t * 16 + r.ph, 1);
    } else if (r.kind === 'blue') { // zikzak: rastgele aralıklarla yeni hedef, sabit hızla keskin dönüş
      p.z = Math.min(p.z + 5 * dt * go, r.zMax);
      if ((r.zt -= dt) <= 0) { r.zt = rand(0.75, 1.3); r.tx = clamp(r.bx + rand(-2, 2), -LANE, LANE); }
      const dx = r.tx - p.x, step = Math.min(Math.abs(dx), 4.5 * dt) * Math.sign(dx);
      p.x += step; r.mesh.rotation.z = damp(r.mesh.rotation.z, -Math.sign(dx) * (Math.abs(dx) > 0.1 ? 0.55 : 0), 10, dt);
      flapGull(r.mesh, t * 13 + r.ph, 1);
    } else {
      p.z = Math.min(p.z + 5 * dt * go, r.zMax); p.x = r.bx + Math.sin(t * 0.9 + r.ph) * r.sw;
      r.mesh.rotation.z = Math.cos(t * 0.9 + r.ph) * 0.3;
      flapGull(r.mesh, t * 11 + r.ph, 0.9);
    }
    p.y = FLY_Y + Math.sin(t * 3 + r.ph) * 0.15;
  }
  for (const k of kites) {
    const kp = k.g.position;
    kp.x = k.bx + Math.sin(t * 1.9 + k.ph) * k.sw;
    kp.y = FLY_Y + 0.2 + Math.sin(t * 2.6 + k.ph) * 0.3;
    k.g.rotation.z = Math.cos(t * 1.9 + k.ph) * 0.4;
    k.g.userData.tail.forEach((b, i) => { b.position.x = Math.sin(t * 5 - i * 0.8) * 0.18 * (i + 1); b.rotation.z = Math.sin(t * 6 - i) * 0.6; });
    // ip denizdeki sabit noktaya bağlı: uçurtma sallanırken alt ucu savrulmaz (eskiden grupla birlikte dönüp havada uçuyordu)
    const ln = k.g.userData.line;
    if (ln) {
      const r = -k.g.rotation.z, c = Math.cos(r), sn = Math.sin(r), ax = k.bx - kp.x, ay = -0.3 - kp.y; // çapa: sallanmanın ortası, su hizası, uçurtmanın 2,6 m önü
      _kd.set(ax * c - ay * sn, ax * sn + ay * c, 2.6).sub(KITE_TIP); const len = _kd.length();
      ln.position.copy(KITE_TIP).addScaledVector(_kd, 0.5); ln.quaternion.setFromUnitVectors(_UP, _kd.divideScalar(len)); ln.scale.y = len / 7;
    }
  }
  for (const p of powerups) {
    p.g.position.y = p.y + Math.sin(t * 3 + p.z) * 0.22;
    p.g.children[0].rotation.y = t * 1.4; p.g.children[0].rotation.x = t * 0.7;
    const s = 1 + Math.sin(t * 6) * 0.05; p.g.scale.setScalar(s);
  }
  for (const p of people) {
    if (Math.abs(p.wz - g.z) > 70) continue;
    if (p.angry > 0) {
      p.angry -= dt;
      p.mesh.position.y = DECK + 0.05 + Math.abs(Math.sin(p.angry * 12)) * 0.35;
      if (p.angry <= 0) { p.mesh.position.y = DECK + 0.05; p.mesh.geometry = p.calmGeo; }
    } else if (p.simit && p.simit.visible) p.simit.position.y = p.sy + Math.sin(t * 3 + p.ph) * 0.06;
  }
  for (const f of ferries) {
    if (f.zFront > g.z + 40 || f.zBack < g.z - 200) continue;
    f.group.rotation.z = Math.sin(t * 0.8 + f.ph) * 0.015;
    for (const [i, fl] of f.flag.entries()) fl.rotation.x = Math.sin(t * 7 + f.ph + i * 1.3) * 0.08;
    for (const c of f.chims) {
      c.t -= dt;
      if (c.t <= 0 && c.z < g.z + 5 && c.z > g.z - 130) {
        if (c.dark) { c.t = 0.09; puff(c.x + rand(-0.3, 0.3), DECK + 4.9, c.z + 0.3, true, rand(2.6, 3.4), -1.25, 1.9, 2.1); }
        else { c.t = 0.28; puff(c.x, DECK + 4.9, c.z, false, 1.6, 1.6, 1.1, 2.4); }
      }
    }
  }
  updateShed(realDt, g.z);
  for (const d of decor) {
    if (d.vz) { if (bridges.some(b => Math.abs(b.z - d.z) < 12)) d.vz = 0; d.z += d.vz * dt; d.mesh.position.z = d.z; } // köprüye gelen gemi demirler (tabliyenin içinden geçmesin)
    d.mesh.position.y = waveAt(d.mesh.position.x, d.z, t) - 0.1; d.mesh.rotation.z = Math.sin(t * 1.7 + d.ph) * (d.calm ? 0.012 : 0.12);
    const crew = d.mesh.userData.crew; // dekor teknelerindekiler martı yaklaşınca zıplar, el sallar
    if (crew && crew.length && Math.abs(d.z - g.z) < 60) for (const c of crew) {
      if (c.sit) { c.m.rotation.z = Math.sin(t * 4 + c.ph) * 0.12; continue; }
      c.m.position.y = c.y + Math.max(0, Math.sin(t * 6.5 + c.ph)) * 0.35; c.m.rotation.z = Math.sin(t * 3 + c.ph) * 0.1;
    }
  }
  animLand(g.z); updateFlocks(dt, g.z); updateMarks(g.z); updateChase(dt, g.z); updateTitleSet(g.z);
  // ufuk gemileri: uca varınca öbür uca geçer, ama yalnız ekranda görünmüyorken (gözün önünde silinip belirmesin)
  _frustum.setFromProjectionMatrix(_m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  tickFar(dt); // Rize ufkunda kalkan uçak
  for (const s of farShips) {
    // yan ufuktaki gemi (döndürülmüş sıra) ön sıraların (z −240, −318) önünde kalır: yalnız z ∈ [FAR_SIDE_Z, FAR_SHIP_W] arasında kayar,
    // ucunda gözden çıkınca arkaya (kameranın gerisine) geçer, görünürken ucunda bekler (eskiden ön sıraların içinden geçiyordu: gemiler iç içe)
    const k = s.parent !== far ? -Math.sin(s.parent.rotation.y) : 0; // dünya z = k · yerel x
    const lo = k ? Math.min(FAR_SIDE_Z / k, FAR_SHIP_W / k) : -FAR_SHIP_W, hi = k ? Math.max(FAR_SIDE_Z / k, FAR_SHIP_W / k) : FAR_SHIP_W, span = hi - lo;
    s.position.x += s.userData.v * dt;
    if (s.position.x > hi || s.position.x < lo) {
      const dir = s.position.x > hi ? -1 : 1, x0 = s.position.x;
      if (!_frustum.intersectsObject(s)) { s.position.x += dir * span; s.updateMatrixWorld(); if (_frustum.intersectsObject(s)) s.position.x = x0; }
      if (k && s.position.x === x0) s.position.x = dir < 0 ? hi : lo; // yan gemi görünürken ucunda durur
    }
  }
  updatePirates(g.z, dt); updateSteam(dt); updateHorses(g.z, dt); updateHamsi(dt, g.z); updateHoron(g.z); updateFalls(dt, g.z); updateRegattas(g.z); updateFlamingos(dt, g.z); updateChutes(g.z); updateSutun(dt, g.z); updateFiskiye(dt, g.z); updateLav(dt, g.z); updateGrotta(dt, g.z); updateFener(dt, g.z); updateEg(dt, g.z); updateTurtles(dt, g.z); updateGliders(g.z); updateBees(dt, g.z);
  for (const c of crossers) { // martı geldiğinde xa'da olacak şekilde yandan kayar
    const cx = sailX(c, g.z);
    c.mesh.position.set(cx, waveAt(cx + c.side * SAIL_OFF, c.z, t) - 0.1, c.z); sailBox(c, cx, g.y); c.mesh.rotation.x = Math.sin(t * 1.3 + c.ph) * 0.06;
  }
  for (const b of bins) { // martı yaklaşınca kapak fırlar, kırık simit tam önüne zıplar
    const s = b.s, bn = s.bin;
    if (bn.u < 0) { if (g.z - b.z < speed * 0.55 && (state === 'play' || state === 'title')) { bn.u = 0; s.mesh.visible = true; sfx.click(); sparkle(tmp2.set(s.x, s.y + 0.3, s.z), 10, 0xffe7a8, 3, 0.5); } continue; }
    if (bn.u > 1.6) continue;
    bn.u += dt / 0.5;
    const k = Math.min(1, bn.u);
    b.lid.position.y = b.ly + Math.sin(Math.min(1, bn.u * 1.4) * Math.PI) * 1.2; b.lid.rotation.x = Math.min(1, bn.u) * 2.2;
    if (!s.taken && !s.pulled) { s.y = bn.y0 + (FLY_Y - bn.y0) * (1 - (1 - k) * (1 - k)); s.mesh.position.y = s.y; s.mesh.rotation.x += dt * 9; }
  }
  for (const c of cats) { // kasadaki kedi: martı yakından geçerse tıslar, sıçrar
    if (c.jump > 0) { c.jump -= dt; c.mesh.position.y = DECK + 1.06 + Math.sin((1 - c.jump / 0.5) * Math.PI) * 0.5; }
    if (c.done || state !== 'play' || Math.abs(g.z - c.z) > 2.5 || Math.abs(g.x - c.x) > 3) continue;
    c.done = true; c.jump = 0.5;
    sfx.click();
  }
  for (const b of bridges) {
    for (const l of b.lines) {
      const r = Math.sin(t * 1.1 + l.ph) * 0.009 + Math.sin(t * 2.3 + l.ph * 2) * 0.004; // misina rüzgârda hafif salınır
      l.line.rotation.z = r; l.o.x = l.x + r * (l.line.position.y - FLY_Y); // ip tepeden sarkar: alt ucu +r yönüne kayar
      if (l.bob) l.bob.position.set(l.x + r * l.line.position.y, waveAt(l.x, b.z + l.line.position.z, t) - 0.08, l.line.position.z);
    }
    if (!b.done && state === 'play' && g.z < b.z - 6) {
      b.done = true; run.bridge++;
      const gain = 30 * mult(); points += gain;
      sfx.power(); vibrate(20);
      sparkle(tmp2.set(g.x, g.y + 0.5, g.z), 16, 0xffe7a8, 4, 0.6);
    }
  }
  for (const f of dolphins) {
    const x0 = f.ax - f.dir * f.w / 2, H = FLY_Y - 1.45;
    if (f.u < 0) { // atlamadan önce: sırt yüzgeci suyu yararak kalkış noktasında oyalanır
      const x = x0 - f.dir * (0.6 + Math.sin(t * 0.9 + f.ph) * 0.5);
      f.mesh.position.set(x, waveAt(x, f.z, t) - 0.6, f.z); f.mesh.rotation.z = Math.sin(t * 2 + f.ph) * 0.05;
      if (g.z - f.z < speed * (f.T * 0.5 + f.lag) && (state === 'play' || state === 'title')) { f.u = 0; splash(x0, f.z, 8); }
      continue;
    }
    if (f.u > 1.4) continue;
    const u = (f.u += dt / f.T), x = x0 + f.dir * f.w * u, y = -0.6 + (H + 0.6) * 4 * u * (1 - u);
    f.mesh.position.set(x, y, f.z);
    f.mesh.rotation.z = Math.atan((H + 0.6) * 4 * (1 - 2 * u) / f.w) * 0.85;
    if (u > 1 && u - dt / f.T <= 1) splash(x, f.z, 12);
    if (u > 1.4) f.mesh.visible = false;
    // üstünden geçiş: martı yunusun hizasını bu karede geçtiyse (kare atlasa da kaçmaz) ya da hizasındaysa, yunus havadaysa ve yanda yakınsa sayılır.
    // Eskiden yalnız tepe anında ±1.4 m'lik dar pencere vardı: gerçekten üstünden geçen çoğu zaman sayılmıyordu
    const rz = g.z - f.z, crossed = f.rz > 0 && rz <= 0; f.rz = rz;
    if (!f.got && state === 'play' && u > 0.12 && u < 0.88 && Math.abs(g.x - x) < 2.4 && (crossed || Math.abs(rz) < 1.4)) { f.got = true; dolphinBonus(f); }
  }
  for (const f of fishes) {
    const x0 = f.ax - f.dir * f.w / 2, H = f.H || FLY_Y + 0.45, hm = !!f.hamsi;
    if (f.u < 0) { // sıçramadan önce: su yüzünde arada bir çırpınır (küçük sıçrantılar yerini belli eder). Hamsi martıya süzülmez: sürü yerinde kaynar
      if (!hm && f.z < g.z + 5 && f.z > g.z - 110 && state === 'play') f.ax = damp(f.ax, clamp(g.x, -LANE + 1.2, LANE - 1.2), 1.4, dt); // su altında martıya doğru süzülür: yolunu bozmayan yakalar
      if ((f.splT -= dt) <= 0) { f.splT = hm ? rand(0.6, 1.4) : rand(0.3, 0.6); if (f.z < g.z + 5 && f.z > g.z - 110 && !(hm && f.hamsi.tako)) splash(x0 + rand(-0.5, 0.5), f.z, hm ? 2 : 4); }
      if (g.z - f.z < speed * (f.T * 0.5 + f.lag) && (state === 'play' || state === 'title')) { f.u = 0; f.mesh.visible = true; if (!(hm && f.hamsi.tako)) splash(x0, f.z, hm ? 4 : 10); }
      continue;
    }
    if (f.u > 1.3) continue;
    const u = (f.u += dt / f.T), x = x0 + f.dir * f.w * u, y = -0.5 + (H + 0.5) * 4 * u * (1 - u);
    f.mesh.position.set(x, y, f.z);
    f.mesh.rotation.set(f.spin ? f.mesh.rotation.x + f.spin * dt * 18 : 0, f.dir > 0 ? 0 : Math.PI, Math.atan((H + 0.5) * 4 * (1 - 2 * u) / f.w) * 0.9 + Math.sin(t * 30) * 0.12);
    if (u > 1 && u - dt / f.T <= 1) splash(x, f.z, hm ? 3 : 8);
    if (u > 1.3) f.mesh.visible = false;
    if (hm) { // hamsi: dar pencere, değen yakalar (kaymaz)
      if (!f.done && state === 'play' && u > 0.12 && u < 0.88 && Math.abs(g.x - x) < 0.9 && Math.abs(g.z - f.z) < 1.1 && Math.abs(g.y - y) < 1.4) { f.done = true; hamsiCatch(f); }
      continue;
    }
    if (!f.done && state === 'play' && u > 0.2 && u < 0.8 && Math.abs(g.x - x) < 1.7 && Math.abs(g.z - f.z) < 2 && Math.abs(g.y - y) < 1.8) {
      f.done = true;
      if (!fishRun && dist >= FISH_MIN_M && fishToday() < FISH_DAY && Math.random() < fishCatch * fishK()) catchFish(f); else slipFish(f); // ikinci kilit: erken ya da kotası dolmuşken asla yakalanmaz
    }
  }
  if (MOBILE) for (const s of simits) { const far = g.z - s.z > SIMIT_VIEW; if (far && s.mesh.visible) { s.mesh.visible = false; s.culled = true; } else if (!far && s.culled) { s.mesh.visible = true; s.culled = false; } }
  if (state === 'play') xmTick(g.z);
  for (const s of simits) if (s.free && !s.taken && !s.pulled && s.mesh.visible) { if (!s.th) s.mesh.rotation.y = t * 2.4 + s.z; if (s.gold && Math.random() < dt * 8) sparkle(s.mesh.position, 1, 0xffe08a, 1, 0.6, 0.4); }
  glintTick(dt, simits, gull.position.z);
  tickShipLights(dt, scene, camera, renderer, weather, gull.position.z);
  trailTick(dt, state === 'play', 1 + comboTier(), comboT / comboT0());
  updateFx(dt);

  // ---- kalkan / sis ----
  shieldOrb.visible = pw.shield > 0;
  if (shieldOrb.visible) { shieldOrb.rotation.y = t * 1.5; shieldOrb.scale.setScalar(1 + Math.sin(t * 8) * 0.04); }
  gull.visible = !(invuln > 0 && pw.shield <= 0 && (invuln * 4) % 1 > 0.7); // after a broken shield: an even, slow blink (a fast one looked like a broken screen on slow phones)
  ui.vignette.style.opacity = smokeT > 0 ? Math.min(1, smokeT) : 0;

  // ---- gölge (blob), ışık ----
  const onDeck = deckUnder(g.x, g.z);
  const road = zoneAt(g.z), gy = onDeck ? DECK + 0.08 : road ? floorAt(g.x, g.z) : waveAt(g.x, g.z, t) + 0.2; // uzun yolculukta yolun üstüne düşer (dalgaya göre konunca yolun altında kalıyordu)
  blob.position.set(g.x, gy, g.z);
  blob.scale.setScalar(clamp(1.2 - (g.y - gy) * 0.07, 0.4, 1.1));
  blob.visible = state !== 'over' && showcase < 0.5 && !((onDeck || road) && renderer.shadowMap.enabled);
  placeSun(g.x, g.z);

  // ---- kamera: yumuşak takip + sarsıntı ----
  const land = camera.aspect > 1;
  const back = land ? 11 : 13.5, up = land ? 4.2 : 5.4; // martının arkasında, yukarısında
  const followZ = state === 'dead' || state === 'over' ? camera.position.z - back : g.z;
  let cx = g.x * 0.85 - lean * 1.3, cy = FLY_Y + up + fallsLift * 0.45, cz = followZ + back;
  // kamera direğin/yelkenin içinden geçmesin: martının önündeki ve kamerayla martı arasındaki yüksek engellerin üstüne çıkar
  // dikey ekranda kamera 1,2 m daha yüksekte durur: aynı payı ekle ki direkte telefonda da masaüstündeki kadar yükselip insin (eskiden 0,25 m kalıyordu)
  const clr = 1.3 + (up - 4.2);
  for (const o of obstacles) if (o.top < 30 && o.kind !== 'truvaya' && o.kind !== 'yengece' && o.kind !== 'buz heykeline' && o.kind !== 'taş köprüye' && o.kind !== 'su kemerine' && o.kind !== 'fıskiyeye' && o.top + clr > cy && o.z > followZ - 14 && o.z < camera.position.z + 2.5 && Math.abs(o.x - camera.position.x) < o.hw + 2.6) cy = o.top + clr;
  // Truva Atı: bacak kutularının üstüne çıkmak kamerayı atın gövdesine sokar; at yaklaşınca kamera karnın epey altına iner, bakış yataylaşır
  let hT = 0; for (const h of horses) if (!h.vapur && !h.kale && h.z - camera.position.z > -42 && h.z - camera.position.z < 6) hT = 1;
  if (grottos.some(q => camera.position.z < q.z0 + 30 && camera.position.z > q.z1 - 4)) hT = 1; // Mavi Mağarada kamera kubbenin altına iner
  truvaCam = damp(truvaCam, hT, 4, realDt);
  cy += (Math.min(cy, FLY_Y + 3) - cy) * truvaCam;
  showcase = damp(showcase, state === 'title' && !dressing ? 1 : 0, state === 'title' ? 4 : 1.6, realDt);
  if (dressing) { cx = g.x + (land ? 1.6 : 1.6); cy = FLY_Y + (land ? 1.9 : 1.5); cz = g.z - (land ? 6.8 : 5.2); } // kostüm paneli: önden yakın çekim
  else if (showcase > 0.001) {
    // oyun kamerasının martıya göre açısından vitrin açısına yay çizerek geç: kamera martının içinden geçmez
    const a0 = Math.atan2(cx - g.x, cz - g.z), r0 = Math.hypot(cx - g.x, cz - g.z);
    const a1 = (titleCamA = TITLE_A + Math.sin(t * 0.23) * 0.35 + Math.sin(t * 0.61 + 1) * 0.12), r1 = land ? 7.5 : 9.5;
    const k = showcase * showcase * (3 - 2 * showcase), a = a0 + (a1 - a0) * k, r = r0 + (r1 - r0) * k;
    cx = g.x + Math.sin(a) * r; cz = g.z + Math.cos(a) * r; cy = cy + (FLY_Y + (land ? 0.55 : 0.9) - cy) * k; // göz hizası: ufuk ve şehir martının arkasına düşer
  }
  camera.position.x = damp(camera.position.x, cx, 5, realDt);
  camera.position.y = damp(camera.position.y, cy, 5, realDt);
  camera.position.z = damp(camera.position.z, cz, showcase > 0.001 ? 8 : 12, realDt);
  if (dressing) camera.lookAt(g.x - (land ? 2.6 : 0), g.y - (land ? 0.1 : 1.6), g.z); // yatayda martı solda, panel sağda
  else if (showcase > 0.001) {
    const k = showcase * showcase * (3 - 2 * showcase);
    camera.lookAt(g.x * 0.92 + lean * 2.6 + (g.x - g.x * 0.92 - lean * 2.6) * k, FLY_Y - (land ? 0.2 : 0.6) + (g.y + (land ? 0.05 : 0.6) - FLY_Y + (land ? 0.2 : 0.6)) * k, followZ - 12 + (g.z + 12 - followZ) * k);
  }
  else camera.lookAt(g.x * 0.92 + lean * 2.6, FLY_Y - (land ? 0.2 : 0.6) + truvaCam * 1.4, followZ - 12); // virajın içine bak
  if (state !== 'dead' && state !== 'over') camera.rotation.z += gull.rotation.z * 0.06 - lean * 0.13; // ölünce kamera takla atan martıyla yalpalamaz
  trauma = Math.max(0, trauma - realDt * 1.6);
  if (trauma > 0) {
    const s = trauma * trauma, tt = performance.now() * 0.001;
    camera.position.x += Math.sin(tt * 47.3) * 0.5 * s; camera.position.y += Math.sin(tt * 53.1 + 1) * 0.4 * s;
    camera.rotation.z += Math.sin(tt * 39.7 + 2) * 0.05 * s;
  }
  const fovBase = (land ? 56 : 68) - showcase * (land ? 10 : 14);
  const boost = pw.magnet > 0 || pw.double > 0 ? 2 : 0;
  camera.fov = damp(camera.fov, fovBase + (speed - 15) * 0.42 + boost + slingV * 0.7, 3, realDt);
  camera.updateProjectionMatrix();
  sky.position.copy(camera.position);
  // önümüzdeki en fazla iki viraj çizimde yay olarak bükülür; ufuk, güneş ve siluet yönle döner
  bendOn = damp(bendOn, dressing ? 0 : 1 - showcase, 2, realDt);
  _ahead[0] = _ahead[1] = undefined; for (let i = 0, n = 0; i < turns.length && n < 2; i++) if (turns[i].z1 < g.z) _ahead[n++] = turns[i]; // filter değil: her kare yeni dizi açmasın
  const ahead = _ahead, wD = Math.max(4, camera.position.z - g.z);
  for (let i = 0; i < 2; i++) {
    const B = i ? BEND2 : BEND, u = ahead[i];
    if (u) B.value.set(u.k * bendOn, Math.max(0, g.z - u.z0), g.z - u.z1, wD); else B.value.set(0, 1e4, 1e4, wD);
  }
  // bükme çerçevesi: kameranın bütün dönüşü çıkarılır (dünya eksenleri), yanal başlangıç şeridin ortası (scene.js LEVEL, BEND2.w)
  LEVEL.value.setFromMatrix4(_m4.makeRotationFromQuaternion(camera.quaternion)); BEND2.value.w = camera.position.x;
  RIVAL_POP.value += ((weather === 'rain' || weather === 'fog' || weather === 'snow' ? 1 : 0) - RIVAL_POP.value) * Math.min(1, realDt * 1.5); setKiteGlow(RIVAL_POP.value); // yağmurda rakip martı ve uçurtma seçilsin (models.js)
  far.position.set(camera.position.x * 0.9, 0, camera.position.z);
  far.rotation.y = heading * bendOn;
  setHeading(heading * bendOn);
  const sign = state === 'play' && ahead[0] && !ahead[0].entered && ahead[0].z0 > g.z - 70 ? ahead[0].dir : 0;
  if (sign !== shownSign) { shownSign = sign; $('turnSign').classList.toggle('on', !!sign); $('turnSign').classList.toggle('left', sign < 0); }
  updateWater(t, camera.position.x, camera.position.z);
  updateWeatherFx(dt, t, camera.position.x, camera.position.z, wind);
  updateSpeedLines(dt, g.x, g.y, g.z, speed, state === 'play' ? (speed - 20) / 12 + (pw.double > 0 ? 0.4 : 0) + slingV / 4 + Math.max(0, tempoK - 1) * 7 : 0);

  // ---- ses, arayüz ----
  audio.tick();
  audio.setSpeed((speed - 15) / 19);
  if (state === 'play') checkMissions();
  if (state === 'play' && (hudDue || total() !== shownScore)) {
    hudT = 0; if (MOBILE && ++hudN % 3 === 0) $('tripGull').classList.toggle('dn');
    updateHud();
    const m = mult();
    const on = combo >= 2;
    ui.combo.classList.toggle('on', on);
    if (on) {
      const ring = Math.round(50 - (comboT / comboT0()) * 50) * 2; if (ring !== shownRing) { shownRing = ring; ui.comboRing.style.strokeDashoffset = ring; } // 50 adım
      if (m !== shownMult) { ui.mult.textContent = `x${1 + comboTier()}`; if (m > shownMult && m > 1) bump(ui.combo, 'bump'); shownMult = m; }
    } else if (shownMult !== 0) { shownMult = 0; }
    tickPowers();
  }

  tickEyeGlow();
  if (dressing) podDraw(realDt); // kostüm podyumu: dünya yerine
  else if (mapping) mapFrame(realDt); // dünya haritası
  else if (recS.on) recDraw(realDt); // maç sonu rekor ekranı
  else { if (podWarm) warmPodStep(); else if (mapWarm) warmMapStep(t); tickLamps(realDt, camera, weather, gull.position); parkFar(); syncBatches(scene, camera); renderer.render(scene, camera); } // simitler: tek InstancedMesh (models.js)
  if (firstFrame) { firstFrame = false; const l = $('loader'); l.classList.add('done'); setTimeout(() => l.remove(), 700); setTimeout(() => checkPool(renderer), 1500); warmPeople(); }
}

function angry(p) {
  if (!p) return;
  p.angry = 1.6;
  if (!p.feeder) p.mesh.geometry = p.angryGeo(); // ikramcı kızmaz, sevinçten zıplar
}
// simidi kapılan yolcu tipine göre laf eder (amca, dede, teyze, abla, genç, çocuk); ikramcı sevinir.
// Söz torbası: bir uçuşta aynı söz iki kez çıkmaz; tipin sözleri biterse ortak havuzdan gelir (ikinci şans aynı uçuştur)
const CHEERS = ["Afiyet olsun!", "Al bakalım!", "Hadi gel!", "Ye ye, gürbüz ol!", "Sana sakladım!", "Bravo martı!", "Tam isabet!", "Bir tane daha var!", "Paylaşmak güzeldir!", "Sıcak sıcak!", "Martıma kurban olurum!", "Yakaladı!", "Kap bakalım!", "Bol susamlısından!", "Hoş geldin martı!"];
const SHOUTS = {
  amca: ["Oha ulen!", "Ulennn!", "Hoop hemşerim!", "Bırak onu ulen!", "Simidim gitti ya!", "Martıya bak martıya!", "Yuh artık!", "Allah Allah!", "Çayın yanına neyle yicem?", "Ulen martı!", "Bu martı sabıkalı!", "Yirmi beş liraya aldım onu!", "Zabıta çağırırım ha!", "Martı değil korsan bu!", "Gel buraya gel!", "Hanım, simidi kaptırdım!", "Kaşarlı simitti o!", "Bu vapurda huzur yok!"],
  dede: ["Ahhh simidim…", "Evlat, o benim!", "Hey gidi günler…", "Bizim zamanımızda martılar böyle değildi!", "Gözlüğüm nerde?", "Vay terbiyesiz!", "Bastonla kovarım ha!", "Hayırsız martı!", "Dişlerim takılıydı ona!", "Altmış yıldır bu vapura binerim!", "Gençliğimde ben de böyleydim…", "Kuş beyinli!", "Hanım bunu duymasın…", "Ne oldu, ne oldu?"],
  teyze: ["Ay simidim!", "Aaa! Martıya bak!", "Ay kalbim!", "Vay hınzır!", "Ayol!", "Torunumun simidiydi o!", "Kış kış!", "Ay yüreğim ağzıma geldi!", "Ay, tansiyonum çıktı!", "Çantama da gözü var bunun!", "Ay kuzum, aç mıydın?", "Bu martının annesi yok mu?", "Ay, rujum bulaştı mı?", "Elimden aldı, gördünüz mü?", "Maşallah, ne çevik!"],
  abla: ["Yaaa!", "Videoya çekecektim!", "Bu ne hız?", "Aşk olsun!", "İnanamıyorum!", "Hikâyeye atıyorum bunu!", "Diyetteydim zaten…", "Tırnaklarım!", "Fotoğraf çekiyordum!", "Ciddi misin şu an?", "Story kaçtı!", "Ayy, kanatları değdi!", "Bu martı benden hızlı!"],
  genc: ["Kanka simidim!", "Efsane martı!", "Bro?!", "Çakal martı!", "Ahahah gördün mü?", "Oha!", "Efsane!", "Kanka ne oldu az önce?", "Turbo martı!", "Bunu kimse görmedi değil mi?", "Speedrun mı atıyorsun?", "Tamam, sen kazandın.", "Martı da mı spor yapıyor?", "GG martı, GG."],
  cocuk: ["Annee martı!", "Bir daha yap!", "Martı abi bana da!", "Yaşasın martı!", "Ahaha!", "Ahahaha!", "Martı simidimi yedi!", "Babaa, bir simit daha!", "Martıyı eve götürelim!", "Ben de uçmak istiyorum!", "Adı ne bunun?", "Bir daha gel!"],
  genel: ["Simidim!", "Hoop!", "Yaa!", "Martıya bak!", "Bırak onu!", "Ah simidim…", "Hah, oh olsun!", "Bizimkini de alma ha!", "Tövbe tövbe…", "Martılar azdı!", "Aman simidini sakla!", "Ay gördün mü?", "Çektin mi onu?", "Hayırdır?", "Kaptan, martı var!", "Herkes simidine sahip çıksın!", "Bu kaçıncı?", "Simit hırsızı!", "Bu martı her gün burada!", "Martıya simit verilmez!", "Kim yaptı bunu?", "Susamlar uçuştu!", "Bir simit de bana!", "Gözümün önünde!", "Ne biçim martı bu?", "Martı da acıkır tabii.", "Simitçi, bir tane daha!", "Tutun şunu!"],
};
// yöresel ağız (yalnız Türkçede): o şehrin yolcuları sözlerinin çoğunu kendi şivesiyle söyler. Kısa (en çok 18 harf): uçarken bir bakışta okunsun
const AGIZ = {
  istanbul: ["Abi napıyosun!", "Yok artık lan!", "Hacı simidim!", "Kanka gördün mü?", "Ayıp ama!", "Vay arkadaş!", "Abi bırak onu!", "Hoop, yavaş!", "Olur mu böyle?", "Ya sabır!"],
  antalya: ["Ula napıyon!", "Hee gardaş!", "Gız bu ne?", "Ne edeyon la?", "Abo, simidim!", "Bakkele la!", "Hele hele!", "Gardaşım dur!", "Uyy, gitti!", "Napcan la?"],
  canakkale: ["Bre martı!", "Ne yapıyon be!", "Ula bre!", "Bre gidi!", "Aman be!", "Hadi be!", "Bre yapma!", "Simidim gitti be!", "Ne biçim iş bu?", "Bre şaşkın!"],
  samsun: ["Ula ne yapaysun!", "Uşağum dur!", "Hade ula!", "Ne oldi ha?", "Ula gel ha!", "Gidi martı!", "Uy uy uy!", "Ha bu ne la?", "Simidum gitti!", "Hayda bre!"],
  izmir: ["Naber la!", "Gız ne yaptın!", "Hee la!", "Gevreğim gitti la!", "Gız martıya bak!", "La bırak onu!", "Abo, uçtu gitti!", "Hacı bu ne la?", "Ne gevrekti ha!", "Çüş la!", "Gız gözüm kaldı!"],
  mugla: ["Gine mi sen!", "Gız ne yapan!", "Hee ya!", "Napan sen la?", "Öyle mi deyon?", "Bakan mı la?", "Etme eyleme!", "Hindi naapcan?", "Abo, simidim!", "Gelemen mi la?", "Ay gızım!"],
  trabzon: ["Ula ne yaptun!", "Uşağum!", "Ha bu ne martu!", "Simidumi aldi!", "Ula durasun!", "Hayde bakayum!", "Gel buraya ula!", "Ne yapaysun?", "Uy uşağum uy!", "Haçan oldi bu?", "Ula bu martu!"],
  rize: ["Ula çayumu da!", "Uşağum dur!", "Ha bu martiya!", "Simidumi aldun!", "Uy anam uy!", "Ne yapaysun ha?", "Çaya bandum ama!", "Ula gel buraya!", "Hayde ula!", "Ah benum simidum!", "Demlenmişti ha!"],
  mersin: ["Abo!", "Hacı napıyon?", "Gardaş simidim!", "Yeğen dur!", "Ula gardaş!", "Bak bak bak!", "Abo bu ne hız!", "Napıyon la?", "Cıvık martı!", "Gız gardaşım!"],
};
// Japonya: yolcular her dilde çoğunlukla Japonca konuşur (okunuşu + Japoncası; çeviri yok, Japonya'da olduğun belli olsun)
const JP_SHOUTS = ['Dame! だめ!', 'Kora! こら!', 'Ee?! ええ?!', 'Uso! うそ!', 'Yamete! やめて!', 'Nani?! 何?!', 'Mō! もう!', 'Sugoi! すごい!', 'Abunai! 危ない!', 'Ore no! 俺の!', 'Hayai! 速い!'];
const JP_CHEERS = ['Arigatō! ありがとう', 'Dōzo! どうぞ', 'Oishii? おいしい?', 'Kawaii! かわいい', 'Ganbatte! 頑張って', 'Yatta! やった!', 'Sugoi! すごい!'];
const jpCity = () => !!(city && city.country === 'jp');
// İtalya: yolcular çoğunlukla İtalyanca bağırır (çeviri yok, İtalya'da olduğun belli olsun)
const IT_SHOUTS = ['Mamma mia!', 'Attenzione!', 'Ehi! Fermo!', 'Ma dai!', 'Il mio pane!', 'Basta!', 'Aiuto!', 'Che fai?!', 'Ladro!', 'Madonna!'];
const IT_CHEERS = ['Grazie!', 'Bravo!', 'Prego!', 'Buono?', 'Bellissimo!', 'Mangia!', 'Ciao!'];
const itCity = () => !!(city && city.country === 'it');
const EG_SHOUTS = ['Yalla!', 'Ya salam!', 'Eh da?!', 'La la la!', 'Ya habibi!', 'Stanna!', 'Mish mumkin!', 'Khalas!', 'Ya rayyis!', 'Harami!', 'Ta\'ala hena!'];
const EG_CHEERS = ['Shukran!', 'Ahlan!', 'Habibi!', 'Helw awi!', 'Tamam!', 'Bravo aleyk!', 'Yalla yalla!'];
const BR_SHOUTS = ['Ei, gaivota!', 'Que isso!', 'Nossa!', 'Meu pão!', 'Sai daí!', 'Ladrona!', 'Caramba!', 'Volta aqui!', 'Opa!', 'Oxente!', 'Pega ela!'];
const BR_CHEERS = ['Valeu!', 'Boa!', 'Que linda!', 'Olé!', 'Show!', 'Vai, vai!', 'Golaço!'];
const US_SHOUTS = ['Hey, seagull!', 'My bagel!', 'Oh, come on!', 'Are you kidding me?', 'Get back here!', 'No way!', 'Unbelievable!', 'That was mine!', 'Whoa!', 'Stop that bird!', 'Seriously?'];
const US_CHEERS = ['Awesome!', 'Nice one!', 'Let’s go!', 'Way to go!', 'So cool!', 'Yeah!', 'Good job!'];
const FR_SHOUTS = ['Hé, la mouette !', 'Mon croissant !', 'Oh là là !', 'Mais non !', 'Reviens ici !', 'C’est à moi !', 'Incroyable !', 'Zut alors !', 'Arrêtez-la !', 'Quelle audace !', 'Sérieux ?'];
const FR_CHEERS = ['Bravo !', 'Magnifique !', 'Super !', 'Allez !', 'Génial !', 'Formidable !', 'Bien joué !'];
const GB_SHOUTS = ['Oi!', 'Blimey!', 'Cheeky bird!', 'I say!', 'My crumpet!', 'Good heavens!', 'Come back here!', 'How rude!', 'Not my scone!', 'Bloomin’ gull!', 'Mind your beak!'];
const GB_CHEERS = ['Brilliant!', 'Lovely!', 'Smashing!', 'Well done!', 'Splendid!', 'Good show!', 'Cheers!'];
const ES_SHOUTS = ['¡Oye!', '¡Mi churro!', '¡Madre mía!', '¡Vuelve aquí!', '¡Qué cara!', '¡Es mío!', '¡Caramba!', '¡Anda ya!', '¡Increíble!', '¡Ladrona!'];
const ES_CHEERS = ['¡Olé!', '¡Bravo!', '¡Genial!', '¡Vamos!', '¡Qué bien!', '¡Fantástico!', '¡Guapa!'];
const DE_SHOUTS = ['Hey!', 'Mein Brötchen!', 'Komm zurück!', 'Das ist meins!', 'Ach du meine Güte!', 'So frech!', 'Na warte!', 'Unglaublich!', 'Mein Lebkuchen!', 'Moin!'];
const DE_CHEERS = ['Super!', 'Wunderbar!', 'Toll!', 'Weiter so!', 'Klasse!', 'Bravo!', 'Moin moin!'];
const deCity = () => !!(city && city.country === 'de');
const esCity = () => !!(city && city.country === 'es');
const gbCity = () => !!(city && city.country === 'gb');
const frCity = () => !!(city && city.country === 'fr');
const usCity = () => !!(city && city.country === 'us');
const brCity = () => !!(city && city.country === 'br');
const egCity = () => !!(city && city.country === 'eg');
const agiz = () => (jpCity() && Math.random() < 0.65 ? JP_SHOUTS : itCity() && Math.random() < 0.65 ? IT_SHOUTS : egCity() && Math.random() < 0.65 ? EG_SHOUTS : brCity() && Math.random() < 0.65 ? BR_SHOUTS : usCity() && Math.random() < 0.65 ? US_SHOUTS : frCity() && Math.random() < 0.65 ? FR_SHOUTS : gbCity() && Math.random() < 0.65 ? GB_SHOUTS : esCity() && Math.random() < 0.65 ? ES_SHOUTS : deCity() && Math.random() < 0.65 ? DE_SHOUTS : window.I18N.lang === 'tr' && AGIZ[city.id] && Math.random() < 0.6 ? AGIZ[city.id] : null);
const cityLines = (c, sh) => (c.country === 'jp' ? (sh ? JP_SHOUTS : JP_CHEERS) : c.country === 'it' ? (sh ? IT_SHOUTS : IT_CHEERS) : c.country === 'eg' ? (sh ? EG_SHOUTS : EG_CHEERS) : c.country === 'br' ? (sh ? BR_SHOUTS : BR_CHEERS) : c.country === 'us' ? (sh ? US_SHOUTS : US_CHEERS) : c.country === 'fr' ? (sh ? FR_SHOUTS : FR_CHEERS) : c.country === 'gb' ? (sh ? GB_SHOUTS : GB_CHEERS) : c.country === 'es' ? (sh ? ES_SHOUTS : ES_CHEERS) : c.country === 'de' ? (sh ? DE_SHOUTS : DE_CHEERS) : (sh && window.I18N.lang === 'tr' && AGIZ[c.id]) || (sh ? SHOUTS.genel : CHEERS).map(s => tr(s))); // önceden ölçülecek sözler
const saidRun = new Set();
// İzmir'de simide gevrek denir: Türkçede yolcular "Gevreğim gitti!" der (ekler uyar: simidim → gevreğim, simitçi → gevrekçi). Antalya simit kalır
const talk = s => (city.id === 'izmir' && window.I18N.lang === 'tr' ? s.replace(/simid/g, 'gevreğ').replace(/Simid/g, 'Gevreğ').replace(/simit/g, 'gevrek').replace(/Simit/g, 'Gevrek') : s);
function line(list) {
  const fresh = list.filter(s => s.length <= 18 && !saidRun.has(s)); // kısa sözler: uçarken bir bakışta okunsun
  if (!fresh.length) return '';
  const s = pick(fresh); saidRun.add(s); return s;
}
// vapur sırası art arda soyulur: tek kilit (1,4 sn) lafların çoğunu yutuyordu (41 çalmada 11 balon). Kilit taraf başına;
// iki taraf birbirini beklemez; aynı taraftaki yeni laf eskisinin yerine geçer (üst üste binmez), okunacak kadar ara kalır
const shoutT = { '-1': -1e9, '1': -1e9 }, shoutEl = {};
let shoutAny = -1e9;
function shout(p, s, cheer) {
  const now = performance.now(), side = Math.sign(s.x - gull.position.x) || (gull.position.x > 0 ? -1 : 1); // konuşanın tarafı
  if (now - shoutT[side] < 1400 || now - shoutAny < 700) return; // seyrek: ekran laf balonuyla dolmasın // yolu kapatmıyor (şerit dışında): sık çıkabilir
  const ag = cheer ? null : agiz(), say = cheer ? (jpCity() && Math.random() < 0.65 && line(JP_CHEERS)) || (itCity() && Math.random() < 0.65 && line(IT_CHEERS)) || (egCity() && Math.random() < 0.65 && line(EG_CHEERS)) || (brCity() && Math.random() < 0.65 && line(BR_CHEERS)) || (usCity() && Math.random() < 0.65 && line(US_CHEERS)) || (frCity() && Math.random() < 0.65 && line(FR_CHEERS)) || (gbCity() && Math.random() < 0.65 && line(GB_CHEERS)) || (esCity() && Math.random() < 0.65 && line(ES_CHEERS)) || (deCity() && Math.random() < 0.65 && line(DE_CHEERS)) || line(CHEERS) || line(SHOUTS.genel) : (ag && line(ag)) || line(SHOUTS[p.kind] || SHOUTS.amca) || line(SHOUTS.genel);
  if (!say) return; // bu uçuşta söylenecek söz kalmadı
  shoutT[side] = shoutAny = now;
  if (shoutEl[side]) shoutEl[side].remove();
  shoutEl[side] = popText(JP_SHOUTS.includes(say) || JP_CHEERS.includes(say) ? say : talk(tr(say)), tmp2.set(s.x, s.y + 1.3, s.z), cheer ? 'shout cheer' : 'shout', { p: tmp.set(side * (LANE + 0.4), gull.position.y + 1.6, gull.position.z - 3), side }); // şerit sınırının hemen dışı, martının biraz önü ve üstü
}
// kapılan simit, martının ekrandaki yerinden HUD'daki simit sayacına uçar (seyrekleştirilmiş: telefonda DOM yükü olmasın)
const coinV = new THREE.Vector3(), _ahead = [];
let coinT = 0;
const coinRect = {}; addEventListener('resize', () => { for (const k in coinRect) delete coinRect[k]; });
function coinFly(gold, sel = '.sub .ico', icon = 'i-simit') {
  const now = performance.now(), ico = () => document.querySelector(sel);
  if (!gold && icon === 'i-simit' && now - coinT < 140) return;
  if (icon === 'i-simit') coinT = now;
  coinV.copy(gull.position).project(camera);
  // hedef ikonun yeri önbellekte: her simitte getBoundingClientRect düzeni zorla hesaplatırdı (boyut değişince sıfırlanır)
  const x = (coinV.x * 0.5 + 0.5) * view.w, y = (-coinV.y * 0.5 + 0.5) * view.h, r = coinRect[sel] || ico().getBoundingClientRect();
  if (r.width > 0) coinRect[sel] = r; // gizliyken ölçülen boş kutu saklanmaz
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  el.setAttribute('class', 'coin-fly' + (gold ? ' gold' : '')); el.innerHTML = `<use href="#${icon}"/>`;
  el.style.transform = `translate(${x}px, ${y}px)`;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => { el.style.transform = `translate(${r.left + r.width / 2}px, ${r.top + r.height / 2}px) scale(.6) rotate(200deg)`; el.style.opacity = '.4'; }));
  setTimeout(() => { el.remove(); bump(ico()); }, 560);
}
function takeSimit(s) {
  const zk = s.zk || 1, zc = Math.round(zk); // yolculuk bölgesi: seyrek simit daha çok sayar (ZONE_SIM_K)
  combo = comboT > 0 ? combo + zc : zc; comboT = comboT0(); bestCombo = Math.max(bestCombo, combo);
  const m = mult() * (pw.double > 0 ? 2 : 1) * (perk('fes') ? 1.04 : 1) * (perk('pink') ? 1.05 : 1) * (setOn() ? 1.1 : 1); // Fes +%4, Pembe tüy +%5, tamam set +%10 simit puanı (mesafe puanına dokunmaz)
  // simit parçası (atılan, çöpten çıkan) çeyrek simittir: puanın ve cüzdana katkısının dörtte biri
  const q = s.piece && !s.gold ? 0.25 : 1, base = s.gold ? 50 : 10, gain = Math.max(1, Math.round(base * m * q * zk * (CITY_SIM_V[city.id] || 1))), qs = q * (ruleOn('giant') ? 2 : 1); // Dev simit: cüzdana iki simit, puan aynı (sıralama adil kalsın)
  points += gain; simitCount += qs; countMission('simitTotal', qs);
  if (s.turn) s.turn.got++;
  if (s.reg) s.reg.got++;
  if (s.th) thrownStat.caught++;
  if (weather === 'snow') warmth = Math.min(1, warmth + (s.gold ? 0.6 : 0.25) * (s.piece ? 0.5 : 1)); // sıcak simit ısıtır
  full = Math.min(1, full + (s.gold ? 0.6 : 0.25) * (s.piece ? 0.5 : 1)); noEat = 0; // simit doyurur
  if (s.person) run.steal++;
  if ((s.person && s.person.feeder) || (s.th && s.th.bt.ikram)) run.feed++;
  if (s.th) run.piece++;
  if (s.beach) beachCatch(s.beach, m);
  if (s.gold) {
    goldCount += q; sfx.gold(); hitStop = 0.06; trauma = Math.min(1, trauma + 0.25); vibrate(20);
    sparkle(tmp.set(s.x, s.y, s.z), 34, 0xffd35a, 6, 0.8, 0.3);
    chunks.emit(tmp, 10, { speed: 4, life: 0.8, size: 0.09, color: [0xffd35a, 0xfff0b0], gravity: 8 });
  } else {
    sfx.catch(combo, 1 + comboTier());
    sparkle(tmp.set(s.x, s.y, s.z), 8, 0xffe7a8, 3, 0.45, 0.2);
    chunks.emit(tmp, 7, { speed: 3, life: 0.7, size: 0.075, color: [0xc97835, 0xf6e2b3, 0xb8642a], gravity: 9 });
    vibrate(8);
  }
  if (s.xmas) xmTake(s);
  bump(ui.score); // kapılan simit ekranda uçmaz: puan sayacı zıplar, o kadar
  flapBurst = Math.max(flapBurst, 0.4);
  if (s.person && s.person.feeder) { angry(s.person); points += 15 * m; shout(s.person, s, true); }
  else if (s.person && (s.person.angry > 0 || Math.random() < 0.4)) { angry(s.person); shout(s.person, s); } // herkes kızmaz: kabaca beşte ikisi
}
// viraj çıkışı: çizgideki simitlerin çoğu alındıysa bonus ve sapan gibi fırlama
function judgeTurn(u) {
  if (state !== 'play' || u.total < 3) return;
  const r = u.got / u.total;
  if (r >= 0.8) {
    const gain = 40 * mult() * (pw.double > 0 ? 2 : 1);
    points += gain; run.turn++; sling = 2;
    sfx.sling(); vibrate([15, 30, 25]); trauma = Math.min(1, trauma + 0.3); flapBurst = 1;
    sparkle(gull.position, 30, 0xffe7a8, 6, 0.7, 0.3);
  } else if (r >= 0.5) {
    points += 10;
  }
}
// tokluk: hiç simit yemeden city.hunger saniyede acıkırsın. Aç martı ağır döner (dümen yayı %30) ve başı düşer, kombo sıfırlanır;
// iki simit yiyince toparlanır. Karda üşüme çubuğu aynı işi görür (iki çubuk üst üste binmesin), ilk 300 m ve öğreticide yok.
function hungerTick(dt) {
  if (weather === 'snow' || tutorialPending) { if (shownFull >= 0) { show('hungry', false); shownFull = -1; } return; }
  const was = full;
  if (dist >= 50) full = Math.max(0, full - dt / (city.hunger || 8) * (setIs('chef') || setIs('de') ? 0.7 : perk('buoy') ? 0.8 : perk('durum') ? 0.82 : perk('cicekk') ? 0.88 : perk('baget') || perk('tirol') ? 0.92 : 1)); // Can simidi %20, Dürüm martı %18 yavaş acıkır (en güçlüsü işler)
  if (was >= 0.25 && full < 0.25) { sfx.shiver(); vibrate(20); } // titreme başladı: 2 sn sonra düşer
  starve = full < 0.25; // son çeyrek (8 sn'lik barda son 2 sn): martı titrer, başı düşer
  if (full <= 0) { crash('açlıktan'); if (state === 'play') full = 0.35; } // açlıktan düşer (kalkan yutarsa biraz doyar)
  const w = Math.round(full * 50); // çubuk uçuş boyunca hep görünür
  if (w !== shownFull && (hudDue || shownFull < 0)) {
    if (w < 0) show('hungry', false);
    else { if (shownFull < 0) show('hungry'); $('hungry').querySelector('i').style.transform = `scaleX(${full})`; $('hungry').classList.toggle('cold', starve); }
    shownFull = w;
  }
}
function weatherTick(dt) {
  if (weather === 'rain' || ruleOn('wind')) { // Poyraz: açık havada da sert ve sık esinti
    const pz = ruleOn('wind');
    gustNext -= dt;
    if (gustNext <= 0) {
      gustT = rand(1.4, 2.2) * (pz ? 1.2 : 1); gustDir = pick([-1, 1]); gustNext = pz ? rand(4.5, 7.5) : rand(6, 10.5); /* yağmurda esinti bir tık sık (v3.4: 7–12 → 6–10,5 sn) */ sfx.gust();
    }
    gustT -= dt;
    wind = damp(wind, gustDir * (gustT > 0 ? GUST * (pz ? 1.2 : 1) : 1), gustT > 0 ? 2.5 : 1.2, dt);
    if (weather === 'rain') { boltNext -= dt; if (boltNext <= 0) { boltNext = rand(9, 18); boltFx = 1; sfx.thunder(); } }
  } else wind = damp(wind, 0, 2, dt);
  if (weather === 'fog' && !zoneHere) { hornNext -= dt; if (hornNext <= 0) { hornNext = rand(40, 60); sfx.horn(0.45); } } // uzaktan, seyrek (12-20 sn'de bir çalınca bıktırıyordu); kara yolunda vapur yok
  if (weather === 'snow' && !tutorialPending) {
    const was = warmth;
    if (dist >= 50) warmth -= dt / COLD_S * (perk('ice') ? 0.5 : perk('scarf') ? 0.7 : perk('beanie') || perk('noelbaba') ? 0.85 : perk('fular') ? 0.9 : 1); // Buz martısı %50, Atkı %30, Bere %15 yavaş üşür (toplanmaz)
    if (was >= 0.25 && warmth < 0.25) sfx.shiver(); // titreme başladı: 2 sn sonra donar
    warmth = Math.max(0, warmth); starve = warmth < 0.25;
    if (warmth <= 0) { sparkle(gull.position, 30, 0xdff6ff, 4, 0.8, 0.6); crash('soğuktan'); if (state === 'play') warmth = 0.35; } // donup düşer
    const w = Math.round(warmth * 50);
    if (w !== shownWarm) {
      if (shownWarm < 0) show('warm');
      shownWarm = w; $('warm').querySelector('i').style.transform = `scaleX(${warmth})`; $('warm').classList.toggle('cold', warmth < 0.25);
    }
  }
}
// iskeleye varış (kapının altından geçiş): uçuş sürer, çubuk sıradaki durağa geçer
function arrive() {
  const i = stopI++, gain = 25 * i * mult();
  points += gain; if (combo > 0) comboT = comboT0();
  const el = $('arrive');
  { const jp = JP_NAMES[STOPS[i].name]; $('arriveName').textContent = jp ? jp + ' ' + STOPS[i].name.toUpperCase() : STOPS[i].name.toLocaleUpperCase(pierLoc(city)); } // iskele adları Türkçe kalır: her dilde BEŞİKTAŞ (i → İ); İtalya'da CAPRI; Japonya'da Japoncası + TAKESHIBA (İ değil)
  $('arriveSub').textContent = i === STOPS.length - 1 ? tr(city.end) : ''; // ara iskelede yalnız adı yazar
  $('arriveGain').textContent = ''; // puan sessizce eklenir: kartta küçük puan yazısı yok
  if (i === STOPS.length - 1 && !daily && !revives && AT_M <= 0) { const o = ach.st.oneRun || (ach.st.oneRun = []); if (!o.includes(city.id)) { o.push(city.id); store.set(KEY_ACH, ach); renderMenuBadges(); } } // rozet: şehri tek uçuşta, ikinci şanssız bitirdi
  if (i > farStop) { // ilk kez: iskele haritada açılır, cüzdana hediye
    farStop = newStop = i; store.set(city.routeKey, i);
    wallet += STOPS[i].gift; store.set(KEY_WALLET, wallet);
    const nx = i === STOPS.length - 1 && CITIES[CITIES.indexOf(city) + 1];
    if (nx && !nx.soon && nx.opened) { opened = nx; $('arriveSub').textContent = tr(nx.opened); } // oyuncu yeni şehri açtığını anlasın
    $('arriveGain').innerHTML = `+${fmt(STOPS[i].gift)} <svg class="ico"><use href="#i-simit"/></svg>`; // yalnız ilk varışta: cüzdana gelen simit
    setTimeout(() => sfx.record(), 350);
  }
  bump(el, 'on');
  sfx.horn(); sfx.power(); vibrate([20, 30, 20]); confetti();
  slowT = 0.55; flapBurst = 1; trauma = Math.min(1, trauma + 0.2); // kısa ağır çekim: an hissedilsin
  const gz = gull.position.z;
  [0xff5a5f, 0xffc23a, 0x2bd4c0, 0xffffff].forEach((c, k) => setTimeout(() => { // tabelanın üstünde havai fişek
    const p = tmp2.set(rand(-6, 6), GATE_FW_Y + rand(0, 3), gz - 8 - k * 4);
    sparkle(p, 46, c, 8, 1.1, 0.3); sfx.near();
  }, 120 + k * 260));
  sparkle(tmp2.set(gull.position.x, gull.position.y + 0.5, gull.position.z), 30, 0xffe7a8, 6, 0.8);
}
function gearUp() {
  sfx.power(); trauma = Math.min(1, trauma + 0.15); flapBurst = 1;
}
function splash(x, z, n) {
  chunks.emit(tmp2.set(x, waveAt(x, z, t) + 0.1, z), n, { speed: 3, up: 2.2, life: 0.7, size: 0.1, color: [0xffffff, 0xcfe9f2], gravity: 12, spin: 0.3 });
}
// balık yakalandı: cüzdana bir balık, küçük bonus, kombo süresi tazelenir; ikon HUD'daki balık sayacına uçar
function catchFish(f, quiet = false) { // quiet: hamsi sürüsünden gelen balık, yazısız
  f.u = 2; f.mesh.visible = false;
  setFish(fish + 1); fishRun++; run.fish++; store.set(KEY_FISHDAY, { day: dayKey(), n: fishToday() + 1 }); fishSync(true);
  points += 25 * mult(); if (combo > 0) comboT = comboT0();
  sfx.gold(); vibrate([20, 30, 20]); hitStop = 0.06; trauma = Math.min(1, trauma + 0.2); flapBurst = 1;
  sparkle(tmp2.set(f.mesh.position.x, f.mesh.position.y, f.z), 30, 0x8fdcff, 5, 0.8, 0.3);
  if (!quiet) popText(tr(city.hamsi ? 'Hamsi!' : 'Balık!'), tmp2.set(f.mesh.position.x, f.mesh.position.y + 1.2, f.z), 'shout cheer');
  updateHud();
}
// değdin ama elinden kaydı: balık çırpınarak suya döner
function slipFish(f) {
  f.spin = f.dir;
  sfx.splash(); vibrate(15);
  popText(tr('Kaçtı!'), tmp2.set(f.mesh.position.x, f.mesh.position.y + 1.2, f.z), 'shout');
}
// yunusun tepe noktasının üstünden geçmek: küçük bonus + kombo süresi tazelenir (zincir kopmaz)
function dolphinBonus(f) {
  const gain = 15 * mult() * (perk('bowtie') ? 1.4 : 1); // Papyon: yunus +%40
  points += gain; run.dolphin++;
  if (combo > 0) comboT = comboT0();
  sfx.near(); vibrate(15); flashScore('dolph');
  sparkle(tmp2.set(f.mesh.position.x, f.mesh.position.y + 0.5, f.z), 12, 0xcff0ff, 3.5, 0.5);
}
// yunus/kılpayı: uçuşta yazı yok, puan sayacı renkli parlar (yunus açık mavi zıplar, kılpayı koyu mavi sarsılır)
function flashScore(cls) {
  ui.score.classList.remove('dolph', 'near');
  ui.score.onanimationend = () => ui.score.classList.remove('dolph', 'near'); // kalırsa simit zıplamasını ezer
  bump(ui.score, cls);
}
function nearMiss(x) {
  const gain = 5 * mult() * (perk('taksi') ? 2 : perk('mustache') ? 1.2 : 1); // Taksi x2, Bıyık +%20 (toplanmaz)
  points += gain; run.near++;
  sfx.near(); trauma = Math.min(1, trauma + 0.12); flashScore('near');
  sparkle(tmp2.set((gull.position.x + x) / 2, gull.position.y, gull.position.z), 6, 0x6cc0ff, 3, 0.35);
}

// başlık ekranında martı kendi kendine uçar
function autopilot() {
  const g = gull.position;
  let target = 0, bestD = 1e9;
  for (const s of simits) { const d = g.z - (s.th ? s.th.cz : s.z); if (!s.taken && d > 2 && d < 30 && d < bestD) { bestD = d; target = s.th ? s.th.cx : s.x; } }
  { // önümüzdeki engellerin kapattığı aralıklar: hedefe en yakın boş noktaya git (kenar geçitli salon gibi geniş duvarlarda tek tek itmek duvara sokuyordu)
    const bl = obstacles.filter(o => !o.ghost && o.top > FLY_Y && g.z - o.z > -(o.hd + 1) && g.z - o.z < 14 + o.hd).map(o => [o.x - o.hw - 0.55, o.x + o.hw + 0.55]);
    const free = x => x >= -EDGE + 0.3 && x <= EDGE - 0.3 && !bl.some(([a, b]) => x > a && x < b);
    if (!free(target)) { let best = target, bd = 1e9; for (let x = -EDGE + 0.3; x <= EDGE - 0.3; x += 0.1) if (free(x) && Math.abs(x - target) < bd) { bd = Math.abs(x - target); best = x; } target = best; }
  }
  tx = clamp(target + Math.sign(lean) * push, -LANE * 1.25, LANE * 1.25);
}

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
{ const s = MOBILE && qLock < 0 ? store.get(KEY_Q, null) : null, n = v => Number.isInteger(v) && v >= 0 && v <= QTOP;
  if (s && n(s.q) && n(s.max) && Date.now() - s.t < 3 * 864e5) qMax = Math.max(s.q, s.max);
  setQuality(qLock >= 0 ? qLock : MOBILE ? (s && n(s.q) ? s.q : 2) : QTOP); }
// telefon belleği sıkışınca GPU bağlamı düşebilir (siyah ya da bozuk ekran): uçuşu durdur, geri gelince sayfayı tazele
renderer.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); if (state === 'play') pause(); });
renderer.domElement.addEventListener('webglcontextrestored', () => location.reload());

showTitle();
if (QS.has('go')) setTimeout(() => { if (state === 'title') startGame(); }, 400); // deneme (yalnız yerelde): ?go → menüyü atla, uçuş hemen başlar (?at=20000 ile 20 km'den)
// sunucu: profil, bekleyen skor ve (bir kez) cihaz rekoru gönderilir
if (netOn()) refreshBoard();
// hediye / haftalık ödül: sunucudan gelince cüzdana kendiliğinden eklenmez, bekler (simit-martisi-gift*). Menüde başka pencere yokken
// ödül toplama ekranı açılır; "Topla" ile cüzdana geçer. Uçuş sırasında gelirse menüye dönünce açılır
const giftWait = () => ({ n: Math.max(0, Math.floor(+store.get('simit-martisi-gift', 0) || 0)), f: Math.max(0, Math.floor(+store.get('simit-martisi-gift-fish', 0) || 0)), wk: +store.get('simit-martisi-gift-week', 0) || 0, msg: String(store.get('simit-martisi-gift-msg', '') || ''), inv: String(store.get('simit-martisi-gift-inv', '') || '') });
function giftOffer() {
  const g = giftWait();
  if ((!g.n && !g.f) || state !== 'title' || mapping || dressing || document.querySelector('.screen.modal:not(.hidden)')) return; // harita/gardırop modal değil: hediye kartı altında kalıp basılamıyordu
  const sim = '<svg class="ico"><use href="#i-simit"/></svg>', fi = '<svg class="ico"><use href="#i-fish"/></svg>';
  // davet: '*' = kod kullanan (hoş geldin), başka değer = davetle katılan arkadaşın adı
  const inv = g.inv ? (g.inv === '*' ? tr('Arkadaşının davetiyle katıldın. Hoş geldin!') : tr('{a} senin davetinle katıldı!').replace('{a}', g.inv)) : '';
  $('giftIco').textContent = g.wk ? '🏆' : inv ? '🤝' : '🎁';
  $('giftTitle').textContent = tr(g.wk ? 'Haftalık ödül' : inv ? 'Davet ödülü' : 'Hediye');
  $('giftText').textContent = g.wk ? tr('Haftalık sıralamada {r}. oldun!').replace('{r}', fmt(g.wk)) + (g.msg ? ' · ' + g.msg : '') : inv || g.msg || tr('Sana hediye geldi!');
  $('giftAmt').innerHTML = (g.n ? `<span>${sim}<b id="giftN">${fmt(g.n)}</b></span>` : '') + (g.f ? `<span>${fi}<b id="giftF">${fmt(g.f)}</b></span>` : '');
  $('giftTake').disabled = false;
  show('giftPanel'); sfx.record();
}
// Topla: ekran hemen kapanır, kayıt hemen cüzdana yazılır (sayfa kapanırsa kaybolmasın); menünün sol üstündeki simit ve balık sayacı tık tık dolar
function giftTake() {
  const g = giftWait(), w0 = wallet, f0 = fish;
  if ($('giftTake').disabled) return;
  $('giftTake').disabled = true;
  store.set('simit-martisi-gift', 0); store.set('simit-martisi-gift-fish', 0); store.set('simit-martisi-gift-week', 0); store.set('simit-martisi-gift-msg', ''); store.set('simit-martisi-gift-inv', '');
  wallet += g.n; store.set(KEY_WALLET, wallet); if (g.f) setFish(fish + g.f);
  show('giftPanel', false);
  $('titleWallet').textContent = fmt(w0); $('titleFish').textContent = fmt(f0);
  const t0 = performance.now() + 250, d = Math.min(2800, 1100 + Math.max(g.n * 0.6, g.f * 180)); // büyük ödül ~2,8 sn, küçük ~1,2 sn
  let lastTick = 0;
  const step = now => {
    const k = clamp((now - t0) / d, 0, 1), e = 1 - Math.pow(1 - k, 1.35);
    $('titleWallet').textContent = fmt(w0 + Math.round(g.n * e)); $('titleFish').textContent = fmt(f0 + Math.round(g.f * e));
    if (k > 0 && k < 1 && now - lastTick > 70) { lastTick = now; sfx.click(); }
    if (k < 1) return requestAnimationFrame(step);
    $('titleWallet').textContent = walletTxt(); $('titleFish').textContent = fmt(fish); // büyük cüzdan yine kısa yazılır
    if (g.n) bump($('titleWallet').parentNode); if (g.f) bump($('titleFish').parentNode); sfx.gold(); vibrate(30);
    // hediye ekranı açılıştaki günlük ödülü bekletmişse sırası şimdi gelir
    if (!tutorialPending && dailyState().ready && store.get(KEY_DAILY_AUTO, '') !== dayKey()) { dailyAuto = true; store.set(KEY_DAILY_AUTO, dayKey()); setTimeout(() => { if (state === 'title' && !menuModal() && !dressing && !mapping) openDaily(); }, 500); }
  };
  requestAnimationFrame(step);
}
onGift(() => giftOffer());
onBtn('giftTake', giftTake);
setInterval(giftOffer, 1000); // menüde başka pencere kapanınca bekleyen ödül gelsin
addEventListener('online', () => sync());
setTimeout(() => sync(), 1500); // açılışta bekleyen skor (yarıda kalan gönderim, kapanan sayfa) hemen gitsin
// shader ön ısıtma: oyun sırasında ilk kez görünen malzemeler takılma yapmasın
{
  const warm = new THREE.Group();
  warm.add(makeKite(), makeSimit(true), makeSimit(), makeSimitPiece(), makeSimitPiece(true), ...['magnet', 'shield', 'double', 'tea'].map(makePowerUp), makeGull(true), makeGull('red'), makeGull('blue'), new THREE.Mesh(salonGeo(0).glass, glassMat), new THREE.Mesh(BRIDGE, bridgeMat), new THREE.Mesh(FLINE, flineMat), new THREE.Mesh(DOLPHIN, vcMat), new THREE.Mesh(FISH, vcMat), makeSimitCart(), makeSimitStand(), makeMaiden(), makePirateShip().g, makePirateShip(true).g, makeCarFerry().g, makeMavna().g, makeKule(), new THREE.Mesh(runwayGeo(), vcMat), new THREE.Mesh(planeGeo(), vcMat), new THREE.Mesh(PLANE_GLOW, planeGlowMat), new THREE.Mesh(bridge15Geo(), vcMat), new THREE.Mesh(cradleGeo(), vcMat), new THREE.Mesh(rope15Geo(), vcMat), new THREE.Mesh(truvaGeo(), vcMat), new THREE.Mesh(narBoatGeo(), vcMat), ...[0, 1, 2].flatMap(i => [new THREE.Mesh(crateStackGeo(i), vcMat), new THREE.Mesh(citrusRingGeo(i), vcMat), makePerson(true, NAR_LOOKS[i]).mesh]), new THREE.Mesh(colGeo(), vcMat), new THREE.Mesh(colonnadeGeo(0), vcMat), ...Object.values(kaleGeo(KALE_OFF[0])).map(q => new THREE.Mesh(q, vcMat)), ...kaleFadeMats.map(m => new THREE.Mesh(kaleGeo(KALE_OFF[0]).front, m)), new THREE.Mesh(SWIRL, swirlMat), makeWave().g, new THREE.Mesh(telLineGeo(), vcMat), new THREE.Mesh(cabinGeo(), vcMat), new THREE.Mesh(basketGeo(), vcMat), new THREE.Mesh(horonBoatGeo(), vcMat), ...[0, 1, 2].flatMap(i => [new THREE.Mesh(horonDancerGeo(i), vcMat), makeHoronThrower(i).mesh]), makeKemenceci().mesh, new THREE.Mesh(KEMENCE, vcMat), new THREE.Mesh(girgirGeo(), vcMat), new THREE.Mesh(hamsiGeo(), vcMat), makeBandirma().g, ...[0, 1].flatMap(i => { const d = deltaBird(i); return [d.stand, d.fly, ...d.wing].map(q => new THREE.Mesh(q, vcMat)); }), new THREE.Mesh(reedbedGeo(0), vcMat), new THREE.Mesh(reedbedGeo(1), vcMat), new THREE.Mesh(riverBankGeo(), vcMat), new THREE.Mesh(driftGeo(), vcMat), new THREE.Mesh(PLUME, plumeMat), new THREE.Mesh(vincGeo(), vcMat), new THREE.Mesh(trolleyGeo(), vcMat), ...CONT_COLS.map((_, i) => new THREE.Mesh(containerGeo(i), vcMat)), makeDocker().mesh, makeFalls(), makeDiveSite(10), makeWindmill(), makeRegattaBoat(0, 1), makeRegattaBoat(0, 1, true), new THREE.Mesh(MARK, vcMat), ...BALLOONS.map(b => new THREE.Mesh(b, vcMat)), new THREE.Mesh(KORDON, vcMat), new THREE.Mesh(MARINA, vcMat), new THREE.Mesh(turtleGeo(), vcMat), new THREE.Mesh(TURTLE_FLIP, vcMat), new THREE.Mesh(hivesGeo(), vcMat), new THREE.Mesh(HONEY, vcMat), new THREE.Mesh(BEE, vcMat), ...[0, 1, 2, 3].map(i => new THREE.Mesh(gliderGeo(i), vcMat)), new THREE.Mesh(FLAMINGO, vcMat), new THREE.Mesh(FLAMINGO_FLY, vcMat), new THREE.Mesh(flamingoWing(0), vcMat), new THREE.Mesh(flamingoWing(1), vcMat), new THREE.Mesh(shoalGeo(), vcMat), new THREE.Mesh(SPEEDBOAT, vcMat), new THREE.Mesh(chuteGeo(), vcMat), new THREE.Mesh(ROPE_UNIT, ropeMat), new THREE.Mesh(PENNANT, vcMat), makeBeach(BEACH_LEN), ...BEACH_COLS.map(c => new THREE.Mesh(umbrellaGeo(c), vcMat)), new THREE.Mesh(umbrellaGeo('straw'), vcMat), new THREE.Mesh(SUNBED, vcMat), ...[0, 1, 2].flatMap(i => [new THREE.Mesh(tankerGeo(i), vcMat), new THREE.Mesh(cargoGeo(i), vcMat)]), ...ferryTypesFor(city.country).flatMap(t => [new THREE.Mesh(t.chim, vcMat), ...t.lengths.map(L => new THREE.Mesh(ferryGeo(L, t.id), vcMat))]));
  warm.add(new THREE.Mesh(chTag.geometry, chTag.material)); // sıralamadaki oyuncunun ad etiketi
  warm.add(new THREE.Mesh(neonSignGeo(0), neonMat)); // neon tabela malzemesi (tek malzeme: Japonya şehri seçilmese de derlensin)
  if (city.country === 'jp') warm.add(...japanWarm(vcMat, city.id)); else if (city.country === 'it') { warm.add(...italyWarm(vcMat, city.id)); if (city.grotta) warm.add(new THREE.Mesh(grottaGeo(0), grotMat), new THREE.Mesh(grottaWaterGeo(0), grotWaterMat)); if (city.lav) warm.add(new THREE.Mesh(LAV_RING, lavRingMat)); if (city.fener) warm.add(new THREE.Mesh(SPOT, spotMat), new THREE.Mesh(BEAM, beamMat)); } else if (city.country === 'br') warm.add(...BR.brazilWarm(vcMat, city.id)); else if (city.country === 'us') warm.add(...US.usaWarm(vcMat, city.id)); else if (city.country === 'fr') warm.add(...FR.franceWarm(vcMat, city.id)); else if (city.country === 'gb') warm.add(...GB.englandWarm(vcMat, city.id)); else if (city.country === 'es') warm.add(...ES.spainWarm(vcMat, city.id)); else if (city.country === 'de') warm.add(...DE.germanyWarm(vcMat, city.id)); else if (city.country === 'eg') { const ds = diveBub.clone(); ds.visible = true; warm.add(...EG.egyptWarm(vcMat, city.id), new THREE.Mesh(HALO, spotMat), new THREE.Mesh(EG.suYuzuGeo(160), suYuzuMat), new THREE.Mesh(EG.hortumGeo(), hortMat), ds); } { const ew = city.country !== 'jp' ? EV.eventWarm(vcMat, city.country) : []; if (ew.length) warm.add(...ew); } // Türkiye'de olay maketi yok: boş add() THREE'de hata yazıyordu // Tokyo'dan açılışta maketler de bir kez çizilsin
  { const fl = new THREE.Mesh(ZONE_BOX, neonGroundMat); fl.receiveShadow = true; warm.add(fl); trail.visible = true;
    for (const m of [vcMat, goldMat]) { const q = new THREE.Mesh(FISH, m); q.scale.x = -1; warm.add(q); } } // aynalanmış parça toplu çizilmez: ayrı gölgelendirici // yolculuk zemini ve kombo izi: ilk görünüşleri uçuşta takılıyordu
  if (QS.has('japanshow')) japanShow();
  warm.position.set(0, FLY_Y, -20); scene.add(warm);
  puff(0, FLY_Y, -20, true); sparkle(warm.position, 1);
  chunks.emit(warm.position, 1, { speed: 1, life: 0.1, size: 0.01, color: 0xffffff });
  flats.emit(warm.position, 1, { speed: 1, life: 0.1, size: 0.01, color: 0xffffff });
  updateFx(0);
  parkFar(true); syncBatches(scene); try { renderer.compile(scene, camera); } catch (e) {} // kamera elemesi yok: hepsi derlensin (park edilenler de)
  // compile() yalnız derler, sürücü asıl işi ilk çizimde yapar (uçuşta takılırdı): hepsi ekran açılmadan bir kez çizilir, ilk kare üstünü kapatır
  warm.traverse(o => { o.frustumCulled = false; });
  try { renderer.render(scene, camera); } catch (e) {}
  scene.remove(warm); trail.visible = false;
}
requestAnimationFrame(frame);
setTimeout(() => preBuild([-1, 1].map(s => () => salonGeo(s * SALON_EDGE_X, SALON_EDGE_G)).concat(commonGeoJobs())), 1500);

// deneme (yalnız localhost): ?gece3 → Gece martısı giyili + saat 03 sayılır, gardırop açılır · ?amk → gardırop Deri sekmesinde açılır, Ar.Me.Ka bir kez kendiliğinden fışkırır
if (QS.has('gece3') || QS.has('amk')) {
  const go = setInterval(() => { if (state !== 'title') return; clearInterval(go); openWardrobe(); if (QS.has('amk')) { setWardTab('deri'); setTimeout(amkBurst, 900); } }, 300);
}
window.__game = {
  get state() { return state; }, get podYaw() { return pod.yaw; }, get podCam() { return pod.cam.position.toArray().map(v => +v.toFixed(3)); }, get score() { return total(); }, get simits() { return simitCount; }, get z() { return gull.position.z; }, get x() { return gull.position.x; },
  get fps() { return Math.round(fpsSmooth); }, get quality() { return quality; }, get cap30() { return cap30; }, set cap30(v) { cap30 = v; }, get deep() { return deep; }, slowStep, get dist() { return dist; }, get combo() { return combo; }, get beachMiss() { return beachMiss; }, setCombo: n => { combo = n; comboT = comboT0(); }, get powers() { return { ...pw }; },
  genTo: z => generate(z), genLog: on => { const l = genLog; genLog = on ? [] : null; return l; },
  get wallet() { return wallet; }, get rank() { return { ...rank }; }, addXp, setWallet: n => { wallet = n; store.set(KEY_WALLET, n); }, get look() { return JSON.parse(JSON.stringify(look)); },
  openWardrobe, closeWardrobe, get missions() { return JSON.parse(JSON.stringify(missions)); },
  get canRevive() { return state === 'over' && !$('reviveBtn').classList.contains('hidden'); }, get revived() { return revives > 0; }, revive: () => askRevive(),
  get fish() { return fish; }, setFish, fishRevive, get fishCost() { return fishCost(); }, setFishOdds: (spawn, ok) => { fishSpawn = spawn; fishCatch = ok; },
  get movers() { return decor.filter(d => d.calm).map(d => ({ x: +d.mesh.position.x.toFixed(1), z: +d.z.toFixed(1), vz: d.vz })); }, get decorX() { return [...decor.filter(d => !d.calm), ...land].map(d => ({ x: +d.mesh.position.x.toFixed(1), z: +d.z.toFixed(1) })); },
  get hamsi() { return hamsiSets.map(s => ({ z: s.z, side: s.side, n: s.n, total: s.total, rolled: s.rolled, up: fishes.filter(f => f.hamsi === s && f.u >= 0).length, xs: fishes.filter(f => f.hamsi === s).map(f => [+f.ax.toFixed(2), +f.z.toFixed(1), f.done ? 1 : 0]), ahead: +(gull.position.z - s.z0).toFixed(1) })); },
  get simitsRaw() { return simits; }, get xmas() { return { ...xmState(), left: xmLeft, boxes: simits.filter(s => s.xmas && !s.taken).map(s => ({ x: +s.x.toFixed(2), ahead: +(gull.position.z - s.z).toFixed(1) })) }; }, renderXmas,
  get fishes() { return fishes.filter(f => !f.hamsi).map(f => ({ u: +f.u.toFixed(2), done: f.done, ahead: +(gull.position.z - f.z).toFixed(1), ax: +f.ax.toFixed(2) })); },
  addFish: (ahead = 40, x = 0) => { const dir = 1, mm = new THREE.Mesh(FISH, vcMat); mm.visible = false; scene.add(mm); fishes.push({ mesh: mm, dir, ax: x, z: gull.position.z - ahead, w: 3.2, T: 0.85, lag: 0, u: -1, done: false, spin: 0, splT: 0 }); },
  setTx: v => (tx = v), setWeather: w => { weather = w; setWeatherFx(w, city.rainK); }, get wind() { return wind; }, get windW() { return windW0; }, get tx() { return tx; }, autopilot, startGame, showTitle, crash: (why = 'bacaya') => { const s = pw.shield, i = invuln, gd = god; pw.shield = 0; invuln = 0; god = false; crash(why); god = gd; if (state === 'play') { pw.shield = s; invuln = i; } },
  get rivals() { return rivals.map(r => r.kind); }, addRival: (kind, ahead = 30, x = 0, sw = 2) => addRival(gull.position.z - ahead, x, sw, kind), addKite: (ahead = 30, x = 0, sw = 1.5) => addKite(x, gull.position.z - ahead, sw), get weather() { return weather; }, get ferries() { return ferries.map(f => ({ zFront: f.zFront, zBack: f.zBack, x: f.x })); },
  get farStop() { return farStop; }, reloadKeep, get busy() { return dressing || mapping || ['missionsPanel', 'achPanel', 'dailyPanel', 'upPanel', 'boardPanel', 'profilePanel', 'settings', 'dayRunPanel', 'roadPanel', 'shopPanel', 'giftPanel', 'flightPanel'].some(id => !$(id).classList.contains('hidden')); }, get pws() { return powerups.map(p => p.kind); }, get pwAll() { return powerups.filter(p => !p.taken).map(p => ({ kind: p.kind, x: p.x, ahead: gull.position.z - p.z })); }, get thrown() { return { ...thrownStat }; },
  get tempo() { return { k: +tempoK.toFixed(3), speed: +speed.toFixed(2), list: tempos.map(u => `${u.kind}${(-u.z0 / 2) | 0}-${(-u.z1 / 2) | 0}`) }; },
  get cam() { return camera.position.toArray().map(v => +v.toFixed(2)); }, get pirateZ() { return pirates.map(p => ({ z: p.z, x: +p.g.position.x.toFixed(2) })); }, get crashY() { return +gull.position.y.toFixed(2); }, get deadPose() { return { cam: [...camera.position.toArray(), camera.rotation.z].map(v => +v.toFixed(4)), wing: +gull.userData.wings[0].arm.rotation.z.toFixed(4), y: +gull.position.y.toFixed(3) }; }, get obsAll() { return obstacles.map(o => ({ kind: o.kind, x: +o.x.toFixed(2), z: +o.z.toFixed(2), hd: o.r ? o.hd / (1 - o.r) : o.hd, hw: o.hw, top: o.top, fix: !!o.fix, mv: !!o.mv })); }, get simAll() { return simits.filter(s => !s.person).map(s => ({ x: +(s.th ? s.th.cx : s.x).toFixed(2), y: +s.y.toFixed(2), z: +(s.th ? s.th.cz : s.z).toFixed(2), th: !!s.th, half: !!s.piece })); }, get hungerS() { return city.hunger || 8; }, get rivAll() { return rivals.map(r => ({ x: +r.mesh.position.x.toFixed(2), z: +r.mesh.position.z.toFixed(2) })); }, get kiteAll() { return kites.map(k => ({ x: +k.g.position.x.toFixed(2), z: +k.z.toFixed(2) })); }, get ferryAll() { return ferries.map(f => ({ zFront: f.zFront, zBack: f.zBack })); }, get decorIn() { return decor.filter(d => Math.abs(d.mesh.position.x) < 7).length; },
  get obs() { return obstacles.filter(o => o.top < 30 && o.z < gull.position.z && o.z > gull.position.z - 120).map(o => ({ kind: o.kind, x: +o.x.toFixed(2), z: +o.z.toFixed(2), hd: o.hd, hw: o.hw })); },
  get simK() { return simits.map(s => [+(-s.z / 2).toFixed(0), (s.gold ? 5 : s.piece ? 0.25 : 1) * (s.zk || 1) * (CITY_SIM_V[city.id] || 1), s.gold ? 5 : s.piece ? 0.25 : 1]); }, // deneme: simit konumu (m) ve bölge değeri (ZONE_SIM_K)
  get city() { return city.id; }, get full() { return +full.toFixed(3); }, get starve() { return starve; }, get warmth() { return +warmth.toFixed(3); }, setFull: v => (full = v), get arriveText() { return $('arriveSub').textContent; }, get lesson() { return { on: lessonOn, dir: lessonDir, k: +lessonK.toFixed(2), rivals: rivals.filter(r => r.lesson).map(r => ({ x: +r.mesh.position.x.toFixed(2), ahead: +(gull.position.z - r.mesh.position.z).toFixed(1), safe: r.lesson, done: !!r.lessonDone })) }; }, get hints() { return hintSeen.slice(); }, get daily() { return daily && { rule: dayRule.id, seed: daySeed }; }, startDaily, openDayRun,
  get layout() { return simits.filter(s => !s.person).slice(0, 400).map(s => `${(s.th ? s.th.cx : s.x).toFixed(2)},${(s.th ? s.th.cz : s.z).toFixed(1)}`).join(' ') + '|' + obstacles.map(o => `${o.kind}${o.z.toFixed(1)}`).join(' '); },
  get imbats() { return { w: +imbatW.toFixed(2), gx: +gull.position.x.toFixed(2), list: imbats.map(b => ({ z0: b.z0, z1: b.z1, dir: b.dir, irmak: !!b.bank, ahead: +(gull.position.z - b.z0).toFixed(1), mills: b.mills.length, gust: b.gust ? +b.gust.k.toFixed(2) : null, zm: b.zm, flipped: b.flipped, xs: b.sims.map(s => +s.x.toFixed(1)), got: b.sims.filter(s => s.taken).length })) }; },
  bolt() { boltFx = 1; },
  openMap, closeMap, get calls() { return renderer.info.render.calls; }, get mapPicks() { return map.pickables.map(p => p.userData.pick); }, mapTap: id => map.onTap(id), get mapView() { return { on: map.on, tx: +map.tx.toFixed(2), tz: +map.tz.toFixed(2), d: +map.d.toFixed(2) }; },
  setCity(id) { useCity(cityOf(id)); cityWeather(); applyWeather(weather); resetWorld(false); if (state === 'title') renderRouteMap(); },
  setZones(list) { city.zones = list; resetWorld(false); }, get zones() { return zones.map(u => ({ kind: u.kind, m0: -u.z0 / 2, m1: -u.z1 / 2 })); },
  get zoneNow() { return zoneHere ? zoneHere.kind : null; }, get zoneGround() { return zoneHere ? ZONE_KINDS[zoneHere.kind].groundY : null; },
  floorAt: (x, z) => floorAt(x, z), get gullZ() { return gull.position.z; }, get exposure() { return renderer.toneMappingExposure; },
  get turnsPlanned() { return turnLog.map(([a, b]) => [-a / 2, -b / 2]); }, get stops() { return STOPS.map(s => s.m); },
  setBoard: b => chaseFrom(b), get chase() { return ch && { name: ch.name, score: ch.score, ahead: ch.ahead, passed: ch.passed, seen: chG.visible }; },
  get marks() { return marks.map(k => ({ kind: k.kind, m: -k.z / 2, passed: k.passed })); }, get vs() { return vs && { ...vs }; },
  get route() { return { next: STOPS[stopI] ? STOPS[stopI].name : null, at: stopM[stopI] ?? null, dist, z: gull.position.z, piers: piers.map(p => ({ i: p.i, ahead: +(gull.position.z - p.z).toFixed(1) })) }; },
  warp: m => { dist = m; gull.position.z = -2 * m; }, // deneme: uçuşu ileri sar
  get pirates() { return pirates.map(p => ({ z: p.z, ahead: +(gull.position.z - p.z).toFixed(1), gapX: +p.gapX.toFixed(2), xs: p.os.map(q => +q.o.x.toFixed(2)), thrown: { ...thrownStat } })); },
  get waves() { return pirates.filter(p => p.wave).map(p => ({ z: p.z, gapX: +p.gapX.toFixed(2), x: +p.g.position.x.toFixed(2), ahead: +(gull.position.z - p.z).toFixed(1), done: p.done })); },
  get horon() { return beaches.filter(b => b.dancers).map(b => ({ z: b.z, side: b.side, dancers: b.dancers.length, pairs: b.pairs, ahead: +(gull.position.z - b.z - BEACH_LEN / 2).toFixed(1) })); },
  get horses() { return horses.map(h => ({ z: h.z, x: +h.x.toFixed(2), vapur: !!h.vapur, kale: !!h.kale, gapX: h.gapX === undefined ? null : +h.gapX.toFixed(2), ahead: +(gull.position.z - h.z).toFixed(1), done: h.done })); },
  get regattas() { return regattas.map(r => ({ z0: r.z0, z1: r.z1, total: r.total, got: r.got, done: r.done, ahead: +(gull.position.z - r.z0).toFixed(1) })); },
  get mugla() { return { turtles: turtleSets.map(s => ({ z0: s.z0, n: s.n, done: s.done, u: s.list.map(q => +q.tur.u.toFixed(2)), xa: s.list.map(q => +q.tur.xa.toFixed(2)), got: s.list.filter(q => q.taken && q.y > 2).length, y: s.list.map(q => +q.y.toFixed(2)), taken: s.list.filter(q => q.taken).length })), gliders: gliders.map(c => ({ z: c.z, rx: +c.rx.toFixed(2), pos: c.gl.position.toArray().map(v => +v.toFixed(2)) })), hives: hiveSets.map(h => ({ z0: h.z0, jars: h.jars.map(j => ({ x: +j.x.toFixed(2), z: +j.z.toFixed(2), taken: j.taken })) })), swarm: swarm && { t: +swarm.t.toFixed(2), x: +swarm.x.toFixed(2), dz: +swarm.dz.toFixed(2), stung: swarm.stung, leave: swarm.leave > 0 } }; },
  get balloons() { return balloonSets.map(b => ({ z: b.z, n: b.n, got: b.got, done: b.done, u: b.list.map(s => +s.bal.u.toFixed(2)), ahead: +(gull.position.z - b.z).toFixed(1) })); },
  get flamingos() { return flamFlocks.map(f => ({ z0: f.z0, n: f.n, delta: !!f.delta, storks: f.birds.filter(b => b.sp === 0).length, herons: f.birds.filter(b => b.sp === 1).length, birds: f.birds.length, up: f.birds.filter(b => b.u >= 0).length, ahead: +(gull.position.z - f.z0).toFixed(1) })); },
  get chutes() { return chutes.map(c => ({ z: c.z, tel: !!c.tel, vinc: !!c.vinc, xa: +c.xa.toFixed(2), ropeX: +c.o.x.toFixed(2), boatX: +c.boat.position.x.toFixed(2), ahead: +(gull.position.z - c.z).toFixed(1) })); },
  get gx() { return gull.position.x; }, get gz() { return gull.position.z; },
  get crashInfo() { const o = crashObs; return o ? { kind: o.kind, x: +o.x.toFixed(2), z: +o.z.toFixed(2), hw: o.hw, hd: o.hd, gx: +gull.position.x.toFixed(2), gz: +gull.position.z.toFixed(2), gy: +gull.position.y.toFixed(2) } : null; },
  get egs() { return egs.map(q => ({ kind: q.kind, ahead: +(gull.position.z - q.z0).toFixed(1), left: +(gull.position.z - q.z1).toFixed(1), z0: q.z0, z1: q.z1, done: q.done, open: q.ch && q.ch.map(c => c.open) })); }, get zseg() { return zoneHere ? [zoneHere.kind, zoneHere.last] : null; }, get egW() { return +egW.toFixed(2); }, get fogNow() { return [scene.fog.color.getHexString(), +scene.fog.near.toFixed(1), +scene.fog.far.toFixed(1)]; },
  get cans() { return cans.map(s => ({ z0: s.z0, z1: s.z1 })); },
  get feners() { return feners.map(q => ({ z0: q.z0, z1: q.z1, n: q.n, done: q.done, rows: q.rows.map(w => ({ z: w.z, x: w.x })), spot: +q.spot.position.x.toFixed(2) })); },
  get lavs() { return lavs.map(s => ({ z0: s.z0, z1: s.z1, rocks: s.rocks.map(q => ({ z: q.z, st: q.st, x: +q.x.toFixed(2), ox: +q.o.x.toFixed(2), y: +q.rock.position.y.toFixed(1) })) })); },
  get grottos() { return grottos.map(q => ({ z0: q.z0, z1: q.z1, v: q.v, done: q.done })); },
  get founts() { return founts.map(f => ({ z0: f.z0, z1: f.z1, rows: f.rows.map(r => ({ z: r.z, up: r.jets.map(j => +j.h.toFixed(1)), open: OSAKA_X[r.jets.findIndex(j => !j.up)] })) })); },
  get sutun() { return sutuns.map(s => ({ z0: s.z0, n: s.cols.length, cols: s.cols.map(c => ({ ahead: +(gull.position.z - c.z).toFixed(1), side: c.side, xa: +c.xa.toFixed(2), st: c.st, th: +(c.side * c.mesh.rotation.z).toFixed(2), ox: +c.o.x.toFixed(2), hw: +c.o.hw.toFixed(2) })) })); },
  get rize() { // deneme: Rize parçaları (jet itişi, kule kaldırması, mavna)
    return { w: +imbatW.toFixed(2), lift: +fallsLift.toFixed(2), gx: +gull.position.x.toFixed(2), gy: +gull.position.y.toFixed(2), steam: steams.length,
      jets: imbats.filter(b => b.jet).map(b => ({ ahead: +(gull.position.z - b.jet.srcZ).toFixed(1), dir: b.dir, phase: b.jet.phase, spool: +b.jet.spool.toFixed(2), y: +b.jet.y.toFixed(1), pz: +(gull.position.z - b.jet.z).toFixed(1), px: +b.jet.x.toFixed(1), vis: b.jet.plane.visible, got: b.sims.filter(s => s.taken).length, sims: b.sims.length })),
      kules: falls.filter(f => f.kule).map(f => ({ ahead: +(gull.position.z - f.zA).toFixed(1), dir: f.dir, zc: f.kule.zc.map(z => +(gull.position.z - z).toFixed(1)), zs: f.kule.zs.map(([a, b]) => [+(gull.position.z - a).toFixed(1), +(gull.position.z - b).toFixed(1)]), burst: f.kule.burst })),
      mavnas: pirates.filter(p => p.mavna).map(p => ({ ahead: +(gull.position.z - p.z).toFixed(1), gapX: +p.gapX.toFixed(2) })) };
  },
  get falls() { return { lift: +fallsLift.toFixed(2), w: +fallsW.toFixed(2), y: +gull.position.y.toFixed(2), list: falls.map(f => ({ z: f.z, zA: f.zA, zB: f.zB, dir: f.dir, ahead: +(gull.position.z - f.zA).toFixed(1) })) }; },
  get beach() { return { run: { ...beachRun }, list: beaches.map(b => ({ id: b.id, side: b.side, ahead: +(gull.position.z - b.z - BEACH_LEN / 2).toFixed(1), pairs: b.pairs })) }; },
  get people() { return { all: people.length, sit: people.filter(p => p.sit).length, feed: people.filter(p => p.feeder).length, hold: people.filter(p => p.simit).length }; },
  get salons() { return ferries.filter(f => f.salon).map(f => ({ x: +f.salon.x.toFixed(2), ahead: +(gull.position.z - f.salon.z).toFixed(1) })); },
  get bins() { return bins.map(b => ({ x: +b.s.x.toFixed(1), ahead: +(gull.position.z - b.z).toFixed(1), u: +b.s.bin.u.toFixed(2), taken: !!b.s.taken })); },
  get cats() { return cats.map(c => ({ ahead: +(gull.position.z - c.z).toFixed(1), done: c.done })); },
  get bridges() { return bridges.map(b => ({ ahead: +(gull.position.z - b.z).toFixed(1), done: b.done, kp: b.kp, path: b.path, gx: +gull.position.x.toFixed(2) })); },
  get dolphins() { return dolphins.map(f => ({ ax: +f.ax.toFixed(1), x: +f.mesh.position.x.toFixed(1), y: +f.mesh.position.y.toFixed(1), u: +f.u.toFixed(2), got: f.got, ahead: +(gull.position.z - f.z).toFixed(1) })); },
  get shed() { return { on: shedOn, hidden: decor.filter(d => d.shed && !d.mesh.visible).length, total: decor.filter(d => d.shed).length }; },
  get freeSpin() { return freeSpin(); }, get today() { return dayKey(); }, get dailyReady() { return dailyState().ready; },
  get crossers() { return crossers.map(c => ({ x: +c.o.x.toFixed(1), ahead: +(gull.position.z - c.z).toFixed(1) })); },
  get endB() { return +endB().toFixed(2); }, get genM() { return Math.round(-genZ / 2); }, // deneme: son 3 iskele zorluğu
  get movAll() { return { gen: movers.map(m => ({ z: m.z, R: m.R, step: 0.4, at: Array.from({ length: Math.ceil(2 * m.R / 0.4) + 1 }, (_, i) => { const gz = m.z - m.R + i * 0.4; return m.at(gz).filter(b => Math.abs(gz - b.z) < b.hd + HIT.obs).map(b => [+(b.x - b.hw).toFixed(3), +(b.x + b.hw).toFixed(3)]); }), kind: m.obs[0].kind })), sails: crossers.map(c => ({ xa: c.xa, side: c.side, k: c.k, z: c.z })), pirates: pirates.map(p => ({ xa: p.xa, side: p.side, k: p.k, z: p.z, os: p.os.map(q => ({ off: q.off, hw: q.o.hw, hd: q.o.hd, z: q.o.z, top: q.o.top, kind: q.o.kind })) })),
    cols: sutuns.flatMap(s => s.cols.map(c => ({ z: c.z, hd: c.o.hd, at: Array.from({ length: 21 }, (_, i) => { const dz = (i - 10) * 0.1, b = colBox(c.xb, c.side, colTh(c.ta - dz / s.v), FLY_Y); return b ? [+(b.x - b.hw).toFixed(3), +(b.x + b.hw).toFixed(3)] : null; }) }))) }; }, // sütun: martının z'si c.z + (i-10)*0,1 iken kutu // deneme: geçilebilirlik denetimi
  get thrown() { return { ...thrownStat, live: simits.filter(s => s.th).length, boats: boats.length, scene: scene.children.length, flying: simits.filter(s => s.th && !s.taken && s.th.u > 0.45 && s.th.u < 0.8).length }; },
  get mem() { return { ...renderer.info.memory, programs: renderer.info.programs.length }; }, get renderer() { return renderer; }, get scene() { return scene; }, get camera() { return camera; }, get glint() { return glint; },
  pause, resume, get turns() { return turns.map(u => ({ ...u })); }, get bank() { return lean; }, get heading() { return heading; }, get speed() { return speed; }, addPoints: n => (points += n), power: (k) => { pw[k] = dur(k); renderPowers(); }, get ups() { return { ...ups }; }, setUps: n => { for (const k in ups) ups[k] = n; }, setGod: (b) => (god = !!b), spdAt: m => spdAt(m) * cityKAt(m), get cityIdx() { return cityIdx(); }, setQuality,
};
// ses bağlamı başlık ekranında boşta kurulur (askıda); ilk dokunuş yalnızca açar → kalkış karesi donmaz
setTimeout(() => (window.requestIdleCallback || (f => f()))(() => audio.prepare(), { timeout: 2000 }), 1200);
