/* Simit Martısı: dil tablosu. Klasik betik (modül değil): main.js'ten ve portal kopyasındaki platform.js'ten önce yüklenir.
   Kaynak dil Türkçe; metnin kendisi anahtardır. Tabloda olmayan metin Türkçe kalır.
   Dil: Ayarlar'da seçilen (localStorage), seçilmemişse tarayıcı dili (destekleniyorsa), yoksa İngilizce.
   tr/en/de/es bu dosyada; diğer diller js/lang/<kod>.js içinde, yalnızca seçilen dil yüklenir (sayfa açılırken eşzamanlı). */
(function () {
  'use strict';
  var EN = {
    "Sola kaydır": "Swipe left", "Sağa kaydır": "Swipe right", "Camlı salon": "Glass salon", "Geçitten geç": "Fly through the gap", "Rüzgâr seni yana iter": "The wind pushes you sideways", "Akıntı seni yana iter": "The current pushes you sideways", "Karşı koy": "Push back", "Sütunlar devriliyor": "The columns are falling", "Simitleri izle": "Follow the simits",
    "Yeni": "New",
    "Gör": "View",
    "Martılar kralı": "Gull king",
    "Simit sultanı": "Simit sultan",
    "Martı Yolu": "Gull Road",
    "Her simit ve her 20 m seni yolda ilerletir.": "Every simit and every 20 m move you along the road.",
    "Sonraki seviye": "Next level",
    "Balıkçı şapkası": "Fisher hat",
    "Can simidi": "Life ring",
    "Korsan şapkası": "Pirate hat",
    "Balık yakalama şansı +%10": "Fish catch chance +10%",
    "Açlık %20 yavaş bastırır": "Hunger sets in 20% slower",
    "Altın simitler cüzdana +1 simit": "Golden simits give +1 simit to the wallet",
    "Al": "Claim",
    "Sonraki uçuş için": "For the next flight",
    "Sonraki uçuşa bununla başlarsın.": "Your next flight starts with it.",
    "Günün uçuşu": "Daily flight",
    "Bugün herkes aynı rotayı uçar. Her gün yeni bir kural.": "Today everyone flies the same route. A new rule every day.",
    "Uç": "Fly",
    "Seç": "Select",
    "Altın saat": "Golden hour",
    "Tombul martı": "Chubby gull",
    "Martı simitleri fazla kaçırdı: kocaman, hantal ama simit kapmada usta.": "The gull ate one simit too many: huge and clumsy, but a master at grabbing.",
    "Dev simitler": "Giant simits",
    "Simitler kocaman: her biri iki simit sayılır.": "The simits are huge: each one counts as two.",
    "Hıçkıran martı": "Hiccuping gull",
    "Martı hıçkırık tuttu: arada bir yana sıçrar, toparla.": "The gull has the hiccups: now and then it hops sideways, steady it.",
    "hak": "tries",
    "Bugünkü hakların bitti, yarın yeni mod!": "No tries left today, a new mode tomorrow!",
    "Altın simitler iki kat sık, her virajın tepesinde bir altın.": "Golden simits twice as often, one at the top of every turn.",
    "Poyraz": "North wind",
    "Sert rüzgâr martıyı yana iter, karşı koy.": "Strong gusts push the gull sideways, steer against them.",
    "Sisli sabah": "Foggy morning",
    "Boğaz sisli: engeller geç görünür.": "The Bosphorus is foggy: hazards show up late.",
    "Hızlı vapurlar": "Fast ferries",
    "Her şey daha hızlı akar.": "Everything moves faster.",
    "Balık bereketi": "Fish feast",
    "Balıklar üç kat sık zıplar.": "Fish leap three times as often.",
    "Günün en iyisini geçtin": "You beat today's best",
    "Günün en iyin": "Today's best",
    "{n} gün seri": "{n}-day streak",
    "Bugün henüz uçmadın": "You haven't flown today",
    "ilk uçuşa": "first flight",
    "Yavru martı": "Gull chick",
    "Vapur martısı": "Ferry gull",
    "Simit avcısı": "Simit hunter",
    "Boğaz kurdu": "Bosphorus wolf",
    "İskele reisi": "Pier boss",
    "Kaptan martı": "Captain gull",
    "Efsane martı": "Legendary gull",
    "Sv": "Lv",
    "Seviye atladın!": "Level up!",
    "{n} puan kaldı": "{n} to go",
    "Sıradaki kostüm": "Next outfit",
    "Alabilirsin": "You can buy",
    "Seriyi kurtar": "Save the streak",
    "Bedava çevir": "Free spin",
    "Bugünkü bedava çevirmen hazır!": "Today's free spin is ready!",
    "Ödüller": "Rewards", "Şans çarkı": "Lucky wheel", "Balıkla ya da simitle çevir, şansını dene!": "Spin with fish or simits and try your luck!", "Yeterli balık yok": "Not enough fish", "Dönüyor…": "Spinning…", "balık": "fish", "Büyük ikramiye!": "Jackpot!", "Harika!": "Great!", "Kapat": "Close",
    "Bu ad kullanılamaz, başka bir ad seç.": "Pick another name, this one is not allowed.",
    "Sıralamada adın görünsün!": "Show your name on the leaderboard!", "Sıralamada {n}. oldun! Adın görünsün mü?": "You're #{n} on the leaderboard! Show your name?", "Martı adın": "Your gull name", "En az 2 harf yaz.": "Use at least 2 letters.", "Kaydet": "Save", "Sonra": "Later", "Adını yaz": "Type your name", "Ad seç": "Pick a name", "Yükleniyor…": "Loading…", "Bağlantı yok": "No connection", "Sıralama şu an açılamadı. İnternete bağlanınca tekrar dene.": "The leaderboard could not load. Try again once you are online.", "Henüz kimse uçmadı. İlk sen ol!": "Nobody has flown yet. Be the first!", "Sıralamaya girmek için ad seç": "Pick a name to join the leaderboard", "{p} puan daha → {r}. sıra": "{p} more points → #{r}", "{n} oyuncu": "{n} players", "Arkadaşlarını çağır": "Invite friends", "Simit Martısı sıralamasında benimle yarış!": "Race me on the Simit Seagull leaderboard!",
    "Günün fırsatı": "Deal of the day",
    // index.html
    'Martı ısınıyor…': 'Warming up the seagull…', 'Martısı': 'Seagull', 'Simitleri kap': 'Grab the simits',
    'Bacalara, direklere, martılara çarpma': 'Dodge funnels, masts and other gulls',
    'kombo': 'combo', 'Parmağını sağa sola kaydır': 'Slide your finger left and right',
    'Martı parmağını takip eder': 'The seagull follows your finger',
    'Duraklatıldı': 'Paused', 'Devam et': 'Resume', 'Ses efektleri': 'Sound effects', 'Müzik': 'Music',
    'Titreşim': 'Vibration', 'Ana menü': 'Main menu', 'Ayarlar': 'Settings', 'Tamam': 'OK', 'Dil': 'Language', 'Güçlendir': 'Power-ups', 'sn': 's', 'Tam': 'Max', 'Güçlendirmeler daha uzun sürer.': 'Your power-ups now last longer.', 'Simitle güçlendirmeleri yükselt: her seviye süreyi uzatır.': 'Upgrade power-ups with simits: every level makes them last longer.', 'Kamera': 'Camera', 'Yakın': 'Close', 'Uzak': 'Far', 'Kuş bakışı': 'Bird\'s eye', 'Martı gözü': 'Gull\'s eye',
    'Bilgisayarda: fare ya da ← → ile yönlendir, P duraklat, M sesi kapat.': 'On desktop: steer with the mouse or ← →, P to pause, M to mute.',
    'Pat!': 'Bonk!', 'Puan': 'Score', 'Yeni rekor!': 'New best!', 'simit': 'simits', 'mesafe': 'distance',
    'en iyi seri': 'best streak', 'Tekrar uç': 'Fly again', 'Duraklat': 'Pause', 'Sesi aç/kapat': 'Sound on/off',
    'Paylaş': 'Share', 'Kopyalandı': 'Copied',
    'Oyun yüklenemedi. Bağlantını kontrol edip sayfayı yenile.': 'The game could not load. Check your connection and reload the page.',
    // main.js, models.js
    'Rekor': 'Best', 'İlk uçuşun!': 'Your first flight!', 'Önceki rekoru geçtin': 'You beat your best', 'altın': 'gold',
    'Kalkan!': 'Shield!', 'Martı kavgası!': 'Gull fight!', 'Uçurtmaya dolandın!': 'Tangled in a kite!',
    'Bacaya çarptın!': 'Hit a funnel!', 'Direğe çarptın!': 'Hit a mast!', 'Öhö öhö!': 'Cough cough!', 'Kıl payı!': 'Close call!', 'Yunus!': 'Dolphin!', 'Sıralama': 'Ranking', 'Sen': 'You', 'Henüz uçmadın': 'No flight yet', '{p} puan daha → {t}: {r} simit': '{p} more points → {t}: {r} simits', 'ilk': 'top', 'ilk %50': 'top 50%', 'Sıran: {r}': 'Your rank: {r}', 'Sıralamada bu adla görünürsün.': 'This is how you appear on the leaderboard.', 'Ülken': 'Your country', 'Evlat!': 'Hey, son!', 'Gözlüğüm!': 'My glasses!', 'Ciddi mi?': 'Seriously?', 'Kanka!': 'Dude!', 'Miyav!': 'Meow!', 'Pıısss!': 'Hiss!', 'Mrrr…': 'Mrrr…', 'Köprü altı!': 'Under the bridge!', 'Oltaya takıldın!': 'Hooked on a fishing line!', 'Bir uçuşta {n} yunusun üstünden geç': 'Fly over {n} dolphins in one flight',
    'Mıknatıs': 'Magnet', 'Kalkan': 'Shield', '2x Puan': '2x Points', 'Çay Molası': 'Tea Break',
    'Oha ulen!': 'Whoa, man!', 'Ulennn!': 'Oi oi oi!', 'Hoop hemşerim!': 'Hey there, buddy!', 'Bırak onu ulen!': 'Drop it, you!', 'Simidim gitti ya!': 'There goes my simit!', 'Martıya bak martıya!': 'Look at that gull, look!', 'Yuh artık!': 'Unbelievable!', 'Allah Allah!': 'Good grief!', 'Çayın yanına neyle yicem?': 'What do I have with my tea now?', 'Ulen martı!': 'You rascal gull!', 'Bu martı sabıkalı!': 'That gull has a record!', 'Ahhh simidim…': 'Ohhh my simit…', 'Evlat, o benim!': 'Son, that was mine!', 'Hey gidi günler…': 'Oh, the good old days…', 'Bizim zamanımızda martılar böyle değildi!': 'Gulls weren\'t like this in my day!', 'Gözlüğüm nerde?': 'Where are my glasses?', 'Vay terbiyesiz!': 'How rude!', 'Bastonla kovarım ha!': 'I\'ll chase you with my cane!', 'Hayırsız martı!': 'Good-for-nothing gull!', 'Ay simidim!': 'Oh, my simit!', 'Aaa! Martıya bak!': 'Ooh! Look at the gull!', 'Ay kalbim!': 'Oh, my heart!', 'Vay hınzır!': 'You little rascal!', 'Ayol!': 'Well, really!', 'Torunumun simidiydi o!': 'That was my grandson\'s simit!', 'Kış kış!': 'Shoo, shoo!', 'Ay yüreğim ağzıma geldi!': 'My heart nearly jumped out!', 'Yaaa!': 'Nooo!', 'Videoya çekecektim!': 'I was about to film it!', 'Bu ne hız?': 'How fast was that?', 'Aşk olsun!': 'Shame on you!', 'İnanamıyorum!': 'I can\'t believe it!', 'Hikâyeye atıyorum bunu!': 'This is going on my story!', 'Kanka simidim!': 'Bro, my simit!', 'Efsane martı!': 'Legendary gull!', 'Bro?!': 'Bro?!', 'Çakal martı!': 'Sneaky gull!', 'Ahahah gördün mü?': 'Hahaha, did you see that?', 'Hah, oh olsun!': 'Ha, serves you right!', 'Bizimkini de alma ha!': 'Don\'t you take mine too!', 'Tövbe tövbe…': 'Heaven help us…', 'Martılar azdı!': 'These gulls have gone wild!', 'Aman simidini sakla!': 'Hide your simit!', 'Ay gördün mü?': 'Oh, did you see?', 'Çektin mi onu?': 'Did you get that on video?', 'Ahaha!': 'Ahaha!', 'Ahahaha!': 'Ahahaha!', 'Efsane!': 'Legendary!', 'Annee martı!': 'Mommy, a gull!', 'Bir daha yap!': 'Do it again!', 'Martı abi bana da!': 'Mister gull, me too!', 'Yaşasın martı!': 'Yay, gull!',
    'Simidim!': 'My simit!', 'Hoop!': 'Hey!', 'Yaa!': 'Aww!', 'Martıya bak!': 'Look at that gull!', 'Bırak onu!': 'Drop it!',
    'Ah simidim…': 'Oh, my simit…', 'Oha!': 'Whoa!', 'Kaçtı!': 'It got away!', 'Hayırdır?': 'Excuse me?', 'Afiyet olsun!': 'Enjoy!', 'Al bakalım!': 'Here you go!', 'Hadi gel!': 'Come on, take it!',
    "Balık!": "Fish!", "Üçünü bitir, sıradaki set gelsin": "Finish all three for the next set", "ve biraz daha simit": "and a few more simits", "Bugünlük görevler bitti. Yenileri yarın!": "That's all missions for today. New ones tomorrow!", "Set": "Set", "Üçünü bitir, sıradaki set gelsin (biraz daha zor, biraz daha çok simit).": "Finish all three to unlock the next set (a bit harder, a few more simits).", "gün": "days", "rozet": "badges", "Rozetler": "Badges", "Bir rozete dokun, nasıl kazanılır gör.": "Tap a badge to see how to earn it.", "Kazanıldı!": "Earned!", "Yeni rozet!": "New badge!", "Rekor bonusu": "Record bonus", "Emin misin?": "Sure?", "Bir daha bas: {n} simit harcanır": "Tap again: {n} simits will be spent", "{n} görev kaldı": "{n} missions left", "Görevlerin hepsi bitti!": "All missions done!", "Kanat açtı": "First wings", "Uzun yol": "Long haul", "Boğaz aşığı": "Bosphorus lover", "Kıtalar arası": "Intercontinental", "Efsane kanat": "Legendary wings", "Toplam {n} km uç": "Fly {n} km in total", "Üç gün": "Three days", "Bir hafta": "One week", "Bir ay": "One month", "Vazgeçmez": "Unstoppable", "Bir yıl": "One year", "{n} gün art arda gir": "Play {n} days in a row", "Yüz uçuş": "Hundred flights", "Bin uçuş": "Thousand flights", "On bin uçuş": "Ten thousand flights", "Balıkçı": "Fisher", "Balık reisi": "Fish captain", "Toplam {n} balık yakala": "Catch {n} fish in total", "Simit sevdalısı": "Simit devotee", "Simit sarayı": "Simit palace", "Yağmur kuşu": "Rain bird", "Kar tanesi": "Snowflake", "Sis kaptanı": "Fog captain", "Yağmurda bir uçuşta {n} m uç": "Fly {n} m in one flight in the rain", "Karda bir uçuşta {n} m uç": "Fly {n} m in one flight in the snow", "Siste bir uçuşta {n} m uç": "Fly {n} m in one flight in the fog",
    'İkinci şans': 'Second chance', 'İkinci şans!': 'Second chance!', 'Reklam izle, devam et': 'Watch an ad to continue',
    'Reklam şu an yok, sonra tekrar dene': 'No ad available right now, try again later',
    'Kostümler': 'Outfits', 'Cüzdan': 'Wallet', 'Giy': 'Wear', 'Giyili': 'Wearing', 'Yeterli simit yok': 'Not enough simits', 'Bugünkü ödülü zaten aldın': "You already took today's reward",
    'Simitler cüzdanına girer; onlarla martına kostüm al.': 'Every simit you catch goes into your wallet. Spend them on outfits.',
    'Fes': 'Fez', 'Güneş gözlüğü': 'Sunglasses', 'Atkı': 'Scarf', 'Kaptan şapkası': 'Captain hat', 'Altın taç': 'Golden crown', 'Bıyık': 'Moustache', 'Pembe tüy': 'Pink feathers', 'Gece martısı': 'Night gull', 'Altın martı': 'Golden gull',
    'Görevler': 'Missions', 'Görev tamam!': 'Mission complete!', 'Oyna': 'Play', 'Yelkene takıldın!': 'Caught in a sail!', 'Cama çarptın!': 'Hit the glass!', 'Korsan teknesine çarptın!': 'Crashed into the pirate ship!', 'Paraşüt ipine takıldın!': 'Caught on the parasail rope!', 'ya da ekrana dokun': 'or tap the screen',
    'Günlük ödül': 'Daily reward', 'Gün': 'Day', 'Al': 'Claim', 'Görevi bitirince simitler hemen cüzdanına girer.': 'Finish a mission and the simits go straight to your wallet.',
    'Her gün uğra, ödül büyüsün. Bir gün kaçırırsan baştan başlar.': 'Come back every day and the reward grows. Miss a day and it starts over.',
    'Bugünün ödülünü aldın. Yarın yine gel!': 'You got today\'s reward. Come back tomorrow!',
    'Bir uçuşta {n} simit kap': 'Catch {n} simits in one flight', 'Bir uçuşta {n} kez kıl payı geç': 'Get {n} close calls in one flight',
    'Bir uçuşta {n} altın simit kap': 'Catch {n} golden simits in one flight', 'Bir uçuşta {n} m uç': 'Fly {n} m in one flight',
    '{n} simitlik seri yap': 'Make a {n} simit streak', 'Bir uçuşta {n} güçlendirme topla': 'Pick up {n} power-ups in one flight',
    'Bir uçuşta yolcuların elinden {n} simit kap': 'Snatch {n} simits from passengers in one flight',
    'Bir uçuşta {n} puan yap': 'Score {n} points in one flight', '{n} kez uç': 'Fly {n} times', 'Toplam {n} simit topla': 'Collect {n} simits in total',
    'İskeleye vardın': 'You made it to the pier', 'Tebrikler! İzmir açıldı!': 'Well done! İzmir is open!', 'Tebrikler! Antalya açıldı!': 'Well done! Antalya is open!', 'Yeni iskele!': 'New pier!', 'Yeni iskele': 'New pier', 'Boğazı baştan sona uçtun!': 'You flew the whole Bosphorus!', 'Körfezi baştan sona uçtun!': 'You flew the whole Gulf of İzmir!', 'Antalya kıyısını baştan sona uçtun!': 'You flew the whole Antalya coast!', "İstanbul'u bitirince açılır": 'Opens when you finish İstanbul', "İzmir'i bitirince açılır": 'Opens when you finish İzmir', 'Yakında': 'Coming soon', 'Hedef': 'Next stop',
    '{to} {n} m kaldı': '{n} m to {s}', 'Bir uçuşta {n} iskeleye var': 'Reach {n} piers in one flight',
    'Hoş geldin martı!': 'Welcome, gull!', 'Geldi bizimki!': 'Here comes our gull!', 'Vapur gecikti, martı gelmedi!': 'The ferry is late, the gull is not!', 'Simit burada!': 'Simit over here!',
    'VİRAJ': 'TURN', 'Kusursuz viraj!': 'Perfect turn!', 'Güzel viraj': 'Nice turn', 'Hızlanıyor!': 'Speed up!', 'Rüzgâr!': 'Gust!', 'Dondun!': 'Frozen!', 'Üşüyorsun!': 'Freezing!', 'Bir uçuşta {n} kusursuz viraj al': 'Take {n} perfect turns in one flight',
    "Yeni başarım!": "New achievement!",
    "Dokun, martında dene; beğenirsen al.": "Tap to try it on your gull; buy it if you like it.",
    "Satın al": "Buy",
    "Çıkar": "Take off",
    "Önizleme": "Preview",
    "Bir uçuşta {n} kez köprü altından geç": "Fly under the bridge {n} times in one flight",
    "Bir uçuşta ikramcılardan {n} simit al": "Take {n} simits from feeders in one flight",
    "Bir uçuşta atılan {n} simit parçası yakala": "Catch {n} thrown simit pieces in one flight",
    "Simit avcısı": "Simit hunter",
    "Toplam {n} simit kap": "Catch {n} simits in total",
    "Altın göz": "Golden eye",
    "Toplam {n} altın simit kap": "Catch {n} golden simits in total",
    "Boğaz yolcusu": "Bosphorus voyager",
    "Rekortmen": "Record breaker",
    "Seri ustası": "Streak master",
    "Hınzır martı": "Cheeky gull",
    "Yolcuların elinden toplam {n} simit kap": "Snatch {n} simits from passengers in total",
    "Kıl payı": "Close shave",
    "Toplam {n} kez kıl payı geç": "Get {n} close calls in total",
    "Viraj ustası": "Turn master",
    "Toplam {n} kusursuz viraj al": "Take {n} perfect turns in total",
    "Yunus dostu": "Dolphin friend",
    "Toplam {n} yunusun üstünden geç": "Fly over {n} dolphins in total",
    "Köprü altı": "Under the bridge",
    "Toplam {n} kez köprü altından geç": "Fly under the bridge {n} times in total",
    "Zaman yolcusu": "Time traveller",
    "Toplam {n} saat oyna": "Play for {n} h in total",
    "Sadık martı": "Loyal gull",
    "Moda martı": "Fashion gull",
    "{n} kostüm al": "Buy {n} outfits",
    "Bere": "Beanie",
    "Simitçi tablası": "Simit tray",
    "Kalpli gözlük": "Heart glasses",
    "Bebek emziği": "Baby pacifier",
    "Kocaman gözlük": "Giant glasses",
    "Aşçı şapkası": "Chef hat",
    "Dev silindir": "Giant top hat",
    "Simit tacı": "Simit crown",
    "Kıyafet": "Outfit",
    "Deri": "Skin",
    "Şapka": "Hat",
    "sonraki": "next",
    "Kurye martı": "Courier gull",
    "Altın simitler %33 daha değerli": "Golden simits are worth 33% more", "Balık yakalama şansı +%25": "Fish catch chance +25%", "Arıcı şapkası": "Beekeeper hat", "Mıknatıs daha sık çıkar": "Magnets show up more often", "Dirilmek yarı balık ister": "Reviving costs half the fish", "Arkadan": "Back", "Önden": "Front", "Kış seti": "Winter set", "Beyefendi seti": "Gentleman set", "İstanbul seti": "Istanbul set", "Denizci seti": "Sailor set", "Altın seti": "Gold set", "Simit puanı +%10": "Simit points +10%", "Dalgıç maskesi": "Diving mask", "Altın madalya": "Gold medal", "Rekorda cüzdan bonusu +%25": "Record wallet bonus +25%", "Çini martı": "Tile gull", "2x Puan +%12 süre": "2x Points lasts 12% longer",
    "Taksi martı": "Taxi gull",
    "Görev ödülleri +%12": "Mission rewards +12%","Görev ödülleri +%10":"Mission rewards +10%","Devam etmek için dokun":"Tap to continue","Kombo süresi +%8":"Combo timer +8%","Açlık %18 yavaş bastırır":"Hunger sets in 18% slower","Kıl payı alanı %15 daha geniş":"Near-miss zone 15% wider","REKOR!":"RECORD!","Hoop hemşerim!":"Whoa there, buddy!","Martı coştu!":"The gull is on fire!","Boğaz senin!":"The Bosphorus is yours!","Simitler titriyor!":"The simits are shaking!","Vapurcular şokta!":"The ferry crew is stunned!","Kanatlar alev aldı!":"Wings on fire!","Ulen martı!":"Oh you gull!","Rekor senin, simit benim!":"Record is yours, simit is mine!","Efsane martı!":"Legendary gull!","Çaycı bile alkışlıyor!":"Even the tea man is clapping!",
    "Kıl payı puanı x2": "Close-call points x2",
    "20 simit = 1 · altın 4 sayılır": "20 simits = 1 · gold counts 4",
    "Altın simit %20 daha sık çıkar": "Golden simits show up 20% more often",
    "Simit kapma alanı %6 daha geniş": "Simit catch reach 6% wider",
    "Güçlendirmeler +%8 süre": "Power-ups last 8% longer",
    "Kalkan daha sık çıkar": "Shields show up more often",
    "Simit puanı +%3": "Simit points +3%",
    "Karda %15 yavaş üşür": "Gets cold 15% slower in snow",
    "Çay molası +%12 süre": "Tea break lasts 12% longer",
    "Mıknatıs +%12 süre": "Magnet lasts 12% longer",
    "Görev ödülleri +%5": "Mission rewards +5%",
    "Kalkan +%10 süre": "Shield lasts 10% longer",
    "Kombo süresi +%5": "Combo timer +5%",
    "Balık yakalama şansı +%5": "Fish catch chance +5%",
    "Kıl payı puanı +%20": "Close-call points +20%",
    "Dirilince kalkan +%20 süre": "Shield after revive lasts 20% longer",
    "Yunus bonusu +%40": "Dolphin bonus +40%",
    "Simit puanı +%5": "Simit points +5%",
    "Simit puanı +%4": "Simit points +4%",
    "Yağmurda rüzgâr %15 az iter": "Rain wind pushes 15% less",
    "Baca dumanı öksürtmez": "Funnel smoke doesn't make you cough",
    "Mesafeden cüzdana +%10": "Distance pays 10% more simits",
    "Karda %50 yavaş üşür": "Gets cold 50% slower in snow",
    "Balık daha sık zıplar": "Fish jump more often",
    "Karda %30 yavaş üşür": "Freezes 30% slower in snow",
    "Yakaladığın simitler cüzdana +%12": "Caught simits pay 12% more to the wallet",
    "Uçuş bitti": "Flight over",
    "Dürüm martı": "Wrap gull",
    "Papyon": "Bow tie",
    "Elinde": "You have",
    "Nazar boncuğu": "Evil eye bead",
    "Nane martı": "Mint gull",
    "Gün batımı": "Sunset gull",
    "Buz martısı": "Ice gull",
    "Başarımlar": "Achievements",
    "Her başarımın bronz, gümüş ve altın kademesi var; kademeyi geçince ödülünü buradan al.": "Every achievement has a bronze, silver and gold tier; claim the reward here once you pass one.",
    'Simit Martısı\'nda {s} puan yaptım, {n} simit kaptım! Sen kaç yaparsın?': 'I scored {s} points and snatched {n} simits in Simit Seagull! Can you beat it?'
  };
  // DE / ES: aynı anahtarlar; {to} yalnız Türkçede (yönelme ekli iskele adı), diğer diller {s} kullanır
  var DE = {
    "Sola kaydır": "Nach links wischen", "Sağa kaydır": "Nach rechts wischen", "Camlı salon": "Glassalon", "Geçitten geç": "Durch die Lücke", "Rüzgâr seni yana iter": "Der Wind drückt dich zur Seite", "Akıntı seni yana iter": "Die Strömung drückt dich zur Seite", "Karşı koy": "Halte dagegen", "Sütunlar devriliyor": "Die Säulen stürzen", "Simitleri izle": "Folge den Simits",
    "Yeni": "Neu",
    "Gör": "Ansehen",
    "Martılar kralı": "Möwenkönig",
    "Simit sultanı": "Simit-Sultan",
    "Martı Yolu": "Möwenweg",
    "Her simit ve her 20 m seni yolda ilerletir.": "Jeder Simit und alle 20 m bringen dich auf dem Weg voran.",
    "Sonraki seviye": "Nächstes Level",
    "Balıkçı şapkası": "Fischerhut",
    "Can simidi": "Rettungsring",
    "Korsan şapkası": "Piratenhut",
    "Balık yakalama şansı +%10": "Fangchance für Fische +10%",
    "Açlık %20 yavaş bastırır": "Hunger kommt 20% langsamer",
    "Altın simitler cüzdana +1 simit": "Goldene Simits bringen +1 Simit in die Börse",
    "Sonraki uçuş için": "Für den nächsten Flug",
    "Sonraki uçuşa bununla başlarsın.": "Dein nächster Flug startet damit.",
    "Günün uçuşu": "Tagesflug",
    "Bugün herkes aynı rotayı uçar. Her gün yeni bir kural.": "Heute fliegen alle dieselbe Route. Jeden Tag eine neue Regel.",
    "Uç": "Fliegen",
    "Seç": "Wählen",
    "Altın saat": "Goldene Stunde",
    "Tombul martı": "Pummelige Möwe",
    "Martı simitleri fazla kaçırdı: kocaman, hantal ama simit kapmada usta.": "Die Möwe hat zu viele Simits gegessen: riesig, träge, aber ein Meister im Schnappen.",
    "Dev simitler": "Riesen-Simits",
    "Simitler kocaman: her biri iki simit sayılır.": "Die Simits sind riesig: jeder zählt doppelt.",
    "Hıçkıran martı": "Hicksende Möwe",
    "Martı hıçkırık tuttu: arada bir yana sıçrar, toparla.": "Die Möwe hat Schluckauf: ab und zu hüpft sie zur Seite, fang sie ab.",
    "hak": "Versuche",
    "Bugünkü hakların bitti, yarın yeni mod!": "Keine Versuche mehr heute, morgen kommt ein neuer Modus!",
    "Altın simitler iki kat sık, her virajın tepesinde bir altın.": "Goldene Simits doppelt so oft, einer am Scheitel jeder Kurve.",
    "Poyraz": "Nordwind",
    "Sert rüzgâr martıyı yana iter, karşı koy.": "Starke Böen drücken die Möwe zur Seite, halte dagegen.",
    "Sisli sabah": "Nebliger Morgen",
    "Boğaz sisli: engeller geç görünür.": "Nebel über dem Bosporus: Hindernisse tauchen spät auf.",
    "Hızlı vapurlar": "Schnelle Fähren",
    "Her şey daha hızlı akar.": "Alles ist schneller.",
    "Balık bereketi": "Fischsegen",
    "Balıklar üç kat sık zıplar.": "Fische springen dreimal so oft.",
    "Günün en iyisini geçtin": "Tagesbestwert geschlagen",
    "Günün en iyin": "Heute bestes",
    "{n} gün seri": "{n}. Tag in Folge",
    "Bugün henüz uçmadın": "Heute noch nicht geflogen",
    "ilk uçuşa": "erster Flug",
    "Yavru martı": "Möwenküken",
    "Vapur martısı": "Fährmöwe",
    "Simit avcısı": "Simit-Jäger",
    "Boğaz kurdu": "Bosporus-Wolf",
    "İskele reisi": "Hafenchef",
    "Kaptan martı": "Kapitänsmöwe",
    "Efsane martı": "Legendäre Möwe",
    "Sv": "Lv",
    "Seviye atladın!": "Level aufgestiegen!",
    "{n} puan kaldı": "noch {n} Punkte",
    "Sıradaki kostüm": "Nächstes Outfit",
    "Alabilirsin": "Kaufbar",
    "Seriyi kurtar": "Serie retten",
    "Bedava çevir": "Gratis drehen",
    "Bugünkü bedava çevirmen hazır!": "Dein Gratis-Dreh für heute ist bereit!",
    "Ödüller": "Belohnungen", "Şans çarkı": "Glücksrad", "Balıkla ya da simitle çevir, şansını dene!": "Dreh mit Fischen oder Simits und versuch dein Glück!", "Yeterli balık yok": "Nicht genug Fische", "Dönüyor…": "Dreht sich…", "balık": "Fische", "Büyük ikramiye!": "Jackpot!", "Harika!": "Super!", "Kapat": "Schließen",
    "Bu ad kullanılamaz, başka bir ad seç.": "Dieser Name ist nicht erlaubt, wähle einen anderen.",
    "Sıralamada adın görünsün!": "Zeig deinen Namen in der Rangliste!", "Sıralamada {n}. oldun! Adın görünsün mü?": "Du bist {n}. in der Rangliste! Namen zeigen?", "Martı adın": "Dein Möwenname", "En az 2 harf yaz.": "Mindestens 2 Buchstaben.", "Kaydet": "Speichern", "Sonra": "Später", "Adını yaz": "Namen eingeben", "Ad seç": "Name wählen", "Yükleniyor…": "Lädt…", "Bağlantı yok": "Keine Verbindung", "Sıralama şu an açılamadı. İnternete bağlanınca tekrar dene.": "Die Rangliste konnte nicht geladen werden. Versuch es wieder, sobald du online bist.", "Henüz kimse uçmadı. İlk sen ol!": "Noch niemand ist geflogen. Sei der Erste!", "Sıralamaya girmek için ad seç": "Wähle einen Namen für die Rangliste", "{p} puan daha → {r}. sıra": "{p} Punkte mehr → Platz {r}", "{n} oyuncu": "{n} Spieler", "Arkadaşlarını çağır": "Freunde einladen", "Simit Martısı sıralamasında benimle yarış!": "Flieg gegen mich in der Simit-Möwe-Rangliste!",
    "Günün fırsatı": "Tagesangebot",
    "Martı ısınıyor…": "Möwe wärmt sich auf…",
    "Martısı": "Möwe",
    "Simitleri kap": "Schnapp dir die Simits",
    "Bacalara, direklere, martılara çarpma": "Weich Schornsteinen, Masten und Möwen aus",
    "kombo": "kombo",
    "Parmağını sağa sola kaydır": "Wisch nach links und rechts",
    "Martı parmağını takip eder": "Die Möwe folgt deinem Finger",
    "Duraklatıldı": "Pause",
    "Devam et": "Weiter",
    "Ses efektleri": "Soundeffekte",
    "Müzik": "Musik",
    "Titreşim": "Vibration",
    "Ana menü": "Hauptmenü",
    "Ayarlar": "Optionen",
    "Tamam": "OK",
    "Dil": "Sprache",
    "Güçlendir": "Boosts",
    "sn": "s",
    "Tam": "Max",
    "Güçlendirmeler daha uzun sürer.": "Deine Boosts halten jetzt länger.",
    "Simitle güçlendirmeleri yükselt: her seviye süreyi uzatır.": "Verbessere Boosts mit Simits: Jede Stufe macht sie länger.",
    "Kamera": "Kamera",
    "Yakın": "Nah",
    "Uzak": "Weit",
    "Kuş bakışı": "Vogelblick",
    "Martı gözü": "Möwenblick",
    "Bilgisayarda: fare ya da ← → ile yönlendir, P duraklat, M sesi kapat.": "Am PC: Steuern mit Maus oder ← →, P für Pause, M für Ton aus.",
    "Pat!": "Bumm!",
    "Puan": "Punkte",
    "Yeni rekor!": "Neuer Rekord!",
    "simit": "Simits",
    "mesafe": "Strecke",
    "en iyi seri": "beste Serie",
    "Tekrar uç": "Nochmal",
    "Duraklat": "Pause",
    "Sesi aç/kapat": "Ton an/aus",
    "Paylaş": "Teilen",
    "Kopyalandı": "Kopiert",
    "Oyun yüklenemedi. Bağlantını kontrol edip sayfayı yenile.": "Das Spiel konnte nicht laden. Prüf deine Verbindung und lade die Seite neu.",
    "Rekor": "Rekord",
    "İlk uçuşun!": "Dein erster Flug!",
    "Önceki rekoru geçtin": "Du hast deinen Rekord geknackt",
    "altın": "Gold",
    "Kalkan!": "Schild!",
    "Martı kavgası!": "Möwenzoff!",
    "Uçurtmaya dolandın!": "Im Drachen verheddert!",
    "Bacaya çarptın!": "Schornstein gerammt!",
    "Direğe çarptın!": "Mast gerammt!",
    "Öhö öhö!": "Hust hust!",
    "Kıl payı!": "Knapp!",
    "Yunus!": "Delfin!",
    "Sıralama": "Rangliste",
    "Sen": "Du",
    "Henüz uçmadın": "Noch kein Flug",
    "{p} puan daha → {t}: {r} simit": "Noch {p} Punkte → {t}: {r} Simits",
    "ilk": "Top",
    "ilk %50": "Top 50%",
    "Sıran: {r}": "Dein Rang: {r}", "Sıralamada bu adla görünürsün.": "So erscheinst du in der Rangliste.", "Ülken": "Dein Land",
    "Evlat!": "Junge, Junge!",
    "Gözlüğüm!": "Meine Brille!",
    "Ciddi mi?": "Im Ernst?",
    "Kanka!": "Alter!",
    "Miyav!": "Miau!",
    "Pıısss!": "Fauch!",
    "Mrrr…": "Mrrr…",
    "Köprü altı!": "Unter der Brücke!",
    "Oltaya takıldın!": "An der Angel hängen geblieben!",
    "Bir uçuşta {n} yunusun üstünden geç": "Flieg in einem Flug über {n} Delfine",
    "Mıknatıs": "Magnet",
    "Kalkan": "Schild",
    "2x Puan": "2x Punkte",
    "Çay Molası": "Teepause",
    "Oha ulen!": "Ach du Schande!",
    "Ulennn!": "Ey ey ey!",
    "Hoop hemşerim!": "Hoppla, Kumpel!",
    "Bırak onu ulen!": "Lass das fallen, du!",
    "Simidim gitti ya!": "Mein Simit ist weg!",
    "Martıya bak martıya!": "Guck dir die Möwe an!",
    "Yuh artık!": "Das gibt's doch nicht!",
    "Allah Allah!": "Na so was!",
    "Çayın yanına neyle yicem?": "Was ess ich jetzt zum Tee?",
    "Ulen martı!": "Du Mistvieh von Möwe!",
    "Bu martı sabıkalı!": "Die Möwe ist vorbestraft!",
    "Ahhh simidim…": "Ach, mein Simit…",
    "Evlat, o benim!": "Junge, das war meins!",
    "Hey gidi günler…": "Ach, die guten alten Zeiten…",
    "Bizim zamanımızda martılar böyle değildi!": "Zu meiner Zeit waren Möwen nicht so!",
    "Gözlüğüm nerde?": "Wo ist meine Brille?",
    "Vay terbiyesiz!": "So eine Frechheit!",
    "Bastonla kovarım ha!": "Ich jag dich mit dem Stock!",
    "Hayırsız martı!": "Nichtsnutzige Möwe!",
    "Ay simidim!": "Oje, mein Simit!",
    "Aaa! Martıya bak!": "Ooh! Guck mal, die Möwe!",
    "Ay kalbim!": "Oh, mein Herz!",
    "Vay hınzır!": "Du kleiner Frechdachs!",
    "Ayol!": "Also wirklich!",
    "Torunumun simidiydi o!": "Das war der Simit meines Enkels!",
    "Kış kış!": "Husch, husch!",
    "Ay yüreğim ağzıma geldi!": "Mir ist das Herz in die Hose gerutscht!",
    "Yaaa!": "Neeein!",
    "Videoya çekecektim!": "Ich wollte das gerade filmen!",
    "Bu ne hız?": "Wie schnell war das denn?",
    "Aşk olsun!": "Schäm dich!",
    "İnanamıyorum!": "Ich glaub's nicht!",
    "Hikâyeye atıyorum bunu!": "Das kommt in meine Story!",
    "Kanka simidim!": "Alter, mein Simit!",
    "Efsane martı!": "Legendäre Möwe!",
    "Bro?!": "Bro?!",
    "Çakal martı!": "Gerissene Möwe!",
    "Ahahah gördün mü?": "Hahaha, hast du das gesehen?",
    "Hah, oh olsun!": "Ha, geschieht dir recht!",
    "Bizimkini de alma ha!": "Nimm ja nicht auch noch meins!",
    "Tövbe tövbe…": "Gott steh uns bei…",
    "Martılar azdı!": "Die Möwen drehen durch!",
    "Aman simidini sakla!": "Versteck deinen Simit!",
    "Ay gördün mü?": "Oh, hast du das gesehen?",
    "Çektin mi onu?": "Hast du das gefilmt?",
    "Ahaha!": "Ahaha!",
    "Ahahaha!": "Ahahaha!",
    "Efsane!": "Legendär!",
    "Annee martı!": "Mamaaa, eine Möwe!",
    "Bir daha yap!": "Nochmal!",
    "Martı abi bana da!": "Herr Möwe, ich auch!",
    "Yaşasın martı!": "Juhu, Möwe!",
    "Simidim!": "Mein Simit!",
    "Hoop!": "Hey!",
    "Yaa!": "Ooch!",
    "Martıya bak!": "Guck, die Möwe!",
    "Bırak onu!": "Lass das!",
    "Ah simidim…": "Ach, mein Simit…",
    "Oha!": "Boah!",
    "Kaçtı!": "Weg ist sie!",
    "Balık!": "Fisch!", "Üçünü bitir, sıradaki set gelsin": "Schaffe alle drei für das nächste Set", "ve biraz daha simit": "und ein paar Simits mehr", "Bugünlük görevler bitti. Yenileri yarın!": "Für heute keine Missionen mehr. Morgen gibt es neue!", "Set": "Set", "Üçünü bitir, sıradaki set gelsin (biraz daha zor, biraz daha çok simit).": "Schaffe alle drei für das nächste Set (etwas schwerer, etwas mehr Simits).", "gün": "Tage", "rozet": "Abzeichen", "Rozetler": "Abzeichen", "Bir rozete dokun, nasıl kazanılır gör.": "Tippe auf ein Abzeichen, um zu sehen, wie du es bekommst.", "Kazanıldı!": "Verdient!", "Yeni rozet!": "Neues Abzeichen!", "Rekor bonusu": "Rekordbonus", "Emin misin?": "Sicher?", "Bir daha bas: {n} simit harcanır": "Nochmal tippen: {n} Simits werden ausgegeben", "{n} görev kaldı": "Noch {n} Missionen", "Görevlerin hepsi bitti!": "Alle Missionen geschafft!", "Kanat açtı": "Flügge", "Uzun yol": "Langstrecke", "Boğaz aşığı": "Bosporus-Fan", "Kıtalar arası": "Interkontinental", "Efsane kanat": "Legendäre Flügel", "Toplam {n} km uç": "Fliege insgesamt {n} km", "Üç gün": "Drei Tage", "Bir hafta": "Eine Woche", "Bir ay": "Ein Monat", "Vazgeçmez": "Unermüdlich", "Bir yıl": "Ein Jahr", "{n} gün art arda gir": "Spiele {n} Tage in Folge", "Yüz uçuş": "Hundert Flüge", "Bin uçuş": "Tausend Flüge", "On bin uçuş": "Zehntausend Flüge", "Balıkçı": "Fischer", "Balık reisi": "Fischkapitän", "Toplam {n} balık yakala": "Fange insgesamt {n} Fische", "Simit sevdalısı": "Simit-Liebhaber", "Simit sarayı": "Simit-Palast", "Yağmur kuşu": "Regenvogel", "Kar tanesi": "Schneeflocke", "Sis kaptanı": "Nebelkapitän", "Yağmurda bir uçuşta {n} m uç": "Fliege {n} m in einem Flug im Regen", "Karda bir uçuşta {n} m uç": "Fliege {n} m in einem Flug im Schnee", "Siste bir uçuşta {n} m uç": "Fliege {n} m in einem Flug im Nebel",
    "Hayırdır?": "Wie bitte?",
    "Afiyet olsun!": "Guten Appetit!",
    "Al bakalım!": "Hier, bitte!",
    "Hadi gel!": "Komm schon, nimm!",
    "İkinci şans": "Zweite Chance",
    "İkinci şans!": "Zweite Chance!",
    "Reklam izle, devam et": "Werbung ansehen, weiterfliegen",
    "Reklam şu an yok, sonra tekrar dene": "Gerade keine Werbung, versuch's später",
    "Kostümler": "Outfits",
    "Cüzdan": "Börse",
    "Giy": "Anziehen",
    "Giyili": "Getragen",
    "Yeterli simit yok": "Nicht genug Simits",
    "Bugünkü ödülü zaten aldın": "Du hast die heutige Belohnung schon abgeholt",
    "Simitler cüzdanına girer; onlarla martına kostüm al.": "Jeder Simit landet in deiner Börse. Kauf damit Outfits.",
    "Fes": "Fes",
    "Güneş gözlüğü": "Sonnenbrille",
    "Atkı": "Schal",
    "Kaptan şapkası": "Kapitänsmütze",
    "Altın taç": "Goldkrone",
    "Bıyık": "Schnurrbart",
    "Pembe tüy": "Rosa Federn",
    "Gece martısı": "Nachtmöwe",
    "Altın martı": "Goldmöwe",
    "Görevler": "Missionen",
    "Görev tamam!": "Mission erfüllt!",
    "Oyna": "Spielen",
    "Yelkene takıldın!": "Im Segel hängen geblieben!",
    "Korsan teknesine çarptın!": "Gegen das Piratenschiff geprallt!",
    "Paraşüt ipine takıldın!": "Im Parasailing-Seil verfangen!",
    "Cama çarptın!": "Gegen die Scheibe!",
    "ya da ekrana dokun": "oder tipp auf den Bildschirm",
    "Günlük ödül": "Tagespreis",
    "Gün": "Tag",
    "Al": "Holen",
    "Görevi bitirince simitler hemen cüzdanına girer.": "Schaffst du eine Mission, landen die Simits sofort in deiner Börse.",
    "Her gün uğra, ödül büyüsün. Bir gün kaçırırsan baştan başlar.": "Komm jeden Tag vorbei und der Preis wächst. Verpasst du einen Tag, geht's von vorn los.",
    "Bugünün ödülünü aldın. Yarın yine gel!": "Du hast den heutigen Preis. Komm morgen wieder!",
    "Bir uçuşta {n} simit kap": "Schnapp {n} Simits in einem Flug",
    "Bir uçuşta {n} kez kıl payı geç": "Schaff {n} knappe Manöver in einem Flug",
    "Bir uçuşta {n} altın simit kap": "Schnapp {n} goldene Simits in einem Flug",
    "Bir uçuşta {n} m uç": "Flieg {n} m in einem Flug",
    "{n} simitlik seri yap": "Schaff eine Serie von {n} Simits",
    "Bir uçuşta {n} güçlendirme topla": "Sammle {n} Boosts in einem Flug",
    "Bir uçuşta yolcuların elinden {n} simit kap": "Klau Passagieren {n} Simits in einem Flug",
    "Bir uçuşta {n} puan yap": "Hol {n} Punkte in einem Flug",
    "{n} kez uç": "Flieg {n} Mal",
    "Toplam {n} simit topla": "Sammle insgesamt {n} Simits",
    "İskeleye vardın": "Anleger erreicht",
    "Yeni iskele!": "Neuer Anleger!",
    "Yeni iskele": "Neuer Anleger",
    "Boğazı baştan sona uçtun!": "Du bist den ganzen Bosporus geflogen!",
    "Körfezi baştan sona uçtun!": "Du bist den ganzen Golf von İzmir geflogen!",
    "Tebrikler! İzmir açıldı!": "Glückwunsch! İzmir ist frei!",
    "Tebrikler! Antalya açıldı!": "Glückwunsch! Antalya ist frei!",
    "Antalya kıyısını baştan sona uçtun!": "Du bist die ganze Küste von Antalya geflogen!",
    "İstanbul'u bitirince açılır": "Öffnet sich, wenn du İstanbul schaffst",
    "İzmir'i bitirince açılır": "Öffnet sich, wenn du İzmir schaffst",
    "Yakında": "Bald verfügbar",
    "Hedef": "Nächster Halt",
    "{to} {n} m kaldı": "Noch {n} m bis {s}",
    "Bir uçuşta {n} iskeleye var": "Erreiche {n} Anleger in einem Flug",
    "Hoş geldin martı!": "Willkommen, Möwe!",
    "Geldi bizimki!": "Da kommt unsere Möwe!",
    "Vapur gecikti, martı gelmedi!": "Die Fähre ist spät, die Möwe nicht!",
    "Simit burada!": "Simit hier drüben!",
    "VİRAJ": "KURVE",
    "Kusursuz viraj!": "Perfekte Kurve!",
    "Güzel viraj": "Schöne Kurve",
    "Hızlanıyor!": "Schneller!",
    "Rüzgâr!": "Windstoß!",
    "Dondun!": "Eingefroren!",
    "Üşüyorsun!": "Eiskalt!",
    "Bir uçuşta {n} kusursuz viraj al": "Flieg {n} perfekte Kurven in einem Flug",
    "Yeni başarım!": "Neuer Erfolg!",
    "Dokun, martında dene; beğenirsen al.": "Tipp drauf zum Anprobieren; kauf es, wenn's dir gefällt.",
    "Satın al": "Kaufen",
    "Çıkar": "Ablegen",
    "Önizleme": "Vorschau",
    "Bir uçuşta {n} kez köprü altından geç": "Flieg {n} Mal unter der Brücke durch in einem Flug",
    "Bir uçuşta ikramcılardan {n} simit al": "Hol dir {n} Simits von Fütterern in einem Flug",
    "Bir uçuşta atılan {n} simit parçası yakala": "Fang {n} zugeworfene Simit-Stücke in einem Flug",
    "Simit avcısı": "Simit-Jäger",
    "Toplam {n} simit kap": "Schnapp insgesamt {n} Simits",
    "Altın göz": "Goldauge",
    "Toplam {n} altın simit kap": "Schnapp insgesamt {n} goldene Simits",
    "Boğaz yolcusu": "Bosporus-Reisende",
    "Rekortmen": "Rekordjäger",
    "Seri ustası": "Serienmeister",
    "Hınzır martı": "Freche Möwe",
    "Yolcuların elinden toplam {n} simit kap": "Klau Passagieren insgesamt {n} Simits",
    "Kıl payı": "Haarscharf",
    "Toplam {n} kez kıl payı geç": "Schaff insgesamt {n} knappe Manöver",
    "Viraj ustası": "Kurvenprofi",
    "Toplam {n} kusursuz viraj al": "Flieg insgesamt {n} perfekte Kurven",
    "Yunus dostu": "Delfinfreund",
    "Toplam {n} yunusun üstünden geç": "Flieg insgesamt über {n} Delfine",
    "Köprü altı": "Unter der Brücke",
    "Toplam {n} kez köprü altından geç": "Flieg insgesamt {n} Mal unter der Brücke durch",
    "Zaman yolcusu": "Zeitreisende",
    "Toplam {n} saat oyna": "Spiele insgesamt {n} Std.",
    "Sadık martı": "Treue Möwe",
    "Moda martı": "Modemöwe",
    "{n} kostüm al": "Kauf {n} Outfits",
    "Bere": "Mütze",
    "Simitçi tablası": "Simit-Tablett",
    "Kalpli gözlük": "Herzbrille",
    "Bebek emziği": "Schnuller",
    "Kocaman gözlük": "Riesenbrille",
    "Aşçı şapkası": "Kochmütze",
    "Dev silindir": "Riesenzylinder",
    "Simit tacı": "Simit-Krone",
    "Kıyafet": "Kleidung",
    "Deri": "Gefieder",
    "Şapka": "Hut",
    "sonraki": "nächstes",
    "Kurye martı": "Kurier-Möwe",
    "Altın simitler %33 daha değerli": "Goldene Simits sind 33 % mehr wert", "Balık yakalama şansı +%25": "Fangchance für Fische +25 %", "Arıcı şapkası": "Imkerhut", "Mıknatıs daha sık çıkar": "Magnete kommen öfter", "Dirilmek yarı balık ister": "Wiederbeleben kostet halb so viele Fische", "Arkadan": "Hinten", "Önden": "Vorne", "Kış seti": "Winter-Set", "Beyefendi seti": "Gentleman-Set", "İstanbul seti": "Istanbul-Set", "Denizci seti": "Seemanns-Set", "Altın seti": "Gold-Set", "Simit puanı +%10": "Simit-Punkte +10 %", "Dalgıç maskesi": "Taucherbrille", "Altın madalya": "Goldmedaille", "Rekorda cüzdan bonusu +%25": "Rekord-Geldbörsenbonus +25 %", "Çini martı": "Fliesen-Möwe", "2x Puan +%12 süre": "2x Punkte hält 12 % länger",
    "Taksi martı": "Taxi-Möwe",
    "Görev ödülleri +%12": "Missionsbelohnungen +12 %","Görev ödülleri +%10":"Missionsbelohnungen +10 %","Devam etmek için dokun":"Tippen zum Fortfahren","Kombo süresi +%8":"Combo-Zeit +8 %","Açlık %18 yavaş bastırır":"Hunger kommt 18% langsamer","Kıl payı alanı %15 daha geniş":"Knapp-vorbei-Zone 15 % breiter",
    "Kıl payı puanı x2": "Knapp-vorbei-Punkte x2",
    "20 simit = 1 · altın 4 sayılır": "20 Simits = 1 · Gold zählt 4",
    "Altın simit %20 daha sık çıkar": "Goldene Simits erscheinen 20 % öfter",
    "Simit kapma alanı %6 daha geniş": "Simit-Fangradius 6 % größer",
    "Güçlendirmeler +%8 süre": "Power-ups halten 8 % länger",
    "Kalkan daha sık çıkar": "Schilde kommen öfter",
    "Simit puanı +%3": "Simit-Punkte +3 %",
    "Karda %15 yavaş üşür": "Friert im Schnee 15 % langsamer",
    "Çay molası +%12 süre": "Teepause hält 12 % länger",
    "Mıknatıs +%12 süre": "Magnet hält 12 % länger",
    "Görev ödülleri +%5": "Missionsbelohnungen +5 %",
    "Kalkan +%10 süre": "Schild hält 10 % länger",
    "Kombo süresi +%5": "Combo-Zeit +5 %",
    "Balık yakalama şansı +%5": "Chance, Fische zu fangen +5 %",
    "Kıl payı puanı +%20": "Knapp-vorbei-Punkte +20 %",
    "Dirilince kalkan +%20 süre": "Schild nach Wiederbelebung 20 % länger",
    "Yunus bonusu +%40": "Delfinbonus +40%",
    "Simit puanı +%5": "Simit-Punkte +5 %",
    "Simit puanı +%4": "Simit-Punkte +4 %",
    "Yağmurda rüzgâr %15 az iter": "Regenwind drückt 15 % weniger",
    "Baca dumanı öksürtmez": "Schornsteinrauch lässt nicht husten",
    "Mesafeden cüzdana +%10": "Strecke bringt 10 % mehr Simits",
    "Karda %50 yavaş üşür": "Gets cold 50% slower in snow",
    "Balık daha sık zıplar": "Fische springen öfter",
    "Karda %30 yavaş üşür": "Friert im Schnee 30 % langsamer",
    "Yakaladığın simitler cüzdana +%12": "Gefangene Simits bringen 12 % mehr ins Portemonnaie",
    "Uçuş bitti": "Flug beendet",
    "Dürüm martı": "Dürüm-Möwe",
    "Papyon": "Fliege",
    "Elinde": "Du hast",
    "Nazar boncuğu": "Nazar-Amulett",
    "Nane martı": "Minzmöwe",
    "Gün batımı": "Abendrot",
    "Buz martısı": "Eismöwe",
    "Başarımlar": "Erfolge",
    "Her başarımın bronz, gümüş ve altın kademesi var; kademeyi geçince ödülünü buradan al.": "Jeder Erfolg hat Bronze, Silber und Gold; schaffst du eine Stufe, holst du hier deinen Preis.",
    "Simit Martısı'nda {s} puan yaptım, {n} simit kaptım! Sen kaç yaparsın?": "Ich hab in Simit-Möwe {s} Punkte geholt und {n} Simits geschnappt! Schaffst du mehr?",
  };
  var ES = {
    "Sola kaydır": "Desliza a la izquierda", "Sağa kaydır": "Desliza a la derecha", "Camlı salon": "Salón de cristal", "Geçitten geç": "Pasa por el hueco", "Rüzgâr seni yana iter": "El viento te empuja de lado", "Akıntı seni yana iter": "La corriente te empuja de lado", "Karşı koy": "Resiste", "Sütunlar devriliyor": "Las columnas caen", "Simitleri izle": "Sigue los simits",
    "Yeni": "Nuevo",
    "Gör": "Ver",
    "Martılar kralı": "Rey de las gaviotas",
    "Simit sultanı": "Sultán del simit",
    "Martı Yolu": "Ruta de la gaviota",
    "Her simit ve her 20 m seni yolda ilerletir.": "Cada simit y cada 20 m te hacen avanzar en la ruta.",
    "Sonraki seviye": "Siguiente nivel",
    "Balıkçı şapkası": "Sombrero de pescador",
    "Can simidi": "Salvavidas",
    "Korsan şapkası": "Sombrero pirata",
    "Balık yakalama şansı +%10": "Probabilidad de atrapar peces +10%",
    "Açlık %20 yavaş bastırır": "El hambre llega un 20% más lento",
    "Altın simitler cüzdana +1 simit": "Los simits dorados dan +1 simit a la cartera",
    "Sonraki uçuş için": "Para el próximo vuelo",
    "Sonraki uçuşa bununla başlarsın.": "Tu próximo vuelo empieza con esto.",
    "Günün uçuşu": "Vuelo del día",
    "Bugün herkes aynı rotayı uçar. Her gün yeni bir kural.": "Hoy todos vuelan la misma ruta. Cada día una regla nueva.",
    "Uç": "Volar",
    "Seç": "Elegir",
    "Altın saat": "Hora dorada",
    "Tombul martı": "Gaviota gordita",
    "Martı simitleri fazla kaçırdı: kocaman, hantal ama simit kapmada usta.": "La gaviota comió demasiados simits: enorme y torpe, pero experta en atraparlos.",
    "Dev simitler": "Simits gigantes",
    "Simitler kocaman: her biri iki simit sayılır.": "Los simits son enormes: cada uno cuenta doble.",
    "Hıçkıran martı": "Gaviota con hipo",
    "Martı hıçkırık tuttu: arada bir yana sıçrar, toparla.": "La gaviota tiene hipo: de vez en cuando salta de lado, contrólala.",
    "hak": "intentos",
    "Bugünkü hakların bitti, yarın yeni mod!": "¡No quedan intentos hoy, mañana hay un modo nuevo!",
    "Altın simitler iki kat sık, her virajın tepesinde bir altın.": "Simits dorados el doble de frecuentes, uno en cada curva.",
    "Poyraz": "Viento del norte",
    "Sert rüzgâr martıyı yana iter, karşı koy.": "Ráfagas fuertes empujan a la gaviota, resiste.",
    "Sisli sabah": "Mañana de niebla",
    "Boğaz sisli: engeller geç görünür.": "Niebla en el Bósforo: los obstáculos aparecen tarde.",
    "Hızlı vapurlar": "Ferris rápidos",
    "Her şey daha hızlı akar.": "Todo va más rápido.",
    "Balık bereketi": "Festín de peces",
    "Balıklar üç kat sık zıplar.": "Los peces saltan el triple.",
    "Günün en iyisini geçtin": "Superaste tu mejor de hoy",
    "Günün en iyin": "Tu mejor de hoy",
    "{n} gün seri": "Día {n} de racha",
    "Bugün henüz uçmadın": "Hoy aún no has volado",
    "ilk uçuşa": "primer vuelo",
    "Yavru martı": "Polluelo",
    "Vapur martısı": "Gaviota del ferry",
    "Simit avcısı": "Cazador de simits",
    "Boğaz kurdu": "Lobo del Bósforo",
    "İskele reisi": "Jefe del muelle",
    "Kaptan martı": "Gaviota capitana",
    "Efsane martı": "Gaviota legendaria",
    "Sv": "Nv",
    "Seviye atladın!": "¡Subiste de nivel!",
    "{n} puan kaldı": "faltan {n}",
    "Sıradaki kostüm": "Próximo traje",
    "Alabilirsin": "Ya puedes comprar",
    "Seriyi kurtar": "Salvar la racha",
    "Bedava çevir": "Giro gratis",
    "Bugünkü bedava çevirmen hazır!": "¡Tu giro gratis de hoy está listo!",
    "Ödüller": "Premios", "Şans çarkı": "Ruleta", "Balıkla ya da simitle çevir, şansını dene!": "¡Gira con peces o simits y prueba suerte!", "Yeterli balık yok": "No tienes suficientes peces", "Dönüyor…": "Girando…", "balık": "peces", "Büyük ikramiye!": "¡Premio gordo!", "Harika!": "¡Genial!", "Kapat": "Cerrar",
    "Bu ad kullanılamaz, başka bir ad seç.": "Ese nombre no está permitido, elige otro.",
    "Sıralamada adın görünsün!": "¡Muestra tu nombre en la clasificación!", "Sıralamada {n}. oldun! Adın görünsün mü?": "¡Eres el n.º {n} de la clasificación! ¿Mostrar tu nombre?", "Martı adın": "Tu nombre de gaviota", "En az 2 harf yaz.": "Usa al menos 2 letras.", "Kaydet": "Guardar", "Sonra": "Luego", "Adını yaz": "Escribe tu nombre", "Ad seç": "Elige un nombre", "Yükleniyor…": "Cargando…", "Bağlantı yok": "Sin conexión", "Sıralama şu an açılamadı. İnternete bağlanınca tekrar dene.": "No se pudo cargar la clasificación. Inténtalo de nuevo cuando tengas conexión.", "Henüz kimse uçmadı. İlk sen ol!": "Nadie ha volado aún. ¡Sé el primero!", "Sıralamaya girmek için ad seç": "Elige un nombre para entrar en la clasificación", "{p} puan daha → {r}. sıra": "{p} puntos más → puesto {r}", "{n} oyuncu": "{n} jugadores", "Arkadaşlarını çağır": "Invitar amigos", "Simit Martısı sıralamasında benimle yarış!": "¡Compite conmigo en la clasificación de Gaviota Simit!",
    "Günün fırsatı": "Oferta del día",
    "Martı ısınıyor…": "La gaviota calienta…",
    "Martısı": "Gaviota",
    "Simitleri kap": "Atrapa los simits",
    "Bacalara, direklere, martılara çarpma": "Esquiva chimeneas, mástiles y gaviotas",
    "kombo": "combo",
    "Parmağını sağa sola kaydır": "Desliza el dedo a los lados",
    "Martı parmağını takip eder": "La gaviota sigue tu dedo",
    "Duraklatıldı": "En pausa",
    "Devam et": "Seguir",
    "Ses efektleri": "Efectos",
    "Müzik": "Música",
    "Titreşim": "Vibración",
    "Ana menü": "Menú",
    "Ayarlar": "Ajustes",
    "Tamam": "OK",
    "Dil": "Idioma",
    "Güçlendir": "Mejoras",
    "sn": "s",
    "Tam": "Máx",
    "Güçlendirmeler daha uzun sürer.": "Tus mejoras ahora duran más.",
    "Simitle güçlendirmeleri yükselt: her seviye süreyi uzatır.": "Mejora con simits: cada nivel hace que duren más.",
    "Kamera": "Cámara",
    "Yakın": "Cerca",
    "Uzak": "Lejos",
    "Kuş bakışı": "Vista aérea",
    "Martı gözü": "Ojo de gaviota",
    "Bilgisayarda: fare ya da ← → ile yönlendir, P duraklat, M sesi kapat.": "En PC: dirige con el ratón o ← →, P para pausa, M para silenciar.",
    "Pat!": "¡Pum!",
    "Puan": "Puntos",
    "Yeni rekor!": "¡Nuevo récord!",
    "simit": "simits",
    "mesafe": "distancia",
    "en iyi seri": "mejor racha",
    "Tekrar uç": "Otra vez",
    "Duraklat": "Pausa",
    "Sesi aç/kapat": "Sonido sí/no",
    "Paylaş": "Compartir",
    "Kopyalandı": "Copiado",
    "Oyun yüklenemedi. Bağlantını kontrol edip sayfayı yenile.": "No se pudo cargar el juego. Revisa tu conexión y recarga la página.",
    "Rekor": "Récord",
    "İlk uçuşun!": "¡Tu primer vuelo!",
    "Önceki rekoru geçtin": "Superaste tu récord",
    "altın": "oro",
    "Kalkan!": "¡Escudo!",
    "Martı kavgası!": "¡Pelea de gaviotas!",
    "Uçurtmaya dolandın!": "¡Enredada en una cometa!",
    "Bacaya çarptın!": "¡Contra la chimenea!",
    "Direğe çarptın!": "¡Contra el mástil!",
    "Öhö öhö!": "¡Cof cof!",
    "Kıl payı!": "¡Por los pelos!",
    "Yunus!": "¡Delfín!",
    "Sıralama": "Ranking",
    "Sen": "Tú",
    "Henüz uçmadın": "Aún sin vuelos",
    "{p} puan daha → {t}: {r} simit": "{p} puntos más → {t}: {r} simits",
    "ilk": "top",
    "ilk %50": "top 50%",
    "Sıran: {r}": "Tu puesto: {r}", "Sıralamada bu adla görünürsün.": "Así aparecerás en la clasificación.", "Ülken": "Tu país",
    "Evlat!": "¡Hijo mío!",
    "Gözlüğüm!": "¡Mis gafas!",
    "Ciddi mi?": "¿En serio?",
    "Kanka!": "¡Tío!",
    "Miyav!": "¡Miau!",
    "Pıısss!": "¡Fffff!",
    "Mrrr…": "Mrrr…",
    "Köprü altı!": "¡Bajo el puente!",
    "Oltaya takıldın!": "¡Pescada por un sedal!",
    "Bir uçuşta {n} yunusun üstünden geç": "Vuela sobre {n} delfines en un vuelo",
    "Mıknatıs": "Imán",
    "Kalkan": "Escudo",
    "2x Puan": "2x Puntos",
    "Çay Molası": "Pausa de té",
    "Oha ulen!": "¡Madre mía!",
    "Ulennn!": "¡Ehhh, oye!",
    "Hoop hemşerim!": "¡Eh, colega!",
    "Bırak onu ulen!": "¡Suelta eso, bicho!",
    "Simidim gitti ya!": "¡Adiós a mi simit!",
    "Martıya bak martıya!": "¡Mira la gaviota, mírala!",
    "Yuh artık!": "¡Esto es el colmo!",
    "Allah Allah!": "¡Válgame Dios!",
    "Çayın yanına neyle yicem?": "¿Y ahora qué me como con el té?",
    "Ulen martı!": "¡Gaviota sinvergüenza!",
    "Bu martı sabıkalı!": "¡Esa gaviota tiene antecedentes!",
    "Ahhh simidim…": "Ayyy, mi simit…",
    "Evlat, o benim!": "¡Hijo, eso era mío!",
    "Hey gidi günler…": "Ay, qué tiempos aquellos…",
    "Bizim zamanımızda martılar böyle değildi!": "¡En mis tiempos las gaviotas no eran así!",
    "Gözlüğüm nerde?": "¿Dónde están mis gafas?",
    "Vay terbiyesiz!": "¡Qué maleducada!",
    "Bastonla kovarım ha!": "¡Que te persigo con el bastón!",
    "Hayırsız martı!": "¡Gaviota inútil!",
    "Ay simidim!": "¡Ay, mi simit!",
    "Aaa! Martıya bak!": "¡Ooh! ¡Mira la gaviota!",
    "Ay kalbim!": "¡Ay, mi corazón!",
    "Vay hınzır!": "¡Qué pillina!",
    "Ayol!": "¡Pero bueno!",
    "Torunumun simidiydi o!": "¡Era el simit de mi nieto!",
    "Kış kış!": "¡Fuera, fuera!",
    "Ay yüreğim ağzıma geldi!": "¡Casi me da un infarto!",
    "Yaaa!": "¡Nooo!",
    "Videoya çekecektim!": "¡Lo iba a grabar!",
    "Bu ne hız?": "¿Qué velocidad es esa?",
    "Aşk olsun!": "¡Qué vergüenza!",
    "İnanamıyorum!": "¡No me lo creo!",
    "Hikâyeye atıyorum bunu!": "¡Esto va a mi historia!",
    "Kanka simidim!": "¡Tío, mi simit!",
    "Efsane martı!": "¡Gaviota legendaria!",
    "Bro?!": "¿Bro?!",
    "Çakal martı!": "¡Gaviota pilla!",
    "Ahahah gördün mü?": "Jajaja, ¿lo has visto?",
    "Hah, oh olsun!": "¡Ja, te lo mereces!",
    "Bizimkini de alma ha!": "¡Ni se te ocurra quitarme el mío!",
    "Tövbe tövbe…": "Dios nos pille confesados…",
    "Martılar azdı!": "¡Las gaviotas se han vuelto locas!",
    "Aman simidini sakla!": "¡Esconde tu simit!",
    "Ay gördün mü?": "¿Ay, lo has visto?",
    "Çektin mi onu?": "¿Lo has grabado?",
    "Ahaha!": "¡Jaja!",
    "Ahahaha!": "¡Jajaja!",
    "Efsane!": "¡Legendario!",
    "Annee martı!": "¡Mamááá, una gaviota!",
    "Bir daha yap!": "¡Otra vez!",
    "Martı abi bana da!": "¡Señora gaviota, a mí también!",
    "Yaşasın martı!": "¡Viva la gaviota!",
    "Simidim!": "¡Mi simit!",
    "Hoop!": "¡Eh!",
    "Yaa!": "¡Jo!",
    "Martıya bak!": "¡Mira la gaviota!",
    "Bırak onu!": "¡Suéltalo!",
    "Ah simidim…": "Ay, mi simit…",
    "Oha!": "¡Hala!",
    "Kaçtı!": "¡Se escapó!",
    "Balık!": "¡Pez!", "Üçünü bitir, sıradaki set gelsin": "Completa las tres para la siguiente serie", "ve biraz daha simit": "y algún simit más", "Bugünlük görevler bitti. Yenileri yarın!": "¡Se acabaron las misiones de hoy! Mañana habrá nuevas.", "Set": "Serie", "Üçünü bitir, sıradaki set gelsin (biraz daha zor, biraz daha çok simit).": "Completa las tres para la siguiente serie (algo más difícil, algún simit más).", "gün": "días", "rozet": "insignias", "Rozetler": "Insignias", "Bir rozete dokun, nasıl kazanılır gör.": "Toca una insignia para ver cómo se consigue.", "Kazanıldı!": "¡Conseguida!", "Yeni rozet!": "¡Nueva insignia!", "Rekor bonusu": "Bonus de récord", "Emin misin?": "¿Seguro?", "Bir daha bas: {n} simit harcanır": "Toca otra vez: se gastan {n} simits", "{n} görev kaldı": "Quedan {n} misiones", "Görevlerin hepsi bitti!": "¡Todas las misiones hechas!", "Kanat açtı": "Primeras alas", "Uzun yol": "Largo recorrido", "Boğaz aşığı": "Enamorado del Bósforo", "Kıtalar arası": "Intercontinental", "Efsane kanat": "Alas legendarias", "Toplam {n} km uç": "Vuela {n} km en total", "Üç gün": "Tres días", "Bir hafta": "Una semana", "Bir ay": "Un mes", "Vazgeçmez": "Imparable", "Bir yıl": "Un año", "{n} gün art arda gir": "Juega {n} días seguidos", "Yüz uçuş": "Cien vuelos", "Bin uçuş": "Mil vuelos", "On bin uçuş": "Diez mil vuelos", "Balıkçı": "Pescador", "Balık reisi": "Capitán pescador", "Toplam {n} balık yakala": "Atrapa {n} peces en total", "Simit sevdalısı": "Devoto del simit", "Simit sarayı": "Palacio del simit", "Yağmur kuşu": "Pájaro de lluvia", "Kar tanesi": "Copo de nieve", "Sis kaptanı": "Capitán de niebla", "Yağmurda bir uçuşta {n} m uç": "Vuela {n} m en un vuelo bajo la lluvia", "Karda bir uçuşta {n} m uç": "Vuela {n} m en un vuelo con nieve", "Siste bir uçuşta {n} m uç": "Vuela {n} m en un vuelo con niebla",
    "Hayırdır?": "¿Perdona?",
    "Afiyet olsun!": "¡Que aproveche!",
    "Al bakalım!": "¡Toma!",
    "Hadi gel!": "¡Venga, tómalo!",
    "İkinci şans": "Segunda vida",
    "İkinci şans!": "¡Segunda vida!",
    "Reklam izle, devam et": "Mira un anuncio y sigue",
    "Reklam şu an yok, sonra tekrar dene": "No hay anuncios ahora, prueba luego",
    "Kostümler": "Trajes",
    "Cüzdan": "Cartera",
    "Giy": "Poner",
    "Giyili": "Puesto",
    "Yeterli simit yok": "No tienes simits",
    "Bugünkü ödülü zaten aldın": "Ya recogiste el premio de hoy",
    "Simitler cüzdanına girer; onlarla martına kostüm al.": "Cada simit va a tu cartera. Gástalos en trajes.",
    "Fes": "Fez",
    "Güneş gözlüğü": "Gafas de sol",
    "Atkı": "Bufanda",
    "Kaptan şapkası": "Gorra de capitán",
    "Altın taç": "Corona de oro",
    "Bıyık": "Bigote",
    "Pembe tüy": "Plumas rosas",
    "Gece martısı": "Gaviota nocturna",
    "Altın martı": "Gaviota dorada",
    "Görevler": "Misiones",
    "Görev tamam!": "¡Misión cumplida!",
    "Oyna": "Jugar",
    "Yelkene takıldın!": "¡Atrapada en una vela!",
    "Korsan teknesine çarptın!": "¡Chocaste con el barco pirata!",
    "Paraşüt ipine takıldın!": "¡Te enredaste en la cuerda del parasail!",
    "Cama çarptın!": "¡Contra el cristal!",
    "ya da ekrana dokun": "o toca la pantalla",
    "Günlük ödül": "Premio diario",
    "Gün": "Día",
    "Al": "Cobrar",
    "Görevi bitirince simitler hemen cüzdanına girer.": "Completa una misión y los simits van directos a tu cartera.",
    "Her gün uğra, ödül büyüsün. Bir gün kaçırırsan baştan başlar.": "Vuelve cada día y el premio crece. Si fallas un día, empieza de cero.",
    "Bugünün ödülünü aldın. Yarın yine gel!": "Ya tienes el premio de hoy. ¡Vuelve mañana!",
    "Bir uçuşta {n} simit kap": "Atrapa {n} simits en un vuelo",
    "Bir uçuşta {n} kez kıl payı geç": "Consigue {n} esquivas por los pelos en un vuelo",
    "Bir uçuşta {n} altın simit kap": "Atrapa {n} simits dorados en un vuelo",
    "Bir uçuşta {n} m uç": "Vuela {n} m en un vuelo",
    "{n} simitlik seri yap": "Haz una racha de {n} simits",
    "Bir uçuşta {n} güçlendirme topla": "Recoge {n} mejoras en un vuelo",
    "Bir uçuşta yolcuların elinden {n} simit kap": "Roba {n} simits a pasajeros en un vuelo",
    "Bir uçuşta {n} puan yap": "Haz {n} puntos en un vuelo",
    "{n} kez uç": "Vuela {n} veces",
    "Toplam {n} simit topla": "Reúne {n} simits en total",
    "İskeleye vardın": "Llegaste al muelle",
    "Yeni iskele!": "¡Nuevo muelle!",
    "Yeni iskele": "Nuevo muelle",
    "Boğazı baştan sona uçtun!": "¡Volaste todo el Bósforo!",
    "Körfezi baştan sona uçtun!": "¡Volaste todo el golfo de Esmirna!",
    "Tebrikler! İzmir açıldı!": "¡Enhorabuena! ¡Esmirna está abierta!",
    "Tebrikler! Antalya açıldı!": "¡Enhorabuena! ¡Antalya está abierta!",
    "Antalya kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Antalya!",
    "İstanbul'u bitirince açılır": "Se abre al terminar Estambul",
    "İzmir'i bitirince açılır": "Se abre al terminar Esmirna",
    "Yakında": "Próximamente",
    "Hedef": "Próxima",
    "{to} {n} m kaldı": "{n} m hasta {s}",
    "Bir uçuşta {n} iskeleye var": "Llega a {n} muelles en un vuelo",
    "Hoş geldin martı!": "¡Bienvenida, gaviota!",
    "Geldi bizimki!": "¡Ahí viene nuestra gaviota!",
    "Vapur gecikti, martı gelmedi!": "¡El ferry llega tarde, la gaviota no!",
    "Simit burada!": "¡Simit por aquí!",
    "VİRAJ": "CURVA",
    "Kusursuz viraj!": "¡Curva perfecta!",
    "Güzel viraj": "Buena curva",
    "Hızlanıyor!": "¡Más rápido!",
    "Rüzgâr!": "¡Ráfaga!",
    "Dondun!": "¡Congelada!",
    "Üşüyorsun!": "¡Qué frío!",
    "Bir uçuşta {n} kusursuz viraj al": "Haz {n} curvas perfectas en un vuelo",
    "Yeni başarım!": "¡Nuevo logro!",
    "Dokun, martında dene; beğenirsen al.": "Toca para probarlo; cómpralo si te gusta.",
    "Satın al": "Comprar",
    "Çıkar": "Quitar",
    "Önizleme": "Vista previa",
    "Bir uçuşta {n} kez köprü altından geç": "Pasa {n} veces bajo el puente en un vuelo",
    "Bir uçuşta ikramcılardan {n} simit al": "Coge {n} simits de quienes te dan de comer en un vuelo",
    "Bir uçuşta atılan {n} simit parçası yakala": "Atrapa {n} trozos de simit lanzados en un vuelo",
    "Simit avcısı": "Cazasimits",
    "Toplam {n} simit kap": "Atrapa {n} simits en total",
    "Altın göz": "Ojo de oro",
    "Toplam {n} altın simit kap": "Atrapa {n} simits dorados en total",
    "Boğaz yolcusu": "Viajera del Bósforo",
    "Rekortmen": "Plusmarquista",
    "Seri ustası": "Reina de rachas",
    "Hınzır martı": "Gaviota pilla",
    "Yolcuların elinden toplam {n} simit kap": "Roba {n} simits a pasajeros en total",
    "Kıl payı": "Por los pelos",
    "Toplam {n} kez kıl payı geç": "Consigue {n} esquivas por los pelos en total",
    "Viraj ustası": "Reina de curvas",
    "Toplam {n} kusursuz viraj al": "Haz {n} curvas perfectas en total",
    "Yunus dostu": "Amiga delfín",
    "Toplam {n} yunusun üstünden geç": "Vuela sobre {n} delfines en total",
    "Köprü altı": "Bajo el puente",
    "Toplam {n} kez köprü altından geç": "Pasa {n} veces bajo el puente en total",
    "Zaman yolcusu": "Viajera del tiempo",
    "Toplam {n} saat oyna": "Juega {n} h en total",
    "Sadık martı": "Gaviota fiel",
    "Moda martı": "Gaviota fashion",
    "{n} kostüm al": "Compra {n} trajes",
    "Bere": "Gorro",
    "Simitçi tablası": "Bandeja de simits",
    "Kalpli gözlük": "Gafas de corazón",
    "Bebek emziği": "Chupete",
    "Kocaman gözlük": "Gafas gigantes",
    "Aşçı şapkası": "Gorro de chef",
    "Dev silindir": "Chistera gigante",
    "Simit tacı": "Corona de simit",
    "Kıyafet": "Ropa",
    "Deri": "Plumaje",
    "Şapka": "Sombrero",
    "sonraki": "siguiente",
    "Kurye martı": "Gaviota mensajera",
    "Altın simitler %33 daha değerli": "Los simits dorados valen un 33 % más", "Balık yakalama şansı +%25": "Probabilidad de pescar +25 %", "Arıcı şapkası": "Sombrero de apicultor", "Mıknatıs daha sık çıkar": "Imanes aparecen más a menudo", "Dirilmek yarı balık ister": "Revivir cuesta la mitad de peces", "Arkadan": "Detrás", "Önden": "Delante", "Kış seti": "Conjunto de invierno", "Beyefendi seti": "Conjunto caballero", "İstanbul seti": "Conjunto Estambul", "Denizci seti": "Conjunto marinero", "Altın seti": "Conjunto dorado", "Simit puanı +%10": "Puntos de simit +10 %", "Dalgıç maskesi": "Gafas de buceo", "Altın madalya": "Medalla de oro", "Rekorda cüzdan bonusu +%25": "Bono de récord en la cartera +25 %", "Çini martı": "Gaviota de azulejo", "2x Puan +%12 süre": "2x Puntos dura un 12 % más",
    "Taksi martı": "Gaviota taxi",
    "Görev ödülleri +%12": "Premios de misión +12 %","Görev ödülleri +%10":"Premios de misión +10 %","Devam etmek için dokun":"Toca para continuar","Kombo süresi +%8":"Tiempo de combo +8 %","Açlık %18 yavaş bastırır":"El hambre llega un 18% más lento","Kıl payı alanı %15 daha geniş":"Zona de roce un 15 % más amplia",
    "Kıl payı puanı x2": "Puntos por roce x2",
    "20 simit = 1 · altın 4 sayılır": "20 simits = 1 · el dorado cuenta 4",
    "Altın simit %20 daha sık çıkar": "Los simits dorados salen un 20 % más a menudo",
    "Simit kapma alanı %6 daha geniş": "Alcance para atrapar simits un 6 % mayor",
    "Güçlendirmeler +%8 süre": "Potenciadores duran 8 % más",
    "Kalkan daha sık çıkar": "Escudos aparecen más a menudo",
    "Simit puanı +%3": "Puntos de simit +3 %",
    "Karda %15 yavaş üşür": "Se enfría un 15 % más lento en la nieve",
    "Çay molası +%12 süre": "El té dura un 12 % más",
    "Mıknatıs +%12 süre": "El imán dura un 12 % más",
    "Görev ödülleri +%5": "Premios de misión +5 %",
    "Kalkan +%10 süre": "El escudo dura un 10 % más",
    "Kombo süresi +%5": "Tiempo de combo +5 %",
    "Balık yakalama şansı +%5": "Probabilidad de atrapar peces +5 %",
    "Kıl payı puanı +%20": "Puntos por roce +20 %",
    "Dirilince kalkan +%20 süre": "Escudo al revivir un 20 % más",
    "Yunus bonusu +%40": "Bonus de delfín +40%",
    "Simit puanı +%5": "Puntos de simit +5 %",
    "Simit puanı +%4": "Puntos de simit +4 %",
    "Yağmurda rüzgâr %15 az iter": "El viento de lluvia empuja un 15 % menos",
    "Baca dumanı öksürtmez": "El humo de chimenea no te hace toser",
    "Mesafeden cüzdana +%10": "La distancia da un 10 % más de simits",
    "Karda %50 yavaş üşür": "Gets cold 50% slower in snow",
    "Balık daha sık zıplar": "Los peces saltan más a menudo",
    "Karda %30 yavaş üşür": "Se congela 30 % más lento en la nieve",
    "Yakaladığın simitler cüzdana +%12": "Los simits atrapados dan un 12 % más a la cartera",
    "Uçuş bitti": "Vuelo terminado",
    "Dürüm martı": "Gaviota dürüm",
    "Papyon": "Pajarita",
    "Elinde": "Tienes",
    "Nazar boncuğu": "Ojo turco",
    "Nane martı": "Gaviota menta",
    "Gün batımı": "Atardecer",
    "Buz martısı": "Gaviota de hielo",
    "Başarımlar": "Logros",
    "Her başarımın bronz, gümüş ve altın kademesi var; kademeyi geçince ödülünü buradan al.": "Cada logro tiene nivel de bronce, plata y oro; al superar uno, cobra aquí tu premio.",
    "Simit Martısı'nda {s} puan yaptım, {n} simit kaptım! Sen kaç yaparsın?": "¡Hice {s} puntos y atrapé {n} simits en Simit Gaviota! ¿Puedes superarlo?",
  };
  // yolcu sözleri (ek): [tr, en, de, es]
  var MORE = [
    ["Balık yetmiyor", "Not enough fish", "Nicht genug Fische", "No tienes suficientes peces"],
    ["Uçmaya devam", "Keep flying", "Weiterfliegen", "Seguir volando"],
    ["Yirmi beş liraya aldım onu!", "I paid good money for that!", "Dafür hab ich gutes Geld bezahlt!", "¡Me costó un dineral!"],
    ["Zabıta çağırırım ha!", "I'm calling the police!", "Ich ruf die Polizei!", "¡Llamo a la policía!"],
    ["Martı değil korsan bu!", "That's no gull, that's a pirate!", "Das ist keine Möwe, das ist ein Pirat!", "¡Eso no es una gaviota, es un pirata!"],
    ["Gel buraya gel!", "Get back here!", "Komm sofort zurück!", "¡Vuelve aquí!"],
    ["Hanım, simidi kaptırdım!", "Honey, the gull got my simit!", "Schatz, die Möwe hat meinen Simit!", "¡Cariño, la gaviota se llevó mi simit!"],
    ["Kaşarlı simitti o!", "That one had cheese in it!", "Da war Käse drin!", "¡Ese llevaba queso!"],
    ["Bu vapurda huzur yok!", "No peace on this ferry!", "Auf dieser Fähre hat man keine Ruhe!", "¡No hay paz en este ferry!"],
    ["Dişlerim takılıydı ona!", "My dentures were stuck in that!", "Mein Gebiss steckte da drin!", "¡Tenía la dentadura puesta en él!"],
    ["Altmış yıldır bu vapura binerim!", "I've ridden this ferry for sixty years!", "Ich fahre seit sechzig Jahren mit dieser Fähre!", "¡Llevo sesenta años en este ferry!"],
    ["Gençliğimde ben de böyleydim…", "I was like that in my youth…", "In meiner Jugend war ich genauso…", "De joven yo era igual…"],
    ["Kuş beyinli!", "Bird brain!", "Spatzenhirn!", "¡Cabeza de chorlito!"],
    ["Hanım bunu duymasın…", "Don't tell the missus…", "Sag's bloß nicht meiner Frau…", "Que no se entere mi mujer…"],
    ["Ne oldu, ne oldu?", "What happened, what happened?", "Was war denn, was war denn?", "¿Qué pasó, qué pasó?"],
    ["Ay, tansiyonum çıktı!", "Oh, my blood pressure!", "Oje, mein Blutdruck!", "¡Ay, la tensión!"],
    ["Çantama da gözü var bunun!", "It's after my handbag too!", "Die will auch noch meine Handtasche!", "¡También va a por mi bolso!"],
    ["Ay kuzum, aç mıydın?", "Oh sweetie, were you hungry?", "Ach Schätzchen, hattest du Hunger?", "¡Ay, cielo! ¿Tenías hambre?"],
    ["Bu martının annesi yok mu?", "Doesn't this gull have a mother?", "Hat diese Möwe keine Mutter?", "¿Esta gaviota no tiene madre?"],
    ["Ay, rujum bulaştı mı?", "Oh, did my lipstick smudge?", "Oje, ist mein Lippenstift verschmiert?", "¡Ay! ¿Se me corrió el pintalabios?"],
    ["Elimden aldı, gördünüz mü?", "It took it right from my hand, did you see?", "Direkt aus der Hand, habt ihr das gesehen?", "¡Me lo quitó de la mano! ¿Lo visteis?"],
    ["Maşallah, ne çevik!", "Goodness, so nimble!", "Meine Güte, wie flink!", "¡Madre mía, qué ágil!"],
    ["Diyetteydim zaten…", "I was on a diet anyway…", "Ich war eh auf Diät…", "Total, estaba a dieta…"],
    ["Tırnaklarım!", "My nails!", "Meine Nägel!", "¡Mis uñas!"],
    ["Fotoğraf çekiyordum!", "I was taking a photo!", "Ich hab gerade ein Foto gemacht!", "¡Estaba haciendo una foto!"],
    ["Ciddi misin şu an?", "Are you serious right now?", "Ist das dein Ernst?", "¿Lo dices en serio?"],
    ["Story kaçtı!", "There goes my story!", "Meine Story ist hin!", "¡Adiós a mi story!"],
    ["Ayy, kanatları değdi!", "Eww, its wings touched me!", "Iiih, die Flügel haben mich berührt!", "¡Puaj, me rozaron sus alas!"],
    ["Bu martı benden hızlı!", "This gull is faster than me!", "Die Möwe ist schneller als ich!", "¡Esta gaviota es más rápida que yo!"],
    ["Kanka ne oldu az önce?", "Bro, what just happened?", "Alter, was war das gerade?", "Tío, ¿qué acaba de pasar?"],
    ["Turbo martı!", "Turbo gull!", "Turbo-Möwe!", "¡Gaviota turbo!"],
    ["Bunu kimse görmedi değil mi?", "Nobody saw that, right?", "Das hat keiner gesehen, oder?", "Nadie ha visto eso, ¿verdad?"],
    ["Speedrun mı atıyorsun?", "Are you speedrunning?", "Machst du einen Speedrun?", "¿Haciendo un speedrun?"],
    ["Tamam, sen kazandın.", "Fine, you win.", "Okay, du hast gewonnen.", "Vale, tú ganas."],
    ["Martı da mı spor yapıyor?", "Even the gull works out?", "Trainiert die Möwe etwa auch?", "¿Hasta la gaviota va al gimnasio?"],
    ["GG martı, GG.", "GG, gull. GG.", "GG, Möwe. GG.", "GG, gaviota. GG."],
    ["Martı simidimi yedi!", "The gull ate my simit!", "Die Möwe hat meinen Simit gegessen!", "¡La gaviota se comió mi simit!"],
    ["Babaa, bir simit daha!", "Daddy, another simit!", "Papaaa, noch einen Simit!", "¡Papá, otro simit!"],
    ["Martıyı eve götürelim!", "Can we take the gull home?", "Können wir die Möwe mitnehmen?", "¿Nos llevamos la gaviota a casa?"],
    ["Ben de uçmak istiyorum!", "I want to fly too!", "Ich will auch fliegen!", "¡Yo también quiero volar!"],
    ["Adı ne bunun?", "What's its name?", "Wie heißt die?", "¿Cómo se llama?"],
    ["Bir daha gel!", "Come back again!", "Komm wieder!", "¡Vuelve otra vez!"],
    ["Kaptan, martı var!", "Captain, gull on board!", "Kapitän, Möwe an Bord!", "¡Capitán, gaviota a bordo!"],
    ["Herkes simidine sahip çıksın!", "Everyone, guard your simits!", "Alle gut auf ihre Simits aufpassen!", "¡Todos, cuidad vuestros simits!"],
    ["Bu kaçıncı?", "How many is that now?", "Der wievielte war das?", "¿Cuántos van ya?"],
    ["Simit hırsızı!", "Simit thief!", "Simit-Dieb!", "¡Ladrón de simits!"],
    ["Bu martı her gün burada!", "This gull is here every day!", "Die Möwe ist jeden Tag hier!", "¡Esta gaviota viene todos los días!"],
    ["Martıya simit verilmez!", "Don't feed the gulls!", "Möwen nicht füttern!", "¡No se alimenta a las gaviotas!"],
    ["Kim yaptı bunu?", "Who did that?", "Wer war das?", "¿Quién ha sido?"],
    ["Susamlar uçuştu!", "Sesame seeds everywhere!", "Überall Sesam!", "¡Sésamo por todas partes!"],
    ["Bir simit de bana!", "Save one for me!", "Lass mir auch einen übrig!", "¡Déjame uno a mí!"],
    ["Gözümün önünde!", "Right in front of me!", "Direkt vor meinen Augen!", "¡Delante de mis narices!"],
    ["Ne biçim martı bu?", "What kind of gull is that?", "Was ist das für eine Möwe?", "¿Qué clase de gaviota es esta?"],
    ["Martı da acıkır tabii.", "Well, gulls get hungry too.", "Na ja, Möwen haben auch Hunger.", "Bueno, las gaviotas también tienen hambre."],
    ["Simitçi, bir tane daha!", "Simit seller, one more!", "Simit-Verkäufer, noch einen!", "¡Simitero, otro más!"],
    ["Tutun şunu!", "Somebody catch it!", "Haltet sie fest!", "¡Que alguien la atrape!"],
    ["Ye ye, gürbüz ol!", "Eat up, grow big!", "Iss, damit du groß wirst!", "¡Come, que crezcas fuerte!"],
    ["Sana sakladım!", "I saved it for you!", "Den hab ich für dich aufgehoben!", "¡Te lo guardé!"],
    ["Bravo martı!", "Bravo, gull!", "Bravo, Möwe!", "¡Bravo, gaviota!"],
    ["Tam isabet!", "Bullseye!", "Volltreffer!", "¡En el blanco!"],
    ["Bir tane daha var!", "There's another one!", "Da ist noch einer!", "¡Hay otro más!"],
    ["Paylaşmak güzeldir!", "Sharing is caring!", "Teilen macht Freude!", "¡Compartir es vivir!"],
    ["Sıcak sıcak!", "Fresh and warm!", "Ganz frisch und warm!", "¡Recién hecho!"],
    ["Martıma kurban olurum!", "Anything for my gull!", "Alles für meine Möwe!", "¡Todo por mi gaviota!"],
    ["Yakaladı!", "Got it!", "Geschnappt!", "¡Lo atrapó!"],
    ["Kap bakalım!", "Go for it!", "Hol ihn dir!", "¡A por él!"],
    ["Bol susamlısından!", "Extra sesame for you!", "Mit extra Sesam!", "¡Con extra de sésamo!"],
    ["Hoş geldin martı!", "Welcome aboard, gull!", "Willkommen an Bord, Möwe!", "¡Bienvenida a bordo, gaviota!"],
    ["Açlıktan düştün!", "You fainted from hunger!", "Vor Hunger abgestürzt!", "¡Caíste de hambre!"],
    ["Donup düştün!", "You froze and fell!", "Erfroren und abgestürzt!", "¡Te congelaste y caíste!"],
    ["Hediye geldi: {n} simit!", "A gift arrived: {n} simits!", "Ein Geschenk: {n} Simits!", "¡Te llegó un regalo: {n} simits!"],
    ["Bir arkadaşın {s} puan yaptı. Geçebilir misin?", "A friend scored {s}. Can you beat it?", "Ein Freund hat {s} Punkte. Schaffst du mehr?", "Un amigo hizo {s} puntos. ¿Puedes superarlo?"],
    ["Arkadaşını geçtin! Şimdi sıra onda.", "You beat your friend! Their turn now.", "Du hast deinen Freund geschlagen! Jetzt ist er dran.", "¡Superaste a tu amigo! Ahora le toca a él."],
    ["Arkadaşını geçmene {n} puan kaldı", "{n} points to beat your friend", "Noch {n} Punkte bis zu deinem Freund", "Te faltan {n} puntos para superar a tu amigo"],
    ["Rövanş iste", "Ask for a rematch", "Revanche fordern", "Pedir la revancha"],
    ["Meydan oku", "Challenge a friend", "Freund herausfordern", "Reta a un amigo"],
    ["Simit Martısı'nda seni {s} puanla geçtim! Rövanş?", "I beat you with {s} points in Simit Seagull! Rematch?", "Ich habe dich in Simit-Möwe mit {s} Punkten geschlagen! Revanche?", "¡Te gané con {s} puntos en Gaviota Simit! ¿Revancha?"],
    ["Rövanş?", "Rematch?", "Revanche?", "¿Revancha?"],
    ["Beni geçebilir misin?", "Can you beat me?", "Schaffst du mehr?", "¿Puedes superarme?"],
    ["Mod", "Mode", "Modus", "Modo"],
    ["Mod seç", "Pick a mode", "Modus wählen", "Elige modo"],
    ["Klasik", "Classic", "Klassisch", "Clásico"],
    ["Seçili", "Selected", "Ausgewählt", "Elegido"],
    ["Şehrini seç, iskeleden iskeleye uç.", "Pick your city and fly from pier to pier.", "Wähle deine Stadt und fliege von Anleger zu Anleger.", "Elige tu ciudad y vuela de muelle en muelle."],
    ["Profil", "Profile", "Profil", "Perfil"],
  ];
  MORE.forEach(function (r) { EN[r[0]] = r[1]; DE[r[0]] = r[2]; ES[r[0]] = r[3]; });
  Object.assign(EN, {"Yapma!!?":"Don't!!?","Kumar kötüdür, git buradan -_-":"Gambling is bad, go away -_-","Kasa hep kazanır :)":"The house always wins :)","O simitle bir martı doyardı…":"That simit could have fed a gull…","Annen bunu biliyor mu?":"Does your mum know about this?","Bak, martılar sana bakıyor.":"Look, the gulls are watching you.","Çark döner, simit gider.":"The wheel turns, the simit is gone.","Son kez soruyorum: emin misin?":"Last time I'm asking: are you sure?","Tamam, ben karışmam ¯\\_(ツ)_/¯":"Fine, not my business ¯\\_(ツ)_/¯","Bir daha bas: {n} balık harcanır":"Tap again: {n} fish will be spent"});
  Object.assign(EN, {"Yarım uçuşun var": "You have an unfinished flight", "Uçuşu bitir": "End the flight", "Göz": "Eyes", "Surat": "Face", "Boyun": "Neck", "Her bölümden bir parça takılır": "One piece per section", "Yerine geçer": "Replaces","Çantana girdi": "Added to your bag", "Uçuşta düğmesine bas, istediğin an kullan": "Tap its button in flight, any time you like","Dur, derin bir nefes al.":"Stop, take a deep breath.","Git biraz uç, hava güzel.":"Go fly a little, the weather is nice.","Cüzdanın ağlıyor, duyuyor musun?":"Your wallet is crying, can you hear it?","Bir çay iç, sakinleş.":"Have some tea, calm down.","Bu sefer kesin diyen çok martı gördüm.":"I've met many gulls who said “this time for sure”.","Yine mi sen?":"You again?","Simitçi amca üzüldü.":"The simit seller is sad now.","Çarkın da başı döndü artık.":"Even the wheel is dizzy by now.","Zengin olan tek şey bu çark.":"The only one getting rich is this wheel.","Kaptan bile başını salladı.":"Even the captain shook his head.","Şans dediğin, uçana güler.":"Luck smiles on those who fly.","Bunu kimseye anlatmam, söz.":"I won't tell anyone, promise.","Simit bitti, balığa mı geçtin?":"Out of simits, so now it's fish?","Simit yerine balık mı? Hadi ama!":"Fish instead of simits? Oh, come on!"});
  Object.assign(DE, {"Yapma!!?":"Lass das!!?","Kumar kötüdür, git buradan -_-":"Glücksspiel ist schlecht, geh weg -_-","Kasa hep kazanır :)":"Die Bank gewinnt immer :)","O simitle bir martı doyardı…":"Mit dem Simit wäre eine Möwe satt geworden…","Annen bunu biliyor mu?":"Weiß deine Mama davon?","Bak, martılar sana bakıyor.":"Schau, die Möwen beobachten dich.","Çark döner, simit gider.":"Das Rad dreht sich, der Simit ist weg.","Son kez soruyorum: emin misin?":"Ich frage zum letzten Mal: Bist du sicher?","Tamam, ben karışmam ¯\\_(ツ)_/¯":"Na gut, mir egal ¯\\_(ツ)_/¯","Bir daha bas: {n} balık harcanır":"Nochmal tippen: {n} Fische werden ausgegeben"});
  Object.assign(DE, {"Yarım uçuşun var": "Du hast einen offenen Flug", "Uçuşu bitir": "Flug beenden", "Göz": "Augen", "Surat": "Gesicht", "Boyun": "Hals", "Her bölümden bir parça takılır": "Ein Teil pro Bereich", "Yerine geçer": "Ersetzt","Çantana girdi": "In deiner Tasche", "Uçuşta düğmesine bas, istediğin an kullan": "Tippe im Flug auf den Knopf, wann du willst","Dur, derin bir nefes al.":"Halt, atme tief durch.","Git biraz uç, hava güzel.":"Flieg lieber eine Runde, das Wetter ist schön.","Cüzdanın ağlıyor, duyuyor musun?":"Dein Geldbeutel weint, hörst du das?","Bir çay iç, sakinleş.":"Trink einen Tee, beruhige dich.","Bu sefer kesin diyen çok martı gördüm.":"Viele Möwen sagten schon: Diesmal klappt es!","Yine mi sen?":"Du schon wieder?","Simitçi amca üzüldü.":"Der Simitverkäufer ist jetzt traurig.","Çarkın da başı döndü artık.":"Sogar dem Rad ist schon schwindlig.","Zengin olan tek şey bu çark.":"Reich wird hier nur das Rad.","Kaptan bile başını salladı.":"Sogar der Kapitän schüttelt den Kopf.","Şans dediğin, uçana güler.":"Das Glück lacht denen, die fliegen.","Bunu kimseye anlatmam, söz.":"Ich verrate es keinem, versprochen.","Simit bitti, balığa mı geçtin?":"Simits alle, und jetzt der Fisch?","Simit yerine balık mı? Hadi ama!":"Fisch statt Simit? Ach komm!"});
  Object.assign(ES, {"Yapma!!?":"¡¡No lo hagas!!?","Kumar kötüdür, git buradan -_-":"El juego es malo, vete de aquí -_-","Kasa hep kazanır :)":"La banca siempre gana :)","O simitle bir martı doyardı…":"Con ese simit comía una gaviota…","Annen bunu biliyor mu?":"¿Tu madre sabe esto?","Bak, martılar sana bakıyor.":"Mira, las gaviotas te están mirando.","Çark döner, simit gider.":"La rueda gira, el simit se va.","Son kez soruyorum: emin misin?":"Te lo pregunto por última vez: ¿seguro?","Tamam, ben karışmam ¯\\_(ツ)_/¯":"Vale, yo no me meto ¯\\_(ツ)_/¯","Bir daha bas: {n} balık harcanır":"Toca otra vez: se gastarán {n} peces"});
  Object.assign(ES, {"Yarım uçuşun var": "Tienes un vuelo a medias", "Uçuşu bitir": "Terminar el vuelo", "Göz": "Ojos", "Surat": "Cara", "Boyun": "Cuello", "Her bölümden bir parça takılır": "Una pieza por sección", "Yerine geçer": "Sustituye a","Çantana girdi": "En tu bolsa", "Uçuşta düğmesine bas, istediğin an kullan": "Toca su botón en vuelo cuando quieras","Dur, derin bir nefes al.":"Para, respira hondo.","Git biraz uç, hava güzel.":"Vete a volar un poco, hace buen tiempo.","Cüzdanın ağlıyor, duyuyor musun?":"Tu cartera está llorando, ¿la oyes?","Bir çay iç, sakinleş.":"Tómate un té, cálmate.","Bu sefer kesin diyen çok martı gördüm.":"Muchas gaviotas dijeron: ¡esta vez seguro!","Yine mi sen?":"¿Tú otra vez?","Simitçi amca üzüldü.":"El vendedor de simits se ha puesto triste.","Çarkın da başı döndü artık.":"Hasta la ruleta está mareada ya.","Zengin olan tek şey bu çark.":"Aquí solo se hace rica la ruleta.","Kaptan bile başını salladı.":"Hasta el capitán negó con la cabeza.","Şans dediğin, uçana güler.":"La suerte sonríe a quien vuela.","Bunu kimseye anlatmam, söz.":"No se lo cuento a nadie, lo prometo.","Simit bitti, balığa mı geçtin?":"¿Sin simits y ahora vas a por el pescado?","Simit yerine balık mı? Hadi ama!":"¿Pescado en vez de simit? ¡Venga ya!"});
  Object.assign(EN, {"Mağaza": "Shop", "Balığı simite çevir": "Trade fish for simits", "Simitle balık al": "Buy fish with simits", "Bugün {n}/{m} hak": "Today {n}/{m} left"});
  Object.assign(DE, {"Mağaza": "Laden", "Balığı simite çevir": "Fisch gegen Simits tauschen", "Simitle balık al": "Fisch für Simits kaufen", "Bugün {n}/{m} hak": "Heute noch {n}/{m}"});
  Object.assign(ES, {"Mağaza": "Tienda", "Balığı simite çevir": "Cambia peces por simits", "Simitle balık al": "Compra peces con simits", "Bugün {n}/{m} hak": "Hoy quedan {n}/{m}"});
  Object.assign(EN, {"Haftalık ödül": "Weekly prize", "Her hafta, o hafta uçmuş herkes sırasına göre ödül alır.": "Every week, everyone who flew that week gets a prize by their rank.", "Sonraki ödül: {t}": "Next prize: {t}", "Diğerleri": "Everyone else", "Hediye geldi: {n} simit, {f} balık!": "Gift arrived: {n} simits, {f} fish!", "Haftalık ödül: {r}. sıra!": "Weekly prize: #{r}!", "+{n} simit": "+{n} simits", "+{f} balık": "+{f} fish"});
  Object.assign(DE, {"Haftalık ödül": "Wochenpreis", "Her hafta, o hafta uçmuş herkes sırasına göre ödül alır.": "Jede Woche bekommt jeder, der in der Woche geflogen ist, einen Preis nach seinem Rang.", "Sonraki ödül: {t}": "Nächster Preis: {t}", "Diğerleri": "Alle anderen", "Hediye geldi: {n} simit, {f} balık!": "Geschenk: {n} Simits, {f} Fische!", "Haftalık ödül: {r}. sıra!": "Wochenpreis: Platz {r}!", "+{n} simit": "+{n} Simits", "+{f} balık": "+{f} Fische"});
  Object.assign(ES, {"Haftalık ödül": "Premio semanal", "Her hafta, o hafta uçmuş herkes sırasına göre ödül alır.": "Cada semana, todos los que volaron esa semana reciben un premio según su puesto.", "Sonraki ödül: {t}": "Próximo premio: {t}", "Diğerleri": "Los demás", "Hediye geldi: {n} simit, {f} balık!": "¡Regalo: {n} simits y {f} peces!", "Haftalık ödül: {r}. sıra!": "Premio semanal: ¡puesto {r}!", "+{n} simit": "+{n} simits", "+{f} balık": "+{f} peces"});
  Object.assign(EN, {"Genel": "All-time", "Haftalık": "Weekly", "Haftalık sıralama {t} itibarıyla başlıyor. Ondan sonra uçanlar burada görünür.": "The weekly ranking starts {t}. Flights after that show up here."});
  Object.assign(DE, {"Genel": "Gesamt", "Haftalık": "Woche", "Haftalık sıralama {t} itibarıyla başlıyor. Ondan sonra uçanlar burada görünür.": "Die Wochenrangliste startet {t}. Flüge danach erscheinen hier."});
  Object.assign(ES, {"Genel": "General", "Haftalık": "Semanal", "Haftalık sıralama {t} itibarıyla başlıyor. Ondan sonra uçanlar burada görünür.": "La clasificación semanal empieza el {t}. Los vuelos desde entonces aparecen aquí."});
  Object.assign(EN, {"Topla": "Collect", "Hediye": "Gift", "Haftalık sıralamada {r}. oldun!": "You placed #{r} in the weekly ranking!", "Sana hediye geldi!": "You got a gift!"});
  Object.assign(DE, {"Topla": "Einsammeln", "Hediye": "Geschenk", "Haftalık sıralamada {r}. oldun!": "Du bist Platz {r} der Wochenrangliste!", "Sana hediye geldi!": "Du hast ein Geschenk bekommen!"});
  Object.assign(ES, {"Topla": "Recoger", "Hediye": "Regalo", "Haftalık sıralamada {r}. oldun!": "¡Quedaste en el puesto {r} de la semana!", "Sana hediye geldi!": "¡Te ha llegado un regalo!"});
  Object.assign(EN, {"Vazgeç": "Cancel", "Günlük": "Daily"});
  Object.assign(DE, {"Vazgeç": "Abbrechen", "Günlük": "Täglich"});
  Object.assign(ES, {"Vazgeç": "Cancelar", "Günlük": "Diario"});
  Object.assign(EN, {"Reklam izle": "Watch an ad", "Reklam ayarları": "Ad choices", "Başlangıç paketi": "Starter pack", "Dünya kostümleri": "World costumes", "{n} kostüm": "{n} costumes", "Satın alımları geri yükle": "Restore purchases", "Geri yüklendi": "Restored", "Geri yüklenecek bir şey yok": "Nothing to restore", "Bağlantı yok, sonra tekrar dene": "No connection, try again later", "Ödeme onaylanınca gelecek": "It arrives once the payment is approved", "Satın alma olmadı, sonra tekrar dene": "The purchase did not go through, try again later"});
  Object.assign(DE, {"Reklam izle": "Werbung ansehen", "Reklam ayarları": "Werbeeinstellungen", "Başlangıç paketi": "Starterpaket", "Dünya kostümleri": "Weltkostüme", "{n} kostüm": "{n} Kostüme", "Satın alımları geri yükle": "Käufe wiederherstellen", "Geri yüklendi": "Wiederhergestellt", "Geri yüklenecek bir şey yok": "Nichts wiederherzustellen", "Bağlantı yok, sonra tekrar dene": "Keine Verbindung, versuch es später", "Ödeme onaylanınca gelecek": "Kommt, sobald die Zahlung bestätigt ist", "Satın alma olmadı, sonra tekrar dene": "Der Kauf hat nicht geklappt, versuch es später"});
  Object.assign(ES, {"Reklam izle": "Ver un anuncio", "Reklam ayarları": "Opciones de anuncios", "Başlangıç paketi": "Paquete inicial", "Dünya kostümleri": "Trajes del mundo", "{n} kostüm": "{n} trajes", "Satın alımları geri yükle": "Restaurar compras", "Geri yüklendi": "Restaurado", "Geri yüklenecek bir şey yok": "Nada que restaurar", "Bağlantı yok, sonra tekrar dene": "Sin conexión, inténtalo más tarde", "Ödeme onaylanınca gelecek": "Llegará cuando se apruebe el pago", "Satın alma olmadı, sonra tekrar dene": "La compra no se completó, inténtalo más tarde"});
  Object.assign(EN, {"Hesap": "Account"}); Object.assign(DE, {"Hesap": "Konto"}); Object.assign(ES, {"Hesap": "Cuenta"});
  Object.assign(EN, {"Hesabını başka cihaza taşı": "Move your account to another device", "Eski cihazında": "On your old device", "Taşıma kodu al": "Get a transfer code", "Yeni cihazında": "On your new device", "Getir": "Fetch", "Kod gelen hesabın simitleri, kostümleri ve rekoru bu cihaza gelir; buradaki ilerleme silinir.": "The simits, outfits and record of the account behind the code come to this device; the progress here is erased.", "Bağlantı yok, biraz sonra yeniden dene.": "No connection, try again in a moment.", "Kod alınamadı, biraz sonra yeniden dene.": "Couldn't get a code, try again in a moment.", "15 dakika geçerli, bir kez kullanılır. Yeni cihazında: Profil → Hesabını başka cihaza taşı → Getir.": "Valid for 15 minutes, works once. On your new device: Profile → Move your account to another device → Fetch.", "Kod 8 harf ve rakamdan oluşur.": "The code is 8 letters and digits.", "Bu cihazdaki ilerleme silinecek. Emin misin? Bir daha bas.": "The progress on this device will be erased. Sure? Tap again.", "Hesap geldi! Yükleniyor…": "Account arrived! Loading…", "Kod yanlış ya da süresi dolmuş. Eski cihazında yeni kod al.": "Wrong or expired code. Get a new one on your old device."});
  Object.assign(DE, {"Hesabını başka cihaza taşı": "Konto auf ein anderes Gerät übertragen", "Eski cihazında": "Auf dem alten Gerät", "Taşıma kodu al": "Übertragungscode holen", "Yeni cihazında": "Auf dem neuen Gerät", "Getir": "Holen", "Kod gelen hesabın simitleri, kostümleri ve rekoru bu cihaza gelir; buradaki ilerleme silinir.": "Simits, Outfits und Rekord des Kontos hinter dem Code kommen auf dieses Gerät; der Fortschritt hier wird gelöscht.", "Bağlantı yok, biraz sonra yeniden dene.": "Keine Verbindung, versuch es gleich noch mal.", "Kod alınamadı, biraz sonra yeniden dene.": "Kein Code erhalten, versuch es gleich noch mal.", "15 dakika geçerli, bir kez kullanılır. Yeni cihazında: Profil → Hesabını başka cihaza taşı → Getir.": "15 Minuten gültig, nur einmal nutzbar. Auf dem neuen Gerät: Profil → Konto auf ein anderes Gerät übertragen → Holen.", "Kod 8 harf ve rakamdan oluşur.": "Der Code hat 8 Buchstaben und Ziffern.", "Bu cihazdaki ilerleme silinecek. Emin misin? Bir daha bas.": "Der Fortschritt auf diesem Gerät wird gelöscht. Sicher? Tippe noch mal.", "Hesap geldi! Yükleniyor…": "Konto ist da! Lädt…", "Kod yanlış ya da süresi dolmuş. Eski cihazında yeni kod al.": "Code falsch oder abgelaufen. Hol dir auf dem alten Gerät einen neuen."});
  Object.assign(ES, {"Hesabını başka cihaza taşı": "Pasa tu cuenta a otro dispositivo", "Eski cihazında": "En tu dispositivo antiguo", "Taşıma kodu al": "Obtener código", "Yeni cihazında": "En tu dispositivo nuevo", "Getir": "Traer", "Kod gelen hesabın simitleri, kostümleri ve rekoru bu cihaza gelir; buradaki ilerleme silinir.": "Los simits, trajes y récord de la cuenta del código llegan a este dispositivo; el progreso de aquí se borra.", "Bağlantı yok, biraz sonra yeniden dene.": "Sin conexión, inténtalo de nuevo en un momento.", "Kod alınamadı, biraz sonra yeniden dene.": "No se pudo obtener el código, inténtalo en un momento.", "15 dakika geçerli, bir kez kullanılır. Yeni cihazında: Profil → Hesabını başka cihaza taşı → Getir.": "Válido 15 minutos, un solo uso. En tu dispositivo nuevo: Perfil → Pasa tu cuenta a otro dispositivo → Traer.", "Kod 8 harf ve rakamdan oluşur.": "El código tiene 8 letras y números.", "Bu cihazdaki ilerleme silinecek. Emin misin? Bir daha bas.": "Se borrará el progreso de este dispositivo. ¿Seguro? Toca otra vez.", "Hesap geldi! Yükleniyor…": "¡Cuenta recibida! Cargando…", "Kod yanlış ya da süresi dolmuş. Eski cihazında yeni kod al.": "Código incorrecto o caducado. Pide uno nuevo en tu dispositivo antiguo."});
  Object.assign(EN, {"Ana menüye dön, oradan taşı.": "Go back to the main menu and move it from there."});
  Object.assign(DE, {"Ana menüye dön, oradan taşı.": "Geh zurück ins Hauptmenü und übertrage es dort."});
  Object.assign(ES, {"Ana menüye dön, oradan taşı.": "Vuelve al menú principal y pásala desde allí."});
  Object.assign(EN, {"Eski cihazından aldığın kodu yaz.": "Type the code from your old device.", "15 dakika geçerli. Yeni cihazında uçmadan önce Profil'e gir ve bu kodu yaz.": "Valid for 15 minutes. On your new device, before flying, open Profile and type this code."});
  Object.assign(DE, {"Eski cihazından aldığın kodu yaz.": "Gib den Code von deinem alten Gerät ein.", "15 dakika geçerli. Yeni cihazında uçmadan önce Profil'e gir ve bu kodu yaz.": "15 Minuten gültig. Öffne auf dem neuen Gerät vor dem ersten Flug das Profil und gib diesen Code ein."});
  Object.assign(ES, {"Eski cihazından aldığın kodu yaz.": "Escribe el código de tu dispositivo antiguo.", "15 dakika geçerli. Yeni cihazında uçmadan önce Profil'e gir ve bu kodu yaz.": "Válido 15 minutos. En tu dispositivo nuevo, antes de volar, abre Perfil y escribe este código."});
  Object.assign(EN, {"Tebrikler! Muğla açıldı!": "Well done! Muğla is open!", "Bodrum yarımadasını baştan sona uçtun!": "You flew the whole Bodrum peninsula!", "Antalya'yı bitirince açılır": "Opens when you finish Antalya", "Tebrikler! Çanakkale açıldı!": "Well done! Çanakkale is open!", "Çanakkale Boğazını baştan sona uçtun!": "You flew the whole Dardanelles!", "Muğla'yı bitirince açılır": "Opens when you finish Muğla", "Tebrikler! Trabzon açıldı!": "Well done! Trabzon is open!", "Trabzon kıyısını baştan sona uçtun!": "You flew the whole Trabzon coast!", "Çanakkale'yi bitirince açılır": "Opens when you finish Çanakkale", "Tebrikler! Samsun açıldı!": "Well done! Samsun is open!", "Samsun kıyısını baştan sona uçtun!": "You flew the whole Samsun coast!", "Trabzon'u bitirince açılır": "Opens when you finish Trabzon"});
  Object.assign(DE, {"Tebrikler! Muğla açıldı!": "Glückwunsch! Muğla ist frei!", "Bodrum yarımadasını baştan sona uçtun!": "Du bist die ganze Halbinsel Bodrum geflogen!", "Antalya'yı bitirince açılır": "Öffnet sich, wenn du Antalya schaffst", "Tebrikler! Çanakkale açıldı!": "Glückwunsch! Çanakkale ist frei!", "Çanakkale Boğazını baştan sona uçtun!": "Du bist die ganzen Dardanellen geflogen!", "Muğla'yı bitirince açılır": "Öffnet sich, wenn du Muğla schaffst", "Tebrikler! Trabzon açıldı!": "Glückwunsch! Trabzon ist frei!", "Trabzon kıyısını baştan sona uçtun!": "Du bist die ganze Küste von Trabzon geflogen!", "Çanakkale'yi bitirince açılır": "Öffnet sich, wenn du Çanakkale schaffst", "Tebrikler! Samsun açıldı!": "Glückwunsch! Samsun ist frei!", "Samsun kıyısını baştan sona uçtun!": "Du bist die ganze Küste von Samsun geflogen!", "Trabzon'u bitirince açılır": "Öffnet sich, wenn du Trabzon schaffst"});
  Object.assign(ES, {"Tebrikler! Muğla açıldı!": "¡Enhorabuena! ¡Muğla está abierta!", "Bodrum yarımadasını baştan sona uçtun!": "¡Volaste toda la península de Bodrum!", "Antalya'yı bitirince açılır": "Se abre al terminar Antalya", "Tebrikler! Çanakkale açıldı!": "¡Enhorabuena! ¡Çanakkale está abierta!", "Çanakkale Boğazını baştan sona uçtun!": "¡Volaste todos los Dardanelos!", "Muğla'yı bitirince açılır": "Se abre al terminar Muğla", "Tebrikler! Trabzon açıldı!": "¡Enhorabuena! ¡Trabzon está abierta!", "Trabzon kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Trabzon!", "Çanakkale'yi bitirince açılır": "Se abre al terminar Çanakkale", "Tebrikler! Samsun açıldı!": "¡Enhorabuena! ¡Samsun está abierta!", "Samsun kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Samsun!", "Trabzon'u bitirince açılır": "Se abre al terminar Trabzon"});
  Object.assign(EN, {"Gulete çarptın!": "You hit the gulet!"});
  Object.assign(DE, {"Gulete çarptın!": "Gegen die Gulet geprallt!"});
  Object.assign(ES, {"Gulete çarptın!": "¡Chocaste con la goleta!"});
  Object.assign(EN, {"Feribota çarptın!": "You hit the car ferry!", "Truva Atına çarptın!": "You hit the Trojan Horse!", "Halata takıldın!": "Caught on a rope!", "Boyacı iskelesine çarptın!": "You hit the painters' cradle!"});
  Object.assign(DE, {"Feribota çarptın!": "Gegen die Autofähre geprallt!", "Truva Atına çarptın!": "Gegen das Trojanische Pferd geprallt!", "Halata takıldın!": "Im Seil verfangen!", "Boyacı iskelesine çarptın!": "Gegen die Malergondel geprallt!"});
  Object.assign(ES, {"Feribota çarptın!": "¡Chocaste con el ferry!", "Truva Atına çarptın!": "¡Chocaste con el caballo de Troya!", "Halata takıldın!": "¡Te enredaste en una cuerda!", "Boyacı iskelesine çarptın!": "¡Chocaste con el andamio de los pintores!"});
  Object.assign(EN, {"Dalgaya kapıldın!": "Swept away by the wave!", "Teleferik halatına takıldın!": "Caught on the cable car rope!"});
  Object.assign(DE, {"Dalgaya kapıldın!": "Von der Welle erfasst!", "Teleferik halatına takıldın!": "Im Seil der Seilbahn verfangen!"});
  Object.assign(ES, {"Dalgaya kapıldın!": "¡Te arrastró la ola!", "Teleferik halatına takıldın!": "¡Te enredaste en la cuerda del teleférico!"});
  Object.assign(EN, {"Paraşütçüye çarptın!": "You hit a paraglider!"});
  Object.assign(DE, {"Paraşütçüye çarptın!": "Gegen einen Gleitschirmflieger geprallt!"});
  Object.assign(ES, {"Paraşütçüye çarptın!": "¡Chocaste con un parapentista!"});
  Object.assign(EN, {"Bandırma Vapuruna çarptın!": "You hit the Bandırma steamer!", "Vinç halatına takıldın!": "Caught on the crane cable!"});
  Object.assign(DE, {"Bandırma Vapuruna çarptın!": "Gegen den Dampfer Bandırma geprallt!", "Vinç halatına takıldın!": "Im Kranseil hängen geblieben!"});
  Object.assign(ES, {"Bandırma Vapuruna çarptın!": "¡Chocaste con el vapor Bandırma!", "Vinç halatına takıldın!": "¡Te enredaste en el cable de la grúa!"});
  Object.assign(EN, {"Kızkalesi surlarına çarptın!": "You hit the walls of Kızkalesi!", "Devrilen sütuna çarptın!": "A falling column got you!"});
  Object.assign(DE, {"Kızkalesi surlarına çarptın!": "Gegen die Mauern von Kızkalesi geprallt!", "Devrilen sütuna çarptın!": "Von einer stürzenden Säule getroffen!"});
  Object.assign(ES, {"Kızkalesi surlarına çarptın!": "¡Chocaste con las murallas de Kızkalesi!", "Devrilen sütuna çarptın!": "¡Te alcanzó una columna al caer!"});
  Object.assign(EN, {"Kanada": "Canada", "Amerika": "America", "Meksika": "Mexico", "Brezilya": "Brazil", "Arjantin": "Argentina", "İngiltere": "England", "İspanya": "Spain", "Fransa": "France", "Almanya": "Germany", "İtalya": "Italy", "Yunanistan": "Greece", "Rusya": "Russia", "Azerbaycan": "Azerbaijan", "Çin": "China", "Kore": "Korea", "Japonya": "Japan", "Hindistan": "India", "Arabistan": "Arabia", "Mısır": "Egypt", "Afrika": "Africa", "Endonezya": "Indonesia", "Avustralya": "Australia", "Yeni Zelanda": "New Zealand"});
  Object.assign(DE, {"Kanada": "Kanada", "Amerika": "Amerika", "Meksika": "Mexiko", "Brezilya": "Brasilien", "Arjantin": "Argentinien", "İngiltere": "England", "İspanya": "Spanien", "Fransa": "Frankreich", "Almanya": "Deutschland", "İtalya": "Italien", "Yunanistan": "Griechenland", "Rusya": "Russland", "Azerbaycan": "Aserbaidschan", "Çin": "China", "Kore": "Korea", "Japonya": "Japan", "Hindistan": "Indien", "Arabistan": "Arabien", "Mısır": "Ägypten", "Afrika": "Afrika", "Endonezya": "Indonesien", "Avustralya": "Australien", "Yeni Zelanda": "Neuseeland"});
  Object.assign(ES, {"Kanada": "Canadá", "Amerika": "América", "Meksika": "México", "Brezilya": "Brasil", "Arjantin": "Argentina", "İngiltere": "Inglaterra", "İspanya": "España", "Fransa": "Francia", "Almanya": "Alemania", "İtalya": "Italia", "Yunanistan": "Grecia", "Rusya": "Rusia", "Azerbaycan": "Azerbaiyán", "Çin": "China", "Kore": "Corea", "Japonya": "Japón", "Hindistan": "India", "Arabistan": "Arabia", "Mısır": "Egipto", "Afrika": "África", "Endonezya": "Indonesia", "Avustralya": "Australia", "Yeni Zelanda": "Nueva Zelanda"});
  Object.assign(EN, {"Bu uçuş": "This flight", "Toplam oyun süresi": "Total play time", "sa": "h", "dk": "min", "şehir": "cities", "Tek nefes": "One breath", "Güçlü kanat": "Strong wings", "Türkiye turu": "Tour of Türkiye", "{n} şehri tek uçuşta, ikinci şans kullanmadan bitir": "Finish {n} cities in one flight without a second chance", "Perhizkâr": "Fasting gull", "Simit yemeden {n} m uç": "Fly {n} m without eating a simit", "Kıl payı ustası": "Close-call master", "Bir uçuşta {n} kez kıl payı geç": "Pass {n} close calls in one flight", "Altın yağmuru": "Golden rain", "Bir uçuşta {n} altın simit kap": "Catch {n} golden simits in one flight", "Gece martısı": "Night gull", "Gece yarısından sonra uç": "Fly after midnight"});
  Object.assign(DE, {"Bu uçuş": "Dieser Flug", "Toplam oyun süresi": "Gesamte Spielzeit", "sa": "Std", "dk": "Min", "şehir": "Städte", "Tek nefes": "Ein Atemzug", "Güçlü kanat": "Starke Flügel", "Türkiye turu": "Türkei-Rundreise", "{n} şehri tek uçuşta, ikinci şans kullanmadan bitir": "Schaffe {n} Städte in einem Flug ohne zweite Chance", "Perhizkâr": "Fastende Möwe", "Simit yemeden {n} m uç": "Fliege {n} m ohne Simit zu essen", "Kıl payı ustası": "Meister der knappen Sachen", "Bir uçuşta {n} kez kıl payı geç": "{n} knappe Ausweichmanöver in einem Flug", "Altın yağmuru": "Goldregen", "Bir uçuşta {n} altın simit kap": "Fange {n} goldene Simits in einem Flug", "Gece martısı": "Nachtmöwe", "Gece yarısından sonra uç": "Flieg nach Mitternacht"});
  Object.assign(ES, {"Bu uçuş": "Este vuelo", "Toplam oyun süresi": "Tiempo total de juego", "sa": "h", "dk": "min", "şehir": "ciudades", "Tek nefes": "Un solo aliento", "Güçlü kanat": "Alas fuertes", "Türkiye turu": "Gira por Turquía", "{n} şehri tek uçuşta, ikinci şans kullanmadan bitir": "Termina {n} ciudades en un vuelo sin segunda oportunidad", "Perhizkâr": "Gaviota en ayunas", "Simit yemeden {n} m uç": "Vuela {n} m sin comer simit", "Kıl payı ustası": "Maestro del por los pelos", "Bir uçuşta {n} kez kıl payı geç": "Esquiva por los pelos {n} veces en un vuelo", "Altın yağmuru": "Lluvia de oro", "Bir uçuşta {n} altın simit kap": "Atrapa {n} simits dorados en un vuelo", "Gece martısı": "Gaviota nocturna", "Gece yarısından sonra uç": "Vuela después de medianoche"});
  Object.assign(EN, {"{n} farklı şehri, her birini kendi uçuşunda ölmeden ve ikinci şanssız baştan sona uç": "Fly {n} different cities from start to end, each in its own flight without dying or a second chance", "Gece kuşu": "Night owl"});
  Object.assign(DE, {"{n} farklı şehri, her birini kendi uçuşunda ölmeden ve ikinci şanssız baştan sona uç": "Fliege {n} verschiedene Städte komplett, jede in einem eigenen Flug ohne Absturz und zweite Chance", "Gece kuşu": "Nachteule"});
  Object.assign(ES, {"{n} farklı şehri, her birini kendi uçuşunda ölmeden ve ikinci şanssız baştan sona uç": "Vuela {n} ciudades distintas de principio a fin, cada una en su propio vuelo sin caer ni segunda oportunidad", "Gece kuşu": "Ave nocturna"});
  Object.assign(EN, {"Bugünkü görev seti": "Today's mission set"});
  Object.assign(DE, {"Bugünkü görev seti": "Heutiges Aufgabenset"});
  Object.assign(ES, {"Bugünkü görev seti": "Set de misiones de hoy"});
  Object.assign(EN, {"Çay mavnasına çarptın!": "You hit the tea barge!"});
  Object.assign(DE, {"Çay mavnasına çarptın!": "Gegen den Teekahn geprallt!"});
  Object.assign(ES, {"Çay mavnasına çarptın!": "¡Chocaste con la barcaza de té!"});
  Object.assign(EN, {"Hamsi!": "Anchovy!"});
  Object.assign(DE, {"Hamsi!": "Sardelle!"});
  Object.assign(ES, {"Hamsi!": "¡Anchoa!"});
  Object.assign(EN, {"Dünya Haritası": "World Map", "Geri": "Back", "Yakınlaştır": "Zoom in", "Uzaklaştır": "Zoom out", "Amerika": "America", "Japonya": "Japan", "Güney Afrika": "South Africa"}); // dünya haritası
  Object.assign(DE, {"Dünya Haritası": "Weltkarte", "Geri": "Zurück", "Yakınlaştır": "Vergrößern", "Uzaklaştır": "Verkleinern", "Amerika": "Amerika", "Japonya": "Japan", "Güney Afrika": "Südafrika"}); // dünya haritası
  Object.assign(ES, {"Dünya Haritası": "Mapa del mundo", "Geri": "Atrás", "Yakınlaştır": "Acercar", "Uzaklaştır": "Alejar", "Amerika": "América", "Japonya": "Japón", "Güney Afrika": "Sudáfrica"}); // dünya haritası
  Object.assign(EN, {"Tebrikler! Rize açıldı!": "Well done! Rize is open!", "Rize kıyısını baştan sona uçtun!": "You flew the whole Rize coast!", "Samsun'u bitirince açılır": "Opens when you finish Samsun", "Tebrikler! Mersin açıldı!": "Well done! Mersin is open!", "Mersin kıyısını baştan sona uçtun!": "You flew the whole Mersin coast!", "Rize'yi bitirince açılır": "Opens when you finish Rize"});
  Object.assign(DE, {"Tebrikler! Rize açıldı!": "Glückwunsch! Rize ist frei!", "Rize kıyısını baştan sona uçtun!": "Du bist die ganze Küste von Rize geflogen!", "Samsun'u bitirince açılır": "Öffnet sich, wenn du Samsun schaffst", "Tebrikler! Mersin açıldı!": "Glückwunsch! Mersin ist frei!", "Mersin kıyısını baştan sona uçtun!": "Du bist die ganze Küste von Mersin geflogen!", "Rize'yi bitirince açılır": "Öffnet sich, wenn du Rize schaffst"});
  Object.assign(ES, {"Tebrikler! Rize açıldı!": "¡Enhorabuena! ¡Rize está abierta!", "Rize kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Rize!", "Samsun'u bitirince açılır": "Se abre al terminar Samsun", "Tebrikler! Mersin açıldı!": "¡Enhorabuena! ¡Mersin está abierta!", "Mersin kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Mersin!", "Rize'yi bitirince açılır": "Se abre al terminar Rize"});
  Object.assign(EN, {"Neon cadde": "Neon street", "Otobüs ve tabelalara dikkat": "Watch out for buses and signs", "Shinkansen": "Shinkansen", "Karşıdan gelen trene dikkat": "Watch out for oncoming trains", "Otobüse çarptın!": "You hit a bus!", "Tabelaya çarptın!": "You hit a sign!", "Trene çarptın!": "You hit a train!", "Kirişe çarptın!": "You hit a gantry!", "Tebrikler! Tokyo açıldı!": "Well done! Tokyo is open!", "Tokyo Körfezi'ni baştan sona uçtun!": "You flew the whole of Tokyo Bay!", "Mersin'i bitirince açılır": "Opens when you finish Mersin", "Tokyo'yu bitirince açılır": "Opens when you finish Tokyo", "Kyoto'yu bitirince açılır": "Opens when you finish Kyoto", "Osaka'yı bitirince açılır": "Opens when you finish Osaka"}); // Tokyo: uzun yolculuklar, kısa parçalar, açılış metinleri
  Object.assign(DE, {"Neon cadde": "Neonstraße", "Otobüs ve tabelalara dikkat": "Achtung: Busse und Schilder", "Shinkansen": "Shinkansen", "Karşıdan gelen trene dikkat": "Achtung: Gegenzug", "Otobüse çarptın!": "Gegen den Bus!", "Tabelaya çarptın!": "Gegen das Schild!", "Trene çarptın!": "Gegen den Zug!", "Kirişe çarptın!": "Gegen die Signalbrücke!", "Tebrikler! Tokyo açıldı!": "Glückwunsch! Tokio ist frei!", "Tokyo Körfezi'ni baştan sona uçtun!": "Du bist die ganze Bucht von Tokio geflogen!", "Mersin'i bitirince açılır": "Öffnet sich, wenn du Mersin schaffst", "Tokyo'yu bitirince açılır": "Öffnet sich, wenn du Tokio schaffst", "Kyoto'yu bitirince açılır": "Öffnet sich, wenn du Kyoto schaffst", "Osaka'yı bitirince açılır": "Öffnet sich, wenn du Osaka schaffst"}); // Tokyo: uzun yolculuklar, kısa parçalar, açılış metinleri
  Object.assign(ES, {"Neon cadde": "Calle de neón", "Otobüs ve tabelalara dikkat": "Cuidado con autobuses y carteles", "Shinkansen": "Shinkansen", "Karşıdan gelen trene dikkat": "Cuidado con los trenes de frente", "Otobüse çarptın!": "¡Contra el autobús!", "Tabelaya çarptın!": "¡Contra el cartel!", "Trene çarptın!": "¡Contra el tren!", "Kirişe çarptın!": "¡Contra el pórtico!", "Tebrikler! Tokyo açıldı!": "¡Enhorabuena! ¡Tokio está abierta!", "Tokyo Körfezi'ni baştan sona uçtun!": "¡Volaste toda la bahía de Tokio!", "Mersin'i bitirince açılır": "Se abre al terminar Mersin", "Tokyo'yu bitirince açılır": "Se abre al terminar Tokio", "Kyoto'yu bitirince açılır": "Se abre al terminar Kioto", "Osaka'yı bitirince açılır": "Se abre al terminar Osaka"}); // Tokyo: uzun yolculuklar, kısa parçalar, açılış metinleri
  Object.assign(EN, {"Torii yolu": "Torii path", "Dar kapılardan geç": "Go through the narrow gates", "Bambu ormanı": "Bamboo forest", "Bambulara dikkat": "Watch out for bamboo", "Çite çarptın!": "You hit a fence!", "Taş fenere çarptın!": "You hit a stone lantern!", "Bambuya çarptın!": "You hit bamboo!", "Tebrikler! Kyoto açıldı!": "Well done! Kyoto is open!", "Kyoto kıyısını baştan sona uçtun!": "You flew the whole Kyoto coast!"}); // Kyoto: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(EN, {"Sushi bandı": "Sushi belt", "Bıçak ve wasabiye dikkat": "Watch out for knives and wasabi", "Dotonbori kanalı": "Dotonbori canal", "Fenerlerin arasından geç": "Fly between the lanterns", "Bıçağa çarptın!": "You hit a knife!", "Wasabiye çarptın!": "You hit the wasabi!", "Tekneye çarptın!": "You hit a boat!", "Kâğıt fenere çarptın!": "You hit a paper lantern!", "Köprü ayağına çarptın!": "You hit a bridge pier!", "Dev yengece çarptın!": "You hit the giant crab!", "Tebrikler! Osaka açıldı!": "Well done! Osaka is open!", "Osaka Körfezi'ni baştan sona uçtun!": "You flew the whole Osaka Bay!"}); // Osaka: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(EN, {"Kar festivali": "Snow festival", "Kardan adamlara dikkat": "Watch out for snowmen", "Kayak atlama": "Ski jump", "Bayrakların arasından geç": "Fly between the flags", "Kardan adama çarptın!": "You hit a snowman!", "Buz duvarına çarptın!": "You hit an ice wall!", "Bayrağa çarptın!": "You hit a flag!", "Çama çarptın!": "You hit a pine!", "Buz heykeline çarptın!": "You hit the ice sculpture!", "Tebrikler! Sapporo açıldı!": "Well done! Sapporo is open!", "Ishikari Körfezi'ni baştan sona uçtun!": "You flew the whole Ishikari Bay!"}); // Sapporo: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(EN, {"Büyük Kanal": "Grand Canal", "San Marco meydanı": "St Mark's Square", "Vaporettoya dikkat": "Watch out for the water bus", "Güvercinlere dikkat": "Watch out for pigeons", "Taş köprüye çarptın!": "You hit the stone bridge!", "Vaporettoya çarptın!": "You hit the water bus!", "Kazığa çarptın!": "You hit a mooring pole!", "Kafe şemsiyesine çarptın!": "You hit a café umbrella!", "Güvercinlere daldın!": "Into the pigeons!", "Bayrak direğine çarptın!": "You hit the flagpole!", "Tebrikler! Venedik açıldı!": "Well done! Venice is open!", "Venedik lagününü baştan sona uçtun!": "You flew the whole Venice lagoon!", "Sapporo'yu bitirince açılır": "Opens when you finish Sapporo"}); // Venedik
  Object.assign(EN, {"Pizzacılar sokağı": "Pizza street", "Limon bahçeleri": "Lemon groves", "Çamaşırlara dikkat": "Watch out for the laundry", "Çardakların arasından geç": "Fly between the pergola posts", "Çamaşırlara dolandın!": "Tangled in the laundry!", "Pizza fırınına çarptın!": "You hit the pizza oven!", "Limon ağacına çarptın!": "You hit a lemon tree!", "Çardak direğine çarptın!": "You hit a pergola post!", "Tebrikler! Napoli açıldı!": "Well done! Naples is open!", "Napoli Körfezi'ni baştan sona uçtun!": "You flew the whole Bay of Naples!", "Venedik'i bitirince açılır": "Opens when you finish Venice"}); // Napoli
  Object.assign(EN, {"Antik yol": "Ancient road", "Arena": "Arena", "Sütunlara dikkat": "Watch the columns", "Yarış arabalarına dikkat": "Watch out for the chariots", "Serviye çarptın!": "You hit a cypress!", "Antik sütuna çarptın!": "You hit an ancient column!", "Yıkık kemere çarptın!": "You hit a ruined arch!", "Yarış arabasına çarptın!": "You hit a chariot!", "Heykele çarptın!": "You hit a statue!", "Mangala çarptın!": "You hit a brazier!", "Su kemerine çarptın!": "You hit the aqueduct!", "Fıskiyeye çarptın!": "You hit a fountain jet!", "Tebrikler! Roma açıldı!": "Well done! Rome is open!", "Roma kıyısını baştan sona uçtun!": "You flew the whole Roman coast!", "Napoli'yi bitirince açılır": "Opens when you finish Naples"}); // Roma
  Object.assign(EN, {"Güvenlik ağına takıldın!": "Caught in the safety net!"});
  Object.assign(EN, {"Uçurum köyü": "Cliff village", "Trenin boşluğundan geç": "Fly through the gap in the train", "Zeytinlik": "Olive grove", "Dönen taşın ters yanından geç": "Pass on the side the stone leaves open", "Eğik çan kuleleri": "Leaning bell towers", "Çanın bıraktığı yandan geç": "Pass on the side the bell leaves open", "Deniz feneri": "Lighthouse", "Işığın durduğu simidi kap": "Grab the simit where the light stops", "Çana çarptın!": "You hit a bell!", "Kayalığa çarptın!": "You hit a sea rock!", "Renkli eve çarptın!": "You hit a colourful house!", "Zeytin ağacına çarptın!": "You hit an olive tree!", "Değirmen taşına çarptın!": "You hit a millstone!", "Tebrikler! Cinque Terre açıldı!": "Well done! Cinque Terre is open!", "Cinque Terre kıyısını baştan sona uçtun!": "You flew the whole Cinque Terre coast!", "Roma'yı bitirince açılır": "Opens when you finish Rome"}); // Cinque Terre
  Object.assign(EN, {"Büyük kütüphane": "Great Library", "Sayfanın açık bıraktığı yandan geç": "Pass on the side the page leaves open", "Batık şehir": "Sunken city", "Kolların arasından geç": "Fly between the tentacles", "Su hortumu": "Waterspout", "Seni çekiyor, ters yana kır": "It pulls you in, steer away", "Liman zinciri": "Harbour chain", "Halkalı simidi kap, zincir insin": "Grab the ringed simit to drop the chain", "Dev kitaba çarptın!": "You hit a giant book!", "Amforaya çarptın!": "You hit an amphora!", "Ahtapota yakalandın!": "The octopus got you!", "Batık heykele çarptın!": "You hit a sunken statue!", "Hortuma kapıldın!": "The waterspout got you!", "Zincire çarptın!": "You hit the chain!", "Tebrikler! İskenderiye açıldı!": "Well done! Alexandria is open!", "İskenderiye kıyısını baştan sona uçtun!": "You flew the whole coast of Alexandria!", "Cinque Terre'yi bitirince açılır": "Opens when you finish Cinque Terre"}); // İskenderiye
  Object.assign(EN, {"Han çarşısı": "Grand bazaar", "Uçan halılara dikkat": "Watch out for flying carpets", "Piramitler": "Pyramids", "Levhadaki işaretin kapısından geç": "Fly through the door with the sign you saw", "Dev kediler": "Giant cats", "Patinin ters yanından geç": "Pass on the side away from the paw", "Şahinin yolu": "The falcon's path", "Şahinin izinden git": "Follow the falcon", "Uçan halıya çarptın!": "You hit a flying carpet!", "Küpe çarptın!": "You hit a jar!", "Yanlış kapıya çarptın!": "You picked the wrong door!", "Dikilitaşa çarptın!": "You hit an obelisk!", "Kedinin patisine yakalandın!": "The cat's paw got you!", "Tebrikler! Kahire açıldı!": "Well done! Cairo is open!", "Kahire'de Nil'i baştan sona uçtun!": "You flew the whole Nile in Cairo!", "İskenderiye'yi bitirince açılır": "Opens when you finish Alexandria"}); // Kahire
  Object.assign(EN, {"Karnak salonu": "Karnak hall", "Açılan kapağın ters yanından geç": "Pass on the side away from the open lid", "Krallar Vadisi": "Valley of the Kings", "Yuvarlanan taştan kaç": "Dodge the rolling stone", "Dev terazi": "Giant scales", "Simit yediğin yan açılır": "The side where you eat simits opens", "Timsahlı sazlık": "Crocodile reeds", "Kabarcıksız koldan geç": "Take the side without bubbles", "Lahde çarptın!": "You hit a sarcophagus!", "Sütuna çarptın!": "You hit a column!", "Yuvarlanan taşa çarptın!": "The rolling stone hit you!", "Kayaya çarptın!": "You hit a rock!", "Teraziye çarptın!": "You hit the scales!", "Sazlığa çarptın!": "You hit the reeds!", "Timsaha yakalandın!": "The crocodile got you!", "Tebrikler! Luksor açıldı!": "Well done! Luxor is open!", "Luksor'da Nil'i baştan sona uçtun!": "You flew the whole Nile in Luxor!", "Kahire'yi bitirince açılır": "Opens when you finish Cairo"}); // Luksor
  Object.assign(EN, {"Nubya köyü": "Nubian village", "Aldığın rengin kapısı açılır": "The door in the colour you take opens", "Abu Simbel": "Abu Simbel", "Dev ayakların boş bıraktığı yerden geç": "Pass where the giant feet leave a gap", "Asvan barajı": "Aswan dam", "Kayan geçidi izle": "Follow the sliding gap", "Yıkanan filler": "Bathing elephants", "Su seni iter, file doğru kır": "The water pushes you, steer towards the elephant", "Dev ayağa çarptın!": "You hit a giant foot!", "Heykele çarptın!": "You hit a statue!", "Kapalı kapıya çarptın!": "You hit a closed door!", "Çömleklere çarptın!": "You hit the pots!", "Baraj kapağına çarptın!": "You hit the dam gate!", "Tebrikler! Asvan açıldı!": "Well done! Aswan is open!", "Asvan'da Nil'i baştan sona uçtun!": "You flew the whole Nile in Aswan!", "Luksor'u bitirince açılır": "Opens when you finish Luxor"}); // Asvan
  Object.assign(EN, {"Samba geçidi": "Samba parade", "Dansçıların arasından kıvrıl": "Weave between the dancers", "Büyük stat": "The big stadium", "Kalecinin uçmadığı yandan geç": "Pass on the side the keeper leaves open", "Havai fişekler": "Fireworks", "Yeşil işaretli mavnadan geç": "Fly over the barge with the green sign", "Sörf dalgası": "Surf wave", "Dalganın ters yanından geç": "Pass on the side away from the wave", "Dansçılara çarptın!": "You hit the dancers!", "Davula çarptın!": "You hit a drum!", "Kaleci seni yakaladı!": "The goalkeeper caught you!", "Defansa takıldın!": "The defender stopped you!", "Havai fişeğe çarptın!": "You hit the fireworks!", "Dalgaya kapıldın!": "The wave got you!", "Tebrikler! Rio açıldı!": "Well done! Rio is open!", "Rio'nun kıyılarını baştan sona uçtun!": "You flew the whole coast of Rio!", "Asvan'ı bitirince açılır": "Opens when you finish Aswan"}); // Rio
  Object.assign(EN, {"Yağmur ormanı": "Rainforest", "Yılanın kuyruğunun arkasından geç": "Pass behind the snake's tail", "Amazon operası": "Amazon opera", "Işığın durduğu yerden geç": "Pass where the light stops", "Papağan sürüsü": "Flock of macaws", "Sürünün boş bıraktığı yerden geç": "Pass where the flock leaves a gap", "Pirana akını": "Piranha rush", "Nilüferin üstünden geç": "Fly over the water lily", "Anakondaya çarptın!": "You hit the anaconda!", "Ağaca çarptın!": "You hit a tree!", "Perdeye dolandın!": "You got tangled in the curtain!", "Kontrbasa çarptın!": "You hit a double bass!", "Papağana çarptın!": "You hit a macaw!", "Piranalara çarptın!": "You hit the piranhas!", "Tebrikler! Manaus açıldı!": "Well done! Manaus is open!", "Manaus'ta Amazon'u baştan sona uçtun!": "You flew the whole Amazon in Manaus!", "Rio'yu bitirince açılır": "Opens when you finish Rio"}); // Manaus
  Object.assign(EN, {"Şelale vadisi": "Waterfall valley", "Suyun kesildiği yerden geç": "Pass where the water stops", "Kelebek bahçesi": "Butterfly garden", "Kelebeğin konmadığı yandan geç": "Pass on the side the butterfly leaves free", "Gökkuşağı yolu": "Rainbow road", "Gökkuşağının üstünde kal": "Stay on the rainbow", "Fırtına": "Storm", "Güneşin altından geç": "Pass under the sun", "Şelaleye çarptın!": "You hit the waterfall!", "Dev kelebeğe çarptın!": "You hit a giant butterfly!", "Dev çiçeğe çarptın!": "You hit a giant flower!", "Buluta çarptın!": "You hit a cloud!", "Yıldırım çarptı!": "Lightning struck you!", "Tebrikler! İguazu açıldı!": "Well done! Iguazu is open!", "İguazu şelalelerine kadar uçtun!": "You flew all the way to the Iguazu Falls!", "Manaus'u bitirince açılır": "Opens when you finish Manaus"}); // İguazu
  Object.assign(EN, {"Venedik": "Venice", "Napoli": "Naples", "Roma": "Rome", "İskenderiye": "Alexandria", "Kahire": "Cairo", "Luksor": "Luxor", "Asvan": "Aswan", "İguazu": "Iguazu", "Rio": "Rio", "Manaus": "Manaus"}); // şehir adları
  Object.assign(EN, {"Renkli yokuş": "Colourful hill", "Tekmenin ters yanından geç": "Pass on the side away from the kick", "Asansörlü liman": "Lift harbour", "Yukarı çıkan kabinin altından geç": "Pass under the cabin that goes up", "Gezen yelkenler": "Shuffling sails", "Yelkensiz salı gözünle izle": "Keep your eye on the raft with no sail", "Balinalar": "Whales", "Kuyruğun ters yanından geç": "Pass on the side away from the tail", "Tekmeye denk geldin!": "You flew into a kick!", "Meyve kulesine çarptın!": "You hit a fruit tower!", "Asansöre çarptın!": "You hit a lift!", "Fenere çarptın!": "You hit a lighthouse!", "Yelkenliye çarptın!": "You hit a sailing raft!", "Balina kuyruğuna çarptın!": "You hit a whale's tail!", "Tebrikler! Salvador açıldı!": "Well done! Salvador is open!", "Salvador'un kıyılarını baştan sona uçtun!": "You flew the whole coast of Salvador!", "İguazu'yu bitirince açılır": "Opens when you finish Iguazu", "Salvador": "Salvador"}); // Salvador
  Object.assign(EN, {"Samuray miğferi": "Samurai helmet", "Şans kedisi çanı": "Lucky cat bell", "Gondolcu şapkası": "Gondolier hat", "Venedik maskesi": "Venetian mask", "Firavun başlığı": "Pharaoh headdress", "Altın yaka": "Golden collar", "Karnaval tacı": "Carnival crown", "Çiçek kolye": "Flower necklace", "Japonya seti": "Japan set", "İtalya seti": "Italy set", "Mısır seti": "Egypt set", "Brezilya seti": "Brazil set", "Simit kapma alanı %5 daha geniş": "Simit catch reach 5% wider", "Altın simit %10 daha sık çıkar": "Golden simits show up 10% more often", "Yağmurda rüzgâr %10 az iter": "Rain wind pushes 10% less", "Dirilince kalkan +%15 süre": "Shield after revive lasts 15% longer", "Mesafeden cüzdana +%8": "Distance pays 8% more simits", "Rekorda cüzdan bonusu +%15": "Record wallet bonus +15%", "Kombo süresi +%6": "Combo timer +6%", "Açlık %12 yavaş bastırır": "Hunger sets in 12% slower", "Simit kapma alanı %10 daha geniş": "Simit catch reach 10% wider", "Mesafeden cüzdana +%20": "Distance pays 20% more simits"}); // ülke kostümleri
  Object.assign(EN, {"New York": "New York", "Tebrikler! New York açıldı!": "Congratulations! New York is open!", "New York'u baştan sona uçtun!": "You flew all the way through New York!", "Salvador'u bitirince açılır": "Opens when you finish Salvador", "Işıklı cadde": "Street of lights", "Sinyal veren taksinin bıraktığı şeritten geç": "Take the lane the blinking taxi leaves", "Gökdelen şantiyesi": "Skyscraper site", "Kirişin boş bıraktığı yandan geç": "Pass on the side the beam leaves open", "Geçit balonları": "Parade balloons", "Yükselen balonun altından geç": "Fly under the rising balloon", "Açılan köprü": "Drawbridge", "Kalkan kanadın altından geç": "Fly under the lifted half", "Taksiye çarptın!": "You hit a taxi!", "Sosis arabasına çarptın!": "You hit a hot dog cart!", "Çelik kirişe çarptın!": "You hit a steel beam!", "Su deposuna çarptın!": "You hit a water tower!", "Dev balona çarptın!": "You hit a giant balloon!", "Köprü kanadına çarptın!": "You hit the drawbridge!"}); // New York
  Object.assign(EN, {"New Orleans": "New Orleans", "Tebrikler! New Orleans açıldı!": "Congratulations! New Orleans is open!", "New Orleans'ı baştan sona uçtun!": "You flew all the way through New Orleans!", "New York'u bitirince açılır": "Opens when you finish New York", "Caz sokağı": "Jazz street", "Trombonların arasındaki boşluktan geç": "Fly through the gap between the trombones", "Ateş böcekli bataklık": "Firefly swamp", "Kurbağaların boş bıraktığı yerden geç": "Pass where the frogs leave a gap", "Karnaval maskeleri": "Carnival masks", "Gülen maskenin ağzından geç": "Fly through the smiling mask's mouth", "Yandan çarklı gemi": "Paddle steamer", "Çarkın boşluğundan geç": "Fly through the gap in the wheel", "Trombona çarptın!": "You hit a trombone!", "Saksofona çarptın!": "You hit a saxophone!", "Kurbağaya çarptın!": "You hit a frog!", "Kütüğe çarptın!": "You hit a tree stump!", "Maskeye çarptın!": "You hit a mask!", "Çarka çarptın!": "You hit the paddle wheel!"}); // New Orleans
  Object.assign(EN, {"San Francisco": "San Francisco", "Tebrikler! San Francisco açıldı!": "Congratulations! San Francisco is open!", "San Francisco'yu baştan sona uçtun!": "You flew all the way through San Francisco!", "New Orleans'ı bitirince açılır": "Opens when you finish New Orleans", "Kızıl köprü": "The red bridge", "Sisin içinde kırmızı ışık yanmayan yerden geç": "Pass where no red light shines in the fog", "Tramvay yokuşu": "Cable car hill", "Tramvayların arasındaki boşluğu yakala": "Catch the gap between the cable cars", "İskeledeki foklar": "Seals on the pier", "Dalan fokun üstünden geç": "Fly over the seal that dives", "Su ejderhası": "Sea dragon", "Ejderhanın ters yanından kıvrıl": "Weave past the dragon on its free side", "Boyacı iskelesine çarptın!": "You hit a painter's scaffold!", "Trafik hunisine çarptın!": "You hit a traffic cone!", "Tramvaya çarptın!": "You hit a cable car!", "Posta kutusuna çarptın!": "You hit a mailbox!", "Foka çarptın!": "You hit a seal!", "Ejderhaya çarptın!": "You hit the dragon!"}); // San Francisco
  Object.assign(EN, {"Hawaii": "Hawaii", "Tebrikler! Hawaii açıldı!": "Congratulations! Hawaii is open!", "Hawaii'yi baştan sona uçtun!": "You flew all the way through Hawaii!", "San Francisco'yu bitirince açılır": "Opens when you finish San Francisco", "Yanardağ yolu": "Volcano road", "Sönen lav fıskiyesinin üstünden geç": "Fly over the lava jet that dies down", "Ateş dansı gecesi": "Fire dance night", "Ateş topunun ters yanından geç": "Pass on the other side of the fireball", "Dev dalga": "Giant wave", "Dalganın tünelinden geç": "Fly through the tunnel in the wave", "Zıplayan balinalar": "Leaping whales", "Balinanın atladığı yandan geç": "Pass on the side the whale jumped from", "Lav fıskiyesine çarptın!": "You hit a lava jet!", "Bazalt sütuna çarptın!": "You hit a basalt column!", "Ateş topuna çarptın!": "You hit a fireball!", "Ateş dansçısına çarptın!": "You hit a fire dancer!", "Tiki heykeline çarptın!": "You hit a tiki statue!", "Dalgaya çarptın!": "You hit the wave!", "Balinaya çarptın!": "You hit a whale!"}); // Hawaii
  Object.assign(EN, {"Kovboy şapkası": "Cowboy hat", "Kırmızı fular": "Red bandana", "Amerika seti": "America set", "Güçlendirmeler +%5 süre": "Power-ups last 5% longer", "Karda %10 yavaş üşür": "Gets cold 10% slower in snow", "Güçlendirmeler +%15 süre": "Power-ups last 15% longer"}); // Amerika takımı
  Object.assign(EN, {"Paris": "Paris", "Tebrikler! Paris açıldı!": "Congratulations! Paris is open!", "Paris'i baştan sona uçtun!": "You flew all the way through Paris!", "Hawaii'yi bitirince açılır": "Opens when you finish Hawaii", "Ressamlar yokuşu": "Painters' hill", "Fırçanın boyadığı izi takip et": "Follow the trail the brush paints", "Bisiklet yarışı": "Bicycle race", "Bisikletlileri boş şeritten solla": "Overtake the cyclists in the free lane", "Makaron kulesi": "Macaron tower", "Kulenin devrildiği yanın tersinden geç": "Pass on the side the tower leans away from", "Aşk kilitleri": "Love locks", "Açılıp suya düşen kilidin yerinden geç": "Pass where the lock opens and drops", "Tabloya çarptın!": "You hit a painting!", "Boya kavanozuna çarptın!": "You hit a paint jar!", "Bisikletliye çarptın!": "You hit a cyclist!", "İlan sütununa çarptın!": "You hit an advertising column!", "Makaron kulesine çarptın!": "You hit the macaron tower!", "Aşk kilidine çarptın!": "You hit a love lock!"}); // Paris
  Object.assign(EN, {"Saint-Michel": "Saint-Michel", "Tebrikler! Saint-Michel açıldı!": "Congratulations! Saint-Michel is open!", "Saint-Michel'i baştan sona uçtun!": "You flew all the way through Saint-Michel!", "Paris'i bitirince açılır": "Opens when you finish Paris", "Gelgit kumsalı": "Tidal beach", "Arkadan gelen atlılara yol ver": "Make way for the knights coming from behind", "Kale sokağı": "Castle street", "Yeşil flamalı açık kapıyı seç": "Choose the open gate with the green flag", "Dev uçurtmalar": "Giant kites", "Uçurtmaların boş bıraktığı yerden geç": "Pass where the kites leave a gap", "Dev ıstakoz": "Giant lobster", "Istakozun indirdiği kıskacın üstünden geç": "Fly over the claw the lobster lowers", "Atlı şövalyeye çarptın!": "You hit a knight!", "Kumdan kaleye çarptın!": "You hit a sandcastle!", "Sur duvarına çarptın!": "You hit the castle wall!", "Kapalı kapıya çarptın!": "You hit a closed gate!", "Şövalye zırhına çarptın!": "You hit a suit of armor!", "Uçurtmaya çarptın!": "You hit a kite!", "Istakoza çarptın!": "You hit the lobster!"}); // Saint-Michel
  Object.assign(EN, {"Nice": "Nice", "Tebrikler! Nice açıldı!": "Congratulations! Nice is open!", "Nice'i baştan sona uçtun!": "You flew all the way through Nice!", "Saint-Michel'i bitirince açılır": "Opens when you finish Saint-Michel", "Lavanta tarlası": "Lavender field", "Atılan topun açtığı yerden geç": "Pass where the thrown ball clears the way", "Sinema festivali": "Film festival", "Sırtüstü devrilen klaketin üstünden geç": "Fly over the clapperboard that falls flat", "Dev flamingolar": "Giant flamingos", "Havalanan flamingonun altından geç": "Pass under the flamingo that takes off", "Parfüm şişeleri": "Perfume bottles", "Parfüm bulutunun ters yanından geç": "Pass on the side away from the perfume cloud", "Çelik topa çarptın!": "You hit a steel ball!", "Ayçiçeğine çarptın!": "You hit a sunflower!", "Klakete çarptın!": "You hit a clapperboard!", "Projektöre çarptın!": "You hit a projector!", "Flamingoya çarptın!": "You hit a flamingo!", "Parfüm şişesine çarptın!": "You hit a perfume bottle!"}); // Nice
  Object.assign(EN, {"Ressam beresi": "Painter's beret", "Baget askısı": "Baguette sling", "Fransa seti": "France set", "Yakaladığın simitler cüzdana +%5": "Caught simits add 5% more to the wallet", "Açlık %8 yavaş bastırır": "Hunger grows 8% slower", "Yakaladığın simitler cüzdana +%20": "Caught simits add 20% more to the wallet"}); // Fransa takımı
  Object.assign(EN, {"Londra": "London", "Tebrikler! Londra açıldı!": "Congratulations! London is open!", "Londra'yı baştan sona uçtun!": "You flew all the way through London!", "Nice'i bitirince açılır": "Opens when you finish Nice", "Satranç bahçesi": "Chess garden", "Atın zıplayıp bıraktığı kareden geç": "Pass through the square the knight leaves", "Londra metrosu": "London Underground", "Yeşil ışıklı raydan geç": "Pass along the track with the green light", "Açılan köprü": "Opening bridge", "Köprünün kalkan kanadından geç": "Pass where the bridge lifts", "Dev çay fincanları": "Giant teacups", "Batan fincanın üstünden geç": "Pass over the cup that sinks", "Satranç taşına çarptın!": "You hit a chess piece!", "Trene çarptın!": "You hit a train!", "Tabelaya çarptın!": "You hit a sign!", "Köprüye çarptın!": "You hit the bridge!", "Fincana çarptın!": "You hit a teacup!"}); // Londra
  Object.assign(EN, {"Barselona": "Barcelona", "Tebrikler! Barselona açıldı!": "Congratulations! Barcelona is open!", "Barselona'yı baştan sona uçtun!": "You flew all the way through Barcelona!", "Londra'yı bitirince açılır": "Opens when you finish London", "Mozaik parkı": "Mosaic park", "Açılan yelpazenin ters yanından geç": "Pass on the side away from the opening fan", "Fiesta sokağı": "Fiesta street", "Pelerinsiz şeritten geç": "Pass along the lane without a cape", "Dev dondurmalar": "Giant ice creams", "Eriyen dondurmanın üstünden geç": "Pass over the ice cream that melts", "Plaj topları": "Beach balls", "Havaya fırlayan topun altından geç": "Pass under the ball that shoots up", "Yelpazeye çarptın!": "You hit a fan!", "Mozaik sütuna çarptın!": "You hit a mosaic column!", "Boğaya çarptın!": "You hit a bull!", "Dansçı heykeline çarptın!": "You hit a dancer statue!", "Dondurmaya çarptın!": "You hit an ice cream!", "Plaj topuna çarptın!": "You hit a beach ball!"}); // Barselona
  Object.assign(EN, {"Melon şapka": "Bowler hat", "Altın monokl": "Gold monocle", "Matador şapkası": "Matador hat", "Kırmızı gül": "Red rose", "İngiltere seti": "England set", "İspanya seti": "Spain set", "Görev ödülleri +%8": "Mission rewards +8%", "Kıl payı alanı %8 daha geniş": "Near-miss area 8% wider", "Balık yakalama şansı +%15": "Fish chance +15%", "Kombo süresi +%5": "Combo time +5%"}); // İngiltere ve İspanya setleri
  Object.assign(EN, {"Hamburg": "Hamburg", "Tebrikler! Hamburg açıldı!": "Congratulations! Hamburg is open!", "Hamburg'u baştan sona uçtun!": "You flew all the way through Hamburg!", "Barselona'yı bitirince açılır": "Opens when you finish Barcelona", "Noel pazarı": "Christmas market", "Atlıkarıncanın atsız yanından geç": "Pass on the carousel side with no horses", "Guguklu orman": "Cuckoo forest", "Sarkacın ayrıldığı yandan geç": "Pass on the side the pendulum just left", "Liman vinçleri": "Harbour cranes", "Vincin boşalttığı yerden geç": "Pass where the crane clears the lane", "Dev ördekler": "Giant ducks", "Eksik ördeğin yerinden geç": "Pass through the gap in the ducks", "Atlıkarıncaya çarptın!": "You hit the carousel!", "Fındıkkırana çarptın!": "You hit a nutcracker!", "Sarkaca çarptın!": "You hit a pendulum!", "Dev mantara çarptın!": "You hit a giant mushroom!", "Konteynere çarptın!": "You hit a container!", "Dev ördeğe çarptın!": "You hit a giant duck!"}); // Hamburg
  Object.assign(EN, {"Tüylü avcı şapkası": "Feathered hat", "Kurabiye kalp": "Gingerbread heart", "Almanya seti": "Germany set"}); // Almanya seti
  Object.assign(EN, {"Vezüv taşları": "Stones of Vesuvius", "Kızıl gölge kilitlenince kaç": "Dodge when the red shadow locks", "Mavi Mağara": "Blue Grotto", "Kıvrılan yolu izle": "Follow the winding channel", "Lav taşına çarptın!": "You hit a lava stone!", "Mağara duvarına çarptın!": "You hit the cave wall!"}); // Napoli yeni parçalar
  Object.assign(DE, {"Torii yolu": "Torii-Weg", "Dar kapılardan geç": "Durch die engen Tore", "Bambu ormanı": "Bambuswald", "Bambulara dikkat": "Achtung: Bambus", "Çite çarptın!": "Gegen den Zaun!", "Taş fenere çarptın!": "Gegen die Steinlaterne!", "Bambuya çarptın!": "Gegen den Bambus!", "Tebrikler! Kyoto açıldı!": "Glückwunsch! Kyoto ist frei!", "Kyoto kıyısını baştan sona uçtun!": "Du bist die ganze Küste von Kyoto geflogen!"}); // Kyoto: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(DE, {"Sushi bandı": "Sushi-Band", "Bıçak ve wasabiye dikkat": "Achtung: Messer und Wasabi", "Dotonbori kanalı": "Dotonbori-Kanal", "Fenerlerin arasından geç": "Zwischen den Laternen durch", "Bıçağa çarptın!": "Gegen das Messer!", "Wasabiye çarptın!": "Gegen den Wasabi!", "Tekneye çarptın!": "Gegen das Boot!", "Kâğıt fenere çarptın!": "Gegen die Papierlaterne!", "Köprü ayağına çarptın!": "Gegen den Brückenpfeiler!", "Dev yengece çarptın!": "Gegen die Riesenkrabbe!", "Tebrikler! Osaka açıldı!": "Super! Osaka ist offen!", "Osaka Körfezi'ni baştan sona uçtun!": "Du bist die ganze Bucht von Osaka geflogen!"}); // Osaka: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(DE, {"Kar festivali": "Schneefest", "Kardan adamlara dikkat": "Achtung: Schneemänner", "Kayak atlama": "Skisprung", "Bayrakların arasından geç": "Zwischen den Fahnen durch", "Kardan adama çarptın!": "Gegen den Schneemann!", "Buz duvarına çarptın!": "Gegen die Eiswand!", "Bayrağa çarptın!": "Gegen die Fahne!", "Çama çarptın!": "Gegen die Kiefer!", "Buz heykeline çarptın!": "Gegen die Eisskulptur!", "Tebrikler! Sapporo açıldı!": "Super! Sapporo ist offen!", "Ishikari Körfezi'ni baştan sona uçtun!": "Du bist die ganze Ishikari-Bucht geflogen!"}); // Sapporo: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(DE, {"Büyük Kanal": "Canal Grande", "San Marco meydanı": "Markusplatz", "Vaporettoya dikkat": "Achtung: Wasserbus", "Güvercinlere dikkat": "Achtung: Tauben", "Taş köprüye çarptın!": "Gegen die Steinbrücke!", "Vaporettoya çarptın!": "Gegen den Wasserbus!", "Kazığa çarptın!": "Gegen den Pfahl!", "Kafe şemsiyesine çarptın!": "Gegen den Café-Schirm!", "Güvercinlere daldın!": "Mitten in die Tauben!", "Bayrak direğine çarptın!": "Gegen den Fahnenmast!", "Tebrikler! Venedik açıldı!": "Super! Venedig ist offen!", "Venedik lagününü baştan sona uçtun!": "Du bist die ganze Lagune von Venedig geflogen!", "Sapporo'yu bitirince açılır": "Öffnet sich, wenn du Sapporo schaffst"}); // Venedik
  Object.assign(DE, {"Pizzacılar sokağı": "Pizzagasse", "Limon bahçeleri": "Zitronenhaine", "Çamaşırlara dikkat": "Achtung: Wäsche", "Çardakların arasından geç": "Zwischen den Pergolapfosten durch", "Çamaşırlara dolandın!": "In der Wäsche verheddert!", "Pizza fırınına çarptın!": "Gegen den Pizzaofen!", "Limon ağacına çarptın!": "Gegen den Zitronenbaum!", "Çardak direğine çarptın!": "Gegen den Pergolapfosten!", "Tebrikler! Napoli açıldı!": "Super! Neapel ist offen!", "Napoli Körfezi'ni baştan sona uçtun!": "Du bist den ganzen Golf von Neapel geflogen!", "Venedik'i bitirince açılır": "Öffnet sich, wenn du Venedig schaffst"}); // Napoli
  Object.assign(DE, {"Antik yol": "Antike Straße", "Arena": "Arena", "Sütunlara dikkat": "Achtung: Säulen", "Yarış arabalarına dikkat": "Achtung: Streitwagen", "Serviye çarptın!": "Gegen die Zypresse!", "Antik sütuna çarptın!": "Gegen die antike Säule!", "Yıkık kemere çarptın!": "Gegen den Ruinenbogen!", "Yarış arabasına çarptın!": "Gegen den Streitwagen!", "Heykele çarptın!": "Gegen die Statue!", "Mangala çarptın!": "Gegen die Feuerschale!", "Su kemerine çarptın!": "Gegen das Aquädukt!", "Fıskiyeye çarptın!": "Gegen die Fontäne!", "Tebrikler! Roma açıldı!": "Super! Rom ist offen!", "Roma kıyısını baştan sona uçtun!": "Du bist die ganze Küste Roms geflogen!", "Napoli'yi bitirince açılır": "Öffnet sich, wenn du Neapel schaffst"}); // Roma
  Object.assign(DE, {"Güvenlik ağına takıldın!": "Im Sicherheitsnetz gelandet!"});
  Object.assign(DE, {"Uçurum köyü": "Klippendorf", "Trenin boşluğundan geç": "Flieg durch die Lücke im Zug", "Zeytinlik": "Olivenhain", "Dönen taşın ters yanından geç": "Flieg auf der freien Seite am Mühlstein vorbei", "Eğik çan kuleleri": "Schiefe Glockentürme", "Çanın bıraktığı yandan geç": "Flieg auf der freien Seite an der Glocke vorbei", "Deniz feneri": "Leuchtturm", "Işığın durduğu simidi kap": "Schnapp den Simit im Lichtkegel", "Çana çarptın!": "Gegen die Glocke!", "Kayalığa çarptın!": "Gegen den Felsen!", "Renkli eve çarptın!": "Gegen das bunte Haus!", "Zeytin ağacına çarptın!": "Gegen den Olivenbaum!", "Değirmen taşına çarptın!": "Gegen den Mühlstein!", "Tebrikler! Cinque Terre açıldı!": "Super! Cinque Terre ist offen!", "Cinque Terre kıyısını baştan sona uçtun!": "Du bist die ganze Küste der Cinque Terre geflogen!", "Roma'yı bitirince açılır": "Öffnet sich, wenn du Rom schaffst"}); // Cinque Terre
  Object.assign(DE, {"Büyük kütüphane": "Große Bibliothek", "Sayfanın açık bıraktığı yandan geç": "Flieg auf der Seite vorbei, die die Seite frei lässt", "Batık şehir": "Versunkene Stadt", "Kolların arasından geç": "Flieg zwischen den Armen durch", "Su hortumu": "Wasserhose", "Seni çekiyor, ters yana kır": "Sie zieht dich an, lenk dagegen", "Liman zinciri": "Hafenkette", "Halkalı simidi kap, zincir insin": "Schnapp den Simit im Ring, dann sinkt die Kette", "Dev kitaba çarptın!": "Gegen ein Riesenbuch geflogen!", "Amforaya çarptın!": "Gegen eine Amphore geflogen!", "Ahtapota yakalandın!": "Der Oktopus hat dich erwischt!", "Batık heykele çarptın!": "Gegen eine versunkene Statue geflogen!", "Hortuma kapıldın!": "Die Wasserhose hat dich erwischt!", "Zincire çarptın!": "Gegen die Kette geflogen!", "Tebrikler! İskenderiye açıldı!": "Glückwunsch! Alexandria ist offen!", "İskenderiye kıyısını baştan sona uçtun!": "Du bist die ganze Küste von Alexandria entlanggeflogen!", "Cinque Terre'yi bitirince açılır": "Öffnet sich, wenn du Cinque Terre schaffst"}); // İskenderiye
  Object.assign(DE, {"Han çarşısı": "Großer Basar", "Uçan halılara dikkat": "Achte auf fliegende Teppiche", "Piramitler": "Pyramiden", "Levhadaki işaretin kapısından geç": "Flieg durch die Tür mit dem gezeigten Zeichen", "Dev kediler": "Riesenkatzen", "Patinin ters yanından geç": "Flieg auf der Seite ohne Pfote vorbei", "Şahinin yolu": "Der Weg des Falken", "Şahinin izinden git": "Folge dem Falken", "Uçan halıya çarptın!": "Gegen einen fliegenden Teppich geflogen!", "Küpe çarptın!": "Gegen einen Krug geflogen!", "Yanlış kapıya çarptın!": "Falsche Tür!", "Dikilitaşa çarptın!": "Gegen einen Obelisken geflogen!", "Kedinin patisine yakalandın!": "Die Katzenpfote hat dich erwischt!", "Tebrikler! Kahire açıldı!": "Glückwunsch! Kairo ist offen!", "Kahire'de Nil'i baştan sona uçtun!": "Du bist den ganzen Nil in Kairo entlanggeflogen!", "İskenderiye'yi bitirince açılır": "Öffnet sich, wenn du Alexandria schaffst"}); // Kahire
  Object.assign(DE, {"Karnak salonu": "Halle von Karnak", "Açılan kapağın ters yanından geç": "Flieg auf der Seite ohne offenen Deckel vorbei", "Krallar Vadisi": "Tal der Könige", "Yuvarlanan taştan kaç": "Weich dem rollenden Stein aus", "Dev terazi": "Riesenwaage", "Simit yediğin yan açılır": "Die Seite, auf der du Simits isst, öffnet sich", "Timsahlı sazlık": "Krokodilschilf", "Kabarcıksız koldan geç": "Nimm die Seite ohne Blasen", "Lahde çarptın!": "Gegen einen Sarkophag geflogen!", "Sütuna çarptın!": "Gegen eine Säule geflogen!", "Yuvarlanan taşa çarptın!": "Der rollende Stein hat dich erwischt!", "Kayaya çarptın!": "Gegen einen Felsen geflogen!", "Teraziye çarptın!": "Gegen die Waage geflogen!", "Sazlığa çarptın!": "Ins Schilf geflogen!", "Timsaha yakalandın!": "Das Krokodil hat dich erwischt!", "Tebrikler! Luksor açıldı!": "Glückwunsch! Luxor ist offen!", "Luksor'da Nil'i baştan sona uçtun!": "Du bist den ganzen Nil in Luxor entlanggeflogen!", "Kahire'yi bitirince açılır": "Öffnet sich, wenn du Kairo schaffst"}); // Luksor
  Object.assign(DE, {"Nubya köyü": "Nubisches Dorf", "Aldığın rengin kapısı açılır": "Die Tür in der Farbe, die du nimmst, öffnet sich", "Abu Simbel": "Abu Simbel", "Dev ayakların boş bıraktığı yerden geç": "Flieg durch die Lücke der Riesenfüße", "Asvan barajı": "Assuan-Staudamm", "Kayan geçidi izle": "Folge der wandernden Lücke", "Yıkanan filler": "Badende Elefanten", "Su seni iter, file doğru kır": "Das Wasser schiebt dich, steuere zum Elefanten", "Dev ayağa çarptın!": "Gegen einen Riesenfuß geflogen!", "Heykele çarptın!": "Gegen eine Statue geflogen!", "Kapalı kapıya çarptın!": "Gegen eine geschlossene Tür geflogen!", "Çömleklere çarptın!": "Gegen die Töpfe geflogen!", "Baraj kapağına çarptın!": "Gegen das Schleusentor geflogen!", "Tebrikler! Asvan açıldı!": "Glückwunsch! Assuan ist offen!", "Asvan'da Nil'i baştan sona uçtun!": "Du bist den ganzen Nil in Assuan entlanggeflogen!", "Luksor'u bitirince açılır": "Öffnet sich, wenn du Luxor schaffst"}); // Asvan
  Object.assign(DE, {"Samba geçidi": "Sambaparade", "Dansçıların arasından kıvrıl": "Schlängel dich zwischen den Tänzern durch", "Büyük stat": "Das große Stadion", "Kalecinin uçmadığı yandan geç": "Flieg auf der Seite, die der Torwart frei lässt", "Havai fişekler": "Feuerwerk", "Yeşil işaretli mavnadan geç": "Flieg über den Kahn mit dem grünen Zeichen", "Sörf dalgası": "Surfwelle", "Dalganın ters yanından geç": "Flieg auf der anderen Seite der Welle", "Dansçılara çarptın!": "Gegen die Tänzer geflogen!", "Davula çarptın!": "Gegen eine Trommel geflogen!", "Kaleci seni yakaladı!": "Der Torwart hat dich gefangen!", "Defansa takıldın!": "Der Verteidiger hat dich gestoppt!", "Havai fişeğe çarptın!": "Ins Feuerwerk geflogen!", "Dalgaya kapıldın!": "Die Welle hat dich erwischt!", "Tebrikler! Rio açıldı!": "Glückwunsch! Rio ist offen!", "Rio'nun kıyılarını baştan sona uçtun!": "Du bist die ganze Küste von Rio entlanggeflogen!", "Asvan'ı bitirince açılır": "Öffnet sich, wenn du Assuan schaffst"}); // Rio
  Object.assign(DE, {"Yağmur ormanı": "Regenwald", "Yılanın kuyruğunun arkasından geç": "Flieg hinter dem Schwanz der Schlange durch", "Amazon operası": "Amazonas-Oper", "Işığın durduğu yerden geç": "Flieg dort durch, wo das Licht stehen bleibt", "Papağan sürüsü": "Papageienschwarm", "Sürünün boş bıraktığı yerden geç": "Flieg durch die Lücke im Schwarm", "Pirana akını": "Piranha-Ansturm", "Nilüferin üstünden geç": "Flieg über die Seerose", "Anakondaya çarptın!": "Gegen die Anakonda geflogen!", "Ağaca çarptın!": "Gegen einen Baum geflogen!", "Perdeye dolandın!": "Im Vorhang verheddert!", "Kontrbasa çarptın!": "Gegen einen Kontrabass geflogen!", "Papağana çarptın!": "Gegen einen Papagei geflogen!", "Piranalara çarptın!": "In die Piranhas geflogen!", "Tebrikler! Manaus açıldı!": "Glückwunsch! Manaus ist offen!", "Manaus'ta Amazon'u baştan sona uçtun!": "Du bist den ganzen Amazonas in Manaus entlanggeflogen!", "Rio'yu bitirince açılır": "Öffnet sich, wenn du Rio schaffst"}); // Manaus
  Object.assign(DE, {"Şelale vadisi": "Tal der Wasserfälle", "Suyun kesildiği yerden geç": "Flieg dort durch, wo das Wasser versiegt", "Kelebek bahçesi": "Schmetterlingsgarten", "Kelebeğin konmadığı yandan geç": "Flieg auf der Seite, die der Schmetterling frei lässt", "Gökkuşağı yolu": "Regenbogenstraße", "Gökkuşağının üstünde kal": "Bleib auf dem Regenbogen", "Fırtına": "Sturm", "Güneşin altından geç": "Flieg unter der Sonne durch", "Şelaleye çarptın!": "Gegen den Wasserfall geflogen!", "Dev kelebeğe çarptın!": "Gegen einen Riesenschmetterling geflogen!", "Dev çiçeğe çarptın!": "Gegen eine Riesenblume geflogen!", "Buluta çarptın!": "Gegen eine Wolke geflogen!", "Yıldırım çarptı!": "Vom Blitz getroffen!", "Tebrikler! İguazu açıldı!": "Glückwunsch! Iguazú ist offen!", "İguazu şelalelerine kadar uçtun!": "Du bist bis zu den Iguazú-Wasserfällen geflogen!", "Manaus'u bitirince açılır": "Öffnet sich, wenn du Manaus schaffst"}); // İguazu
  Object.assign(DE, {"Venedik": "Venedig", "Napoli": "Neapel", "Roma": "Rom", "İskenderiye": "Alexandria", "Kahire": "Kairo", "Luksor": "Luxor", "Asvan": "Assuan", "İguazu": "Iguazú", "Rio": "Rio", "Manaus": "Manaus"}); // şehir adları
  Object.assign(DE, {"Renkli yokuş": "Bunter Hügel", "Tekmenin ters yanından geç": "Flieg auf der anderen Seite des Tritts", "Asansörlü liman": "Aufzughafen", "Yukarı çıkan kabinin altından geç": "Flieg unter der Kabine durch, die oben hält", "Gezen yelkenler": "Tauschende Segel", "Yelkensiz salı gözünle izle": "Behalte das Floß ohne Segel im Auge", "Balinalar": "Wale", "Kuyruğun ters yanından geç": "Flieg auf der anderen Seite der Flosse", "Tekmeye denk geldin!": "In einen Tritt geflogen!", "Meyve kulesine çarptın!": "Gegen einen Obstturm geflogen!", "Asansöre çarptın!": "Gegen einen Aufzug geflogen!", "Fenere çarptın!": "Gegen einen Leuchtturm geflogen!", "Yelkenliye çarptın!": "Gegen ein Segelfloß geflogen!", "Balina kuyruğuna çarptın!": "Gegen eine Walflosse geflogen!", "Tebrikler! Salvador açıldı!": "Glückwunsch! Salvador ist offen!", "Salvador'un kıyılarını baştan sona uçtun!": "Du bist die ganze Küste von Salvador entlanggeflogen!", "İguazu'yu bitirince açılır": "Öffnet sich, wenn du Iguazú schaffst", "Salvador": "Salvador"}); // Salvador
  Object.assign(DE, {"Samuray miğferi": "Samuraihelm", "Şans kedisi çanı": "Glückskatzen-Glocke", "Gondolcu şapkası": "Gondoliere-Hut", "Venedik maskesi": "Venezianische Maske", "Firavun başlığı": "Pharaonen-Kopftuch", "Altın yaka": "Goldkragen", "Karnaval tacı": "Karnevalskrone", "Çiçek kolye": "Blumenkette", "Japonya seti": "Japan-Set", "İtalya seti": "Italien-Set", "Mısır seti": "Ägypten-Set", "Brezilya seti": "Brasilien-Set", "Simit kapma alanı %5 daha geniş": "Simit-Fangradius 5 % größer", "Altın simit %10 daha sık çıkar": "Goldene Simits erscheinen 10 % öfter", "Yağmurda rüzgâr %10 az iter": "Regenwind drückt 10 % weniger", "Dirilince kalkan +%15 süre": "Schild nach Wiederbelebung 15 % länger", "Mesafeden cüzdana +%8": "Strecke bringt 8 % mehr Simits", "Rekorda cüzdan bonusu +%15": "Rekord-Geldbörsenbonus +15 %", "Kombo süresi +%6": "Combo-Zeit +6 %", "Açlık %12 yavaş bastırır": "Hunger kommt 12% langsamer", "Simit kapma alanı %10 daha geniş": "Simit-Fangradius 10 % größer", "Mesafeden cüzdana +%20": "Strecke bringt 20 % mehr Simits"}); // ülke kostümleri
  Object.assign(DE, {"New York": "New York", "Tebrikler! New York açıldı!": "Glückwunsch! New York ist offen!", "New York'u baştan sona uçtun!": "Du bist durch ganz New York geflogen!", "Salvador'u bitirince açılır": "Öffnet sich, wenn du Salvador schaffst", "Işıklı cadde": "Straße der Lichter", "Sinyal veren taksinin bıraktığı şeritten geç": "Nimm die Spur, die das blinkende Taxi frei macht", "Gökdelen şantiyesi": "Hochhaus-Baustelle", "Kirişin boş bıraktığı yandan geç": "Flieg auf der Seite, die der Träger frei lässt", "Geçit balonları": "Paradeballons", "Yükselen balonun altından geç": "Flieg unter dem steigenden Ballon durch", "Açılan köprü": "Klappbrücke", "Kalkan kanadın altından geç": "Flieg unter der gehobenen Hälfte durch", "Taksiye çarptın!": "Du hast ein Taxi gerammt!", "Sosis arabasına çarptın!": "Du hast einen Hotdog-Wagen gerammt!", "Çelik kirişe çarptın!": "Du hast einen Stahlträger gerammt!", "Su deposuna çarptın!": "Du hast einen Wasserturm gerammt!", "Dev balona çarptın!": "Du hast einen Riesenballon gerammt!", "Köprü kanadına çarptın!": "Du hast die Klappbrücke gerammt!"}); // New York
  Object.assign(DE, {"New Orleans": "New Orleans", "Tebrikler! New Orleans açıldı!": "Glückwunsch! New Orleans ist offen!", "New Orleans'ı baştan sona uçtun!": "Du bist durch ganz New Orleans geflogen!", "New York'u bitirince açılır": "Öffnet sich, wenn du New York schaffst", "Caz sokağı": "Jazzstraße", "Trombonların arasındaki boşluktan geç": "Flieg durch die Lücke zwischen den Posaunen", "Ateş böcekli bataklık": "Glühwürmchen-Sumpf", "Kurbağaların boş bıraktığı yerden geç": "Flieg dort, wo die Frösche Platz lassen", "Karnaval maskeleri": "Karnevalsmasken", "Gülen maskenin ağzından geç": "Flieg durch den Mund der lachenden Maske", "Yandan çarklı gemi": "Raddampfer", "Çarkın boşluğundan geç": "Flieg durch die Lücke im Schaufelrad", "Trombona çarptın!": "Du hast eine Posaune gerammt!", "Saksofona çarptın!": "Du hast ein Saxofon gerammt!", "Kurbağaya çarptın!": "Du hast einen Frosch gerammt!", "Kütüğe çarptın!": "Du hast einen Baumstumpf gerammt!", "Maskeye çarptın!": "Du hast eine Maske gerammt!", "Çarka çarptın!": "Du hast das Schaufelrad gerammt!"}); // New Orleans
  Object.assign(DE, {"San Francisco": "San Francisco", "Tebrikler! San Francisco açıldı!": "Glückwunsch! San Francisco ist offen!", "San Francisco'yu baştan sona uçtun!": "Du bist durch ganz San Francisco geflogen!", "New Orleans'ı bitirince açılır": "Öffnet sich, wenn du New Orleans schaffst", "Kızıl köprü": "Die rote Brücke", "Sisin içinde kırmızı ışık yanmayan yerden geç": "Flieg dort, wo im Nebel kein rotes Licht brennt", "Tramvay yokuşu": "Straßenbahnhügel", "Tramvayların arasındaki boşluğu yakala": "Erwisch die Lücke zwischen den Straßenbahnen", "İskeledeki foklar": "Robben am Steg", "Dalan fokun üstünden geç": "Flieg über die Robbe, die abtaucht", "Su ejderhası": "Seedrache", "Ejderhanın ters yanından kıvrıl": "Schlängel dich auf der freien Seite am Drachen vorbei", "Boyacı iskelesine çarptın!": "Du hast ein Malergerüst gerammt!", "Trafik hunisine çarptın!": "Du hast einen Verkehrskegel gerammt!", "Tramvaya çarptın!": "Du hast eine Straßenbahn gerammt!", "Posta kutusuna çarptın!": "Du hast einen Briefkasten gerammt!", "Foka çarptın!": "Du hast eine Robbe gerammt!", "Ejderhaya çarptın!": "Du hast den Drachen gerammt!"}); // San Francisco
  Object.assign(DE, {"Hawaii": "Hawaii", "Tebrikler! Hawaii açıldı!": "Glückwunsch! Hawaii ist offen!", "Hawaii'yi baştan sona uçtun!": "Du bist durch ganz Hawaii geflogen!", "San Francisco'yu bitirince açılır": "Öffnet sich, wenn du San Francisco schaffst", "Yanardağ yolu": "Vulkanstraße", "Sönen lav fıskiyesinin üstünden geç": "Flieg über die Lavafontäne, die erlischt", "Ateş dansı gecesi": "Nacht des Feuertanzes", "Ateş topunun ters yanından geç": "Flieg auf der anderen Seite des Feuerballs vorbei", "Dev dalga": "Riesenwelle", "Dalganın tünelinden geç": "Flieg durch den Tunnel der Welle", "Zıplayan balinalar": "Springende Wale", "Balinanın atladığı yandan geç": "Flieg dort, wo der Wal abgesprungen ist", "Lav fıskiyesine çarptın!": "Du hast eine Lavafontäne gerammt!", "Bazalt sütuna çarptın!": "Du hast eine Basaltsäule gerammt!", "Ateş topuna çarptın!": "Du hast einen Feuerball gerammt!", "Ateş dansçısına çarptın!": "Du hast einen Feuertänzer gerammt!", "Tiki heykeline çarptın!": "Du hast eine Tiki-Statue gerammt!", "Dalgaya çarptın!": "Du hast die Welle gerammt!", "Balinaya çarptın!": "Du hast einen Wal gerammt!"}); // Hawaii
  Object.assign(DE, {"Kovboy şapkası": "Cowboyhut", "Kırmızı fular": "Rotes Halstuch", "Amerika seti": "Amerika-Set", "Güçlendirmeler +%5 süre": "Power-ups halten 5 % länger", "Karda %10 yavaş üşür": "Friert im Schnee 10 % langsamer", "Güçlendirmeler +%15 süre": "Power-ups halten 15 % länger"}); // Amerika takımı
  Object.assign(DE, {"Paris": "Paris", "Tebrikler! Paris açıldı!": "Glückwunsch! Paris ist offen!", "Paris'i baştan sona uçtun!": "Du bist durch ganz Paris geflogen!", "Hawaii'yi bitirince açılır": "Öffnet sich, wenn du Hawaii schaffst", "Ressamlar yokuşu": "Malerhügel", "Fırçanın boyadığı izi takip et": "Folge der Spur, die der Pinsel malt", "Bisiklet yarışı": "Radrennen", "Bisikletlileri boş şeritten solla": "Überhole die Radfahrer auf der freien Bahn", "Makaron kulesi": "Macaron-Turm", "Kulenin devrildiği yanın tersinden geç": "Flieg dort, wo der Turm nicht hinkippt", "Aşk kilitleri": "Liebesschlösser", "Açılıp suya düşen kilidin yerinden geç": "Flieg dort, wo das Schloss aufgeht und fällt", "Tabloya çarptın!": "Du hast ein Gemälde gerammt!", "Boya kavanozuna çarptın!": "Du hast ein Farbglas gerammt!", "Bisikletliye çarptın!": "Du hast einen Radfahrer gerammt!", "İlan sütununa çarptın!": "Du hast eine Litfaßsäule gerammt!", "Makaron kulesine çarptın!": "Du hast den Macaron-Turm gerammt!", "Aşk kilidine çarptın!": "Du hast ein Liebesschloss gerammt!"}); // Paris
  Object.assign(DE, {"Saint-Michel": "Saint-Michel", "Tebrikler! Saint-Michel açıldı!": "Glückwunsch! Saint-Michel ist offen!", "Saint-Michel'i baştan sona uçtun!": "Du bist durch ganz Saint-Michel geflogen!", "Paris'i bitirince açılır": "Öffnet sich, wenn du Paris schaffst", "Gelgit kumsalı": "Gezeitenstrand", "Arkadan gelen atlılara yol ver": "Mach Platz für die Ritter von hinten", "Kale sokağı": "Burgstraße", "Yeşil flamalı açık kapıyı seç": "Wähle das offene Tor mit der grünen Fahne", "Dev uçurtmalar": "Riesendrachen", "Uçurtmaların boş bıraktığı yerden geç": "Flieg durch die Lücke der Drachen", "Dev ıstakoz": "Riesenhummer", "Istakozun indirdiği kıskacın üstünden geç": "Flieg über die Schere, die der Hummer senkt", "Atlı şövalyeye çarptın!": "Du hast einen Ritter gerammt!", "Kumdan kaleye çarptın!": "Du hast eine Sandburg gerammt!", "Sur duvarına çarptın!": "Du hast die Burgmauer gerammt!", "Kapalı kapıya çarptın!": "Du hast ein geschlossenes Tor gerammt!", "Şövalye zırhına çarptın!": "Du hast eine Ritterrüstung gerammt!", "Uçurtmaya çarptın!": "Du hast einen Drachen gerammt!", "Istakoza çarptın!": "Du hast den Hummer gerammt!"}); // Saint-Michel
  Object.assign(DE, {"Nice": "Nizza", "Tebrikler! Nice açıldı!": "Glückwunsch! Nizza ist offen!", "Nice'i baştan sona uçtun!": "Du bist durch ganz Nizza geflogen!", "Saint-Michel'i bitirince açılır": "Öffnet sich, wenn du Saint-Michel schaffst", "Lavanta tarlası": "Lavendelfeld", "Atılan topun açtığı yerden geç": "Flieg dort, wo die geworfene Kugel Platz macht", "Sinema festivali": "Filmfestival", "Sırtüstü devrilen klaketin üstünden geç": "Flieg über die Filmklappe, die umfällt", "Dev flamingolar": "Riesenflamingos", "Havalanan flamingonun altından geç": "Flieg unter dem Flamingo durch, der abhebt", "Parfüm şişeleri": "Parfümflaschen", "Parfüm bulutunun ters yanından geç": "Flieg auf der Seite ohne Parfümwolke", "Çelik topa çarptın!": "Du hast eine Stahlkugel gerammt!", "Ayçiçeğine çarptın!": "Du hast eine Sonnenblume gerammt!", "Klakete çarptın!": "Du hast eine Filmklappe gerammt!", "Projektöre çarptın!": "Du hast einen Projektor gerammt!", "Flamingoya çarptın!": "Du hast einen Flamingo gerammt!", "Parfüm şişesine çarptın!": "Du hast eine Parfümflasche gerammt!"}); // Nice
  Object.assign(DE, {"Ressam beresi": "Malerbarett", "Baget askısı": "Baguette-Gurt", "Fransa seti": "Frankreich-Set", "Yakaladığın simitler cüzdana +%5": "Gefangene Simits: +5 % für die Geldbörse", "Açlık %8 yavaş bastırır": "Hunger wächst 8 % langsamer", "Yakaladığın simitler cüzdana +%20": "Gefangene Simits: +20 % für die Geldbörse"}); // Fransa takımı
  Object.assign(DE, {"Londra": "London", "Tebrikler! Londra açıldı!": "Glückwunsch! London ist offen!", "Londra'yı baştan sona uçtun!": "Du bist durch ganz London geflogen!", "Nice'i bitirince açılır": "Öffnet sich, wenn du Nizza schaffst", "Satranç bahçesi": "Schachgarten", "Atın zıplayıp bıraktığı kareden geç": "Flieg über das Feld, das der Springer verlässt", "Londra metrosu": "Londoner U-Bahn", "Yeşil ışıklı raydan geç": "Flieg über das Gleis mit grünem Licht", "Açılan köprü": "Klappbrücke", "Köprünün kalkan kanadından geç": "Flieg dort, wo die Brücke hochklappt", "Dev çay fincanları": "Riesige Teetassen", "Batan fincanın üstünden geç": "Flieg über die Tasse, die versinkt", "Satranç taşına çarptın!": "Du hast eine Schachfigur gerammt!", "Trene çarptın!": "Du hast einen Zug gerammt!", "Tabelaya çarptın!": "Du hast ein Schild gerammt!", "Köprüye çarptın!": "Du hast die Brücke gerammt!", "Fincana çarptın!": "Du hast eine Teetasse gerammt!"}); // Londra
  Object.assign(DE, {"Barselona": "Barcelona", "Tebrikler! Barselona açıldı!": "Glückwunsch! Barcelona ist offen!", "Barselona'yı baştan sona uçtun!": "Du bist durch ganz Barcelona geflogen!", "Londra'yı bitirince açılır": "Öffnet sich, wenn du London schaffst", "Mozaik parkı": "Mosaikpark", "Açılan yelpazenin ters yanından geç": "Flieg auf der Seite, wo der Fächer zu bleibt", "Fiesta sokağı": "Fiesta-Straße", "Pelerinsiz şeritten geç": "Flieg auf der Bahn ohne rotes Tuch", "Dev dondurmalar": "Riesige Eisbecher", "Eriyen dondurmanın üstünden geç": "Flieg über das Eis, das schmilzt", "Plaj topları": "Strandbälle", "Havaya fırlayan topun altından geç": "Flieg unter dem Ball durch, der hochschießt", "Yelpazeye çarptın!": "Du hast einen Fächer gerammt!", "Mozaik sütuna çarptın!": "Du hast eine Mosaiksäule gerammt!", "Boğaya çarptın!": "Du hast einen Stier gerammt!", "Dansçı heykeline çarptın!": "Du hast eine Tänzerstatue gerammt!", "Dondurmaya çarptın!": "Du hast ein Eis gerammt!", "Plaj topuna çarptın!": "Du hast einen Strandball gerammt!"}); // Barselona
  Object.assign(DE, {"Melon şapka": "Melone", "Altın monokl": "Goldenes Monokel", "Matador şapkası": "Matadorhut", "Kırmızı gül": "Rote Rose", "İngiltere seti": "England-Set", "İspanya seti": "Spanien-Set", "Görev ödülleri +%8": "Missionsbelohnungen +8 %", "Kıl payı alanı %8 daha geniş": "Bereich für knappe Treffer 8 % größer", "Balık yakalama şansı +%15": "Fischchance +15 %", "Kombo süresi +%5": "Combo-Zeit +5 %"}); // İngiltere ve İspanya setleri
  Object.assign(DE, {"Hamburg": "Hamburg", "Tebrikler! Hamburg açıldı!": "Glückwunsch! Hamburg ist offen!", "Hamburg'u baştan sona uçtun!": "Du bist durch ganz Hamburg geflogen!", "Barselona'yı bitirince açılır": "Öffnet sich, wenn du Barcelona schaffst", "Noel pazarı": "Weihnachtsmarkt", "Atlıkarıncanın atsız yanından geç": "Flieg auf der Karussellseite ohne Pferde", "Guguklu orman": "Kuckuckswald", "Sarkacın ayrıldığı yandan geç": "Flieg dort, wo das Pendel gerade wegschwingt", "Liman vinçleri": "Hafenkräne", "Vincin boşalttığı yerden geç": "Flieg dort, wo der Kran Platz macht", "Dev ördekler": "Riesenenten", "Eksik ördeğin yerinden geç": "Flieg durch die Lücke zwischen den Enten", "Atlıkarıncaya çarptın!": "Du hast das Karussell gerammt!", "Fındıkkırana çarptın!": "Du hast einen Nussknacker gerammt!", "Sarkaca çarptın!": "Du hast ein Pendel gerammt!", "Dev mantara çarptın!": "Du hast einen Riesenpilz gerammt!", "Konteynere çarptın!": "Du hast einen Container gerammt!", "Dev ördeğe çarptın!": "Du hast eine Riesenente gerammt!"}); // Hamburg
  Object.assign(DE, {"Tüylü avcı şapkası": "Trachtenhut mit Feder", "Kurabiye kalp": "Lebkuchenherz", "Almanya seti": "Deutschland-Set"}); // Almanya seti
  Object.assign(DE, {"Vezüv taşları": "Steine des Vesuvs", "Kızıl gölge kilitlenince kaç": "Weich aus, wenn der rote Schatten einrastet", "Mavi Mağara": "Blaue Grotte", "Kıvrılan yolu izle": "Folge dem gewundenen Kanal", "Lav taşına çarptın!": "Gegen einen Lavastein!", "Mağara duvarına çarptın!": "Gegen die Höhlenwand!"}); // Napoli yeni parçalar
  Object.assign(ES, {"Torii yolu": "Camino de torii", "Dar kapılardan geç": "Pasa por las puertas estrechas", "Bambu ormanı": "Bosque de bambú", "Bambulara dikkat": "Cuidado con el bambú", "Çite çarptın!": "¡Contra la valla!", "Taş fenere çarptın!": "¡Contra la linterna de piedra!", "Bambuya çarptın!": "¡Contra el bambú!", "Tebrikler! Kyoto açıldı!": "¡Enhorabuena! ¡Kioto está abierta!", "Kyoto kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Kioto!"}); // Kyoto: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(ES, {"Sushi bandı": "Cinta de sushi", "Bıçak ve wasabiye dikkat": "Cuidado con los cuchillos y el wasabi", "Dotonbori kanalı": "Canal de Dotonbori", "Fenerlerin arasından geç": "Pasa entre los farolillos", "Bıçağa çarptın!": "¡Chocaste con un cuchillo!", "Wasabiye çarptın!": "¡Chocaste con el wasabi!", "Tekneye çarptın!": "¡Chocaste con un barco!", "Kâğıt fenere çarptın!": "¡Chocaste con un farolillo!", "Köprü ayağına çarptın!": "¡Chocaste con un pilar del puente!", "Dev yengece çarptın!": "¡Chocaste con el cangrejo gigante!", "Tebrikler! Osaka açıldı!": "¡Enhorabuena! ¡Osaka está abierta!", "Osaka Körfezi'ni baştan sona uçtun!": "¡Volaste toda la bahía de Osaka!"}); // Osaka: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(ES, {"Kar festivali": "Festival de nieve", "Kardan adamlara dikkat": "Cuidado con los muñecos de nieve", "Kayak atlama": "Salto de esquí", "Bayrakların arasından geç": "Pasa entre las banderas", "Kardan adama çarptın!": "¡Chocaste con un muñeco de nieve!", "Buz duvarına çarptın!": "¡Chocaste con un muro de hielo!", "Bayrağa çarptın!": "¡Chocaste con una bandera!", "Çama çarptın!": "¡Chocaste con un pino!", "Buz heykeline çarptın!": "¡Chocaste con la escultura de hielo!", "Tebrikler! Sapporo açıldı!": "¡Enhorabuena! ¡Sapporo está abierta!", "Ishikari Körfezi'ni baştan sona uçtun!": "¡Volaste toda la bahía de Ishikari!"}); // Sapporo: uzun yolculuklar, çarpma ve açılış metinleri
  Object.assign(ES, {"Büyük Kanal": "Gran Canal", "San Marco meydanı": "Plaza de San Marcos", "Vaporettoya dikkat": "Cuidado con el vaporetto", "Güvercinlere dikkat": "Cuidado con las palomas", "Taş köprüye çarptın!": "¡Chocaste con el puente de piedra!", "Vaporettoya çarptın!": "¡Chocaste con el vaporetto!", "Kazığa çarptın!": "¡Chocaste con un poste!", "Kafe şemsiyesine çarptın!": "¡Chocaste con una sombrilla!", "Güvercinlere daldın!": "¡Contra las palomas!", "Bayrak direğine çarptın!": "¡Chocaste con el mástil!", "Tebrikler! Venedik açıldı!": "¡Bien! ¡Venecia está abierta!", "Venedik lagününü baştan sona uçtun!": "¡Volaste toda la laguna de Venecia!", "Sapporo'yu bitirince açılır": "Se abre al terminar Sapporo"}); // Venedik
  Object.assign(ES, {"Pizzacılar sokağı": "Calle de las pizzerías", "Limon bahçeleri": "Limonares", "Çamaşırlara dikkat": "Cuidado con la ropa tendida", "Çardakların arasından geç": "Pasa entre los postes de la pérgola", "Çamaşırlara dolandın!": "¡Enredado en la ropa!", "Pizza fırınına çarptın!": "¡Chocaste con el horno de pizza!", "Limon ağacına çarptın!": "¡Chocaste con un limonero!", "Çardak direğine çarptın!": "¡Chocaste con un poste!", "Tebrikler! Napoli açıldı!": "¡Bien! ¡Nápoles está abierta!", "Napoli Körfezi'ni baştan sona uçtun!": "¡Volaste todo el golfo de Nápoles!", "Venedik'i bitirince açılır": "Se abre al terminar Venecia"}); // Napoli
  Object.assign(ES, {"Antik yol": "Calzada antigua", "Arena": "Arena", "Sütunlara dikkat": "Cuidado con las columnas", "Yarış arabalarına dikkat": "Cuidado con las cuadrigas", "Serviye çarptın!": "¡Chocaste con un ciprés!", "Antik sütuna çarptın!": "¡Chocaste con una columna antigua!", "Yıkık kemere çarptın!": "¡Chocaste con un arco en ruinas!", "Yarış arabasına çarptın!": "¡Chocaste con una cuadriga!", "Heykele çarptın!": "¡Chocaste con una estatua!", "Mangala çarptın!": "¡Chocaste con un brasero!", "Su kemerine çarptın!": "¡Chocaste con el acueducto!", "Fıskiyeye çarptın!": "¡Chocaste con un chorro de la fuente!", "Tebrikler! Roma açıldı!": "¡Bien! ¡Roma está abierta!", "Roma kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Roma!", "Napoli'yi bitirince açılır": "Se abre al terminar Nápoles"}); // Roma
  Object.assign(ES, {"Güvenlik ağına takıldın!": "¡Atrapado en la red de seguridad!"});
  Object.assign(ES, {"Uçurum köyü": "Pueblo del acantilado", "Trenin boşluğundan geç": "Pasa por el hueco del tren", "Zeytinlik": "Olivar", "Dönen taşın ters yanından geç": "Pasa por el lado libre de la piedra", "Eğik çan kuleleri": "Campanarios inclinados", "Çanın bıraktığı yandan geç": "Pasa por el lado que deja libre la campana", "Deniz feneri": "Faro", "Işığın durduğu simidi kap": "Atrapa el simit donde se para la luz", "Çana çarptın!": "¡Chocaste con una campana!", "Kayalığa çarptın!": "¡Chocaste con una roca!", "Renkli eve çarptın!": "¡Chocaste con una casa de colores!", "Zeytin ağacına çarptın!": "¡Chocaste con un olivo!", "Değirmen taşına çarptın!": "¡Chocaste con una piedra de molino!", "Tebrikler! Cinque Terre açıldı!": "¡Bien! ¡Cinque Terre está abierta!", "Cinque Terre kıyısını baştan sona uçtun!": "¡Volaste toda la costa de Cinque Terre!", "Roma'yı bitirince açılır": "Se abre al terminar Roma"}); // Cinque Terre
  Object.assign(ES, {"Büyük kütüphane": "Gran Biblioteca", "Sayfanın açık bıraktığı yandan geç": "Pasa por el lado que deja libre la página", "Batık şehir": "Ciudad hundida", "Kolların arasından geç": "Pasa entre los tentáculos", "Su hortumu": "Tromba marina", "Seni çekiyor, ters yana kır": "Te atrae, gira al lado contrario", "Liman zinciri": "Cadena del puerto", "Halkalı simidi kap, zincir insin": "Coge el simit del aro y la cadena bajará", "Dev kitaba çarptın!": "¡Chocaste con un libro gigante!", "Amforaya çarptın!": "¡Chocaste con un ánfora!", "Ahtapota yakalandın!": "¡Te atrapó el pulpo!", "Batık heykele çarptın!": "¡Chocaste con una estatua hundida!", "Hortuma kapıldın!": "¡Te atrapó la tromba!", "Zincire çarptın!": "¡Chocaste con la cadena!", "Tebrikler! İskenderiye açıldı!": "¡Bravo! ¡Alejandría está abierta!", "İskenderiye kıyısını baştan sona uçtun!": "¡Has volado toda la costa de Alejandría!", "Cinque Terre'yi bitirince açılır": "Se abre al terminar Cinque Terre"}); // İskenderiye
  Object.assign(ES, {"Han çarşısı": "Gran bazar", "Uçan halılara dikkat": "Cuidado con las alfombras voladoras", "Piramitler": "Pirámides", "Levhadaki işaretin kapısından geç": "Pasa por la puerta con el signo del cartel", "Dev kediler": "Gatos gigantes", "Patinin ters yanından geç": "Pasa por el lado contrario a la pata", "Şahinin yolu": "El camino del halcón", "Şahinin izinden git": "Sigue al halcón", "Uçan halıya çarptın!": "¡Chocaste con una alfombra voladora!", "Küpe çarptın!": "¡Chocaste con una tinaja!", "Yanlış kapıya çarptın!": "¡Puerta equivocada!", "Dikilitaşa çarptın!": "¡Chocaste con un obelisco!", "Kedinin patisine yakalandın!": "¡Te atrapó la pata del gato!", "Tebrikler! Kahire açıldı!": "¡Bravo! ¡El Cairo está abierto!", "Kahire'de Nil'i baştan sona uçtun!": "¡Has volado todo el Nilo en El Cairo!", "İskenderiye'yi bitirince açılır": "Se abre al terminar Alejandría"}); // Kahire
  Object.assign(ES, {"Karnak salonu": "Sala de Karnak", "Açılan kapağın ters yanından geç": "Pasa por el lado contrario a la tapa abierta", "Krallar Vadisi": "Valle de los Reyes", "Yuvarlanan taştan kaç": "Esquiva la piedra rodante", "Dev terazi": "Balanza gigante", "Simit yediğin yan açılır": "Se abre el lado donde comes simits", "Timsahlı sazlık": "Juncos con cocodrilos", "Kabarcıksız koldan geç": "Ve por el lado sin burbujas", "Lahde çarptın!": "¡Chocaste con un sarcófago!", "Sütuna çarptın!": "¡Chocaste con una columna!", "Yuvarlanan taşa çarptın!": "¡Te dio la piedra rodante!", "Kayaya çarptın!": "¡Chocaste con una roca!", "Teraziye çarptın!": "¡Chocaste con la balanza!", "Sazlığa çarptın!": "¡Chocaste con los juncos!", "Timsaha yakalandın!": "¡Te atrapó el cocodrilo!", "Tebrikler! Luksor açıldı!": "¡Bravo! ¡Luxor está abierta!", "Luksor'da Nil'i baştan sona uçtun!": "¡Has volado todo el Nilo en Luxor!", "Kahire'yi bitirince açılır": "Se abre al terminar El Cairo"}); // Luksor
  Object.assign(ES, {"Nubya köyü": "Pueblo nubio", "Aldığın rengin kapısı açılır": "Se abre la puerta del color que tomas", "Abu Simbel": "Abu Simbel", "Dev ayakların boş bıraktığı yerden geç": "Pasa por el hueco que dejan los pies gigantes", "Asvan barajı": "Presa de Asuán", "Kayan geçidi izle": "Sigue el hueco que se mueve", "Yıkanan filler": "Elefantes bañándose", "Su seni iter, file doğru kır": "El agua te empuja, gira hacia el elefante", "Dev ayağa çarptın!": "¡Chocaste con un pie gigante!", "Heykele çarptın!": "¡Chocaste con una estatua!", "Kapalı kapıya çarptın!": "¡Chocaste con una puerta cerrada!", "Çömleklere çarptın!": "¡Chocaste con las vasijas!", "Baraj kapağına çarptın!": "¡Chocaste con la compuerta!", "Tebrikler! Asvan açıldı!": "¡Bravo! ¡Asuán está abierta!", "Asvan'da Nil'i baştan sona uçtun!": "¡Has volado todo el Nilo en Asuán!", "Luksor'u bitirince açılır": "Se abre al terminar Luxor"}); // Asvan
  Object.assign(ES, {"Samba geçidi": "Desfile de samba", "Dansçıların arasından kıvrıl": "Serpentea entre los bailarines", "Büyük stat": "El gran estadio", "Kalecinin uçmadığı yandan geç": "Pasa por el lado que deja libre el portero", "Havai fişekler": "Fuegos artificiales", "Yeşil işaretli mavnadan geç": "Pasa sobre la barcaza con la señal verde", "Sörf dalgası": "Ola de surf", "Dalganın ters yanından geç": "Pasa por el lado contrario a la ola", "Dansçılara çarptın!": "¡Chocaste con los bailarines!", "Davula çarptın!": "¡Chocaste con un tambor!", "Kaleci seni yakaladı!": "¡El portero te atrapó!", "Defansa takıldın!": "¡La defensa te paró!", "Havai fişeğe çarptın!": "¡Chocaste con los fuegos artificiales!", "Dalgaya kapıldın!": "¡Te atrapó la ola!", "Tebrikler! Rio açıldı!": "¡Bravo! ¡Río está abierta!", "Rio'nun kıyılarını baştan sona uçtun!": "¡Has volado toda la costa de Río!", "Asvan'ı bitirince açılır": "Se abre al terminar Asuán"}); // Rio
  Object.assign(ES, {"Yağmur ormanı": "Selva tropical", "Yılanın kuyruğunun arkasından geç": "Pasa por detrás de la cola de la serpiente", "Amazon operası": "Ópera del Amazonas", "Işığın durduğu yerden geç": "Pasa por donde se para la luz", "Papağan sürüsü": "Bandada de guacamayos", "Sürünün boş bıraktığı yerden geç": "Pasa por el hueco que deja la bandada", "Pirana akını": "Ataque de pirañas", "Nilüferin üstünden geç": "Pasa sobre el nenúfar", "Anakondaya çarptın!": "¡Chocaste con la anaconda!", "Ağaca çarptın!": "¡Chocaste con un árbol!", "Perdeye dolandın!": "¡Te enredaste en el telón!", "Kontrbasa çarptın!": "¡Chocaste con un contrabajo!", "Papağana çarptın!": "¡Chocaste con un guacamayo!", "Piranalara çarptın!": "¡Chocaste con las pirañas!", "Tebrikler! Manaus açıldı!": "¡Bravo! ¡Manaos está abierta!", "Manaus'ta Amazon'u baştan sona uçtun!": "¡Has volado todo el Amazonas en Manaos!", "Rio'yu bitirince açılır": "Se abre al terminar Río"}); // Manaus
  Object.assign(ES, {"Şelale vadisi": "Valle de las cataratas", "Suyun kesildiği yerden geç": "Pasa por donde se corta el agua", "Kelebek bahçesi": "Jardín de mariposas", "Kelebeğin konmadığı yandan geç": "Pasa por el lado que deja libre la mariposa", "Gökkuşağı yolu": "Camino del arcoíris", "Gökkuşağının üstünde kal": "Quédate sobre el arcoíris", "Fırtına": "Tormenta", "Güneşin altından geç": "Pasa por debajo del sol", "Şelaleye çarptın!": "¡Chocaste con la catarata!", "Dev kelebeğe çarptın!": "¡Chocaste con una mariposa gigante!", "Dev çiçeğe çarptın!": "¡Chocaste con una flor gigante!", "Buluta çarptın!": "¡Chocaste con una nube!", "Yıldırım çarptı!": "¡Te alcanzó un rayo!", "Tebrikler! İguazu açıldı!": "¡Bravo! ¡Iguazú está abierta!", "İguazu şelalelerine kadar uçtun!": "¡Has volado hasta las cataratas del Iguazú!", "Manaus'u bitirince açılır": "Se abre al terminar Manaos"}); // İguazu
  Object.assign(ES, {"Venedik": "Venecia", "Napoli": "Nápoles", "Roma": "Roma", "İskenderiye": "Alejandría", "Kahire": "El Cairo", "Luksor": "Luxor", "Asvan": "Asuán", "İguazu": "Iguazú", "Rio": "Río", "Manaus": "Manaos"}); // şehir adları
  Object.assign(ES, {"Renkli yokuş": "Cuesta de colores", "Tekmenin ters yanından geç": "Pasa por el lado contrario a la patada", "Asansörlü liman": "Puerto de los ascensores", "Yukarı çıkan kabinin altından geç": "Pasa por debajo de la cabina que sube", "Gezen yelkenler": "Velas que se cruzan", "Yelkensiz salı gözünle izle": "No pierdas de vista la balsa sin vela", "Balinalar": "Ballenas", "Kuyruğun ters yanından geç": "Pasa por el lado contrario a la cola", "Tekmeye denk geldin!": "¡Te dio una patada!", "Meyve kulesine çarptın!": "¡Chocaste con una torre de fruta!", "Asansöre çarptın!": "¡Chocaste con un ascensor!", "Fenere çarptın!": "¡Chocaste con un faro!", "Yelkenliye çarptın!": "¡Chocaste con un velero!", "Balina kuyruğuna çarptın!": "¡Chocaste con la cola de la ballena!", "Tebrikler! Salvador açıldı!": "¡Bravo! ¡Salvador está abierta!", "Salvador'un kıyılarını baştan sona uçtun!": "¡Has volado toda la costa de Salvador!", "İguazu'yu bitirince açılır": "Se abre al terminar Iguazú", "Salvador": "Salvador"}); // Salvador
  Object.assign(ES, {"Samuray miğferi": "Casco samurái", "Şans kedisi çanı": "Cascabel del gato de la suerte", "Gondolcu şapkası": "Sombrero de gondolero", "Venedik maskesi": "Máscara veneciana", "Firavun başlığı": "Tocado de faraón", "Altın yaka": "Collar dorado", "Karnaval tacı": "Corona de carnaval", "Çiçek kolye": "Collar de flores", "Japonya seti": "Conjunto de Japón", "İtalya seti": "Conjunto de Italia", "Mısır seti": "Conjunto de Egipto", "Brezilya seti": "Conjunto de Brasil", "Simit kapma alanı %5 daha geniş": "Alcance para atrapar simits un 5 % mayor", "Altın simit %10 daha sık çıkar": "Los simits dorados salen un 10 % más a menudo", "Yağmurda rüzgâr %10 az iter": "El viento de lluvia empuja un 10 % menos", "Dirilince kalkan +%15 süre": "Escudo al revivir un 15 % más", "Mesafeden cüzdana +%8": "La distancia da un 8 % más de simits", "Rekorda cüzdan bonusu +%15": "Bono de récord en la cartera +15 %", "Kombo süresi +%6": "Tiempo de combo +6 %", "Açlık %12 yavaş bastırır": "El hambre llega un 12% más lento", "Simit kapma alanı %10 daha geniş": "Alcance para atrapar simits un 10 % mayor", "Mesafeden cüzdana +%20": "La distancia da un 20 % más de simits"}); // ülke kostümleri
  Object.assign(ES, {"New York": "Nueva York", "Tebrikler! New York açıldı!": "¡Felicidades! ¡Nueva York está abierta!", "New York'u baştan sona uçtun!": "¡Has volado por toda Nueva York!", "Salvador'u bitirince açılır": "Se abre al terminar Salvador", "Işıklı cadde": "Calle de las luces", "Sinyal veren taksinin bıraktığı şeritten geç": "Ve por el carril que deja el taxi con intermitente", "Gökdelen şantiyesi": "Obra del rascacielos", "Kirişin boş bıraktığı yandan geç": "Pasa por el lado que deja libre la viga", "Geçit balonları": "Globos del desfile", "Yükselen balonun altından geç": "Pasa por debajo del globo que sube", "Açılan köprü": "Puente levadizo", "Kalkan kanadın altından geç": "Pasa por debajo de la mitad levantada", "Taksiye çarptın!": "¡Chocaste con un taxi!", "Sosis arabasına çarptın!": "¡Chocaste con un puesto de perritos!", "Çelik kirişe çarptın!": "¡Chocaste con una viga de acero!", "Su deposuna çarptın!": "¡Chocaste con un depósito de agua!", "Dev balona çarptın!": "¡Chocaste con un globo gigante!", "Köprü kanadına çarptın!": "¡Chocaste con el puente levadizo!"}); // New York
  Object.assign(ES, {"New Orleans": "Nueva Orleans", "Tebrikler! New Orleans açıldı!": "¡Felicidades! ¡Nueva Orleans está abierta!", "New Orleans'ı baştan sona uçtun!": "¡Has volado por toda Nueva Orleans!", "New York'u bitirince açılır": "Se abre al terminar Nueva York", "Caz sokağı": "Calle del jazz", "Trombonların arasındaki boşluktan geç": "Pasa por el hueco entre los trombones", "Ateş böcekli bataklık": "Pantano de las luciérnagas", "Kurbağaların boş bıraktığı yerden geç": "Pasa por donde las ranas dejan hueco", "Karnaval maskeleri": "Máscaras de carnaval", "Gülen maskenin ağzından geç": "Pasa por la boca de la máscara sonriente", "Yandan çarklı gemi": "Barco de palas", "Çarkın boşluğundan geç": "Pasa por el hueco de la rueda", "Trombona çarptın!": "¡Chocaste con un trombón!", "Saksofona çarptın!": "¡Chocaste con un saxofón!", "Kurbağaya çarptın!": "¡Chocaste con una rana!", "Kütüğe çarptın!": "¡Chocaste con un tocón!", "Maskeye çarptın!": "¡Chocaste con una máscara!", "Çarka çarptın!": "¡Chocaste con la rueda de palas!"}); // New Orleans
  Object.assign(ES, {"San Francisco": "San Francisco", "Tebrikler! San Francisco açıldı!": "¡Felicidades! ¡San Francisco está abierta!", "San Francisco'yu baştan sona uçtun!": "¡Has volado por toda San Francisco!", "New Orleans'ı bitirince açılır": "Se abre al terminar Nueva Orleans", "Kızıl köprü": "El puente rojo", "Sisin içinde kırmızı ışık yanmayan yerden geç": "Pasa por donde no brille luz roja en la niebla", "Tramvay yokuşu": "Cuesta del tranvía", "Tramvayların arasındaki boşluğu yakala": "Aprovecha el hueco entre los tranvías", "İskeledeki foklar": "Focas del muelle", "Dalan fokun üstünden geç": "Pasa sobre la foca que se zambulle", "Su ejderhası": "Dragón marino", "Ejderhanın ters yanından kıvrıl": "Serpentea por el lado libre del dragón", "Boyacı iskelesine çarptın!": "¡Chocaste con un andamio de pintor!", "Trafik hunisine çarptın!": "¡Chocaste con un cono de tráfico!", "Tramvaya çarptın!": "¡Chocaste con un tranvía!", "Posta kutusuna çarptın!": "¡Chocaste con un buzón!", "Foka çarptın!": "¡Chocaste con una foca!", "Ejderhaya çarptın!": "¡Chocaste con el dragón!"}); // San Francisco
  Object.assign(ES, {"Hawaii": "Hawái", "Tebrikler! Hawaii açıldı!": "¡Felicidades! ¡Hawái está abierto!", "Hawaii'yi baştan sona uçtun!": "¡Has volado por todo Hawái!", "San Francisco'yu bitirince açılır": "Se abre al terminar San Francisco", "Yanardağ yolu": "Camino del volcán", "Sönen lav fıskiyesinin üstünden geç": "Pasa sobre el chorro de lava que se apaga", "Ateş dansı gecesi": "Noche de la danza del fuego", "Ateş topunun ters yanından geç": "Pasa por el lado contrario a la bola de fuego", "Dev dalga": "Ola gigante", "Dalganın tünelinden geç": "Pasa por el túnel de la ola", "Zıplayan balinalar": "Ballenas saltarinas", "Balinanın atladığı yandan geç": "Pasa por el lado desde donde saltó la ballena", "Lav fıskiyesine çarptın!": "¡Chocaste con un chorro de lava!", "Bazalt sütuna çarptın!": "¡Chocaste con una columna de basalto!", "Ateş topuna çarptın!": "¡Chocaste con una bola de fuego!", "Ateş dansçısına çarptın!": "¡Chocaste con un bailarín de fuego!", "Tiki heykeline çarptın!": "¡Chocaste con una estatua tiki!", "Dalgaya çarptın!": "¡Chocaste con la ola!", "Balinaya çarptın!": "¡Chocaste con una ballena!"}); // Hawaii
  Object.assign(ES, {"Kovboy şapkası": "Sombrero vaquero", "Kırmızı fular": "Pañuelo rojo", "Amerika seti": "Conjunto de América", "Güçlendirmeler +%5 süre": "Potenciadores duran 5 % más", "Karda %10 yavaş üşür": "Se enfría un 10 % más lento en la nieve", "Güçlendirmeler +%15 süre": "Potenciadores duran 15 % más"}); // Amerika takımı
  Object.assign(ES, {"Paris": "París", "Tebrikler! Paris açıldı!": "¡Felicidades! ¡París está abierta!", "Paris'i baştan sona uçtun!": "¡Has volado por toda París!", "Hawaii'yi bitirince açılır": "Se abre al terminar Hawái", "Ressamlar yokuşu": "Colina de los pintores", "Fırçanın boyadığı izi takip et": "Sigue el rastro que pinta el pincel", "Bisiklet yarışı": "Carrera de bicicletas", "Bisikletlileri boş şeritten solla": "Adelanta a los ciclistas por el carril libre", "Makaron kulesi": "Torre de macarons", "Kulenin devrildiği yanın tersinden geç": "Pasa por el lado contrario al que se inclina la torre", "Aşk kilitleri": "Candados del amor", "Açılıp suya düşen kilidin yerinden geç": "Pasa por donde el candado se abre y cae", "Tabloya çarptın!": "¡Chocaste con un cuadro!", "Boya kavanozuna çarptın!": "¡Chocaste con un bote de pintura!", "Bisikletliye çarptın!": "¡Chocaste con un ciclista!", "İlan sütununa çarptın!": "¡Chocaste con una columna de anuncios!", "Makaron kulesine çarptın!": "¡Chocaste con la torre de macarons!", "Aşk kilidine çarptın!": "¡Chocaste con un candado!"}); // Paris
  Object.assign(ES, {"Saint-Michel": "Saint-Michel", "Tebrikler! Saint-Michel açıldı!": "¡Felicidades! ¡Saint-Michel está abierta!", "Saint-Michel'i baştan sona uçtun!": "¡Has volado por toda Saint-Michel!", "Paris'i bitirince açılır": "Se abre al terminar París", "Gelgit kumsalı": "Playa de mareas", "Arkadan gelen atlılara yol ver": "Deja paso a los caballeros que vienen por detrás", "Kale sokağı": "Calle del castillo", "Yeşil flamalı açık kapıyı seç": "Elige la puerta abierta con bandera verde", "Dev uçurtmalar": "Cometas gigantes", "Uçurtmaların boş bıraktığı yerden geç": "Pasa por el hueco que dejan las cometas", "Dev ıstakoz": "Langosta gigante", "Istakozun indirdiği kıskacın üstünden geç": "Pasa sobre la pinza que baja la langosta", "Atlı şövalyeye çarptın!": "¡Chocaste con un caballero!", "Kumdan kaleye çarptın!": "¡Chocaste con un castillo de arena!", "Sur duvarına çarptın!": "¡Chocaste con la muralla!", "Kapalı kapıya çarptın!": "¡Chocaste con una puerta cerrada!", "Şövalye zırhına çarptın!": "¡Chocaste con una armadura!", "Uçurtmaya çarptın!": "¡Chocaste con una cometa!", "Istakoza çarptın!": "¡Chocaste con la langosta!"}); // Saint-Michel
  Object.assign(ES, {"Nice": "Niza", "Tebrikler! Nice açıldı!": "¡Felicidades! ¡Niza está abierta!", "Nice'i baştan sona uçtun!": "¡Has volado por toda Niza!", "Saint-Michel'i bitirince açılır": "Se abre al terminar Saint-Michel", "Lavanta tarlası": "Campo de lavanda", "Atılan topun açtığı yerden geç": "Pasa por donde la bola lanzada abre camino", "Sinema festivali": "Festival de cine", "Sırtüstü devrilen klaketin üstünden geç": "Pasa sobre la claqueta que cae de espaldas", "Dev flamingolar": "Flamencos gigantes", "Havalanan flamingonun altından geç": "Pasa bajo el flamenco que despega", "Parfüm şişeleri": "Frascos de perfume", "Parfüm bulutunun ters yanından geç": "Pasa por el lado contrario a la nube de perfume", "Çelik topa çarptın!": "¡Chocaste con una bola de acero!", "Ayçiçeğine çarptın!": "¡Chocaste con un girasol!", "Klakete çarptın!": "¡Chocaste con una claqueta!", "Projektöre çarptın!": "¡Chocaste con un proyector!", "Flamingoya çarptın!": "¡Chocaste con un flamenco!", "Parfüm şişesine çarptın!": "¡Chocaste con un frasco de perfume!"}); // Nice
  Object.assign(ES, {"Ressam beresi": "Boina de pintor", "Baget askısı": "Bandolera de baguette", "Fransa seti": "Conjunto Francia", "Yakaladığın simitler cüzdana +%5": "Los simits atrapados suman un 5 % más a la cartera", "Açlık %8 yavaş bastırır": "El hambre crece un 8 % más lento", "Yakaladığın simitler cüzdana +%20": "Los simits atrapados suman un 20 % más a la cartera"}); // Fransa takımı
  Object.assign(ES, {"Londra": "Londres", "Tebrikler! Londra açıldı!": "¡Felicidades! ¡Londres está abierta!", "Londra'yı baştan sona uçtun!": "¡Has volado por toda Londres!", "Nice'i bitirince açılır": "Se abre al terminar Niza", "Satranç bahçesi": "Jardín de ajedrez", "Atın zıplayıp bıraktığı kareden geç": "Pasa por la casilla que deja el caballo", "Londra metrosu": "Metro de Londres", "Yeşil ışıklı raydan geç": "Pasa por la vía con luz verde", "Açılan köprü": "Puente levadizo", "Köprünün kalkan kanadından geç": "Pasa por donde se levanta el puente", "Dev çay fincanları": "Tazas de té gigantes", "Batan fincanın üstünden geç": "Pasa sobre la taza que se hunde", "Satranç taşına çarptın!": "¡Chocaste con una pieza de ajedrez!", "Trene çarptın!": "¡Chocaste con un tren!", "Tabelaya çarptın!": "¡Chocaste con un cartel!", "Köprüye çarptın!": "¡Chocaste con el puente!", "Fincana çarptın!": "¡Chocaste con una taza!"}); // Londra
  Object.assign(ES, {"Barselona": "Barcelona", "Tebrikler! Barselona açıldı!": "¡Felicidades! ¡Barcelona está abierta!", "Barselona'yı baştan sona uçtun!": "¡Has volado por toda Barcelona!", "Londra'yı bitirince açılır": "Se abre al terminar Londres", "Mozaik parkı": "Parque de mosaicos", "Açılan yelpazenin ters yanından geç": "Pasa por el lado contrario al abanico que se abre", "Fiesta sokağı": "Calle de la fiesta", "Pelerinsiz şeritten geç": "Pasa por el carril sin capote", "Dev dondurmalar": "Helados gigantes", "Eriyen dondurmanın üstünden geç": "Pasa sobre el helado que se derrite", "Plaj topları": "Pelotas de playa", "Havaya fırlayan topun altından geç": "Pasa bajo la pelota que sale disparada", "Yelpazeye çarptın!": "¡Chocaste con un abanico!", "Mozaik sütuna çarptın!": "¡Chocaste con una columna de mosaico!", "Boğaya çarptın!": "¡Chocaste con un toro!", "Dansçı heykeline çarptın!": "¡Chocaste con una estatua de bailaora!", "Dondurmaya çarptın!": "¡Chocaste con un helado!", "Plaj topuna çarptın!": "¡Chocaste con una pelota de playa!"}); // Barselona
  Object.assign(ES, {"Melon şapka": "Bombín", "Altın monokl": "Monóculo dorado", "Matador şapkası": "Montera de torero", "Kırmızı gül": "Rosa roja", "İngiltere seti": "Conjunto Inglaterra", "İspanya seti": "Conjunto España", "Görev ödülleri +%8": "Recompensas de misión +8 %", "Kıl payı alanı %8 daha geniş": "Zona de roce un 8 % más amplia", "Balık yakalama şansı +%15": "Probabilidad de pez +15 %", "Kombo süresi +%5": "Tiempo de combo +5 %"}); // İngiltere ve İspanya setleri
  Object.assign(ES, {"Hamburg": "Hamburgo", "Tebrikler! Hamburg açıldı!": "¡Felicidades! ¡Hamburgo está abierta!", "Hamburg'u baştan sona uçtun!": "¡Has volado por toda Hamburgo!", "Barselona'yı bitirince açılır": "Se abre al terminar Barcelona", "Noel pazarı": "Mercado de Navidad", "Atlıkarıncanın atsız yanından geç": "Pasa por el lado del carrusel sin caballos", "Guguklu orman": "Bosque del cucú", "Sarkacın ayrıldığı yandan geç": "Pasa por el lado que deja el péndulo", "Liman vinçleri": "Grúas del puerto", "Vincin boşalttığı yerden geç": "Pasa por donde la grúa deja hueco", "Dev ördekler": "Patos gigantes", "Eksik ördeğin yerinden geç": "Pasa por el hueco entre los patos", "Atlıkarıncaya çarptın!": "¡Chocaste con el carrusel!", "Fındıkkırana çarptın!": "¡Chocaste con un cascanueces!", "Sarkaca çarptın!": "¡Chocaste con un péndulo!", "Dev mantara çarptın!": "¡Chocaste con una seta gigante!", "Konteynere çarptın!": "¡Chocaste con un contenedor!", "Dev ördeğe çarptın!": "¡Chocaste con un pato gigante!"}); // Hamburg
  Object.assign(ES, {"Tüylü avcı şapkası": "Sombrero con pluma", "Kurabiye kalp": "Corazón de jengibre", "Almanya seti": "Conjunto Alemania"}); // Almanya seti
  Object.assign(ES, {"Vezüv taşları": "Piedras del Vesubio", "Kızıl gölge kilitlenince kaç": "Esquiva cuando la sombra roja se fije", "Mavi Mağara": "Gruta Azul", "Kıvrılan yolu izle": "Sigue el canal sinuoso", "Lav taşına çarptın!": "¡Chocaste con una piedra de lava!", "Mağara duvarına çarptın!": "¡Chocaste con la pared de la cueva!"}); // Napoli yeni parçalar
  Object.assign(EN, {"Hesabımı sil": "Delete my account", "Gizlilik politikası": "Privacy policy", "Evet, sil": "Yes, delete", "Sıralamadaki kaydın, skorların ve oyuncu adın sunucudan silinir. Simitlerin, kostümlerin ve ilerlemen bu cihazda kalır. Geri alınamaz.": "Your leaderboard entry, scores and player name are deleted from the server. Your simits, costumes and progress stay on this device. This can't be undone.", "Silinemedi, biraz sonra yeniden dene.": "Couldn't delete, try again in a moment.", "Hesabın silindi.": "Your account has been deleted."});
  Object.assign(DE, {"Hesabımı sil": "Mein Konto löschen", "Gizlilik politikası": "Datenschutzerklärung", "Evet, sil": "Ja, löschen", "Sıralamadaki kaydın, skorların ve oyuncu adın sunucudan silinir. Simitlerin, kostümlerin ve ilerlemen bu cihazda kalır. Geri alınamaz.": "Dein Ranglisteneintrag, deine Punkte und dein Spielername werden vom Server gelöscht. Deine Simits, Kostüme und dein Fortschritt bleiben auf diesem Gerät. Das kann nicht rückgängig gemacht werden.", "Silinemedi, biraz sonra yeniden dene.": "Löschen fehlgeschlagen, versuch es gleich noch einmal.", "Hesabın silindi.": "Dein Konto wurde gelöscht."});
  Object.assign(ES, {"Hesabımı sil": "Eliminar mi cuenta", "Gizlilik politikası": "Política de privacidad", "Evet, sil": "Sí, eliminar", "Sıralamadaki kaydın, skorların ve oyuncu adın sunucudan silinir. Simitlerin, kostümlerin ve ilerlemen bu cihazda kalır. Geri alınamaz.": "Tu registro en la clasificación, tus puntuaciones y tu nombre de jugador se eliminan del servidor. Tus simits, disfraces y progreso se quedan en este dispositivo. No se puede deshacer.", "Silinemedi, biraz sonra yeniden dene.": "No se pudo eliminar, inténtalo de nuevo en un momento.", "Hesabın silindi.": "Tu cuenta se ha eliminado."});
  Object.assign(EN, {"Şikâyet et": "Report", "Engelle": "Block", "Uygunsuz bir ada dokun: şikâyet et ya da engelle.": "Tap an inappropriate name to report or block it.", "{n} engelli oyuncu · engelleri kaldır": "{n} blocked · unblock all", "Simit Martısı: oyuncu adı şikâyeti": "Simit Seagull: player name report", "Şikâyet edilen ad": "Reported name", "Ülke": "Country", "Sıra": "Rank", "Senin adın": "Your name", "Teşekkürler! E-posta açılmadıysa {m} adresine yaz.": "Thanks! If no e-mail opened, write to {m}."}); // sıralama: şikâyet et / engelle
  Object.assign(DE, {"Şikâyet et": "Melden", "Engelle": "Blockieren", "Uygunsuz bir ada dokun: şikâyet et ya da engelle.": "Tippe auf einen unangemessenen Namen, um ihn zu melden oder zu blockieren.", "{n} engelli oyuncu · engelleri kaldır": "{n} blockiert · alle freigeben", "Simit Martısı: oyuncu adı şikâyeti": "Simit-Möwe: Spielername melden", "Şikâyet edilen ad": "Gemeldeter Name", "Ülke": "Land", "Sıra": "Platz", "Senin adın": "Dein Name", "Teşekkürler! E-posta açılmadıysa {m} adresine yaz.": "Danke! Falls keine E-Mail aufging, schreib an {m}."}); // sıralama: şikâyet et / engelle
  Object.assign(ES, {"Şikâyet et": "Denunciar", "Engelle": "Bloquear", "Uygunsuz bir ada dokun: şikâyet et ya da engelle.": "Toca un nombre inapropiado para denunciarlo o bloquearlo.", "{n} engelli oyuncu · engelleri kaldır": "{n} bloqueados · desbloquear todo", "Simit Martısı: oyuncu adı şikâyeti": "Gaviota Simit: denuncia de nombre", "Şikâyet edilen ad": "Nombre denunciado", "Ülke": "País", "Sıra": "Puesto", "Senin adın": "Tu nombre", "Teşekkürler! E-posta açılmadıysa {m} adresine yaz.": "¡Gracias! Si no se abrió el correo, escribe a {m}."}); // sıralama: şikâyet et / engelle
  Object.assign(EN, {"Aşçı seti": "Chef set", "Simitçi seti": "Simit seller set", "Sevgili seti": "Sweetheart set", "Korsan seti": "Pirate set", "Balıkçı seti": "Fisher set", "Setler": "Sets", "Sıradaki uçuşta": "Next flight", "Açlık %30 yavaş bastırır": "Hunger sets in 30% slower", "Görev ödülleri +%20": "Mission rewards +20%", "Kombo süresi +%15": "Combo timer +15%", "Balık yakalama şansı +%40": "Fish catch chance +40%"});
  Object.assign(DE, {"Aşçı seti": "Koch-Set", "Simitçi seti": "Simitverkäufer-Set", "Sevgili seti": "Liebes-Set", "Korsan seti": "Piraten-Set", "Balıkçı seti": "Fischer-Set", "Setler": "Sets", "Sıradaki uçuşta": "Nächster Flug", "Açlık %30 yavaş bastırır": "Hunger kommt 30% langsamer", "Görev ödülleri +%20": "Missionsbelohnungen +20 %", "Kombo süresi +%15": "Combo-Zeit +15 %", "Balık yakalama şansı +%40": "Fangchance für Fische +40 %"});
  Object.assign(ES, {"Aşçı seti": "Conjunto de chef", "Simitçi seti": "Conjunto de vendedor de simit", "Sevgili seti": "Conjunto de enamorados", "Korsan seti": "Conjunto pirata", "Balıkçı seti": "Conjunto de pescador", "Setler": "Conjuntos", "Sıradaki uçuşta": "Próximo vuelo", "Açlık %30 yavaş bastırır": "El hambre llega un 30% más lento", "Görev ödülleri +%20": "Premios de misión +20 %", "Kombo süresi +%15": "Tiempo de combo +15 %", "Balık yakalama şansı +%40": "Probabilidad de pescar +40 %"});
  Object.assign(EN, {"Üç parçayı birlikte giy, bonusu kazan!": "Wear all three pieces together to get the bonus!"});
  Object.assign(EN, {"Türkiye": "Türkiye", "Bu ülkedeki bütün şehirleri baştan sona uç": "Fly every city in this country from start to finish"}); // ülke rozetleri
  Object.assign(DE, {"Türkiye": "Türkei", "Bu ülkedeki bütün şehirleri baştan sona uç": "Fliege jede Stadt dieses Landes von Anfang bis Ende"}); // ülke rozetleri
  Object.assign(ES, {"Türkiye": "Turquía", "Bu ülkedeki bütün şehirleri baştan sona uç": "Vuela todas las ciudades de este país de principio a fin"}); // ülke rozetleri
  Object.assign(EN, {"Arkadaşını davet et": "Invite a friend", "Arkadaşın 500 m uçunca sen 1000 simit ve 2 balık, o 500 simit kazanır.": "When your friend flies 500 m, you get 1000 simits and 2 fish, they get 500 simits.", "Davet et": "Invite", "Davet kodun var mı?": "Got an invite code?", "Kullan": "Use", "Davet kodum: {c} · 500 m uç, 500 simit kazan!": "My invite code: {c} · fly 500 m, win 500 simits!", "Kod kullanıldı! Ödülün geliyor.": "Code used! Your reward is on its way.", "Kod kaydedildi. Bir uçuşta 500 m uçunca ikiniz de ödülü alırsınız.": "Code saved. Fly 500 m in one flight and you both get the reward.", "Böyle bir kod yok. Harfleri kontrol et.": "No such code. Check the letters.", "Kendi kodunu kullanamazsın.": "You can't use your own code.", "Zaten bir davet kodu kullandın.": "You already used an invite code.", "Davet kodu yalnız yeni oyuncular için.": "Invite codes are for new players only.", "Davetinle katılan: {n}": "Joined with your invite: {n}", "İnternete bağlanınca kodun burada görünür.": "Your code shows up here once you are online.", "Arkadaşının davetiyle katıldın. Hoş geldin!": "You joined with a friend's invite. Welcome!", "{a} senin davetinle katıldı!": "{a} joined with your invite!", "Davet ödülü": "Invite reward"}); // davet
  Object.assign(EN, {"Yılbaşı şapkası": "Holiday hat", "Yılbaşı hediyeleri": "Holiday gifts", "Uçarken hediye kutularını topla: günde {a}, toplam {b}": "Collect gift boxes in flight: {a} a day, {b} in total", "Yarın {n} yeni hediye": "{n} new gifts tomorrow"}); // holiday gifts
  Object.assign(DE, {"Arkadaşını davet et": "Freund einladen", "Arkadaşın 500 m uçunca sen 1000 simit ve 2 balık, o 500 simit kazanır.": "Fliegt dein Freund 500 m, bekommst du 1000 Simits und 2 Fische, er bekommt 500 Simits.", "Davet et": "Einladen", "Davet kodun var mı?": "Hast du einen Einladungscode?", "Kullan": "Einlösen", "Davet kodum: {c} · 500 m uç, 500 simit kazan!": "Mein Einladungscode: {c} · flieg 500 m und gewinn 500 Simits!", "Kod kullanıldı! Ödülün geliyor.": "Code eingelöst! Deine Belohnung kommt.", "Kod kaydedildi. Bir uçuşta 500 m uçunca ikiniz de ödülü alırsınız.": "Code gespeichert. Fliegt 500 m in einem Flug, dann bekommt ihr beide die Belohnung.", "Böyle bir kod yok. Harfleri kontrol et.": "Diesen Code gibt es nicht. Prüf die Buchstaben.", "Kendi kodunu kullanamazsın.": "Deinen eigenen Code kannst du nicht nutzen.", "Zaten bir davet kodu kullandın.": "Du hast schon einen Einladungscode genutzt.", "Davet kodu yalnız yeni oyuncular için.": "Einladungscodes gibt es nur für neue Spieler.", "Davetinle katılan: {n}": "Über deine Einladung dabei: {n}", "İnternete bağlanınca kodun burada görünür.": "Sobald du online bist, erscheint hier dein Code.", "Arkadaşının davetiyle katıldın. Hoş geldin!": "Du bist über die Einladung eines Freundes dabei. Willkommen!", "{a} senin davetinle katıldı!": "{a} ist über deine Einladung dabei!", "Davet ödülü": "Einladungsbelohnung"}); // davet
  Object.assign(ES, {"Arkadaşını davet et": "Invita a un amigo", "Arkadaşın 500 m uçunca sen 1000 simit ve 2 balık, o 500 simit kazanır.": "Cuando tu amigo vuele 500 m, tú ganas 1000 simits y 2 peces, y él 500 simits.", "Davet et": "Invitar", "Davet kodun var mı?": "¿Tienes un código de invitación?", "Kullan": "Usar", "Davet kodum: {c} · 500 m uç, 500 simit kazan!": "Mi código de invitación: {c} · ¡vuela 500 m y gana 500 simits!", "Kod kullanıldı! Ödülün geliyor.": "¡Código usado! Tu premio está en camino.", "Kod kaydedildi. Bir uçuşta 500 m uçunca ikiniz de ödülü alırsınız.": "Código guardado. Vuela 500 m en un vuelo y los dos recibís el premio.", "Böyle bir kod yok. Harfleri kontrol et.": "Ese código no existe. Revisa las letras.", "Kendi kodunu kullanamazsın.": "No puedes usar tu propio código.", "Zaten bir davet kodu kullandın.": "Ya usaste un código de invitación.", "Davet kodu yalnız yeni oyuncular için.": "Los códigos de invitación son solo para jugadores nuevos.", "Davetinle katılan: {n}": "Se unieron con tu invitación: {n}", "İnternete bağlanınca kodun burada görünür.": "Tu código aparecerá aquí cuando tengas conexión.", "Arkadaşının davetiyle katıldın. Hoş geldin!": "Te uniste con la invitación de un amigo. ¡Bienvenido!", "{a} senin davetinle katıldı!": "¡{a} se unió con tu invitación!", "Davet ödülü": "Premio por invitar"}); // davet
  Object.assign(DE, {"Üç parçayı birlikte giy, bonusu kazan!": "Trag alle drei Teile zusammen und hol dir den Bonus!"});
  Object.assign(DE, {"Yılbaşı şapkası": "Weihnachtsmütze", "Yılbaşı hediyeleri": "Festtagsgeschenke", "Uçarken hediye kutularını topla: günde {a}, toplam {b}": "Sammle im Flug Geschenke: {a} am Tag, {b} insgesamt", "Yarın {n} yeni hediye": "Morgen {n} neue Geschenke"}); // holiday gifts
  Object.assign(ES, {"Üç parçayı birlikte giy, bonusu kazan!": "¡Lleva las tres piezas juntas y consigue el bono!"});
  Object.assign(ES, {"Yılbaşı şapkası": "Gorro navideño", "Yılbaşı hediyeleri": "Regalos navideños", "Uçarken hediye kutularını topla: günde {a}, toplam {b}": "Recoge regalos en vuelo: {a} al día, {b} en total", "Yarın {n} yeni hediye": "Mañana, {n} regalos nuevos"}); // holiday gifts
  var TABLES = { en: EN, de: DE, es: ES };
  // dil menüsünde kendi adıyla görünür; sırası menünün sırası
  var NAMES = { en: 'English', tr: 'Türkçe', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', pl: 'Polski', ro: 'Română',
    az: 'Azərbaycanca', id: 'Bahasa Indonesia', vi: 'Tiếng Việt', el: 'Ελληνικά', ru: 'Русский', uk: 'Українська', hi: 'हिन्दी', ja: '日本語', ko: '한국어', zh: '中文' };
  var EXTRA = ['fr', 'it', 'pt', 'nl', 'pl', 'ro', 'az', 'id', 'vi', 'el', 'ru', 'uk', 'hi', 'ja', 'ko', 'zh'];
  var TITLES = { en: 'Simit Seagull', de: 'Simit-Möwe', es: 'Gaviota Simit' };
  var LOCALES = { tr: 'tr-TR', en: 'en-US', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', pt: 'pt-BR', nl: 'nl-NL', pl: 'pl-PL', ro: 'ro-RO', az: 'az-AZ', id: 'id-ID', vi: 'vi-VN', el: 'el-GR', ru: 'ru-RU', uk: 'uk-UA', hi: 'hi-IN', ja: 'ja-JP', ko: 'ko-KR', zh: 'zh-CN' };
  var known = function (c) { return c === 'tr' || !!TABLES[c] || EXTRA.indexOf(c) >= 0; };
  var KEY = 'simit-martisi-settings';
  var lang = 'en';
  try { var l = ((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase(); if (known(l)) lang = l; } catch (e) {}
  try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); if (s && known(s.lang)) lang = s.lang; } catch (e) {}

  // ek dil: tablosu ayrı dosyada; parser'a eşzamanlı eklenir, modül olan main.js ondan sonra çalışır
  window.I18N_ADD = function (code, table) { TABLES[code] = Object.assign(TABLES[code] || {}, table); if (table.__title) TITLES[code] = table.__title; };
  if (EXTRA.indexOf(lang) >= 0 && !TABLES[lang]) document.write('<script src="js/lang/' + lang + '.js"><\/script>');
  function t(s) { var T = TABLES[lang]; return T && Object.prototype.hasOwnProperty.call(T, s) ? T[s] : s; }

  // sabit HTML metinleri bir kez, sayfa açılırken çevrilir
  var translated = false;
  function translateDom() {
    if (translated) return; translated = true;
    document.documentElement.lang = lang;
    if (lang === 'tr') return;
    document.title = TITLES[lang] || TITLES.en;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n; while ((n = walker.nextNode())) { var s = n.nodeValue.trim(); if (s && t(s) !== s) n.nodeValue = n.nodeValue.replace(s, t(s)); }
    document.querySelectorAll('[aria-label]').forEach(function (el) { var a = el.getAttribute('aria-label'); if (t(a) !== a) el.setAttribute('aria-label', t(a)); });
  }

  window.I18N = { get lang() { return lang; }, get locale() { return LOCALES[lang] || 'en-US'; }, langs: Object.keys(NAMES), names: NAMES, t: t, translateDom: translateDom };
})();
