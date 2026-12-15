// ---------------- şehirler: her biri kendi iskele hattı, rengi ve ufku ----------------
// Sıradaki şehir, öncekinin son iskelesine varınca açılır. Cüzdan her yerde simit; şehir yalnız hattı ve görünümü değiştirir.
// stops: [ad, metre, yönelme hâli ("Konak'a 120 m kaldı"), ilk varışta hediye simit]
// routeKey: varılan en uzak iskele (İstanbul eski anahtarı korur, kayıtlar bozulmasın). was: v3.3 öncesi iskeleler [ad, metre]; kayıtlı sıra numarası bir kez ada göre yeni hatta taşınır.
// Son iskele adı aynı kalmalı: eskiden bitiren yine bitirmiş sayılır, sonraki şehir kilitlenmez
// bait: toplanan yem (simit/gevrek), bridges/maiden: İstanbul'a özgü köprü ve Kız Kulesi, imbat/balloons/regatta/flamingo: İzmir'in rüzgâr şeritleri, Kordon balonları, yelken yarışı ve Kuş Cenneti flamingoları, pirate/falls/beach/parasail: Antalya'nın korsan teknesi, Düden şelalesi, plaj şemsiyeleri ve paraşüt teknesi,
// balloons+marina/caretta/yamac/ari: Muğla'nın özgün parçaları (Bodrum marinasında balonlar, Dalyan kaplumbağaları, Ölüdeniz yamaç paraşütü, çam balı arıları); oldK: aşağıdaki kopya kalıpların aralığı çarpanı (seyrek gelsinler)
// mill/gulet/diver/cup: Muğla'nın yel değirmeni rüzgârı (imbat kalıbı), Mavi Yolculuk guleti (korsan kalıbı), sünger dalgıcı kabarcıkları (şelale kalıbı) ve Bodrum Cup (yelken yarışı kalıbı)
// kopru/truva/akinti/feribot: Çanakkale'nin 1915 Köprüsü (Galata kalıbı), Truva Atı (sabit kapı), Boğaz akıntısı (imbat kalıbı, ortada yön değiştirir) ve Kilitbahir feribotu (korsan kalıbı)
// hamsi/dalga/teleferik/horon: Trabzon'un hamsi sürüsü (zıplayan balık kalıbı), Karadeniz dalgası (korsan kalıbı), Boztepe teleferiği (paraşüt kalıbı) ve horon teknesi (plaj kalıbı)
// mavna/ucak/kule: Rize'nin çay mavnası (korsan kalıbı, çuval yığınları), kalkan uçağın jet rüzgârı (imbat kalıbı, uçak şeride kuyruk verip gaz açar, sonra kalkar)
// ve çay bardağı kule (Düden kalıbının yeni hâli: LED halkası bardağı tırmanınca buhar fışkırır ve martıyı kaldırır; ışık zamanlamayı söyler)
// kale/sutun/narenciye: Mersin'in Kızkalesi (Truva kalıbı: iki kemerli kapı, avluda altın), devrilen Soli sütunları (paraşüt ipi kalıbı: devrilme martının varışına göre)
// ve narenciye teknesi (plaj renk zinciri kalıbı: portakal, limon, mandalina)
// rivK: özel parçalar açık suyun yerini aldığı için kalan açık suya eklenen rakip olasılığı (yoksa 0)
// wx: hava çarpanları [açık, yağmur, sis, kar] (yoksa mevsim olasılığı aynen; 0 = o hava bu şehirde hiç çıkmaz)
// rainK: yağmur yoğunluğu (damla sayısı ve sudaki halkalar; 1 = olağan, en çok 1,5)
// mult: puan çarpanı (zor şehir biraz daha çok puan). Türkiye'de şehir başına +0,05, Japonya 1,5, İtalya 1,6, Mısır 1,7. Sunucunun denetimi (submit_score) Türkiye ve Japonya'da eski, daha yüksek çarpanlarla böler (daha hoşgörülü); İtalya'yı 1 sayar: 1,6 ile kusursuz uçuş sınırın ~%40'ında kalır
// hard: zorluk basamağı (engeller daha erken sıklaşır, geç oyun tavanı yükselir), hunger: simit yemeden kaç saniyede acıkırsın (simit %25, altın %60 doldurur)
// zones (Japonya): denizin yerini 500-1000 m alan uzun yolculuklar [{ kind, m, len }] (main.js ZONE_KINDS); buz/kar: Sapporo'nun buz heykeli (Truva kalıbı) ve kar fırtınası (imbat kalıbı); yengec/takoyaki: Osaka'nın dev yengeç tabelası (Truva kalıbı) ve takoyaki teknesi (hamsi kalıbı); geyik/sakura: Kyoto'nun Nara geyikleri ve kiraz rüzgârı; gokkusagi/tokyokule: Tokyo'nun Gökkuşağı Köprüsü
// (1915 Köprüsü kalıbı: tabliyeden halat ve boyacı iskelesi sarkar) ve Tokyo Kulesi (çay bardağı kule kalıbı: ışık halkası tepeye varınca ışık sütunu martıyı kaldırır)
// lav/grotta: Napoli'nin Vezüv taşları (gölge martıyı izler, kilitlenir, taş oraya düşer) ve Mavi Mağarası (kıvrılan dar su yolu)
// can/fener: Cinque Terre'nin eğik çan kuleleri (sallanan çan) ve deniz feneri (gece, ışığın durduğu simit)
// eg: Mısır'ın kısa parçaları (main.js EG_PIECES), sırayla gelir: hortum (su hortumu çeker), zincir (liman zinciri, halkalı simit indirir)
// opened: bu şehir açılınca çıkan tebrik, end: son iskeleye varınca yazan cümle, after: kilitliyken menüde yazan cümle, soon: henüz hazır değil (seçicide görünür, açılmaz)
export const CITIES = [
  {
    id: 'istanbul', name: 'İstanbul', mult: 1, hard: 0, hunger: 7, routeKey: 'simit-martisi-route', bait: 'simit', bridges: true, maiden: true, end: 'Boğazı baştan sona uçtun!',
    stops: [['Kadıköy', 0, "Kadıköy'e", 0], ['Karaköy', 350, "Karaköy'e", 25], ['Beşiktaş', 900, "Beşiktaş'a", 50], ['Ortaköy', 1500, "Ortaköy'e", 75],
      ['Arnavutköy', 2200, "Arnavutköy'e", 100], ['Bebek', 2900, "Bebek'e", 125], ['Rumeli Hisarı', 3700, "Rumeli Hisarı'na", 150], ['Emirgan', 4450, "Emirgan'a", 200],
      ['İstinye', 5250, "İstinye'ye", 225], ['Yeniköy', 5950, "Yeniköy'e", 250], ['Tarabya', 6650, "Tarabya'ya", 300], ['Sarıyer', 7350, "Sarıyer'e", 350], ['Karadeniz', 8150, "Karadeniz'e", 750]],
    was: [['Kadıköy', 0], ['Karaköy', 400], ['Beşiktaş', 1000], ['Ortaköy', 1700], ['Bebek', 2500], ['Rumeli Hisarı', 3400], ['Emirgan', 4400], ['Sarıyer', 5500], ['Karadeniz', 6800]],
  },
  {
    id: 'izmir', name: 'İzmir', mult: 1.05, hard: 1, hunger: 6.5, opened: 'Tebrikler! İzmir açıldı!', routeKey: 'simit-martisi-route-izmir', bait: 'gevrek', wx: [1, 1, 1, 0], rivK: 0.55, imbat: true, balloons: true, regatta: true, flamingo: true, end: 'Körfezi baştan sona uçtun!', after: "İstanbul'u bitirince açılır",
    stops: [['Üçkuyular', 0, "Üçkuyular'a", 0], ['Güzelyalı', 550, "Güzelyalı'ya", 40], ['Göztepe', 1150, "Göztepe'ye", 60], ['Konak', 1850, "Konak'a", 80],
      ['Pasaport', 2650, "Pasaport'a", 100], ['Kordon', 3400, "Kordon'a", 130], ['Alsancak', 4300, "Alsancak'a", 160], ['Bayraklı', 5350, "Bayraklı'ya", 200],
      ['Turan', 6400, "Turan'a", 240], ['Alaybey', 7550, "Alaybey'e", 280], ['Karşıyaka', 8750, "Karşıyaka'ya", 340], ['Bostanlı', 10500, "Bostanlı'ya", 1000]],
    was: [['Üçkuyular', 0], ['Göztepe', 600], ['Konak', 1500], ['Pasaport', 2650], ['Alsancak', 3950], ['Bayraklı', 5500], ['Karşıyaka', 7300], ['Bostanlı', 10000]],
  },
  {
    id: 'antalya', name: 'Antalya', mult: 1.1, hard: 2, hunger: 6, opened: 'Tebrikler! Antalya açıldı!', routeKey: 'simit-martisi-route-antalya', bait: 'simit', rivK: 0.4, pirate: true, falls: true, beach: true, parasail: true, end: 'Antalya kıyısını baştan sona uçtun!', after: "İzmir'i bitirince açılır",
    stops: [['Konyaaltı', 0, "Konyaaltı'na", 0], ['Atatürk Parkı', 600, "Atatürk Parkı'na", 45], ['Kaleiçi', 1300, "Kaleiçi'ne", 65], ['Mermerli', 2100, "Mermerli'ye", 90],
      ['Hıdırlık', 3000, "Hıdırlık'a", 115], ['Karaalioğlu', 3950, "Karaalioğlu'na", 145], ['Falez', 5000, "Falez'e", 180], ['Şirinyalı', 6150, "Şirinyalı'ya", 220],
      ['Lara', 7350, "Lara'ya", 270], ['Düden', 8650, "Düden'e", 330], ['Güzeloba', 10500, "Güzeloba'ya", 420], ['Kundu', 13150, "Kundu'ya", 1500]],
    was: [['Konyaaltı', 0], ['Kaleiçi', 800], ['Mermerli', 1900], ['Karaalioğlu', 3300], ['Falez', 4900], ['Lara', 6700], ['Düden', 8900], ['Kundu', 12500]],
  },
  {
    id: 'mugla', name: 'Muğla', mult: 1.15, hard: 2.4, hunger: 5.7, rivK: 0.4, opened: 'Tebrikler! Muğla açıldı!', routeKey: 'simit-martisi-route-mugla', bait: 'simit', mill: true, gulet: true, diver: true, cup: true, balloons: true, marina: true, caretta: true, yamac: true, ari: true, oldK: 1.6, end: 'Bodrum yarımadasını baştan sona uçtun!', after: "Antalya'yı bitirince açılır",
    stops: [['Bodrum', 0, "Bodrum'a", 0], ['Kumbahçe', 600, "Kumbahçe'ye", 50], ['Torba', 1300, "Torba'ya", 70], ['Gündoğan', 2100, "Gündoğan'a", 95],
      ['Türkbükü', 3000, "Türkbükü'ne", 120], ['Gölköy', 3950, "Gölköy'e", 150], ['Yalıkavak', 5000, "Yalıkavak'a", 190], ['Gümüşlük', 6150, "Gümüşlük'e", 230],
      ['Turgutreis', 7350, "Turgutreis'e", 280], ['Akyarlar', 8750, "Akyarlar'a", 340], ['Bitez', 10750, "Bitez'e", 440], ['Gümbet', 13550, "Gümbet'e", 1600]],
  },
  {
    id: 'canakkale', name: 'Çanakkale', mult: 1.2, hard: 2.8, hunger: 5.4, rivK: 0.4, opened: 'Tebrikler! Çanakkale açıldı!', routeKey: 'simit-martisi-route-canakkale', bait: 'simit', kopru: true, truva: true, akinti: true, feribot: true, end: 'Çanakkale Boğazını baştan sona uçtun!', after: "Muğla'yı bitirince açılır",
    stops: [['Lapseki', 0, "Lapseki'ye", 0], ['Umurbey', 600, "Umurbey'e", 55], ['Köprübaşı', 1300, "Köprübaşı'na", 75], ['Kordon', 2100, "Kordon'a", 100],
      ['Saat Kulesi', 3000, "Saat Kulesi'ne", 130], ['Kilitbahir', 3950, "Kilitbahir'e", 160], ['Kepez', 5000, "Kepez'e", 200], ['İntepe', 6200, "İntepe'ye", 245],
      ['Dardanos', 7450, "Dardanos'a", 295], ['Kumkale', 8950, "Kumkale'ye", 360], ['Seddülbahir', 11050, "Seddülbahir'e", 460], ['Truva', 14000, "Truva'ya", 1700]],
  },
  {
    id: 'trabzon', name: 'Trabzon', mult: 1.25, hard: 3.2, hunger: 5.1, rivK: 0.4, wx: [0.45, 4, 0.9, 0], rainK: 1.2, opened: 'Tebrikler! Trabzon açıldı!', routeKey: 'simit-martisi-route-trabzon', bait: 'simit', hamsi: true, dalga: true, teleferik: true, horon: true, end: 'Trabzon kıyısını baştan sona uçtun!', after: "Çanakkale'yi bitirince açılır",
    stops: [['Akçaabat', 0, "Akçaabat'a", 0], ['Söğütlü', 600, "Söğütlü'ye", 60], ['Kaşüstü', 1300, "Kaşüstü'ne", 80], ['Ganita', 2100, "Ganita'ya", 105],
      ['Meydan', 3000, "Meydan'a", 135], ['Boztepe', 4050, "Boztepe'ye", 170], ['Değirmendere', 5100, "Değirmendere'ye", 210], ['Moloz', 6200, "Moloz'a", 255],
      ['Yomra', 7550, "Yomra'ya", 310], ['Arsin', 9000, "Arsin'e", 380], ['Araklı', 11200, "Araklı'ya", 480], ['Sürmene', 14450, "Sürmene'ye", 1800]],
  },
  {
    id: 'samsun', name: 'Samsun', mult: 1.3, hard: 3.6, hunger: 4.8, rivK: 0.4, opened: 'Tebrikler! Samsun açıldı!', routeKey: 'simit-martisi-route-samsun', bait: 'simit', bandirma: true, delta: true, irmak: true, vinc: true, end: 'Samsun kıyısını baştan sona uçtun!', after: "Trabzon'u bitirince açılır",
    stops: [['Bafra', 0, "Bafra'ya", 0], ['Kızılırmak', 600, "Kızılırmak'a", 65], ['Engiz', 1300, "Engiz'e", 85], ['Kurupelit', 2100, "Kurupelit'e", 110],
      ['Atakum', 3000, "Atakum'a", 140], ['Amisos', 4050, "Amisos'a", 175], ['Saathane', 5100, "Saathane'ye", 220], ['Batıpark', 6300, "Batıpark'a", 265],
      ['Doğupark', 7600, "Doğupark'a", 320], ['Tekkeköy', 9200, "Tekkeköy'e", 395], ['Çarşamba', 11400, "Çarşamba'ya", 500], ['Terme', 14900, "Terme'ye", 1900]],
  },
  {
    id: 'rize', name: 'Rize', mult: 1.35, hard: 4.0, hunger: 4.6, rivK: 1, wx: [0.2, 6, 0.6, 0], rainK: 1.5, opened: 'Tebrikler! Rize açıldı!', routeKey: 'simit-martisi-route-rize', bait: 'simit', mavna: true, ucak: true, kule: true, end: 'Rize kıyısını baştan sona uçtun!', after: "Samsun'u bitirince açılır",
    stops: [['İyidere', 0, "İyidere'ye", 0], ['Derepazarı', 600, "Derepazarı'na", 65], ['Fener', 1300, "Fener'e", 90], ['Rize Kalesi', 2100, "Rize Kalesi'ne", 115],
      ['Ziraat', 3000, "Ziraat'e", 145], ['Gündoğdu', 4100, "Gündoğdu'ya", 180], ['Çayeli', 5250, "Çayeli'ne", 225], ['Madenli', 6500, "Madenli'ye", 270],
      ['Pazar', 7900, "Pazar'a", 330], ['Yeşilköy', 9450, "Yeşilköy'e", 405], ['Ardeşen', 11800, "Ardeşen'e", 510], ['Fındıklı', 15300, "Fındıklı'ya", 2000]],
  },
  {
    id: 'mersin', name: 'Mersin', mult: 1.4, hard: 4.4, hunger: 4.4, rivK: 0.4, wx: [1.4, 0.6, 0.5, 0], opened: 'Tebrikler! Mersin açıldı!', routeKey: 'simit-martisi-route-mersin', bait: 'simit', kale: true, sutun: true, narenciye: true, end: 'Mersin kıyısını baştan sona uçtun!', after: "Rize'yi bitirince açılır",
    stops: [['Mersin Limanı', 0, "Mersin Limanı'na", 0], ['Kültür Parkı', 600, "Kültür Parkı'na", 70], ['Marina', 1300, "Marina'ya", 95], ['Yenişehir', 2100, "Yenişehir'e", 120],
      ['Mezitli', 3000, "Mezitli'ye", 150], ['Soli', 4100, "Soli'ye", 185], ['Tece', 5250, "Tece'ye", 230], ['Davultepe', 6500, "Davultepe'ye", 280],
      ['Tömük', 7900, "Tömük'e", 340], ['Erdemli', 9450, "Erdemli'ye", 415], ['Ayaş', 11800, "Ayaş'a", 520], ['Kızkalesi', 15750, "Kızkalesi'ne", 2100]],
  },
  {
    id: 'tokyo', country: 'jp', name: 'Tokyo', mult: 1.5, hard: 4.55, hunger: 4.3, rivK: 0.4, wx: [1, 1, 0.6, 0.3], opened: 'Tebrikler! Tokyo açıldı!', routeKey: 'simit-martisi-route-tokyo', bait: 'simit', gokkusagi: true, tokyokule: true, end: "Tokyo Körfezi'ni baştan sona uçtun!", after: "Mersin'i bitirince açılır",
    zones: [{ kind: 'neon', m: 1420, len: 1100 }, { kind: 'shinkansen', m: 3150, len: 1100 }],
    stops: [['Hinode', 0, "Hinode'ye", 0], ['Takeshiba', 600, "Takeshiba'ya", 70], ['Odaiba', 1300, "Odaiba'ya", 95], ['Shinagawa', 2650, "Shinagawa'ya", 120],
      ['Tennozu', 3000, "Tennozu'ya", 150], ['Haneda', 4450, "Haneda'ya", 185], ['Kawasaki', 5300, "Kawasaki'ye", 230], ['Toyosu', 6600, "Toyosu'ya", 280],
      ['Harumi', 8000, "Harumi'ye", 340], ['Tsukiji', 9500, "Tsukiji'ye", 415], ['Kasai', 11900, "Kasai'ye", 520], ['Maihama', 16000, "Maihama'ya", 2200]],
  },
  {
    id: 'kyoto', country: 'jp', name: 'Kyoto', mult: 1.52, hard: 4.7, hunger: 4.2, rivK: 0.4, wx: [1, 1.2, 0.8, 0.2], opened: 'Tebrikler! Kyoto açıldı!', routeKey: 'simit-martisi-route-kyoto', bait: 'simit', geyik: true, sakura: true, end: "Kyoto kıyısını baştan sona uçtun!", after: "Tokyo'yu bitirince açılır",
    zones: [{ kind: 'torii', m: 1420, len: 1100 }, { kind: 'bambu', m: 3160, len: 1100 }],
    stops: [['Higashi-Maizuru', 0, "Higashi-Maizuru'ya", 0], ['Nishi-Maizuru', 600, "Nishi-Maizuru'ya", 75], ['Yura', 1300, "Yura'ya", 100], ['Kurita', 2650, "Kurita'ya", 125],
      ['Miyazu', 3000, "Miyazu'ya", 155], ['Amanohashidate', 4450, "Amanohashidate'ye", 190], ['Ine', 5300, "Ine'ye", 240], ['Kamanyu', 6600, "Kamanyu'ya", 290],
      ['Taiza', 8000, "Taiza'ya", 350], ['Amino', 9500, "Amino'ya", 430], ['Hamazume', 11900, "Hamazume'ye", 540], ['Kumihama', 16300, "Kumihama'ya", 2300]],
  },
  {
    id: 'osaka', country: 'jp', name: 'Osaka', mult: 1.54, hard: 4.8, hunger: 4.1, rivK: 0.4, wx: [1, 1, 0.7, 0.2], opened: 'Tebrikler! Osaka açıldı!', routeKey: 'simit-martisi-route-osaka', bait: 'simit', yengec: true, takoyaki: true, end: "Osaka Körfezi'ni baştan sona uçtun!", after: "Kyoto'yu bitirince açılır",
    zones: [{ kind: 'sushi', m: 1420, len: 1100 }, { kind: 'dotonbori', m: 3150, len: 1100 }],
    stops: [['Tempozan', 0, "Tempozan'a", 0], ['Sakurajima', 600, "Sakurajima'ya", 80], ['Bentencho', 1300, "Bentencho'ya", 105], ['Kujo', 2650, "Kujo'ya", 130],
      ['Nakanoshima', 3000, "Nakanoshima'ya", 160], ['Namba', 4450, "Namba'ya", 195], ['Shinsekai', 5300, "Shinsekai'ye", 250], ['Sumiyoshi', 6600, "Sumiyoshi'ye", 300],
      ['Sakai', 8000, "Sakai'ye", 360], ['Takaishi', 9500, "Takaishi'ye", 445], ['Kishiwada', 11900, "Kishiwada'ya", 560], ['Rinku', 16600, "Rinku'ya", 2400]],
  },
  {
    id: 'sapporo', country: 'jp', name: 'Sapporo', mult: 1.56, hard: 4.9, hunger: 4.0, rivK: 0.4, wx: [1, 0.3, 0.6, 0.3], opened: 'Tebrikler! Sapporo açıldı!', routeKey: 'simit-martisi-route-sapporo', bait: 'simit', buz: true, kar: true, end: "Ishikari Körfezi'ni baştan sona uçtun!", after: "Osaka'yı bitirince açılır",
    zones: [{ kind: 'snowfest', m: 1450, len: 1100 }, { kind: 'skijump', m: 3250, len: 1100 }],
    stops: [['Shukutsu', 0, "Shukutsu'ya", 0], ['Takashima', 600, "Takashima'ya", 85], ['Temiya', 1300, "Temiya'ya", 110], ['Otaru', 2650, "Otaru'ya", 135],
      ['Asari', 3000, "Asari'ye", 165], ['Zenibako', 4450, "Zenibako'ya", 200], ['Hoshioki', 5300, "Hoshioki'ye", 255], ['Ishikari', 6600, "Ishikari'ye", 310],
      ['Atsuta', 8000, "Atsuta'ya", 370], ['Hamamasu', 9500, "Hamamasu'ya", 455], ['Mashike', 11900, "Mashike'ye", 570], ['Rumoi', 16900, "Rumoi'ye", 2500]],
  },
  {
    id: 'venedik', country: 'it', name: 'Venedik', mult: 1.6, hard: 5.0, hunger: 3.9, rivK: 0.4, wx: [1, 0.8, 0.7, 0.1], opened: 'Tebrikler! Venedik açıldı!', routeKey: 'simit-martisi-route-venedik', bait: 'simit', ponte: true, konfeti: true, end: "Venedik lagününü baştan sona uçtun!", after: "Sapporo'yu bitirince açılır",
    zones: [{ kind: 'canal', m: 1450, len: 1100 }, { kind: 'piazza', m: 3250, len: 1100 }],
    stops: [['San Marco', 0, "San Marco'ya", 0], ['Giudecca', 600, "Giudecca'ya", 90], ['Lido', 1300, "Lido'ya", 115], ['Murano', 2650, "Murano'ya", 140],
      ['Burano', 3000, "Burano'ya", 170], ['Torcello', 4450, "Torcello'ya", 205], ['Punta Sabbioni', 5300, "Punta Sabbioni'ye", 260], ['Jesolo', 6600, "Jesolo'ya", 315],
      ['Eraclea', 8000, "Eraclea'ya", 380], ['Caorle', 9500, "Caorle'ye", 465], ['Bibione', 11900, "Bibione'ye", 580], ['Trieste', 17200, "Trieste'ye", 2600]],
  },
  {
    id: 'napoli', country: 'it', name: 'Napoli', mult: 1.62, hard: 5.1, hunger: 3.8, rivK: 0.4, wx: [1.3, 0.5, 0.5, 0], opened: 'Tebrikler! Napoli açıldı!', routeKey: 'simit-martisi-route-napoli', bait: 'simit', lav: true, grotta: true, end: "Napoli Körfezi'ni baştan sona uçtun!", after: "Venedik'i bitirince açılır",
    zones: [{ kind: 'pizza', m: 1450, len: 1100 }, { kind: 'limoni', m: 3250, len: 1100 }],
    stops: [['Beverello', 0, "Beverello'ya", 0], ['Mergellina', 600, "Mergellina'ya", 95], ['Posillipo', 1300, "Posillipo'ya", 120], ['Nisida', 2650, "Nisida'ya", 145],
      ['Pozzuoli', 3000, "Pozzuoli'ye", 175], ['Procida', 4450, "Procida'ya", 210], ['Ischia', 5300, "Ischia'ya", 265], ['Capri', 6600, "Capri'ye", 320],
      ['Sorrento', 8000, "Sorrento'ya", 385], ['Positano', 9500, "Positano'ya", 470], ['Amalfi', 11900, "Amalfi'ye", 590], ['Salerno', 17500, "Salerno'ya", 2700]],
  },
  {
    id: 'roma', country: 'it', name: 'Roma', mult: 1.64, hard: 5.2, hunger: 3.7, rivK: 0.4, wx: [1.2, 0.7, 0.6, 0], opened: 'Tebrikler! Roma açıldı!', routeKey: 'simit-martisi-route-roma', bait: 'simit', kemer: true, fiskiye: true, end: "Roma kıyısını baştan sona uçtun!", after: "Napoli'yi bitirince açılır",
    zones: [{ kind: 'via', m: 1000, len: 1500 }, { kind: 'arena', m: 3300, len: 1600 }], // Roma çoğu karada: ilk 5 km'nin ~3 km'si yol ve arena
    stops: [['Fiumicino', 0, "Fiumicino'ya", 0], ['Ostia', 550, "Ostia'ya", 100], ['Castel Fusano', 2700, "Castel Fusano'ya", 190], ['Torvaianica', 3150, "Torvaianica'ya", 150],
      ['Ardea', 5100, "Ardea'ya", 260], ['Anzio', 6000, "Anzio'ya", 230], ['Nettuno', 7000, "Nettuno'ya", 250],
      ['Sabaudia', 8300, "Sabaudia'ya", 330], ['Capocotta', 9700, "Capocotta'ya", 420], ['Terracina', 12000, "Terracina'ya", 600], ['Gaeta', 17800, "Gaeta'ya", 2800]],
  },
  {
    id: 'cinqueterre', country: 'it', name: 'Cinque Terre', mult: 1.66, hard: 5.3, hunger: 3.6, rivK: 0.4, wx: [1.3, 0.6, 0.5, 0], opened: 'Tebrikler! Cinque Terre açıldı!', routeKey: 'simit-martisi-route-cinqueterre', bait: 'simit', can: true, fener: true, end: "Cinque Terre kıyısını baştan sona uçtun!", after: "Roma'yı bitirince açılır",
    zones: [{ kind: 'borgo', m: 1000, len: 1500 }, { kind: 'uliveto', m: 3300, len: 1600 }], // çoğu karada: uçurum köyü ve zeytinlik
    stops: [['Riomaggiore', 0, "Riomaggiore'ye", 0], ['Manarola', 550, "Manarola'ya", 105], ['Corniglia', 2700, "Corniglia'ya", 195], ['Vernazza', 3150, "Vernazza'ya", 155],
      ['Monterosso', 5100, "Monterosso'ya", 265], ['Levanto', 6000, "Levanto'ya", 235], ['Moneglia', 7000, "Moneglia'ya", 255],
      ['Sestri Levante', 8300, "Sestri Levante'ye", 340], ['Rapallo', 9700, "Rapallo'ya", 430], ['Portofino', 12000, "Portofino'ya", 610], ['Genova', 18100, "Genova'ya", 2900]],
  },
  {
    id: 'iskenderiye', country: 'eg', name: 'İskenderiye', mult: 1.7, hard: 5.32, hunger: 3.6, rivK: 0.4, wx: [1.4, 0.5, 0.5, 0], opened: 'Tebrikler! İskenderiye açıldı!', routeKey: 'simit-martisi-route-iskenderiye', bait: 'simit', eg: ['hortum', 'zincir'], end: "İskenderiye kıyısını baştan sona uçtun!", after: "Cinque Terre'yi bitirince açılır",
    zones: [{ kind: 'kutup', m: 1000, len: 1500 }, { kind: 'batik', m: 3300, len: 1600 }], // kütüphane salonu ve su altındaki batık şehir
    stops: [['Agami', 0, "Agami'ye", 0], ['El Mex', 550, "El Mex'e", 110], ['Anfushi', 2700, "Anfushi'ye", 200], ['Kaitbay', 3150, "Kaitbay'a", 160],
      ['Raml', 5100, "Raml'a", 270], ['Stanley', 6000, "Stanley'ye", 240], ['Sidi Gaber', 7000, "Sidi Gaber'e", 260],
      ['Montaza', 8300, "Montaza'ya", 350], ['Maamoura', 9700, "Maamoura'ya", 440], ['Abu Kir', 12000, "Abu Kir'e", 620], ['Rosetta', 18400, "Rosetta'ya", 3000]],
  },
  {
    id: 'kahire', country: 'eg', name: 'Kahire', mult: 1.72, hard: 5.34, hunger: 3.6, rivK: 0.4, wx: [1.7, 0.2, 0.5, 0], opened: 'Tebrikler! Kahire açıldı!', routeKey: 'simit-martisi-route-kahire', bait: 'simit', eg: ['kedi', 'sahin'], end: "Kahire'de Nil'i baştan sona uçtun!", after: "İskenderiye'yi bitirince açılır",
    zones: [{ kind: 'carsi', m: 1000, len: 1500 }, { kind: 'piramit', m: 3300, len: 1600 }], // Han çarşısı ve piramitler
    stops: [['Zamalek', 0, "Zamalek'e", 0], ['Gezira', 550, "Gezira'ya", 110], ['Maspero', 2700, "Maspero'ya", 200], ['Rawda', 3150, "Rawda'ya", 160],
      ['Giza', 5100, "Giza'ya", 270], ['Maadi', 6000, "Maadi'ye", 240], ['Tura', 7000, "Tura'ya", 260],
      ['Helwan', 8300, "Helwan'a", 350], ['Memfis', 9700, "Memfis'e", 440], ['Dahşur', 12000, "Dahşur'a", 620], ['Fayyum', 18500, "Fayyum'a", 3050]],
  },
  {
    id: 'luksor', country: 'eg', name: 'Luksor', mult: 1.74, hard: 5.36, hunger: 3.6, rivK: 0.4, wx: [1.9, 0, 0.4, 0], opened: 'Tebrikler! Luksor açıldı!', routeKey: 'simit-martisi-route-luksor', bait: 'simit', eg: ['saz', 'terazi'], end: "Luksor'da Nil'i baştan sona uçtun!", after: "Kahire'yi bitirince açılır",
    zones: [{ kind: 'karnak', m: 1000, len: 1500 }, { kind: 'vadi', m: 3300, len: 1600 }], // Karnak salonu ve Krallar Vadisi
    stops: [['Dendera', 0, "Dendera'ya", 0], ['Kena', 550, "Kena'ya", 110], ['Karnak', 2700, "Karnak'a", 200], ['Luksor', 3150, "Luksor'a", 160],
      ['Gurna', 5100, "Gurna'ya", 270], ['Armant', 6000, "Armant'a", 240], ['Tod', 7000, "Tod'a", 260],
      ['Esna', 8300, "Esna'ya", 350], ['El Kab', 9700, "El Kab'a", 440], ['Edfu', 12000, "Edfu'ya", 620], ['Silsila', 18600, "Silsila'ya", 3100]],
  },
  {
    id: 'asvan', country: 'eg', name: 'Asvan', mult: 1.76, hard: 5.38, hunger: 3.6, rivK: 0.4, wx: [1.9, 0, 0.4, 0], opened: 'Tebrikler! Asvan açıldı!', routeKey: 'simit-martisi-route-asvan', bait: 'simit', eg: ['fil', 'baraj'], end: "Asvan'da Nil'i baştan sona uçtun!", after: "Luksor'u bitirince açılır",
    zones: [{ kind: 'nubya', m: 1000, len: 1500 }, { kind: 'abu', m: 3300, len: 1600 }], // Nubya köyü ve Abu Simbel
    stops: [['Kom Ombo', 0, "Kom Ombo'ya", 0], ['Daraw', 550, "Daraw'a", 110], ['Elefantin', 2700, "Elefantin'e", 200], ['Asvan', 3150, "Asvan'a", 160],
      ['Seheyl', 5100, "Seheyl'e", 270], ['Philae', 6000, "Philae'ye", 240], ['Kalabşa', 7000, "Kalabşa'ya", 260],
      ['Amada', 8300, "Amada'ya", 350], ['Toşka', 9700, "Toşka'ya", 440], ['Nasır Gölü', 12000, "Nasır Gölü'ne", 620], ['Abu Simbel', 18700, "Abu Simbel'e", 3200]],
  },
  // ---- Brezilya: modeller brazil.js, kısa parçalar yine eg listesinde (main.js EG_PIECES) ----
  {
    id: 'rio', country: 'br', name: 'Rio', mult: 1.78, hard: 5.4, hunger: 3.6, rivK: 0.4, wx: [1.4, 0.5, 0.4, 0], opened: 'Tebrikler! Rio açıldı!', routeKey: 'simit-martisi-route-rio', bait: 'simit', eg: ['havai', 'dalga'], end: "Rio'nun kıyılarını baştan sona uçtun!", after: "Asvan'ı bitirince açılır",
    zones: [{ kind: 'samba', m: 1000, len: 1500 }, { kind: 'stad', m: 3300, len: 1600 }], // samba geçidi ve büyük stat
    stops: [['Niterói', 0, "Niterói'ye", 0], ['Flamengo', 550, "Flamengo'ya", 110], ['Botafogo', 2700, "Botafogo'ya", 200], ['Urca', 3150, "Urca'ya", 160],
      ['Copacabana', 5100, "Copacabana'ya", 270], ['Ipanema', 6000, "Ipanema'ya", 240], ['Leblon', 7000, "Leblon'a", 260],
      ['Barra', 8300, "Barra'ya", 350], ['Grumari', 9700, "Grumari'ye", 440], ['Ilha Grande', 12000, "Ilha Grande'ye", 620], ['Paraty', 18800, "Paraty'ye", 3300]],
  },
  {
    id: 'manaus', country: 'br', name: 'Manaus', mult: 1.8, hard: 5.42, hunger: 3.6, rivK: 0.4, wx: [1, 1, 0.8, 0], opened: 'Tebrikler! Manaus açıldı!', routeKey: 'simit-martisi-route-manaus', bait: 'simit', eg: ['pirana', 'papagan'], end: "Manaus'ta Amazon'u baştan sona uçtun!", after: "Rio'yu bitirince açılır",
    zones: [{ kind: 'orman', m: 1000, len: 1500 }, { kind: 'opera', m: 3300, len: 1600 }], // yağmur ormanı ve Amazon operası
    stops: [['Itacoatiara', 0, "Itacoatiara'ya", 0], ['Careiro', 550, "Careiro'ya", 110], ['Iranduba', 2700, "Iranduba'ya", 200], ['Ponta Negra', 3150, "Ponta Negra'ya", 160],
      ['Tupé', 5100, "Tupé'ye", 270], ['Manacapuru', 6000, "Manacapuru'ya", 240], ['Novo Airão', 7000, "Novo Airão'ya", 260],
      ['Anavilhanas', 8300, "Anavilhanas'a", 350], ['Barcelos', 9700, "Barcelos'a", 440], ['Coari', 12000, "Coari'ye", 620], ['Tefé', 18900, "Tefé'ye", 3300]],
  },
  {
    id: 'iguacu', country: 'br', name: 'İguazu', mult: 1.82, hard: 5.44, hunger: 3.6, rivK: 0.4, wx: [1.4, 0.6, 0.6, 0], opened: 'Tebrikler! İguazu açıldı!', routeKey: 'simit-martisi-route-iguacu', bait: 'simit', eg: ['firtina', 'gokkusagi'], end: 'İguazu şelalelerine kadar uçtun!', after: "Manaus'u bitirince açılır",
    zones: [{ kind: 'kelebek', m: 1000, len: 1500 }, { kind: 'selale', m: 3300, len: 1600 }], // kelebek bahçesi ve şelale vadisi
    stops: [['Guaíra', 0, "Guaíra'ya", 0], ['Porto Mendes', 550, "Porto Mendes'e", 110], ['Santa Helena', 2700, "Santa Helena'ya", 200], ['Missal', 3150, "Missal'a", 160],
      ['Itaipulândia', 5100, "Itaipulândia'ya", 270], ['São Miguel', 6000, "São Miguel'e", 240], ['Itaipu', 7000, "Itaipu'ya", 260],
      ['Três Fronteiras', 8300, "Três Fronteiras'a", 350], ['Foz do Iguaçu', 9700, "Foz do Iguaçu'ya", 440], ['Parque das Aves', 12000, "Parque das Aves'e", 620], ['Garganta do Diabo', 19000, "Garganta do Diabo'ya", 3300]],
  },
  {
    id: 'salvador', country: 'br', name: 'Salvador', mult: 1.84, hard: 5.46, hunger: 3.6, rivK: 0.4, wx: [1.4, 0.5, 0.3, 0], opened: 'Tebrikler! Salvador açıldı!', routeKey: 'simit-martisi-route-salvador', bait: 'simit', eg: ['balina', 'yelken'], end: "Salvador'un kıyılarını baştan sona uçtun!", after: "İguazu'yu bitirince açılır",
    zones: [{ kind: 'yokus', m: 1000, len: 1500 }, { kind: 'asansor', m: 3300, len: 1600 }], // renkli yokuş ve asansörlü liman
    stops: [['Praia do Forte', 0, "Praia do Forte'ye", 0], ['Arembepe', 550, "Arembepe'ye", 110], ['Itapuã', 2700, "Itapuã'ya", 200], ['Piatã', 3150, "Piatã'ya", 160],
      ['Pituba', 5100, "Pituba'ya", 270], ['Amaralina', 6000, "Amaralina'ya", 240], ['Rio Vermelho', 7000, "Rio Vermelho'ya", 260],
      ['Ondina', 8300, "Ondina'ya", 350], ['Farol da Barra', 9700, "Farol da Barra'ya", 440], ['Pelourinho', 12000, "Pelourinho'ya", 620], ['Itaparica', 19100, "Itaparica'ya", 3300]],
  },
  // ---- Amerika: modeller usa.js, kısa parçalar yine eg listesinde ----
  {
    id: 'newyork', country: 'us', name: 'New York', mult: 1.86, hard: 5.48, hunger: 3.6, rivK: 0.4, wx: [1.2, 0.6, 0.6, 0], opened: 'Tebrikler! New York açıldı!', routeKey: 'simit-martisi-route-newyork', bait: 'simit', eg: ['sisme', 'baskul'], end: "New York'u baştan sona uçtun!", after: "Salvador'u bitirince açılır",
    zones: [{ kind: 'cadde', m: 1000, len: 1500 }, { kind: 'santiye', m: 3300, len: 1600 }], // ışıklı cadde ve gökdelen şantiyesi
    stops: [['Coney Island', 0, "Coney Island'a", 0], ['Bay Ridge', 550, "Bay Ridge'e", 110], ['Red Hook', 2700, "Red Hook'a", 200], ['Battery Park', 3150, "Battery Park'a", 160],
      ['Dumbo', 5100, "Dumbo'ya", 270], ['South Street', 6000, "South Street'e", 240], ['Williamsburg', 7000, "Williamsburg'a", 260],
      ['Queens', 8300, "Queens'e", 350], ['Harlem', 9700, "Harlem'e", 440], ['Bronx', 12000, "Bronx'a", 620], ['Liberty Island', 19200, "Liberty Island'a", 3300]],
  },
  {
    id: 'neworleans', country: 'us', name: 'New Orleans', mult: 1.88, hard: 5.5, hunger: 3.6, rivK: 0.4, wx: [1.2, 0.8, 0.8, 0], opened: 'Tebrikler! New Orleans açıldı!', routeKey: 'simit-martisi-route-neworleans', bait: 'simit', eg: ['maske', 'cark'], end: "New Orleans'ı baştan sona uçtun!", after: "New York'u bitirince açılır",
    zones: [{ kind: 'caz', m: 1000, len: 1500 }, { kind: 'bataklik', m: 3300, len: 1600 }], // caz sokağı ve bataklık
    stops: [['Grand Isle', 0, "Grand Isle'a", 0], ['Port Sulphur', 550, "Port Sulphur'a", 110], ['Belle Chasse', 2700, "Belle Chasse'a", 200], ['Algiers', 3150, "Algiers'e", 160],
      ['Bywater', 5100, "Bywater'a", 270], ['Marigny', 6000, "Marigny'ye", 240], ['Jackson Square', 7000, "Jackson Square'e", 260],
      ['Canal Street', 8300, "Canal Street'e", 350], ['Garden District', 9700, "Garden District'e", 440], ['Baton Rouge', 12000, "Baton Rouge'a", 620], ['Natchez', 19300, "Natchez'e", 3300]],
  },
  {
    id: 'sanfrancisco', country: 'us', name: 'San Francisco', mult: 1.9, hard: 5.52, hunger: 3.6, rivK: 0.4, wx: [1, 0.4, 1.4, 0], opened: 'Tebrikler! San Francisco açıldı!', routeKey: 'simit-martisi-route-sanfrancisco', bait: 'simit', eg: ['fok', 'ejder'], end: "San Francisco'yu baştan sona uçtun!", after: "New Orleans'ı bitirince açılır",
    zones: [{ kind: 'kizil', m: 1000, len: 1500 }, { kind: 'tyokus', m: 3300, len: 1600 }], // kızıl köprü ve tramvay yokuşu
    stops: [['Half Moon Bay', 0, "Half Moon Bay'e", 0], ['Pacifica', 550, "Pacifica'ya", 110], ['Ocean Beach', 2700, "Ocean Beach'e", 200], ['Presidio', 3150, "Presidio'ya", 160],
      ['Marina', 5100, "Marina'ya", 270], ['Fort Mason', 6000, "Fort Mason'a", 240], ['Embarcadero', 7000, "Embarcadero'ya", 260],
      ['Oakland', 8300, "Oakland'a", 350], ['Berkeley', 9700, "Berkeley'e", 440], ['Sausalito', 12000, "Sausalito'ya", 620], ['Angel Island', 19400, "Angel Island'a", 3300]],
  },
  {
    id: 'hawaii', country: 'us', name: 'Hawaii', mult: 1.92, hard: 5.54, hunger: 3.6, rivK: 0.4, wx: [1.2, 0.4, 0.2, 0], opened: 'Tebrikler! Hawaii açıldı!', routeKey: 'simit-martisi-route-hawaii', bait: 'simit', eg: ['tup', 'kambur'], end: "Hawaii'yi baştan sona uçtun!", after: "San Francisco'yu bitirince açılır",
    zones: [{ kind: 'lavyol', m: 1000, len: 1500 }, { kind: 'luau', m: 3300, len: 1600 }], // yanardağ yolu ve ateş dansı gecesi
    stops: [['Waikiki', 0, "Waikiki'ye", 0], ['Diamond Head', 550, "Diamond Head'e", 110], ['Hanauma', 2700, "Hanauma'ya", 200], ['Kailua', 3150, "Kailua'ya", 160],
      ['Kaneohe', 5100, "Kaneohe'ye", 270], ['Laie', 6000, "Laie'ye", 240], ['Haleiwa', 7000, "Haleiwa'ya", 260],
      ['Lahaina', 8300, "Lahaina'ya", 350], ['Kihei', 9700, "Kihei'ye", 440], ['Hana', 12000, "Hana'ya", 620], ['Hilo', 19500, "Hilo'ya", 3300]],
  },
  {
    id: 'paris', country: 'fr', name: 'Paris', mult: 1.94, hard: 5.56, hunger: 3.6, rivK: 0.4, wx: [1, 0.6, 0.5, 0], opened: 'Tebrikler! Paris açıldı!', routeKey: 'simit-martisi-route-paris', bait: 'simit', eg: ['makaron', 'kilit'], end: "Paris'i baştan sona uçtun!", after: "Hawaii'yi bitirince açılır",
    zones: [{ kind: 'ressam', m: 1000, len: 1500 }, { kind: 'yaris', m: 3300, len: 1600 }], // ressamlar yokuşu ve bisiklet yarışı
    stops: [['Bercy', 0, "Bercy'ye", 0], ['Austerlitz', 550, "Austerlitz'e", 110], ['Saint-Louis', 2700, "Saint-Louis'ye", 200], ['Châtelet', 3150, "Châtelet'ye", 160],
      ['Concorde', 5100, "Concorde'a", 270], ['Alma', 6000, "Alma'ya", 240], ['Passy', 7000, "Passy'ye", 260],
      ['Javel', 8300, "Javel'e", 350], ['Boulogne', 9700, "Boulogne'a", 440], ['Saint-Cloud', 12000, "Saint-Cloud'ya", 620], ['Suresnes', 19600, "Suresnes'e", 3300]],
  },
  {
    id: 'saintmichel', country: 'fr', name: 'Saint-Michel', mult: 1.96, hard: 5.58, hunger: 3.6, rivK: 0.4, wx: [1, 0.6, 1.0, 0], opened: 'Tebrikler! Saint-Michel açıldı!', routeKey: 'simit-martisi-route-saintmichel', bait: 'simit', eg: ['ucurtma', 'istakoz'], end: "Saint-Michel'i baştan sona uçtun!", after: "Paris'i bitirince açılır",
    zones: [{ kind: 'gelgit', m: 1000, len: 1500 }, { kind: 'surici', m: 3300, len: 1600 }], // gelgit kumsalı ve kale sokağı
    stops: [['Granville', 0, "Granville'e", 0], ['Carolles', 550, "Carolles'a", 110], ['Genêts', 2700, "Genêts'ye", 200], ['Tombelaine', 3150, "Tombelaine'e", 160],
      ['Cancale', 5100, "Cancale'a", 270], ['Saint-Malo', 6000, "Saint-Malo'ya", 240], ['Dinard', 7000, "Dinard'a", 260],
      ['Cherbourg', 8300, "Cherbourg'a", 350], ['Honfleur', 9700, "Honfleur'e", 440], ['Étretat', 12000, "Étretat'ya", 620], ['Dieppe', 19700, "Dieppe'e", 3300]],
  },
  {
    id: 'nice', country: 'fr', name: 'Nice', mult: 1.98, hard: 5.6, hunger: 3.6, rivK: 0.4, wx: [1, 0.4, 0.2, 0], opened: 'Tebrikler! Nice açıldı!', routeKey: 'simit-martisi-route-nice', bait: 'simit', eg: ['flamingo', 'parfum'], end: "Nice'i baştan sona uçtun!", after: "Saint-Michel'i bitirince açılır",
    zones: [{ kind: 'lavanta', m: 1000, len: 1500 }, { kind: 'festival', m: 3300, len: 1600 }], // lavanta tarlası ve sinema festivali
    stops: [['Menton', 0, "Menton'a", 0], ['Monako', 550, "Monako'ya", 110], ['Villefranche', 2700, "Villefranche'a", 200], ['Cimiez', 3150, "Cimiez'ye", 160],
      ['Antibes', 5100, "Antibes'e", 270], ['Cannes', 6000, "Cannes'a", 240], ['Saint-Raphaël', 7000, "Saint-Raphaël'e", 260],
      ['Saint-Tropez', 8300, "Saint-Tropez'ye", 350], ['Toulon', 9700, "Toulon'a", 440], ['Cassis', 12000, "Cassis'ye", 620], ['Marsilya', 19800, "Marsilya'ya", 3300]],
  },
  {
    id: 'londra', country: 'gb', name: 'Londra', mult: 2, hard: 5.62, hunger: 3.6, rivK: 0.4, wx: [1, 1.4, 1.2, 0], opened: 'Tebrikler! Londra açıldı!', routeKey: 'simit-martisi-route-londra', bait: 'simit', eg: ['acilir', 'fincan'], end: "Londra'yı baştan sona uçtun!", after: "Nice'i bitirince açılır",
    zones: [{ kind: 'satranc', m: 1000, len: 1500 }, { kind: 'metro', m: 3300, len: 1600 }], // satranç bahçesi ve metro
    stops: [['Greenwich', 0, "Greenwich'e", 0], ['Canary Wharf', 550, "Canary Wharf'a", 110], ['Tower Bridge', 2700, "Tower Bridge'e", 200], ['Southwark', 3150, "Southwark'a", 160],
      ['Westminster', 5100, "Westminster'a", 270], ['Vauxhall', 6000, "Vauxhall'a", 240], ['Chelsea', 7000, "Chelsea'ye", 260],
      ['Battersea', 8300, "Battersea'ye", 350], ['Putney', 9700, "Putney'e", 440], ['Richmond', 12000, "Richmond'a", 620], ['Windsor', 19900, "Windsor'a", 3300]],
  },
  {
    id: 'barselona', country: 'es', name: 'Barselona', mult: 2.02, hard: 5.64, hunger: 3.6, rivK: 0.4, wx: [1, 0.4, 0.2, 0], opened: 'Tebrikler! Barselona açıldı!', routeKey: 'simit-martisi-route-barselona', bait: 'simit', eg: ['dondurma', 'plajtop'], end: "Barselona'yı baştan sona uçtun!", after: "Londra'yı bitirince açılır",
    zones: [{ kind: 'mozaik', m: 1000, len: 1500 }, { kind: 'fiesta', m: 3300, len: 1600 }], // mozaik parkı ve fiesta sokağı
    stops: [['Barceloneta', 0, "Barceloneta'ya", 0], ['Poblenou', 550, "Poblenou'ya", 110], ['Gràcia', 2700, "Gràcia'ya", 200], ['Montjuïc', 3150, "Montjuïc'e", 160],
      ['Sitges', 5100, "Sitges'e", 270], ['Tarragona', 6000, "Tarragona'ya", 240], ['Salou', 7000, "Salou'ya", 260],
      ['Peñíscola', 8300, "Peñíscola'ya", 350], ['Valensiya', 9700, "Valensiya'ya", 440], ['Alicante', 12000, "Alicante'ye", 620], ['Málaga', 20000, "Málaga'ya", 3300]],
  },
  {
    id: 'hamburg', country: 'de', name: 'Hamburg', mult: 2.04, hard: 5.66, hunger: 3.6, rivK: 0.4, wx: [1, 0.5, 0.6, 0.2], opened: 'Tebrikler! Hamburg açıldı!', routeKey: 'simit-martisi-route-hamburg', bait: 'simit', eg: ['vinc', 'ordek'], end: "Hamburg'u baştan sona uçtun!", after: "Barselona'yı bitirince açılır",
    zones: [{ kind: 'noel', m: 1000, len: 1500 }, { kind: 'guguk', m: 3300, len: 1600 }], // Noel pazarı ve guguklu orman
    stops: [['Landungsbrücken', 0, "Landungsbrücken'e", 0], ['Altona', 550, "Altona'ya", 110], ['Blankenese', 2700, "Blankenese'ye", 200], ['Wedel', 3150, "Wedel'e", 160],
      ['Cuxhaven', 5100, "Cuxhaven'e", 270], ['Bremerhaven', 6000, "Bremerhaven'e", 240], ['Helgoland', 7000, "Helgoland'a", 260],
      ['Sylt', 8300, "Sylt'e", 350], ['Kiel', 9700, "Kiel'e", 440], ['Lübeck', 12000, "Lübeck'e", 620], ['Rügen', 20000, "Rügen'e", 3300]],
  },
];
export const cityOf = id => CITIES.find(c => c.id === id) || CITIES[0];
// Japonya iskelelerinin Japonca adı: tabelada büyük yazılır, altında Latin harfli adı (9 Aralık, Arda: Japonya'da olduğumuz belli olsun)
export const JP_NAMES = {
  Hinode: '日の出', Takeshiba: '竹芝', Odaiba: 'お台場', Shinagawa: '品川', Tennozu: '天王洲', Haneda: '羽田', Kawasaki: '川崎', Toyosu: '豊洲', Harumi: '晴海', Tsukiji: '築地', Kasai: '葛西', Maihama: '舞浜',
  'Higashi-Maizuru': '東舞鶴', 'Nishi-Maizuru': '西舞鶴', Yura: '由良', Kurita: '栗田', Miyazu: '宮津', Amanohashidate: '天橋立', Ine: '伊根', Kamanyu: '蒲入', Taiza: '間人', Amino: '網野', Hamazume: '浜詰', Kumihama: '久美浜',
  Tempozan: '天保山', Sakurajima: '桜島', Bentencho: '弁天町', Kujo: '九条', Nakanoshima: '中之島', Namba: '難波', Shinsekai: '新世界', Sumiyoshi: '住吉', Sakai: '堺', Takaishi: '高石', Kishiwada: '岸和田', Rinku: 'りんくう',
  Shukutsu: '祝津', Takashima: '高島', Temiya: '手宮', Otaru: '小樽', Asari: '朝里', Zenibako: '銭函', Hoshioki: '星置', Ishikari: '石狩', Atsuta: '厚田', Hamamasu: '浜益', Mashike: '増毛', Rumoi: '留萌',
};
