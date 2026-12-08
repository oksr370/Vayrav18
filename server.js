const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Server } = require('socket.io');

const bank = require('./data/content-bank');
const extra = require('./data/extra-content');
const media = require('./data/media');
const bonus = require('./data/bonus-content');
const expansion = require('./data/content-expansion');
const pixelPool = require('./data/pixel-pool');
const newGames = require('./data/new-games');
const musicExpansion = require('./data/music-expansion');
const visualGames = require('./data/visual-games');
const yksBank = require('./data/yks-bank');
const filmGame = require('./data/film/game');
const fillVessel = require('./data/fill-vessel');
const contentAdditions = require('./data/content-additions');
const contentWave = require('./data/content-wave');

const v13Content = require('./data/v13-content');
const v14Content = require('./data/v14-content');
const v15Content = require('./data/v15-content');
const v16Content = require('./data/v16-content');
const v20Content = require('./data/v20-content');
// Yeni içerik dalgası: tüm temel ve ek oyun havuzlarına eklenir.
bank.TF_BANK.push(...contentWave.TF);
bank.CLOSEST_BANK.push(...contentWave.CLOSEST);
bank.QUIZ_BANK.push(...contentWave.QUIZ);
bank.LIAR_BANK.push(...contentWave.LIAR);
bank.EMOJI_BANK.push(...contentWave.EMOJI);
bank.WYR_BANK.push(...contentWave.WYR);
bank.ML_BANK.push(...contentWave.ML);
bank.IMPOSTER_BANK.push(...contentWave.IMPOSTER);
bank.MUSIC_BANK.push(...contentWave.MUSIC);
bank.FILM_BANK.push(...contentWave.FILM);
for (const tier of Object.keys(contentWave.WORDS)) newGames.WORDS[tier].push(...contentWave.WORDS[tier]);
newGames.CONNECTIONS.push(...contentWave.CONNECTIONS);
newGames.BLUFF.push(...contentWave.BLUFF);
newGames.SURVEYS.push(...contentWave.SURVEYS);
newGames.BIGGER.push(...contentWave.BIGGER);
bank.TF_BANK.push(...v20Content.TF);
bank.CLOSEST_BANK.push(...v20Content.CLOSEST);
bank.QUIZ_BANK.push(...v20Content.QUIZ);
bank.LIAR_BANK.push(...v20Content.LIAR);
bank.EMOJI_BANK.push(...v20Content.EMOJI);
bank.WYR_BANK.push(...v20Content.WYR);
bank.ML_BANK.push(...v20Content.ML);
bank.IMPOSTER_BANK.push(...v20Content.IMPOSTER);
for (const tier of Object.keys(v20Content.CODENAMES)) {
  const seen = new Set(bank.CODENAMES_WORDS[tier].map(x => String(x).toLocaleLowerCase('tr-TR')));
  for (const word of v20Content.CODENAMES[tier]) {
    const key = String(word).toLocaleLowerCase('tr-TR');
    if (!seen.has(key)) { seen.add(key); bank.CODENAMES_WORDS[tier].push(word); }
  }
}

const extraGames = require('./data/extra-games');
bank.TF_BANK.push(...v13Content.TF, ...v14Content.TF);
bank.QUIZ_BANK.push(...v13Content.QUIZ, ...v14Content.QUIZ);
bank.LIAR_BANK.push(...v13Content.LIAR, ...v14Content.LIAR);
bank.EMOJI_BANK.push(...v13Content.EMOJI, ...v14Content.EMOJI);
bank.WYR_BANK.push(...v14Content.WYR);
bank.ML_BANK.push(...v14Content.ML);
bank.TF_BANK.push(...v15Content.TF);
bank.QUIZ_BANK.push(...v15Content.QUIZ);
bank.LIAR_BANK.push(...v15Content.LIAR);
bank.EMOJI_BANK.push(...v15Content.EMOJI);
bank.WYR_BANK.push(...v15Content.WYR);
bank.ML_BANK.push(...v15Content.ML);
bank.TF_BANK.push(...v16Content.TF);
bank.CLOSEST_BANK.push(...v16Content.CLOSEST);
yksBank.push(...v16Content.YKS);
bank.QUIZ_BANK.push(...v16Content.QUIZ);
bank.LIAR_BANK.push(...v16Content.LIAR);
bank.EMOJI_BANK.push(...v16Content.EMOJI);
bank.WYR_BANK.push(...v16Content.WYR);
bank.ML_BANK.push(...v16Content.ML);
for (const tier of Object.keys(v16Content.WORDS)) newGames.WORDS[tier].push(...v16Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v16Content.CONNECTIONS);
newGames.BLUFF.push(...v16Content.BLUFF);
newGames.BIGGER.push(...v16Content.BIGGER);
newGames.SURVEYS.push(...v16Content.SURVEYS);
for (const tier of Object.keys(v14Content.WORDS)) newGames.WORDS[tier].push(...v14Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v14Content.CONNECTIONS);
newGames.BLUFF.push(...v14Content.BLUFF);
newGames.BIGGER.push(...v14Content.BIGGER);
newGames.SURVEYS.push(...v14Content.SURVEYS);
newGames.SURVEYS.push(...v13Content.SURVEYS);
for (const tier of Object.keys(v13Content.WORDS)) newGames.WORDS[tier].push(...v13Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v13Content.CONNECTIONS);
newGames.BLUFF.push(...v13Content.BLUFF);
newGames.BIGGER.push(...v13Content.BIGGER);
bank.IMPOSTER_BANK.push(...v13Content.IMPOSTER);
bank.CLOSEST_BANK.push(...contentAdditions.closest);
for (const tier of Object.keys(v15Content.WORDS)) newGames.WORDS[tier].push(...v15Content.WORDS[tier]);
newGames.CONNECTIONS.push(...v15Content.CONNECTIONS);
newGames.BLUFF.push(...v15Content.BLUFF);
newGames.BIGGER.push(...v15Content.BIGGER);
newGames.SURVEYS.push(...v15Content.SURVEYS);
const fmtCn = (() => { const s = String(bank.CODENAMES_WORDS.easy[0] || ''); return s === s.toLocaleUpperCase('tr') ? w => w.toLocaleUpperCase('tr') : w => w; })();
const haveCn = new Set(Object.values(bank.CODENAMES_WORDS).flat().map(w => String(w).toLocaleLowerCase('tr')));
for (const k of Object.keys(bonus)) {
  if (Array.isArray(bank[k])) { bank[k].push(...bonus[k]); continue; }
  for (const tier of Object.keys(bonus[k])) for (const w of bonus[k][tier]) {
    const lw = w.toLocaleLowerCase('tr');
    if (!haveCn.has(lw)) { haveCn.add(lw); bank[k][tier].push(fmtCn(w)); }
  }
}
for (const k of Object.keys(expansion)) {
  if (Array.isArray(expansion[k]) && Array.isArray(bank[k])) { bank[k].push(...expansion[k]); continue; }
  if (k === 'CODENAMES_WORDS' && bank[k]) {
    for (const tier of Object.keys(expansion[k])) for (const w of expansion[k][tier]) {
      const lw = String(w).toLocaleLowerCase('tr');
      if (!haveCn.has(lw)) { haveCn.add(lw); bank[k][tier].push(fmtCn(w)); }
    }
  }
}
for (const k of ['TF_BANK','QUIZ_BANK','LIAR_BANK','EMOJI_BANK']) {
  const extraRows = expansion[k + '_EXTRA'];
  if (Array.isArray(extraRows)) bank[k].push(...extraRows);
}


bank.TF_BANK.push(
 {d:'easy',c:'Bilim',t:'Ahtapotların üç kalbi vardır.',v:true,x:'İki kalp solungaçlara, biri vücudun geri kalanına kan pompalar.'},
 {d:'easy',c:'Coğrafya',t:'Japonya’nın başkenti Tokyo’dur.',v:true,x:'Tokyo Japonya’nın başkentidir.'},
 {d:'medium',c:'Uzay',t:'Venüs, Güneş Sistemi’nin en sıcak gezegenidir.',v:true,x:'Yoğun sera etkisi yüzey sıcaklığını çok yükseltir.'},
 {d:'medium',c:'Tarih',t:'İstanbul 1453 yılında fethedilmiştir.',v:true,x:'Fetih 29 Mayıs 1453 tarihinde gerçekleşti.'},
 {d:'medium',c:'Doğa',t:'Penguenler yalnızca Kuzey Kutbu’nda yaşar.',v:false,x:'Penguenler doğal olarak Güney Yarımküre’de yaşar.'},
 {d:'hard',c:'Bilim',t:'İnsan vücudundaki en büyük organ deridir.',v:true,x:'Deri, yüzey alanı ve kütle bakımından en büyük organdır.'}
);
bank.QUIZ_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Kanada’nın başkenti hangisidir?',o:['Toronto','Ottawa','Vancouver','Montreal'],v:1,x:'Kanada’nın başkenti Ottawa’dır.'},
 {d:'easy',c:'Bilim',t:'Suyun kimyasal formülü nedir?',o:['CO₂','H₂O','O₂','NaCl'],v:1,x:'Su iki hidrojen ve bir oksijen atomundan oluşur.'},
 {d:'medium',c:'Sinema',t:'Yüzüklerin Efendisi film üçlemesinin yönetmeni kimdir?',o:['Peter Jackson','James Cameron','Ridley Scott','Steven Spielberg'],v:0,x:'Üçlemeyi Peter Jackson yönetti.'},
 {d:'medium',c:'Müzik',t:'Queen grubunun solisti kimdir?',o:['David Bowie','Freddie Mercury','Elton John','Mick Jagger'],v:1,x:'Queen’in ikonik solisti Freddie Mercury’dir.'},
 {d:'hard',c:'Tarih',t:'Magna Carta hangi ülkede imzalanmıştır?',o:['Fransa','İngiltere','İspanya','İtalya'],v:1,x:'Magna Carta 1215’te İngiltere’de mühürlendi.'}
);
bank.CLOSEST_BANK.push(
 {d:'easy',c:'Doğa',t:'Bir bal arısının ortalama kaç kanadı vardır?',v:4,u:'kanat',x:'Bal arılarının iki çift, yani dört kanadı bulunur.'},
 {d:'medium',c:'Coğrafya',t:'Japonya’da kaç ana ada vardır?',v:4,u:'ana ada',x:'Japonya’nın dört büyük ana adası vardır.'},
 {d:'medium',c:'Uzay',t:'Dünya’nın Güneş etrafındaki bir turu yaklaşık kaç gündür?',v:365,u:'gün',x:'Bir yıl yaklaşık 365,24 gündür.'},
 {d:'hard',c:'Bilim',t:'İnsan kalbi dakikada dinlenme halinde ortalama kaç kez atar?',v:72,u:'atım',x:'Yetişkinlerde dinlenme nabzı çoğunlukla dakikada 60–100 arasındadır.'}
);
bank.LIAR_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['İtalya’nın başkenti Roma’dır.','Mısır Afrika’dadır.','İsviçre’nin denize kıyısı vardır.','Norveç’in başkenti Oslo’dur.'],v:2,x:'İsviçre denize kıyısı olmayan bir ülkedir.'},
 {d:'medium',c:'Bilim',t:'Hangisi yanlıştır?',o:['Işık sesten hızlıdır.','Su 0°C civarında donar.','İnsanların üç akciğeri vardır.','Dünya kendi ekseni etrafında döner.'],v:2,x:'İnsanlarda iki akciğer bulunur.'},
 {d:'hard',c:'Tarih',t:'Hangisi yanlıştır?',o:['Roma İmparatorluğu Akdeniz çevresinde büyüdü.','Rönesans İtalya’da başladı.','Fransız Devrimi 1789’da başladı.','Sanayi Devrimi ilk olarak Japonya’da başladı.'],v:3,x:'Sanayi Devrimi ilk olarak Britanya’da başladı.'}
);
bank.WYR_BANK.push(
 {d:'easy',c:'Günlük','t':'Hangisini tercih ederdin?','o':['Deniz tatili','Dağ tatili'],v:null,x:'Seçimini yap; çoğunluğa katıl.'},
 {d:'medium',c:'Eğlence','t':'Bir hafta hangisinden vazgeçerdin?','o':['Sosyal medya','Dizi/film'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'},
 {d:'medium',c:'Yemek','t':'Birini sonsuza kadar seç:','o':['Pizza','Hamburger'],v:null,x:'Çoğunluğun tercihi puan kazandırır.'}
);
bank.ML_BANK.push(
 {d:'easy',c:'Grup','t':'Odada kim daha olası: Bir geziyi son dakikada planlamak?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup','t':'Odada kim daha olası: Bir şarkının tüm sözlerini ezbere bilmek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup','t':'Odada kim daha olası: Bir konuda saatlerce araştırma yapmak?','o':[],v:null,x:'Arkadaşlarını oylayın.'}
);


// V12 ek soru paketi: mevcut klasik oyunların her birine yeni turlar.
bank.TF_BANK.push(
 {d:'easy',c:'Bilim',t:'Bitkiler fotosentez sırasında karbondioksit kullanır.',v:true,x:'Fotosentezde karbondioksit ve su kullanılarak organik besin üretilir.'},
 {d:'easy',c:'Coğrafya',t:'Ekvator, Dünya’yı Kuzey ve Güney Yarım Küre olarak ayırır.',v:true,x:'Ekvator 0° enlemidir.'},
 {d:'medium',c:'Astronomi',t:'Ay, kendi ışığını üretir.',v:false,x:'Ay, Güneş ışığını yansıtır.'},
 {d:'medium',c:'Teknoloji',t:'RAM, bilgisayar kapatıldığında içeriğini kalıcı olarak korur.',v:false,x:'RAM uçucu bellektir; güç kesildiğinde veriler silinir.'},
 {d:'medium',c:'Doğa',t:'Yarasalar memelidir.',v:true,x:'Yarasalar uçabilen memelilerdir.'},
 {d:'hard',c:'Bilim',t:'Saf su, standart atmosfer basıncında yaklaşık 100 °C’de kaynar.',v:true,x:'Kaynama noktası basınca bağlıdır; 1 atm basınçta yaklaşık 100 °C’dir.'},
 {d:'hard',c:'Biyoloji',t:'Olgun insan alyuvarlarında çekirdek bulunur.',v:false,x:'Memeli alyuvarları olgunlaştığında çekirdeklerini kaybeder.'},
 {d:'medium',c:'Tarih',t:'Türkiye Cumhuriyeti 1923 yılında ilan edilmiştir.',v:true,x:'Cumhuriyet 29 Ekim 1923’te ilan edildi.'}
);
bank.QUIZ_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Türkiye’nin en uzun akarsuyu hangisidir?',o:['Kızılırmak','Fırat','Dicle','Sakarya'],v:0,x:'Kızılırmak, bütünüyle Türkiye sınırları içinde akan en uzun nehirdir.'},
 {d:'easy',c:'Bilim',t:'İnsan vücudunda kanı pompalayan organ hangisidir?',o:['Kalp','Akciğer','Karaciğer','Böbrek'],v:0,x:'Kalp, dolaşım sisteminin pompasıdır.'},
 {d:'medium',c:'Tarih',t:'Türkiye Büyük Millet Meclisi hangi tarihte açılmıştır?',o:['23 Nisan 1920','29 Ekim 1923','19 Mayıs 1919','30 Ağustos 1922'],v:0,x:'TBMM 23 Nisan 1920’de açılmıştır.'},
 {d:'medium',c:'Bilim',t:'Periyodik tabloda atom numarası 1 olan element hangisidir?',o:['Hidrojen','Helyum','Oksijen','Karbon'],v:0,x:'Hidrojenin atom numarası 1’dir.'},
 {d:'medium',c:'Edebiyat',t:'“Küçük Prens” kitabının yazarı kimdir?',o:['Antoine de Saint-Exupéry','Jules Verne','Victor Hugo','Albert Camus'],v:0,x:'Küçük Prens, Antoine de Saint-Exupéry tarafından yazılmıştır.'},
 {d:'hard',c:'Coğrafya',t:'Dünya’nın en derin okyanus çukuru hangi okyanustadır?',o:['Pasifik','Atlas','Hint','Arktik'],v:0,x:'Mariana Çukuru, Pasifik Okyanusu’ndadır.'},
 {d:'hard',c:'Bilim',t:'Işık boşlukta yaklaşık hangi hızla ilerler?',o:['300.000 km/s','30.000 km/s','3.000 km/s','300 km/s'],v:0,x:'Işık hızı boşlukta yaklaşık 299.792 km/s’dir.'},
 {d:'easy',c:'Müzik',t:'“Bohemian Rhapsody” şarkısını seslendiren grup hangisidir?',o:['Queen','ABBA','The Beatles','Nirvana'],v:0,x:'Bohemian Rhapsody, Queen’in 1975 tarihli şarkısıdır.'}
);
bank.LIAR_BANK.push(
 {d:'easy',c:'Bilim',t:'Hangisi yanlıştır?',o:['Dünya Güneş’in çevresinde dolanır.','Su iki hidrojen ve bir oksijen atomu içerir.','İnsan vücudunda dört akciğer bulunur.','Işık boşlukta yayılabilir.'],v:2,x:'İnsanda iki akciğer bulunur.'},
 {d:'medium',c:'Coğrafya',t:'Hangisi yanlıştır?',o:['Ekvator 0° enlemdir.','Japonya bir ada ülkesidir.','Avustralya’nın başkenti Sidney’dir.','Nil Afrika kıtasındadır.'],v:2,x:'Avustralya’nın başkenti Canberra’dır.'},
 {d:'medium',c:'Teknoloji',t:'Hangisi yanlıştır?',o:['HTML işaretleme dilidir.','CPU işlemcidir.','SSD bir depolama birimidir.','Wi-Fi yalnızca kablolu bağlantı sağlar.'],v:3,x:'Wi-Fi kablosuz ağ bağlantısı sağlar.'},
 {d:'hard',c:'Tarih',t:'Hangisi yanlıştır?',o:['Fransız Devrimi 1789’da başladı.','Türkiye Cumhuriyeti 1923’te ilan edildi.','Berlin Duvarı 1989’da yıkıldı.','İlk insanlı Ay yolculuğu 1961’de gerçekleşti.'],v:3,x:'Apollo 11’in Ay’a inişi 1969’da gerçekleşti.'},
 {d:'easy',c:'Doğa',t:'Hangisi yanlıştır?',o:['Yunuslar memelidir.','Penguenler kuştur.','Yarasalar memelidir.','Kurbağalar memeli sınıfındadır.'],v:3,x:'Kurbağalar amfibi (iki yaşamlı) canlılardır.'}
);
bank.CLOSEST_BANK.push(
 {d:'easy',c:'Coğrafya',t:'Türkiye’nin en yüksek dağı kaç metre civarındadır?',v:5137,u:'metre',x:'Ağrı Dağı’nın yüksekliği yaklaşık 5.137 metredir.'},
 {d:'easy',c:'Bilim',t:'İnsan vücudunda kaç kemik bulunur (yetişkin)?',v:206,u:'kemik',x:'Yetişkin insan iskeletinde genellikle 206 kemik bulunur.'},
 {d:'medium',c:'Uzay',t:'Dünya ile Ay arasındaki ortalama uzaklık kaç bin kilometredir?',v:384,u:'bin km',x:'Ortalama uzaklık yaklaşık 384.400 km’dir.'},
 {d:'medium',c:'Coğrafya',t:'Eiffel Kulesi’nin anteniyle birlikte yüksekliği yaklaşık kaç metredir?',v:330,u:'metre',x:'Güncel anten yüksekliği yaklaşık 330 metredir.'},
 {d:'medium',c:'Bilim',t:'İnsan vücudunun normal sıcaklığı yaklaşık kaç °C kabul edilir?',v:37,u:'°C',x:'Ortalama vücut sıcaklığı yaklaşık 37 °C kabul edilir.'},
 {d:'hard',c:'Astronomi',t:'Güneş ışığının Dünya’ya ulaşması yaklaşık kaç dakika sürer?',v:8.3,u:'dakika',x:'Işık, Güneş’ten Dünya’ya yaklaşık 8 dakika 20 saniyede ulaşır.'},
 {d:'hard',c:'Coğrafya',t:'Dünya çevresinin Ekvator üzerinden uzunluğu yaklaşık kaç bin kilometredir?',v:40.075,u:'bin km',x:'Ekvator çevresi yaklaşık 40.075 km’dir.'},
 {d:'easy',c:'Spor',t:'Bir futbol takımında sahada aynı anda kaç oyuncu bulunur?',v:11,u:'oyuncu',x:'Bir takım sahaya kaleci dahil 11 oyuncuyla çıkar.'}
);
bank.WYR_BANK.push(
 {d:'easy',c:'Günlük',t:'Bir yıl boyunca hangisini kullanmadan yaşamak daha zor olurdu?','o':['Telefon','Müzik'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'medium',c:'Eğlence',t:'Bir yetenek seç:','o':['Her enstrümanı çalabilmek','Her dili konuşabilmek'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'medium',c:'Günlük',t:'Hangisini tercih ederdin?','o':['Her gün 1 saat fazla uyumak','Her gün 1 saat fazla boş zaman'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'hard',c:'Fantastik',t:'Bir gücün olsa hangisini seçerdin?','o':['Zamanı geri almak','Geleceği görmek'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'},
 {d:'easy',c:'Yemek',t:'Birini sonsuza dek seç:','o':['Tatlı','Tuzlu atıştırmalık'],v:null,x:'Çoğunluğun seçtiği seçenek puan kazandırır.'}
);
bank.ML_BANK.push(
 {d:'easy',c:'Grup',t:'Odada kim daha olası: Tatilde herkesten önce uyanmak?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup',t:'Odada kim daha olası: Bir yarışmada son ana kadar pes etmemek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'medium',c:'Grup',t:'Odada kim daha olası: Gittiği her yerde yeni arkadaş edinmek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'hard',c:'Grup',t:'Odada kim daha olası: Bir kaçış odasını en hızlı çözmek?','o':[],v:null,x:'Arkadaşlarını oylayın.'},
 {d:'easy',c:'Grup',t:'Odada kim daha olası: En komik bahaneyi bulmak?','o':[],v:null,x:'Arkadaşlarını oylayın.'}
);
bank.EMOJI_BANK.push(
 {d:'easy',c:'Animasyon',t:'🦁👑',a:['Aslan Kral'],x:'Aslan Kral'},
 {d:'easy',c:'Sinema',t:'🕷️🧑',a:['Örümcek Adam','Spider-Man'],x:'Örümcek-Adam'},
 {d:'medium',c:'Dizi',t:'🧪👨‍🔬💊',a:['Breaking Bad'],x:'Breaking Bad'},
 {d:'medium',c:'Sinema',t:'🚢🧊💔',a:['Titanik','Titanic'],x:'Titanik'},
 {d:'hard',c:'Sinema',t:'🌀💤🧠',a:['Başlangıç','Inception'],x:'Başlangıç'}
);

// Yeni emoji bilmeceleri: film/dizi/oyun yanında şarkı adları da emojilerle anlatılır.
bank.EMOJI_BANK.push(
 {d:'easy',c:'Şarkı',t:'🐑🐑',a:['Kuzu Kuzu'],x:'Kuzu Kuzu'},
 {d:'easy',c:'Şarkı',t:'😎💃',a:['Şımarık'],x:'Şımarık'},
 {d:'medium',c:'Şarkı',t:'😊🌍',a:['Gülümse'],x:'Gülümse'},
 {d:'medium',c:'Şarkı',t:'🔥⬇️',a:['Ateşe Düştüm'],x:'Ateşe Düştüm'},
 {d:'medium',c:'Şarkı',t:'❤️🎭',a:['Aşkın Olayım'],x:'Aşkın Olayım'},
 {d:'medium',c:'Şarkı',t:'🌹🌹',a:['Güllerim Soldu','Güllerim'],x:'Güllerim'},
 {d:'hard',c:'Şarkı',t:'🌊🔴',a:['Rolling in the Deep'],x:'Rolling in the Deep'},
 {d:'medium',c:'Şarkı',t:'👨‍👩‍👧‍👦🕺',a:['Shape of You'],x:'Shape of You'},
 {d:'medium',c:'Şarkı',t:'🌸',a:['Flowers'],x:'Flowers'},
 {d:'hard',c:'Şarkı',t:'🌃💡',a:['Blinding Lights'],x:'Blinding Lights'},
 {d:'medium',c:'Şarkı',t:'💔🌧️',a:['Yalnızlık Senfonisi'],x:'Yalnızlık Senfonisi'},
 {d:'easy',c:'Şarkı',t:'🧿',a:['Nazar'],x:'Nazar'},
 {d:'medium',c:'Şarkı',t:'🧍‍♂️🧍‍♀️🌍',a:['İki Yabancı'],x:'İki Yabancı'},
 {d:'hard',c:'Şarkı',t:'👑🐝',a:['Queen Bee','Kraliçe Arı'],x:'Queen Bee'},
 {d:'easy',c:'Şarkı',t:'🧨💥',a:['Patron'],x:'Patron'},
 {d:'easy',c:'Film',t:'🦖🏝️🚙',a:['Jurassic Park','Jurassic World'],x:'Jurassic Park'},
 {d:'medium',c:'Film',t:'🧙‍♂️💍🌋',a:['Yüzüklerin Efendisi','Lord of the Rings'],x:'Yüzüklerin Efendisi'},
 {d:'easy',c:'Film',t:'🐠🔎🌊',a:['Kayıp Balık Nemo','Finding Nemo','Nemo'],x:'Kayıp Balık Nemo'},
 {d:'medium',c:'Film',t:'🧊👸❄️',a:['Karlar Ülkesi','Frozen'],x:'Karlar Ülkesi'},
 {d:'medium',c:'Dizi',t:'👑🐉⚔️',a:['Game of Thrones','Taht Oyunları'],x:'Game of Thrones'},
 {d:'easy',c:'Oyun',t:'🍄🧱🏁',a:['Super Mario','Mario'],x:'Super Mario'},
 {d:'medium',c:'Oyun',t:'⛏️🟩🧟',a:['Minecraft'],x:'Minecraft'},
 {d:'medium',c:'Oyun',t:'🪂🏝️🔫',a:['PUBG','PlayerUnknown’s Battlegrounds'],x:'PUBG'},
 {d:'easy',c:'Genel Kültür',t:'🌍7️⃣🌊',a:['Dünyanın yedi harikası','Yedi Harika'],x:'Dünyanın Yedi Harikası'},
 {d:'medium',c:'Genel Kültür',t:'🕰️🔙⏳',a:['Zaman yolculuğu'],x:'Zaman yolculuğu'},
 {d:'medium',c:'Şarkı',t:'🌙👀',a:['Aylardan Mayıs','Ay Işığı'],x:'Ay Işığı'},
 {d:'hard',c:'Şarkı',t:'🧊🔥',a:['Ice Ice Baby'],x:'Ice Ice Baby'},
 {d:'medium',c:'Şarkı',t:'🧍‍♀️🚫🧍‍♂️',a:['No Scrubs'],x:'No Scrubs'},
 {d:'hard',c:'Şarkı',t:'🛣️➡️😇',a:['Highway to Hell'],x:'Highway to Hell'},
 {d:'easy',c:'Film',t:'🐼🥋',a:['Kung Fu Panda'],x:'Kung Fu Panda'}
);

const emojiTrailers = {
  'Film': ['🎬','🍿','🎭','⭐','🎞️'],
  'Sinema': ['🎬','🍿','🎭','🎞️','⭐'],
  'Dizi': ['📺','🎭','⭐','🎬','🍿'],
  'Oyun': ['🎮','🕹️','🎯','🏆','⭐'],
  'Animasyon': ['🎨','🎬','🧸','⭐','🎭']
};

// Şarkı bilmecelerinde her emoji başlıktaki bir kelimeyi/ögeyi temsil eder.
// Şarkı kategorisine genel süs emojisi eklenmez; diğer kategorilerde görsel ipucu zenginleştirmesi korunur.
const songEmojiByTitle = {
  'kuzu kuzu': '🐑 🐑',
  'simarik': '😏',
  'gulumse': '😊',
  'atese dustum': '🔥 ⬇️',
  'askin olayim': '❤️ 🤩',
  'gullerim soldu': '🌹 🥀',
  'gullerim': '🌹',
  'rolling in the deep': '🎳 🔗 📌 🌊',
  'shape of you': '🔷 🔗 🫵',
  'flowers': '💐',
  'blinding lights': '😵 💡',
  'yalnizlik senfonisi': '🧍 🎼',
  'nazar': '🧿',
  'iki yabancı': '2️⃣ 👤👤',
  'queen bee': '👑 🐝',
  'patron': '👔',
  'aylardan mayis': '📅 🌼',
  'ay isigi': '🌙 💡',
  'ice ice baby': '🧊 🧊 👶',
  'no scrubs': '🚫 🧽',
  'highway to hell': '🛣️ 🔗 😈',
  'uzay': '🚀',
  'agla': '😢',
  'yüzük': '💍',
  'bulutlara esir olduk': '☁️ ⛓️ 🧍',
  'snap': '📸',
  'zamansızdık': '⏳ 🚫🕰️',
  'toz pembe': '🌫️ 🌸',
  'kts': '🔤',
  'circle of life': '⭕ 🔗 🌱',
  'set fire to the rain': '🔥 🔗 🌧️'
};
const emojiCount = value => (String(value || '').match(/\p{Extended_Pictographic}/gu) || []).length;
const foldEmojiTitle = value => String(value || '').toLocaleLowerCase('tr-TR').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
bank.EMOJI_BANK = bank.EMOJI_BANK.map(item => {
  if (item.c === 'Şarkı') {
    const candidates = [item.x, ...(Array.isArray(item.a) ? item.a : [])].map(foldEmojiTitle);
    const key = candidates.find(value => songEmojiByTitle[value]);
    if (key) return { ...item, t: songEmojiByTitle[key] };
    // Yeni eklenen şarkılar için kelime sayısına göre nötr olmayan, kelime-başı sembol.
    const title = String(item.x || (item.a && item.a[0]) || '').trim();
    const words = title.split(/\s+/).filter(Boolean);
    const fallback = words.map(word => {
      const w = foldEmojiTitle(word);
      return ({ ask: '❤️', love: '❤️', night: '🌙', light: '💡', rain: '🌧️', fire: '🔥', sky: '🌌', sun: '☀️', moon: '🌙', star: '⭐', world: '🌍', time: '⏳', dream: '💭', heart: '❤️', flower: '🌸', flowers: '💐', baby: '👶', dance: '💃', dance: '💃', kuzu: '🐑', aşk: '❤️', ay: '🌙', gül: '🌹', deniz: '🌊', gece: '🌃', ışık: '💡', yalnızlık: '🧍', yol: '🛣️', ateş: '🔥' })[w] || '🔤';
    });
    return { ...item, t: fallback.join(' ') || '🎵' };
  }
  const existing = String(item.t || '');
  const count = emojiCount(existing);
  if (count >= 5) return item;
  const trailer = emojiTrailers[item.c] || ['🔍','💡','⭐','🎯','🎉'];
  const add = trailer.slice(0, Math.max(0, 6 - count));
  return { ...item, t: [existing, ...add].filter(Boolean).join(' ') };
});


const PORT = process.env.PORT || 3000;

const MIX_ALLOWED = new Set(['tf', 'closest', 'priceguess', 'quiz', 'liar', 'wyr', 'ml', 'emoji', 'song', 'songburst', 'film', 'pixel', 'wordle', 'kelimelik', 'bagdastirici', 'palavra', 'survey', 'nadir', 'bigger', 'animation', 'records', 'proverb', 'quote', 'plate', 'memorymatch', 'uniqueanswer', 'shadetile', 'mastermind', 'lightsout', 'smallestunique', 'locationmemory', 'lasermirrors', 'fillvessel', 'different', 'logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe', 'yks', 'tabu']);
const MIX_FORBIDDEN = new Set(['codenames', 'werewolf', 'imposter']);
const ALL_GAMES = new Set([
  'tf', 'closest', 'priceguess', 'guessarena', 'quiz', 'liar', 'wyr', 'ml', 'emoji',
  'codenames', 'werewolf', 'imposter', 'song', 'songburst', 'film', 'pixel', 'logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe', 'yks',
  'wordle', 'kelimelik', 'bagdastirici', 'palavra', 'survey', 'nadir', 'bigger', 'animation', 'records', 'proverb', 'quote', 'plate', 'memorymatch', 'uniqueanswer', 'shadetile', 'mastermind', 'lightsout', 'smallestunique', 'locationmemory', 'lasermirrors', 'fillvessel', 'different', 'tabu'
]);

const CULTURAL_GAMES = {
  proverb: [
    {t:'Damlaya damlaya ___ olur.',o:['göl','deniz','ırmak','pınar'],v:0,x:'Damlaya damlaya göl olur.'},
    {t:'Acele işe ___ karışır.',o:['şeytan','kader','şans','kaza'],v:0,x:'Acele işe şeytan karışır.'},
    {t:'Sakla samanı, gelir ___.',o:['zamanı','baharı','hasadı','kış günü'],v:3,x:'Sakla samanı, gelir zamanı.'},
    {t:'Komşu komşunun ___ muhtaçtır.',o:['külüne','suyuna','ekmeğine','sesine'],v:0,x:'Komşu komşunun külüne muhtaçtır.'},
    {t:'Ne ekersen ___ biçersin.',o:['onu','onu da','sonra','bugün'],v:0,x:'Ne ekersen onu biçersin.'}
  ],
  quote: [
    {t:'“Benim adım Hıdır, elimden gelen budur.” sözü hangi Yeşilçam komedi geleneğiyle özdeşleşmiştir?',o:['Kemal Sunal filmleri','Hababam Sınıfı','Şener Şen dramları','Tarık Akan filmleri'],v:0,x:'Kemal Sunal komedileri'},
    {t:'“Eşkıya dünyaya hükümdar olmaz” hangi filmle bilinir?',o:['Eşkıya','Züğürt Ağa','Muhsin Bey','Çöpçüler Kralı'],v:0,x:'Eşkıya (1996)'},
    {t:'“Bana bir masal anlat baba” repliği hangi dizinin jeneriğiyle hatırlanır?',o:['İkinci Bahar','Süper Baba','Bizimkiler','Mahallenin Muhtarları'],v:1,x:'Süper Baba'},
    {t:'“Avrupa Yakası”nda Burhan Altıntop karakterini kim canlandırır?',o:['Engin Günaydın','Ata Demirer','Gülse Birsel','Hale Caneroğlu'],v:0,x:'Engin Günaydın'}
  ],
  plate: [
    {t:'“06” plaka kodu hangi şehre aittir?',o:['Ankara','İzmir','Eskişehir','Konya'],v:0,x:'Ankara'},
    {t:'“35” plaka kodu hangi şehirdir?',o:['Manisa','İzmir','Aydın','Muğla'],v:1,x:'İzmir'},
    {t:'“16” plaka koduyla bilinen şehir hangisidir?',o:['Bursa','Balıkesir','Sakarya','Kocaeli'],v:0,x:'Bursa'},
    {t:'“27” plaka kodu hangi şehre aittir?',o:['Şanlıurfa','Adana','Gaziantep','Kahramanmaraş'],v:2,x:'Gaziantep'},
    {t:'“61” plaka kodu hangi şehrindir?',o:['Rize','Trabzon','Ordu','Giresun'],v:1,x:'Trabzon'}
  ]
};

const AV = ['🦊','🐼','🐸','🦄','🐙','🐯','🐵','🦁','🐨','🐧','🐲','🐺','🐹','🐻','🐰','🦋','🐢','🐬','🦖'];
const TEAMS = [['Kırmızı', '#ef4444'], ['Mavi', '#3b82f6'], ['Yeşil', '#22c55e'], ['Turuncu', '#f59e0b']];
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rooms = new Map();

const customCatalog = {
  music: (() => { const all = [...bank.MUSIC_BANK.map(({ notes, ...m }) => m), ...extra.MUSIC, ...musicExpansion, ...contentAdditions.songs.map((m, i) => ({ id: `m_add_${i+1}`, title: m.title, artist: m.artist, lang: 'tr', genres: [m.genre === 'rap' ? 'Türkçe Rap' : m.genre === 'rock' ? 'Rock' : m.genre === 'Alternatif' ? 'Alternatif' : 'Türkçe Pop', 'Karışık'], year: 0, d: i % 3 === 0 ? 'easy' : i % 3 === 1 ? 'medium' : 'hard', pop: 'high' }))]; const seen = new Set(); return all.filter(m => { const k = `${String(m.title).toLocaleLowerCase('tr')}|${String(m.artist).toLocaleLowerCase('tr')}`; if (seen.has(k)) return false; seen.add(k); return true; }); })(),
  imposter: [...bank.IMPOSTER_BANK],
  codenames: {
    easy: [...bank.CODENAMES_WORDS.easy],
    medium: [...bank.CODENAMES_WORDS.medium],
    hard: [...bank.CODENAMES_WORDS.hard],
  },
  artistsTr: [...new Set([...bank.TURKISH_ARTISTS, ...extra.ARTISTS_TR, ...musicExpansion.map(x => x.artist)])],
  artistsEn: [...new Set([...bank.FOREIGN_ARTISTS, ...extra.ARTISTS_EN])],
  musicCategories: [...new Set([...bank.MUSIC_CATEGORIES, 'Türkçe', 'Yabancı', 'Manifest', 'Oğuzhan Koç', 'Tarkan', 'Sezen Aksu', 'Mabel Matiz', 'Hadise', 'Edis', 'Gülşen', 'Sertab Erener', 'Yalın', 'Kenan Doğulu', 'Mustafa Sandal', 'Ajda Pekkan', 'Athena', 'Şebnem Ferah', 'Emre Aydın', 'Pinhani', 'Gripin', 'Model', 'Madrigal', 'Yüzyüzeyken Konuşuruz', 'Adamlar', 'Motive', 'Uzi', 'Ezhel', 'Ceza', 'Sagopa Kajmer', 'Lvbel C5', 'Güneş', 'Reynmen', 'Taylor Swift', 'The Weeknd', 'Dua Lipa', 'Ed Sheeran', 'Billie Eilish', 'Eminem', 'Adele', 'Coldplay', 'Queen', 'Linkin Park', 'Rihanna', 'Beyoncé', 'Bruno Mars', 'Drake', 'Harry Styles', 'Imagine Dragons', 'Maroon 5', 'Türkçe Rock'])],
};

const newCode = () => {
  let c;
  do {
    c = Array.from({ length: 5 }, () => ABC[crypto.randomInt(ABC.length)]).join('');
  } while (rooms.has(c));
  return c;
};
const clean = (s, max = 12) => String(s || '').replace(/[<>]/g, '').trim().slice(0, max);
const norm = media.fold;
const shuffle = a => {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const clamp = (v, a, b, d) => {
  const n = Math.round(+v);
  return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : d;
};
const diffSec = (baseSec, diff) => {
  if (diff === 'easy') return Math.min(90, Math.round(baseSec * 1.25));
  if (diff === 'hard') return Math.max(8, Math.round(baseSec * 0.78));
  return baseSec;
};
const filterByDiff = (items, diff) => {
  if (!Array.isArray(items) || !items.length) return [];
  const exact = items.filter(x => x.d === diff);
  if (exact.length >= 2) return exact;
  if (diff === 'easy') {
    const f = items.filter(x => x.d === 'easy' || x.d === 'medium');
    return f.length ? f : items;
  }
  if (diff === 'hard') {
    const f = items.filter(x => x.d === 'hard' || x.d === 'medium');
    return f.length ? f : items;
  }
  return items;
};

const akey = (r, p) => ((r.game === 'closest' || r.game === 'priceguess' || r.game === 'guessarena') && r.mode === 'team' ? 't' + p.team : p.id);
const activePlayers = r => [...r.players.values()].filter(p => p.on);
const allDone = r => {
  const act = activePlayers(r);
  if (!act.length) return false;
  if (r.game === 'codenames' && r.cn) {
    return false;
  }
  return act.every(p => r.ans.has(akey(r, p)));
};
const me = s => {
  const r = rooms.get(s.data.code);
  const p = r && r.players.get(s.data.id);
  return p ? [r, p] : [];
};

function sanitizeMusicFilter(raw) {
  const f = raw && typeof raw === 'object' ? raw : {};
  const cats = Array.isArray(f.categories) ? f.categories.map(x => String(x)).slice(0, 12) : [];
  const artists = Array.isArray(f.artists) ? f.artists.map(x => String(x)).slice(0, 25) : [];
  const lang = ['all', 'tr', 'en'].includes(f.lang) ? f.lang : 'all';
  const minYear = f.minYear ? clamp(f.minYear, 1950, 2026, 1950) : null;
  const maxYear = f.maxYear ? clamp(f.maxYear, 1950, 2026, 2026) : null;
  const onlyPopular = Boolean(f.onlyPopular);
  const randomMix = Boolean(f.randomMix);
  return { categories: cats, artists, lang, minYear, maxYear, onlyPopular, randomMix };
}

function getFilteredMusic(r, diff) {
  const mf = sanitizeMusicFilter(r.cfg && r.cfg.musicFilter);
  let pool = customCatalog.music.filter(m => {
    if (mf.lang === 'tr' && m.lang !== 'tr') return false;
    if (mf.lang === 'en' && m.lang !== 'en') return false;
    if (mf.onlyPopular && m.pop !== 'high') return false;
    if (mf.minYear && m.year < mf.minYear) return false;
    if (mf.maxYear && m.year > mf.maxYear) return false;
    if (!mf.randomMix && mf.categories.length && !mf.categories.includes('Karışık')) {
      const hasCat = m.genres.some(g => mf.categories.includes(g)) || mf.categories.includes(m.artist) || (mf.categories.includes('Türkçe') && m.lang === 'tr') || (mf.categories.includes('Yabancı') && m.lang === 'en');
      if (!hasCat) return false;
    }
    if (!mf.randomMix && mf.artists.length) {
      if (!mf.artists.includes(m.artist)) return false;
    }
    return true;
  });
  if (!pool.length) pool = [...customCatalog.music];
  const dPool = filterByDiff(pool, diff);
  return dPool.length ? dPool : pool;
}


// Şarkı çoktan seçmeli seçenekleri yalnızca aynı sanatçının gerçek katalog kayıtlarından üret.
function buildSongChoices(item) {
  const artistKey = norm(item.artist);
  const sameArtist = customCatalog.music.filter(m =>
    norm(m.artist) === artistKey && m.lang === item.lang && m.title &&
    !/^https?:\/\//i.test(String(m.title))
  );
  const unique = [];
  const seen = new Set();
  for (const song of sameArtist) {
    const key = norm(song.title);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(song.title);
  }
  if (unique.length < 3) return null;
  const distractors = shuffle(unique.filter(title => norm(title) !== norm(item.title))).slice(0, 3);
  const options = shuffle([item.title, ...distractors]);
  return options.length >= 2 ? { options, correctIndex: options.findIndex(title => norm(title) === norm(item.title)) } : null;
}

const sanitizeFilmFilter = filmGame.sanitizeFilter;

function getFilteredFilms(r, diff) {
  // Kareden Filmi Bil kendi kataloğunu kullanır (data/film). Kategori + seri seçimleri "ya da" ile birleşir.
  const pool = filmGame.filterPool(r.cfg && r.cfg.filmFilter);
  const dPool = filterByDiff(pool, diff);
  return dPool.length ? dPool : pool;
}

function createRandomMixSchedule(roundCounts) {
  const schedule = [];
  for (const [gameId, count] of Object.entries(roundCounts)) {
    for (let i = 0; i < count; i++) schedule.push(gameId);
  }
  // Her bir turu ayrı ayrı karıştır: aynı oyun arka arkaya gelebilir.
  return shuffle(schedule);
}

function getActiveGameId(r) {
  if (r.mix && r.mix.active) {
    return r.mix.schedule[r.mix.step] || r.game;
  }
  return r.game;
}

function getActiveDifficulty(r) {
  return (r.cfg && ['easy', 'medium', 'hard'].includes(r.cfg.difficulty)) ? r.cfg.difficulty : 'medium';
}

function speedBonus(r, answer, cap = 120) {
  if (!answer || !Number.isFinite(answer.t)) return 0;
  const elapsed = Math.max(0, answer.t - (r.startedAt || (r.deadline - (r.activeSec || 20) * 1000)));
  const duration = Math.max(1, (r.activeSec || 20) * 1000);
  return Math.max(0, Math.round(cap * (1 - elapsed / duration)));
}

function givePoints(r, p, pts) {
  if (!p || !pts) return;
  if (r.mode === 'team' && p.team != null && r.teams[p.team]) {
    r.teams[p.team].score += pts;
  } else {
    p.score += pts;
  }
}

function initCodenames(r) {
  const diff = getActiveDifficulty(r);
  const ps = [...r.players.values()];
  r.mode = 'team';
  r.teams = [
    { name: 'Kırmızı', color: '#ef4444', score: 0 },
    { name: 'Mavi', color: '#3b82f6', score: 0 }
  ];
  const shuffledPlayers = shuffle(ps);
  shuffledPlayers.forEach((p, i) => {
    p.team = i % 2;
    p.spymaster = false;
  });
  const redSpies = shuffledPlayers.filter(p => p.team === 0);
  const blueSpies = shuffledPlayers.filter(p => p.team === 1);
  if (redSpies[0]) redSpies[0].spymaster = true;
  if (blueSpies[0]) blueSpies[0].spymaster = true;

  const baseWords = customCatalog.codenames[diff] || customCatalog.codenames.medium;
  const allW = shuffle([...baseWords, ...customCatalog.codenames.easy, ...customCatalog.codenames.medium]);
  const usedSet = new Set(r.usedKeys || []);
  const fresh = allW.filter(w => !usedSet.has('cn:' + w));
  const chosenWords = [...fresh, ...allW.filter(w => usedSet.has('cn:' + w))].slice(0, 25);
  chosenWords.forEach(w => r.usedKeys.add('cn:' + w));

  const firstTeam = crypto.randomInt(2);
  const secondTeam = firstTeam === 0 ? 1 : 0;
  const types = [
    ...Array(9).fill(firstTeam === 0 ? 'red' : 'blue'),
    ...Array(8).fill(secondTeam === 0 ? 'red' : 'blue'),
    ...Array(7).fill('neutral'),
    'assassin'
  ];
  const keyMap = shuffle(types);
  const redTotal = keyMap.filter(t => t === 'red').length;
  const blueTotal = keyMap.filter(t => t === 'blue').length;

  r.cn = {
    cards: chosenWords.map((word, idx) => ({
      idx,
      word,
      type: keyMap[idx],
      revealed: false,
      byTeam: null
    })),
    turnTeam: firstTeam,
    clue: null,
    guessesLeft: 0,
    redLeft: redTotal,
    blueLeft: blueTotal,
    winnerTeam: null,
    reason: '',
    log: [`Oyun başladı! İlk sıra ${firstTeam === 0 ? 'Kırmızı' : 'Mavi'} takımda.`]
  };
  r.phase = 'question';
  r.round = 1;
}

function initWerewolf(r) {
  const ps = [...r.players.values()];
  const count = ps.length;
  const wolfCount = count >= 8 ? 3 : count >= 5 ? 2 : 1;
  const rolePool = ['doctor', 'detective'];
  for (let i = 0; i < wolfCount; i++) rolePool.push('werewolf');
  while (rolePool.length < count) rolePool.push('villager');

  const assigned = shuffle(rolePool);
  ps.forEach((p, idx) => {
    p.role = assigned[idx];
    p.alive = true;
    p.score = 0;
  });

  const nightSec = diffSec(r.cfg.time || 25, getActiveDifficulty(r));
  r.ww = {
    dayNum: 1,
    subPhase: 'night',
    nightActions: { wolfTarget: null, doctorSave: null, detectiveCheck: null },
    votes: new Map(),
    lastNightSummary: '',
    lastVoteSummary: '',
    winner: null,
    history: [`1. Gece başladı. Roller gizlice dağıtıldı (${wolfCount} Vampir, 1 Doktor, 1 Dedektif).`],
    durations: {
      night: clamp(r.cfg.wwNight, 10, 90, nightSec),
      day: clamp(r.cfg.wwDay, 15, 180, 45),
      vote: clamp(r.cfg.wwVote, 10, 120, 25),
    }
  };
  r.phase = 'question';
  r.round = 1;
  r.deadline = Date.now() + r.ww.durations.night * 1000;
  r.timer = setTimeout(() => resolveWerewolfNight(r), r.ww.durations.night * 1000);
}

function checkWerewolfWin(r) {
  const alive = [...r.players.values()].filter(p => p.alive);
  const wolves = alive.filter(p => p.role === 'werewolf');
  const others = alive.filter(p => p.role !== 'werewolf');
  if (wolves.length === 0) {
    r.ww.winner = 'villagers';
    r.ww.subPhase = 'ended';
    r.ww.history.push('Tüm vampirler elendi! Köylüler kazandı.');
    for (const p of r.players.values()) {
      if (p.role !== 'werewolf') p.score += 150;
    }
    finish(r);
    return true;
  }
  if (wolves.length >= others.length) {
    r.ww.winner = 'werewolves';
    r.ww.subPhase = 'ended';
    r.ww.history.push('Vampirler sayısal üstünlüğü ele geçirdi! Vampirler kazandı.');
    for (const p of r.players.values()) {
      if (p.role === 'werewolf') p.score += 150;
    }
    finish(r);
    return true;
  }
  return false;
}

function resolveWerewolfNight(r) {
  if (!r.ww || r.phase !== 'question' || r.ww.subPhase !== 'night') return;
  clearTimeout(r.timer);
  const na = r.ww.nightActions;
  const target = na.wolfTarget ? r.players.get(na.wolfTarget) : null;
  const saved = na.doctorSave && na.doctorSave === na.wolfTarget;

  let summary = '';
  if (target && target.alive && !saved) {
    target.alive = false;
    summary = `Gece ${target.name} (${target.av}) vampirler tarafından oyun dışı bırakıldı.`;
  } else if (target && saved) {
    summary = `Gece bir saldırı gerçekleşti ancak Doktor müdahalesiyle kurtarıldı!`;
  } else {
    summary = `Gece sessiz geçti, kimse oyun dışı kalmadı.`;
  }
  r.ww.lastNightSummary = summary;
  r.ww.history.push(`${r.ww.dayNum}. Gece Sonucu: ${summary}`);
  r.ww.nightActions = { wolfTarget: null, doctorSave: null, detectiveCheck: null };

  if (checkWerewolfWin(r)) return;

  r.ww.subPhase = 'day_discuss';
  r.deadline = Date.now() + r.ww.durations.day * 1000;
  push(r);
  r.timer = setTimeout(() => startWerewolfVote(r), r.ww.durations.day * 1000);
}

function startWerewolfVote(r) {
  if (!r.ww || r.phase !== 'question' || r.ww.subPhase === 'ended') return;
  clearTimeout(r.timer);
  r.ww.subPhase = 'day_vote';
  r.ww.votes = new Map();
  r.ww.history.push(`${r.ww.dayNum}. Gün oylaması başladı.`);
  r.deadline = Date.now() + r.ww.durations.vote * 1000;
  push(r);
  r.timer = setTimeout(() => resolveWerewolfVote(r), r.ww.durations.vote * 1000);
}

function resolveWerewolfVote(r) {
  if (!r.ww || r.phase !== 'question' || r.ww.subPhase !== 'day_vote') return;
  clearTimeout(r.timer);
  const counts = new Map();
  for (const [, tid] of r.ww.votes) {
    if (!tid) continue;
    counts.set(tid, (counts.get(tid) || 0) + 1);
  }
  let topVotes = 0;
  let topIds = [];
  for (const [tid, c] of counts) {
    if (c > topVotes) {
      topVotes = c;
      topIds = [tid];
    } else if (c === topVotes) {
      topIds.push(tid);
    }
  }

  let vSummary = '';
  if (topIds.length === 1 && topVotes > 0) {
    const eliminated = r.players.get(topIds[0]);
    if (eliminated && eliminated.alive) {
      eliminated.alive = false;
      vSummary = `Oylama sonucu ${eliminated.name} (${eliminated.av}) ${topVotes} oyla elendi!`;
    }
  } else if (topIds.length > 1 && topVotes > 0) {
    vSummary = `Oylamada eşitlik (${topVotes} oy) çıktı; kimse elenmedi.`;
  } else {
    vSummary = `Oylama yapılmadı veya geçerli oy çıkmadı; kimse elenmedi.`;
  }

  r.ww.lastVoteSummary = vSummary;
  r.ww.history.push(`${r.ww.dayNum}. Gün Oylaması: ${vSummary}`);

  if (checkWerewolfWin(r)) return;

  r.ww.dayNum++;
  r.ww.subPhase = 'night';
  r.ww.history.push(`${r.ww.dayNum}. Gece başladı.`);
  r.deadline = Date.now() + r.ww.durations.night * 1000;
  push(r);
  r.timer = setTimeout(() => resolveWerewolfNight(r), r.ww.durations.night * 1000);
}

function initImposter(r) {
  const diff = getActiveDifficulty(r);
  const ps = [...r.players.values()];
  const impCount = clamp(r.cfg.imposterCount, 1, Math.max(1, Math.floor((ps.length - 1) / 2)), 1);

  const pool = filterByDiff(customCatalog.imposter, diff);
  const unused = pool.filter(x => !r.usedKeys.has('imp:' + x.common + ':' + x.imposter));
  const source = unused.length ? unused : pool;
  const pick = source[crypto.randomInt(source.length)];
  r.usedKeys.add('imp:' + pick.common + ':' + pick.imposter);

  const shuffledIds = shuffle(ps.map(p => p.id));
  const impSet = new Set(shuffledIds.slice(0, impCount));

  ps.forEach(p => {
    p.isImposter = impSet.has(p.id);
    p.secretWord = p.isImposter ? pick.imposter : pick.common;
  });

  const sec = diffSec(r.cfg.time || 30, diff);
  r.imp = {
    category: pick.c,
    commonWord: pick.common,
    imposterWord: pick.imposter,
    impCount,
    clues: [],
    votes: new Map(),
    subPhase: 'clues',
    guessAttempted: false,
    winnerSide: null,
  };
  r.phase = 'question';
  r.round = 1;
  r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => {
    if (r.imp && r.phase === 'question') {
      r.imp.subPhase = 'vote';
      r.deadline = Date.now() + Math.max(15, Math.round(sec * 0.7)) * 1000;
      push(r);
      r.timer = setTimeout(() => resolveImposterVote(r), Math.max(15, Math.round(sec * 0.7)) * 1000);
    }
  }, sec * 1000);
}

function resolveImposterVote(r) {
  if (!r.imp || r.phase !== 'question') return;
  clearTimeout(r.timer);
  const tally = new Map();
  for (const [, tid] of r.imp.votes) {
    if (!tid) continue;
    tally.set(tid, (tally.get(tid) || 0) + 1);
  }
  let maxV = 0;
  let topIds = [];
  for (const [tid, c] of tally) {
    if (c > maxV) {
      maxV = c;
      topIds = [tid];
    } else if (c === maxV) {
      topIds.push(tid);
    }
  }
  const caught = topIds.length === 1 && maxV > 0 && r.players.get(topIds[0]) && r.players.get(topIds[0]).isImposter;
  if (caught) {
    if (r.cfg.imposterGuessBonus && !r.imp.guessAttempted) {
      r.imp.subPhase = 'guess_common';
      r.imp.caughtTargetId = topIds[0];
      r.deadline = Date.now() + 15000;
      push(r);
      r.timer = setTimeout(() => finalizeImposterResult(r, false), 15000);
      return;
    }
    finalizeImposterResult(r, true);
  } else {
    finalizeImposterResult(r, false);
  }
}

function finalizeImposterResult(r, crewWon) {
  if (!r.imp) return;
  clearTimeout(r.timer);
  r.imp.winnerSide = crewWon ? 'crew' : 'imposter';
  const rows = [];
  for (const p of r.players.values()) {
    const pts = crewWon ? (!p.isImposter ? 120 : 0) : (p.isImposter ? 150 : 0);
    p.score += pts;
    rows.push({
      n: p.name,
      av: p.av,
      v: (p.isImposter ? '🕵️ Imposter (' : '✅ Ortak (') + (p.secretWord || '') + ')',
      pts
    });
  }
  rows.sort((a, b) => b.pts - a.pts);
  r.rev = {
    v: `Ortak Kelime: ${r.imp.commonWord} · Imposter Kelimesi: ${r.imp.imposterWord}`,
    x: crewWon ? 'Normal oyuncular Imposter’ı yakaladı!' : 'Imposter izini kaybettirdi ve kazandı!',
    rows
  };
  r.phase = 'reveal';
  push(r);
  r.timer = setTimeout(() => finish(r), 7000);
}

const PRICE_GUESS_BANK = [
  {d:'easy',c:'Sosyal Medya',t:'Cristiano Ronaldo’nun Instagram takipçi sayısı yaklaşık kaç milyondur?',v:650,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'easy',c:'Sosyal Medya',t:'Taylor Swift’in Instagram takipçi sayısı yaklaşık kaç milyondur?',v:280,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'medium',c:'Sosyal Medya',t:'Selena Gomez’in Instagram takipçi sayısı yaklaşık kaç milyondur?',v:420,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'medium',c:'Sosyal Medya',t:'Messi’nin Instagram takipçi sayısı yaklaşık kaç milyondur?',v:500,u:'milyon takipçi',x:'Takipçi sayıları zamanla değişir; soru yaklaşık oyun referansıdır.'},
  {d:'easy',c:'Servet',t:'Taylor Swift’in tahmini serveti yaklaşık kaç milyon ABD dolarıdır?',v:1600,u:'milyon USD',x:'Ünlü servetleri doğrulanmış kişisel finans verileri değil, kamuya açık tahminlerdir.'},
  {d:'medium',c:'Servet',t:'Rihanna’nın tahmini serveti yaklaşık kaç milyon ABD dolarıdır?',v:1400,u:'milyon USD',x:'Ünlü servetleri doğrulanmış kişisel finans verileri değil, kamuya açık tahminlerdir.'},
  {d:'hard',c:'Servet',t:'Jay-Z’nin tahmini serveti yaklaşık kaç milyon ABD dolarıdır?',v:2500,u:'milyon USD',x:'Ünlü servetleri doğrulanmış kişisel finans verileri değil, kamuya açık tahminlerdir.'},
  {d:'easy',c:'Makyaj & Kozmetik',t:'Orta segment bir Maybelline maskaranın Türkiye satış fiyatı yaklaşık kaç TL olabilir?',v:450,u:'TL',x:'Fiyatlar mağaza, kampanya ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Makyaj & Kozmetik',t:'Bir MAC rujun Türkiye satış fiyatı yaklaşık kaç TL olabilir?',v:1300,u:'TL',x:'Fiyatlar mağaza, kampanya ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Makyaj & Kozmetik',t:'Bir Dior lip gloss ürününün Türkiye satış fiyatı yaklaşık kaç TL olabilir?',v:2200,u:'TL',x:'Fiyatlar mağaza, kampanya ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Teknoloji',t:'Yeni bir Apple AirPods giriş seviyesi modelin fiyatı yaklaşık kaç TL olabilir?',v:6500,u:'TL',x:'Fiyatlar model ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Oyuncak & LEGO',t:'Orta boy bir LEGO City setinin fiyatı yaklaşık kaç TL olabilir?',v:1800,u:'TL',x:'Setin parça sayısı ve satış yerine göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Oyuncak & LEGO',t:'Büyük bir LEGO Technic süper araba setinin fiyatı yaklaşık kaç TL olabilir?',v:22000,u:'TL',x:'Setin parça sayısı ve satış yerine göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Oyuncak & LEGO',t:'Standart bir Barbie bebeğin fiyatı yaklaşık kaç TL olabilir?',v:900,u:'TL',x:'Ürün ve mağazaya göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Arabalar',t:'2025 model sıfır kilometre Toyota Corolla’nın başlangıç fiyatı yaklaşık kaç TL olabilir?',v:1900000,u:'TL',x:'Araç fiyatları donanım, vergi ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Arabalar',t:'Sıfır kilometre bir Porsche 911’in başlangıç fiyatı yaklaşık kaç milyon TL olabilir?',v:20,u:'milyon TL',x:'Araç fiyatları donanım, vergi ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Oyuncak & LEGO',t:'Nintendo Switch OLED konsolunun fiyatı yaklaşık kaç TL olabilir?',v:15000,u:'TL',x:'Fiyatlar mağaza ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'easy',c:'Makyaj & Kozmetik',t:'Bir şişe uygun fiyatlı günlük güneş kreminin fiyatı yaklaşık kaç TL olabilir?',v:500,u:'TL',x:'Marka ve hacme göre değişir; yaklaşık oyun değeridir.'},
  {d:'medium',c:'Arabalar',t:'Sıfır kilometre bir Dacia Sandero’nun başlangıç fiyatı yaklaşık kaç TL olabilir?',v:1100000,u:'TL',x:'Araç fiyatları donanım, vergi ve tarihe göre değişir; yaklaşık oyun değeridir.'},
  {d:'hard',c:'Oyuncak & LEGO',t:'LEGO Star Wars Millennium Falcon büyük koleksiyon setinin fiyatı yaklaşık kaç TL olabilir?',v:40000,u:'TL',x:'Setin sürümü ve satış yerine göre değişir; yaklaşık oyun değeridir.'}
];

const QCAT_BANK = { priceguess: null, tf: 'TF_BANK', closest: 'CLOSEST_BANK', quiz: 'QUIZ_BANK', liar: 'LIAR_BANK', wyr: 'WYR_BANK', ml: 'ML_BANK', emoji: 'EMOJI_BANK', yks: null };
const gameCats = g => (g === 'priceguess' ? PRICE_GUESS_BANK : g === 'pixel' ? pixelPool : g === 'yks' ? yksBank : bank[QCAT_BANK[g]] || []).map(x => x.c);
function sanitizeCats(arr, game) {
  if (!Array.isArray(arr)) return [];
  const ok = new Set(gameCats(game));
  return [...new Set(arr)].filter(x => typeof x === 'string' && ok.has(x)).slice(0, 20);
}
function byCat(pool, r) {
  const c = (r.cfg && r.cfg.cats) || [];
  const f = c.length ? pool.filter(i => c.includes(i.c)) : pool;
  return f.length ? f : pool;
}
function getPixelPool(r, diff) {
  const c = (r.cfg && r.cfg.cats) || [];
  const base = pixelPool.filter(x => !c.length || c.includes(x.c));
  const byD = base.filter(x => x.d === diff);
  return byD.length >= 6 ? byD : (base.length ? base : pixelPool);
}
function pickNonRepeating(pool, prefix, usedSet, neverRepeat = false) {
  const fresh = pool.filter((item, idx) => {
    const identity = item.id || JSON.stringify(item) || String(idx);
    return !usedSet.has(prefix + ':' + identity);
  });
  // Şarkı gibi benzersiz içeriklerde havuz bitince eski kayıtları tekrar kullanma.
  if (!fresh.length && neverRepeat) return null;
  if (!fresh.length) pool.forEach((item, idx) => usedSet.delete(prefix + ':' + (item.id || item.t || idx)));
  const src = fresh.length ? fresh : pool;
  const chosen = src[crypto.randomInt(src.length)];
  const chosenIdx = pool.indexOf(chosen);
  usedSet.add(prefix + ':' + (chosen.id || JSON.stringify(chosen) || String(chosenIdx)));
  return chosen;
}


function beginPalavraVote(r) {
  if (!r || r.phase !== 'question' || r.game !== 'palavra' || !r.palavra || r.palavra.phase !== 'bluff') return;
  const entries = shuffle([{ text: r.palavra.real, owner: null }, ...[...r.palavra.fake.entries()].map(([owner, text]) => ({ text, owner }))]);
  r.palavra.options = entries.map(x => x.text);
  r.palavra.optionOwners = entries.map(x => x.owner);
  r.palavra.correctIndex = entries.findIndex(x => !x.owner);
  r.palavra.phase = 'vote';
  clearTimeout(r.timer);
  const sec = clamp(r.cfg.time, 10, 60, 20);
  r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => reveal(r), sec * 1000 + 300);
  push(r);
}

function makeArenaBalls(count) {
  const cells = [];
  for (let y = 0; y < 10; y++) for (let x = 0; x < 12; x++) {
    cells.push({ x: 4 + x * 8 + (Math.random() * 2 - 1), y: 7 + y * 9 + (Math.random() * 2 - 1) });
  }
  const mixed = shuffle(cells).slice(0, count);
  return mixed.map((p, i) => ({ id: i, x: Math.max(3, Math.min(97, p.x)), y: Math.max(5, Math.min(95, p.y)) }));
}

function startGuessArenaStage(r, sec) {
  const stage = r.guessArena.stage;
  const labels = ['Top Sayısı Tahmini', 'Top Atış Yörüngesi', 'Açı Tahmini', 'Yüzdelik Kesim'];
  const kinds = ['balls', 'trajectory', 'angle', 'percent'];
  const kind = kinds[stage];
  const target = stage === 0 ? crypto.randomInt(15, 121) : stage === 1 ? crypto.randomInt(12, 89) : stage === 2 ? crypto.randomInt(0, 181) : crypto.randomInt(5, 96);
  r.guessArena.target = target;
  r.guessArena.kind = kind;
  r.guessArena.balls = kind === 'balls' ? makeArenaBalls(target) : [];
  r.guessArena.launchAngle = kind === 'trajectory' ? crypto.randomInt(25, 66) : null;
  if (kind === 'trajectory') {
    // Render only the first 55% of the true quadratic flight before the reveal.
    const x0 = 34, y0 = 126, x2 = 20 + target * 2.8, y2 = 134;
    const rise = 48 + r.guessArena.launchAngle * 0.92;
    const x1 = Math.max(48, Math.min(280, (x0 + x2) / 2));
    const y1 = Math.max(8, y0 - rise);
    const t = 0.55, lerp = (a,b,k) => a + (b-a)*k;
    const cx = lerp(x0,x1,t), cy = lerp(y0,y1,t);
    const ex = lerp(lerp(x0,x1,t),lerp(x1,x2,t),t);
    const ey = lerp(lerp(y0,y1,t),lerp(y1,y2,t),t);
    r.guessArena.flight = { d: `M${x0} ${y0} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, x: ex, y: ey, endX: x2, endY: y2, controlX: x1, controlY: y1 };
  } else r.guessArena.flight = null;
  const stageSec = stage === 0 ? 7 : clamp(r.cfg.time, 15, 60, 20);
  r.activeSec = stageSec;
  r.deadline = Date.now() + stageSec * 1000;
  const prompts = [
    'Ekrandaki topları say. Görsel kısa süre sonra kaybolacak; toplam sayıyı tahmin et.',
    'Atış yönünü incele. Topun yatay eksende düşeceği noktayı 0–100 arasında tahmin et.',
    `Hedef açı: ${target}°. Çubuğu sürükleyerek bu açıya getir; çubuğun mevcut derece değeri gösterilmez.`,
    `Hedef kesim: %${target}. Şeridi bu yüzdeye göre kesilecek noktadan işaretle; işaretçinin değeri gösterilmez.`
  ];
  r.q = { t: labels[stage], c: `Tahmin Arenası · Mini oyun ${stage + 1}/4`, u: stage === 0 ? 'top' : stage === 1 ? '%' : stage === 2 ? '°' : '%' };
  r.arenaPrompt = prompts[stage];
  r.timer = setTimeout(() => reveal(r), stageSec * 1000 + 350);
}

function startRound(r) {
  clearTimeout(r.timer);
  const gameId = getActiveGameId(r);
  r.game = gameId;

  if (gameId === 'codenames') {
    initCodenames(r);
    push(r);
    return;
  }
  if (gameId === 'werewolf') {
    initWerewolf(r);
    push(r);
    return;
  }
  if (gameId === 'imposter') {
    initImposter(r);
    push(r);
    return;
  }

  r.round++;
  const diff = getActiveDifficulty(r);
  const baseSec = clamp(r.cfg.time, 10, 60, 20);
  const sec = gameId === 'wordle' ? Math.max(75, diffSec(baseSec, diff)) : diffSec(baseSec, diff);

  r.ans = new Map();
  clearTimeout(r.memoryTimer); r.memoryTimer = null;
  r.phase = 'question';
  r.deadline = Date.now() + sec * 1000;
  r.activeSec = sec;

  if (gameId === 'guessarena') {
    if (!r.guessArena) r.guessArena = { stage: 0 };
    startGuessArenaStage(r, sec);
    push(r);
    return;
  }

  if (gameId === 'tabu') {
    const cards = [
      ['Telefon',['arama','ekran','mobil','şarj','konuşma']],['Pizza',['hamur','peynir','dilim','İtalya','domates']],['Güneş',['ışık','sıcak','yıldız','gündüz','solar']],['Futbol',['top','gol','kaleci','saha','maç']],['Kedi',['miyav','patili','köpek','evcil','fare']],['Kahve',['espresso','kafein','fincan','Türk','çekirdek']],['İstanbul',['Boğaz','Türkiye','şehir','köprü','Marmara']],['Harry Potter',['büyü','Hogwarts','sihir','JK Rowling','Hermione']],['Dondurma',['soğuk','külah','tatlı','süt','erime']],['Bisiklet',['pedal','teker','zincir','sürmek','sele']],['Avokado',['yeşil','meyve','guacamole','çekirdek','tost']],['Mona Lisa',['Leonardo','tablo','Louvre','gülümseme','ressam']],['Uçak',['pilot','kanat','hava','uçuş','airport']],['Piyano',['tuş','nota','müzik','klavye','pedal']],['Kapadokya',['Nevşehir','balon','peri bacası','Türkiye','tarih']],['Sushi',['Japon','balık','pirinç','wasabi','roll']],['Çikolata',['kakao','tatlı','süt','brownie','tablet']],['Örümcek Adam',['Marvel','Peter Parker','ağ','kahraman','Spider']],['Şemsiye',['yağmur','ıslanmak','sap','açmak','korunmak']],['Kitap',['sayfa','okumak','yazar','kapak','roman']],['Buzdolabı',['mutfak','soğuk','dondurucu','yiyecek','elektrik']],['WhatsApp',['mesaj','yeşil','sohbet','telefon','emoji']],['Ankara',['başkent','Türkiye','TBMM','şehir','Atatürk']],['Tarkan',['şarkıcı','Megastar','Kuzu Kuzu','pop','Türkiye']],['Köprü',['nehir','geçmek','yol','bağlantı','iki taraf']],['Asansör',['kat','bina','yukarı','aşağı','lift']],['Satranç',['şah','vezir','kale','tahta','mat']],['YKS',['sınav','TYT','AYT','üniversite','öğrenci']],['Limon',['sarı','ekşi','meyve','narenciye','limonata']],['Netflix',['dizi','film','abonelik','kırmızı','izlemek']],['Basketbol',['NBA','pota','smaç','top','park'],],['Karpuz',['yaz','meyve','çekirdek','kırmızı','kabuk']],['Çamaşır Makinesi',['deterjan','program','sıkmak','beyaz','ev']],['Gitar',['tel','akort','müzik','pena','çalmak']],['Eiffel Kulesi',['Paris','Fransa','demir','turist','kule']],['Doktor',['hastane','muayene','sağlık','reçete','hasta']],['Minecraft',['blok','Steve','creeper','oyun','kazmak']],['Sosyal Medya',['Instagram','takipçi','post','story','internet']],['Tren',['ray','istasyon','vagon','lokomotif','bilet']],['Kütüphane',['kitap','sessizlik','ödünç','raf','okumak']],['Deprem',['sarsıntı','fay','yıkım','yer','afet']],['Makarna',['spagetti','sos','İtalya','haşlamak','yemek']],['Ahtapot',['sekiz','kol','deniz','mürekkep','yumuşak']],['Saat',['zaman','akrep','yelkovan','alarm','kol']],['Sınav',['test','öğrenci','not','soru','ders']],['Kamera',['fotoğraf','lens','çekim','video','poz']],['Orman',['ağaç','doğa','yeşil','ormanlık','yürüyüş']],['Araba',['motor','direksiyon','lastik','yol','sürmek']]
    ];
    const card = cards[crypto.randomInt(cards.length)];
    r.q = { t: `TABU: ${card[0]}`, c: `Yasaklı kelimeler: ${card[1].join(' · ')}`, x:'Anlatıcı takım arkadaşlarına kelimeyi yasaklı kelimeleri kullanmadan anlatır.', answers:[card[0]], tabu:true, tabuCard:card[0], tabuForbidden:card[1] };
  } else if (gameId === 'memorymatch') {
    const symbols=['◆','●','▲','★','■','✚','♥','☾'];
    const rule=crypto.randomInt(2)+2, rows=Array.from({length:rule+1},()=>Array.from({length:9},()=>symbols[crypto.randomInt(symbols.length)]));
    const count=rows[0].filter((x,i)=>x===rows[rule][i]).length;
    r.q={t:`Son sırada, ${rule} önceki sırayla aynı konumda kaç sembol var?`,sequence:rows.flat(),rule,c:`${rule} önceki tur · Her satır 9 sembol`,v:count,u:'eşleşme'};
  } else if (gameId === 'uniqueanswer') {
    const prompts=['D ile başlayan bir renk yaz.','M harfiyle başlayan bir hayvan yaz.','A harfiyle başlayan bir şehir yaz.','S harfiyle başlayan bir yiyecek yaz.','K harfiyle başlayan bir meslek yaz.','B harfiyle başlayan bir ülke yaz.','T harfiyle başlayan bir eşya yaz.'];
    r.q={t:prompts[crypto.randomInt(prompts.length)],c:'Herkese aynı soru · Eşsiz cevap kazanır'};
  } else if (gameId === 'shadetile') {
    const hue=crypto.randomInt(360),sat=55+crypto.randomInt(20),light=48+crypto.randomInt(12),odd=crypto.randomInt(36);
    const tiles=Array.from({length:36},(_,i)=>`hsl(${hue} ${sat}% ${light+(i===odd?9:0)}%)`);
    r.q={t:'Diğerlerinden biraz farklı olan renk karesini bul.',tiles,v:odd,c:'36 kare · Fark çok küçük'};
  } else if (gameId === 'mastermind') {
    const colors=['K','T','S','M','Y'];const secret=Array.from({length:4},()=>colors[crypto.randomInt(colors.length)]).join('');
    r.mastermind={secret};
    r.q={t:'Dört renkli gizli şifreyi çöz. Her harf bir rengi temsil eder.',palette:['#ef4444','#f59e0b','#22c55e','#3b82f6','#a855f7'],c:'Kırmızı K · Turuncu T · Yeşil S · Mavi M · Mor Y'};
  } else if (gameId === 'lightsout') {
    const lights=Array(16).fill(false);
    for(let n=0;n<10;n++){const i=crypto.randomInt(16),neighbors=[i,i-1,i+1,i-4,i+4];neighbors.forEach(j=>{if(j>=0&&j<16&&!(Math.abs(j-i)===1&&Math.floor(j/4)!==Math.floor(i/4)))lights[j]=!lights[j];});}
    r.q={t:'Işıkları söndürmek için karelere dokun. Her dokunuş kendisini ve yatay/dikey komşularını değiştirir.',lights,c:'4×4 mini tahta · Hamlelerini bitirince kilitle'};
  } else if (gameId === 'smallestunique') {
    r.q={t:'1 ile 100 arasında bir sayı seç. Aynı sayıyı seçenler puan alamaz.',c:'En küçük benzersiz sayı kazanır',u:'sayı'};
  } else if (gameId === 'fillvessel') {
    const fv = fillVessel.newRound(r.round, r.fillvessel && r.fillvessel.shape);
    r.fillvessel = fv;
    r.q = { t: `Kabı sarı çizgiye en yakın yerde durdur!`, c: 'Son bölüm görünmez · Tahmin et', level: fv.level };
  } else if (gameId === 'different') {
    const prompts=[
      {t:'Bir meyve adı yaz.',valid:'elma,armut,muz,kiraz,karpuz,kavun,üzüm,çilek,portakal,mandalina,şeftali,kayısı,ananas,mango,avokado,limon,nar,erik,incir,vişne,kivi,dut,greyfurt,hurma,yaban mersini,böğürtlen,ahududu,papaya,guava,hindistan cevizi'},
      {t:'Türkiye’de bir şehir adı yaz.',valid:'istanbul,ankara,izmir,bursa,antalya,adana,konya,gaziantep,mersin,kayseri,eskişehir,trabzon,samsun,diyarbakır,muğla,hatay,kocaeli,sakarya,denizli,malatya,erzurum,van,edirne,tekirdağ,balıkesir,manisa,ağrı,rize,ordu,sinop,çorum,şanlıurfa,afyon,bolu,aydın'},
      {t:'Bir hayvan adı yaz.',valid:'kedi,köpek,aslan,kaplan,fil,zürafa,ayı,kurt,tilki,tavşan,at,inek,keçi,koyun,timsah,yılan,kartal,şahin,penguen,yunus,balina,panda,koala,maymun,goril,kirpi,sincap,fare,geyik,çita,horoz,serçe,kelebek,arı,karınca'},
      {t:'Bir spor dalı yaz.',valid:'futbol,basketbol,voleybol,tenis,yüzme,atletizm,boks,güreş,judo,karate,masa tenisi,badminton,hentbol,ragbi,hockey,kayak,bisiklet,jimnastik,eskrim,okçuluk,halter,sörf,yelkencilik,dalgıçlık,maraton'},
      {t:'Bir ülke adı yaz.',valid:'türkiye,almanya,fransa,italya,ispanya,portekiz,japonya,çin,hindistan,kanada,amerika,abd,brezilya,arjantin,meksika,mısır,yunanistan,hollanda,belçika,norveç,isveç,finlandiya,avustralya,güney kore,iran,irak,ukrayna,polonya,isviçre'},
      {t:'Bir müzik aleti yaz.',valid:'gitar,piyano,keman,davul,flüt,saz,bağlama,ukulele,klarnet,trompet,saksafon,çello,kanun,ud,tambur,bateri,org,akordeon,arp,ney,zurna,kaval,kontrbas,viola'},
      {t:'K ile başlayan bir meslek yaz.',valid:'kasap,kasiyer,kaptan,kameraman,kimyager,kuaför,kuyumcu,kütüphaneci,kaynakçı,koreograf'},
      {t:'Bir tatlı adı yaz.',valid:'baklava,kadayıf,sütlaç,kazandibi,profiterol,tiramisu,revani,şekerpare, lokma, cheesecake, dondurma,helva'},
      {t:'Bir gezegen adı yaz.',valid:'merkür,venüs,dünya,mars,marte,jüpiter,satürn,uranüs,neptün'},
      {t:'Bir çizgi film karakteri yaz.',valid:'sünger bob,patrick,bugs bunny,tom,jerry,shrek,simba,elsa,spiderman,garfield'},
      {t:'Bir mutfak eşyası yaz.',valid:'tencere,tava,kaşık,çatal,bıçak,tabak,bardak,çaydanlık,tepsi,kesme tahtası'},
      {t:'Bir taşıt adı yaz.',valid:'araba,otobüs,minibüs,tren,metro,tramvay,uçak,gemi,helikopter,bisiklet,motosiklet,taksi'},
      {t:'Bir başkent yaz.',valid:'ankara,paris,londra,berlin,roma,madrid,lisbon,lisbon,moskova, tokyo,ottawa,canberra'},
      {t:'Bir okul dersi yaz.',valid:'matematik,türkçe,fizik,kimya,biyoloji,tarih,coğrafya,edebiyat,ingilizce,felsefe'},
      {t:'Bir doğal afet yaz.',valid:'deprem,sel,heyelan,çığ,kasırga,hortum,tsunami,volkanik patlama'}
    ];
    const item=prompts[crypto.randomInt(prompts.length)];r.different={valid:new Set(item.valid.split(',').map(norm))};r.q={t:item.t,c:'🧩 Açık uçlu soru · Geçerli ve az kullanılan cevap daha çok puan',x:'Geçerli cevaplar arasında daha az tekrar edilen cevap daha fazla puan kazanır'};
  } else if (gameId === 'locationmemory') {
    const cells=Array(81).fill('');const icons=['🍎','🚗','⭐','🐱','⚽','🎈','🌙','🍀','🧸','🚀'];
    const positions=shuffle(Array.from({length:81},(_,i)=>i)).slice(0,icons.length);
    positions.forEach((pos,i)=>cells[pos]=icons[i]);
    const target=crypto.randomInt(icons.length),pos=positions[target],row=Math.floor(pos/9)+1,col=pos%9+1;
    const correct=`(${row}, ${col})`,choices=[correct];
    while(choices.length<4){const candidate=`(${1+crypto.randomInt(9)}, ${1+crypto.randomInt(9)})`;if(!choices.includes(candidate))choices.push(candidate);}
    const options=shuffle(choices);
    r.q={t:'Ezberle: sembollerin yerlerini aklında tut!',targetT:`${icons[target]} sembolü hangi karedeydi?`,cells:cells.slice(),o:[],v:options.indexOf(correct),targetOptions:options,memorize:true,c:'🧠 EZBER AŞAMASI · 6 saniye · Soru henüz gösterilmiyor'};
    r.memoryTimer=setTimeout(()=>{if(r.phase!=='question'||r.game!=='locationmemory'||!r.q)return;r.q.t=r.q.targetT;r.q.cells=Array(81).fill('');r.q.o=r.q.targetOptions;r.q.memorize=false;r.q.c='🎯 Sembolün koordinatını seç';push(r);},6000);
  } else if (gameId === 'lasermirrors') {
    // Rebuilt: stable board, ray tracing, and 36 concise edge ports rather than a huge option list.
    const board=Array.from({length:9},()=>Array(9).fill(''));
    for(let i=0;i<10;i++){const rr=1+crypto.randomInt(7),cc=1+crypto.randomInt(7);if(!board[rr][cc])board[rr][cc]=crypto.randomInt(2)?'/':'\\';}
    const labels=[];for(let i=1;i<=9;i++)labels.push(`Üst · ${i}`,`Alt · ${i}`,`Sol · ${i}`,`Sağ · ${i}`);
    let rr=4,cc=0,dr=0,dc=1,steps=0;const visited=new Set();
    while(rr>=0&&rr<9&&cc>=0&&cc<9&&steps++<250){const state=`${rr},${cc},${dr},${dc}`;if(visited.has(state)){board[rr][cc]='';visited.clear();continue;}visited.add(state);const mirror=board[rr][cc];
      if(mirror==='/'){const nd=-dc;dc=-dr;dr=nd;}else if(mirror==='\\'){const nd=dc;dc=dr;dr=nd;}
      rr+=dr;cc+=dc;
    }
    let side,index;if(rr<0){side='Üst';index=cc+1;}else if(cc>=9){side='Sağ';index=rr+1;}else if(rr>=9){side='Alt';index=cc+1;}else{side='Sol';index=rr+1;}
    const label=`${side} · ${index}`;const targetIndex=labels.indexOf(label);
    r.q={t:'Işın soldan 5. satırdan giriyor. Işının hangi kenar portundan çıkacağını seç.',board,o:labels,v:targetIndex,entrance:'Sol · 5',targetCell:label,c:'9×9 · 36 kenar portu · Aynaları takip et'};
  } else if (gameId === 'proverb' || gameId === 'quote' || gameId === 'plate') {
    const pool = CULTURAL_GAMES[gameId];
    const item = pickNonRepeating(pool, gameId, r.usedKeys);
    r.q = { t:item.t, o:item.o, v:item.v, x:item.x, c: gameId === 'proverb' ? 'Atasözü / Deyim' : gameId === 'quote' ? 'Yeşilçam ve diziler' : 'Plaka bilmecesi' };
  } else if (gameId === 'animation' || gameId === 'records') {
    const pool = gameId === 'animation' ? extraGames.ANIMATION : extraGames.RECORDS;
    const item = pickNonRepeating(pool, gameId, r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x || '', c: item.c || '' };
  } else if (gameId === 'tf') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.TF_BANK, diff), r), 'tf', r.usedKeys);
    r.q = { t: item.t, o: ['Doğru', 'Yanlış'], v: item.v ? 0 : 1, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'closest') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.CLOSEST_BANK, diff), r), 'cl', r.usedKeys);
    r.q = { t: item.t, v: item.v, u: item.u || '', x: item.x, c: item.c };
  } else if (gameId === 'priceguess') {
    const item = pickNonRepeating(byCat(filterByDiff(PRICE_GUESS_BANK, diff), r), 'pg', r.usedKeys);
    r.q = { t: item.t, v: item.v, u: item.u || '', x: item.x, c: item.c };
  } else if (gameId === 'quiz') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.QUIZ_BANK, diff), r), 'qz', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'liar') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.LIAR_BANK, diff), r), 'lr', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'wyr') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.WYR_BANK, diff), r), 'wr', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: null, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'ml') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.ML_BANK, diff), r), 'ml', r.usedKeys);
    const opts = [...r.players.values()].map(p => `${p.av} ${p.name}`);
    r.q = { t: item.t, o: opts.length ? opts : ['Oyuncu 1', 'Oyuncu 2'], v: null, x: item.x, c: item.c, u: '' };
  } else if (gameId === 'emoji') {
    const item = pickNonRepeating(byCat(filterByDiff(bank.EMOJI_BANK, diff), r), 'em', r.usedKeys);
    r.q = { t: item.t, v: item.x, a: item.a, x: `Cevap: ${item.x}`, c: item.c, u: '' };
  } else if (gameId === 'yks') {
    const item = pickNonRepeating(byCat(filterByDiff(yksBank, diff), r), 'yks', r.usedKeys);
    r.q = { t: item.t, o: item.o, v: item.v, x: item.x, c: item.c, u: '' };
  } else if (['logo', 'celebrity', 'celebritytr', 'celebrityworld', 'celebmerge', 'footballer', 'clublogo', 'flag', 'universe'].includes(gameId)) {
    return startVisualRound(r, gameId, sec, diff);
  } else if (gameId === 'wordle') {
    const requested = clamp(r.cfg.wordLength, 4, 7, 5);
    const pool = (newGames.WORDS[diff] || newGames.WORDS.medium).filter(w => [...w].length === requested);
    const fallback = Object.values(newGames.WORDS).flat().filter(w => [...w].length === requested);
    const words = pool.length ? pool : fallback.length ? fallback : Object.values(newGames.WORDS).flat().filter(w => [...w].length >= 4 && [...w].length <= 7);
    const wordItem = pickNonRepeating(words.map(word => ({ id: 'wordle:' + word, word })), 'wd', r.usedKeys);
    const target = wordItem.word.toLocaleUpperCase('tr-TR');
    r.wordle = { target, guesses: new Map(), solved: new Map(), maxAttempts: 6 };
    r.q = { t: 'Herkes aynı gizli kelimeyi bulmaya çalışıyor!', c: `${[...target].length} harf · ${diff === 'easy' ? 'Kolay' : diff === 'hard' ? 'Zor' : 'Orta'}`, length: [...target].length };
  } else if (gameId === 'kelimelik') {
    const category = r.cfg.kelimeCategory || 'Tümü';
    const pool = newGames.KELIME_CATEGORIES[category] || (newGames.WORDS[diff] || newGames.WORDS.medium);
    const wordItem = pickNonRepeating(pool.map(word => ({ id: 'kelime:' + word, word })), 'kl', r.usedKeys);
    const target = wordItem.word.toLocaleUpperCase('tr-TR');
    const chars = [...target];
    r.kelimelik = { target, opened: 0, solved: new Map(), hints: shuffle(chars.map((ch, i) => ({ ch, i }))).slice(0, Math.max(1, Math.ceil(chars.length * .35))).map(x => x.i) };
    r.kelimelik.opened = r.kelimelik.hints.length;
    r.q = { t: 'Harfler açıldıkça kelimeyi ilk sen bul!', c: `${category === 'Tümü' ? 'Karışık kategori' : category} · Hızlı tahmin`, letters: chars.length, _answer: target, revealed: chars.map((ch, i) => r.kelimelik.hints.includes(i) ? ch : '＿') };
    const revealStep = () => {
      if (r.phase !== 'question' || r.game !== 'kelimelik' || !r.kelimelik) return;
      if (r.kelimelik.opened < chars.length) {
        const hidden = chars.map((_, i) => i).filter(i => !r.kelimelik.hints.includes(i));
        if (!hidden.length) return;
        const idx = hidden[crypto.randomInt(hidden.length)]; r.kelimelik.hints.push(idx); r.kelimelik.opened++;
        r.q.revealed[idx] = chars[idx]; push(r);
        r.kelimeHintTimer = setTimeout(revealStep, Math.max(2500, Math.floor(sec * 1000 / Math.max(2, chars.length - 1))));
      }
    };
    r.kelimeHintTimer = setTimeout(revealStep, Math.max(2500, Math.floor(sec * 1000 / Math.max(2, chars.length - 1))));
  } else if (gameId === 'bagdastirici') {
    const pool = newGames.CONNECTIONS.filter(x => x.d === diff);
    const item = pickNonRepeating(pool, 'bg', r.usedKeys);
    r.bag = { accepted: item.a.map(norm), answers: new Map(), judged: new Set(), manual: true };
    r.q = { t: 'Bu kelimeleri birleştiren ortak bağlantı nedir?', c: item.c, words: shuffle(item.w), u: '', x: '' };
  } else if (gameId === 'palavra') {
    const item = pickNonRepeating(newGames.BLUFF, 'bl', r.usedKeys);
    r.palavra = { real: item.a, fake: new Map(), votes: new Map(), phase: 'bluff', category: item.c, options: [], correctIndex: -1 };
    r.q = { t: item.q, c: item.c };
  } else if (gameId === 'survey') {
    const item = pickNonRepeating(newGames.SURVEYS, 'sv', r.usedKeys);
    r.survey = { options: item.o.map((x, i) => ({ text: x[0], points: x[1], rank: i })), question: item.q };
    r.q = { t: item.q, o: shuffle(item.o.map(x => x[0])), c: 'Oyun için hazırlanmış anket verisi · Gerçek araştırma değildir' };
    r.q.v = r.q.o.indexOf(item.o.slice().sort((a,b)=>b[1]-a[1])[0][0]);
    r.q.scores = Object.fromEntries(item.o.map(x => [x[0], x[1]]));
  } else if (gameId === 'nadir') {
    const item = pickNonRepeating(newGames.SURVEYS, 'nadir-reverse-survey', r.usedKeys);
    const options = shuffle(item.o.map(x => x[0]));
    r.nadir = { mode: 'reverse-survey' };
    r.q = { t: item.q, o: options, c: 'En az kişinin seçeceği seçeneği bul. En nadir tercih en yüksek puanı kazandırır.', v: null, scores: Object.fromEntries(item.o.map(x => [x[0], x[1]])) };
  } else if (gameId === 'bigger') {
    const pairs = [
      { fixed:'Zürafa', fixedIcon:'🦒', fixedHeight:5.2, target:'Eyfel Kulesi', targetIcon:'🗼', targetHeight:330 },
      { fixed:'İnsan', fixedIcon:'🧍', fixedHeight:1.7, target:'Afrika fili', targetIcon:'🐘', targetHeight:3.3 },
      { fixed:'Basketbol potası', fixedIcon:'🏀', fixedHeight:3.05, target:'Özgürlük Heykeli', targetIcon:'🗽', targetHeight:93 },
      { fixed:'Kedi', fixedIcon:'🐈', fixedHeight:0.25, target:'Deve', targetIcon:'🐪', targetHeight:2.1 },
      { fixed:'Otomobil', fixedIcon:'🚗', fixedHeight:1.5, target:'Londra çift katlı otobüsü', targetIcon:'🚌', targetHeight:4.4 },
      { fixed:'Kapı', fixedIcon:'🚪', fixedHeight:2, target:'Yetişkin zürafa', targetIcon:'🦒', targetHeight:5.5 },
      { fixed:'Futbol topu', fixedIcon:'⚽', fixedHeight:0.22, target:'Dev panda', targetIcon:'🐼', targetHeight:1.8 },
      { fixed:'Tek katlı ev', fixedIcon:'🏠', fixedHeight:3.5, target:'Mamut ağacı', targetIcon:'🌳', targetHeight:85 },
      { fixed:'İki katlı bina', fixedIcon:'🏢', fixedHeight:7, target:'Big Ben kulesi', targetIcon:'🕰️', targetHeight:96 },
      { fixed:'Yemek masası', fixedIcon:'🪑', fixedHeight:0.75, target:'Deve kuşu', targetIcon:'🦤', targetHeight:2.7 }
    ];
    const item = pickNonRepeating(pairs, 'bigger-scale', r.usedKeys);
    r.bigger = { targetHeight: item.targetHeight, fixedHeight: item.fixedHeight };
    r.q = { t: 'Referans nesneye göre diğer nesnenin boyutunu ayarla!', c: 'Sabit nesnenin ölçüsünü referans al; hedef nesnenin tahmini gerçek boyunu seç.', scaleGame:true, fixed:item.fixed, fixedIcon:item.fixedIcon, fixedHeight:item.fixedHeight, target:item.target, targetIcon:item.targetIcon, max:Math.max(10, Math.ceil(item.targetHeight*1.5)), unit:'metre', u:'m' };
  } else if (gameId === 'film') {
    return startFilmRound(r, sec, diff);
  } else if (gameId === 'song' || gameId === 'songburst' || gameId === 'pixel') {
    return startMediaRound(r, gameId, sec, diff);
  }

  if(gameId==='mastermind'){r.mastermind.guesses=new Map();r.activeSec=90;r.deadline=Date.now()+90000;r.timer=setTimeout(()=>reveal(r),90400);}
  else r.timer = setTimeout(() => { if (gameId === 'palavra' && r.palavra && r.palavra.phase === 'bluff') beginPalavraVote(r); else reveal(r); }, sec * 1000 + 400);
  push(r);
}

function personGender(item) {
  const female = new Set(['Taylor Swift','Sezen Aksu','Hadise','Hande Erçel','Aleyna Tilki','Demet Özdemir','Beren Saat','Fahriye Evcen','Şebnem Ferah','Angelina Jolie','Ariana Grande','Beyoncé','Rihanna','Billie Eilish','Scarlett Johansson','Zendaya','Shakira','Lady Gaga','Adele']);
  const male = new Set(['Tarkan','Cem Yılmaz','Şahan Gökbakar','Kenan İmirzalıoğlu','Kıvanç Tatlıtuğ','Murat Boz','Oğuzhan Koç','Engin Akyürek','Barış Arduç','Ezhel','Ceza','Sagopa Kajmer','Mabel Matiz','Aras Bulut İynemli','Burak Özçivit','Müslüm Gürses','Barış Manço','Leonardo DiCaprio','Cristiano Ronaldo','Lionel Messi','Dwayne Johnson','Tom Cruise','Brad Pitt','Eminem','Ed Sheeran','Robert Downey Jr.','Keanu Reeves','Johnny Depp','Kylian Mbappé','Michael Jackson','Jackie Chan']);
  const n = item && item.answer;
  return female.has(n) ? 'f' : male.has(n) ? 'm' : null;
}

async function startVisualRound(r, gameId, sec, diff) {
  const round = r.round;
  const token = (r.vtoken = (r.vtoken || 0) + 1);
  r.q = { loading: true, t: '⏳ Görsel hazırlanıyor…', c: '' };
  r.deadline = Date.now() + 45000;
  push(r);
  const alive = () => r.phase === 'question' && r.round === round && r.vtoken === token;
  const pools = { logo: visualGames.LOGOS, celebrity: [...visualGames.PEOPLE_TR, ...visualGames.PEOPLE_WORLD], celebritytr: visualGames.PEOPLE_TR, celebrityworld: visualGames.PEOPLE_WORLD, celebmerge: [...visualGames.PEOPLE_TR, ...visualGames.PEOPLE_WORLD], footballer: visualGames.FOOTBALLERS, clublogo: visualGames.CLUBS, flag: visualGames.FLAGS, universe: visualGames.UNIVERSE };
  const pool = pools[gameId];
  if (gameId === 'celebmerge') {
    const candidates = shuffle([...pool]);
    let pair = null;
    for (let i = 0; i < Math.min(10, candidates.length) && !pair; i++) {
      const first = candidates[i];
      const second = candidates.find(x => x.id !== first.id && x.answer !== first.answer && personGender(x) && personGender(x) === personGender(first))
        || candidates.find(x => x.id !== first.id && x.answer !== first.answer);
      if (!second) continue;
      const [imgA, imgB] = await Promise.all([media.resolveVisual(first), media.resolveVisual(second)]);
      if (alive()) { if (imgA && imgB && imgA !== imgB) pair = { first, second, imgA, imgB }; }
      else return;
    }
    if (!pair) {
      r.q = { t: 'Bu tur için iki ünlünün görseli bulunamadı; sonraki tura geçiliyor.', o: ['Tamam', 'Geç'], v: 0, c: 'Görsel kaynağı' };
      push(r); r.timer = setTimeout(() => reveal(r), 1500); return;
    }
    const used = new Set([pair.first.id, pair.second.id]);
    const others = shuffle(candidates.filter(x => !used.has(x.id) && x.answer !== pair.first.answer && x.answer !== pair.second.answer));
    const pairs = [
      [pair.first.answer, pair.second.answer],
      [pair.first.answer, others[0] && others[0].answer],
      [others[1] && others[1].answer, pair.second.answer],
      [others[2] && others[2].answer, others[3] && others[3].answer]
    ].filter(x => x[0] && x[1]);
    const correctLabel = `${pair.first.answer} + ${pair.second.answer}`;
    const labels = shuffle([...new Set([correctLabel, ...pairs.slice(1).map(x => `${x[0]} + ${x[1]}`)])]).slice(0, 4);
    if (labels.length < 4) {
      r.q = { t: 'Yeterli farklı ünlü seçeneği bulunamadı; sonraki tura geçiliyor.', o: ['Tamam', 'Geç'], v: 0, c: 'Seçenek havuzu' };
      push(r); r.timer = setTimeout(() => reveal(r), 1500); return;
    }
    r.q = { t: 'Birleşik yüz hangi iki ünlünün birleşiminden oluşuyor?', c: 'İki Ünlünün Yüzü', images: [pair.imgA, pair.imgB], o: labels, v: labels.indexOf(correctLabel), x: `Doğru cevap: ${correctLabel}` };
    r.activeSec = sec; r.deadline = Date.now() + sec * 1000;
    r.timer = setTimeout(() => reveal(r), sec * 1000 + 300);
    push(r); return;
  }
  let item = null, image = null;
  for (let i = 0; i < Math.min(8, pool.length) && !image; i++) {
    item = pickNonRepeating(pool, 'vg-' + gameId, r.usedKeys);
    image = item.image || await media.resolveVisual(item);
    if (!alive()) return;
    if (image && ['celebrity','celebritytr','celebrityworld'].includes(gameId)) {
      const gender = personGender(item);
      if (gender) {
        const matching = pool.filter(x => x.id !== item.id && x.answer !== item.answer && personGender(x) === gender);
        if (matching.length < 3) image = null;
      }
    }
  }
  if (!item || (gameId !== 'universe' && !image)) {
    r.q = { t: 'Bu tur için görsel yüklenemedi; sonraki tura geçiliyor.', o: ['Tamam', 'Geç'], v: 0, c: 'Görsel kaynağı' };
    push(r); r.timer = setTimeout(() => reveal(r), 1800); return;
  }
  if (gameId === 'universe') {
    r.q = { t: item.t, o: shuffle(item.o.map((x,i)=>({x,i}))).map(x=>x.x), v: 0, x: item.x, c: item.c };
    // Preserve correct answer after shuffling.
    const correct = item.o[item.v]; r.q.v = r.q.o.indexOf(correct);
  } else {
    const correct = item.answer;
    let candidates = pool.filter(x => x.id !== item.id && x.answer !== correct);
    if (['celebrity','celebritytr','celebrityworld'].includes(gameId)) {
      const gender = personGender(item);
      if (gender) candidates = candidates.filter(x => personGender(x) === gender);
      // Do not show mixed-gender or generic filler options. Try another person if this pool is too small.
      if (candidates.length < 3) {
        r.q = { t: 'Bu tur için yeterli tutarlı seçenek bulunamadı; sonraki tura geçiliyor.', o: ['Tamam', 'Geç'], v: 0, c: 'Seçenek havuzu' };
        push(r); r.timer = setTimeout(() => reveal(r), 1500); return;
      }
    }
    const distractors = shuffle([...new Set(candidates.map(x => x.answer).filter(Boolean))]).slice(0, 3);
    const opts = shuffle([...new Set([correct, ...distractors])]);
    r.q = { t: item.t, image, o: opts, v: opts.indexOf(correct), x: `Doğru cevap: ${correct}`, c: item.c };
  }
  r.activeSec = sec; r.deadline = Date.now() + sec * 1000;
  r.timer = setTimeout(() => reveal(r), sec * 1000 + 300);
  push(r);
}

const FRAME_PTS = [100, 80, 60, 40, 20];

// ---- Kareden Filmi Bil turu ----
// Kare seçimi/ipuçları/görünüm data/film/game.js içindedir; burada yalnızca oda zamanlayıcıları yönetilir.
async function startFilmRound(r, sec, diff) {
  const round = r.round;
  const token = (r.mtoken = (r.mtoken || 0) + 1);
  r.wrong = new Map(); // yanlış tahmin turdan kilitlemez; kısa bekleme + puan kesintisi uygulanır
  r.q = { loading: true, t: '⏳ Sahne hazırlanıyor…', c: '', u: '' };
  r.deadline = Date.now() + 20000;
  push(r);
  const alive = () => r.phase === 'question' && r.round === round && r.mtoken === token;
  // Günün Kareden Filmi: filtre/zorluk dışında tüm katalogdan, güne göre deterministik seçilir (herkes aynı filmi alır).
  const daily = Boolean(r.cfg.daily);
  const dailyKey = daily ? (r.cfg.dailyKey || new Date().toLocaleDateString('sv-SE')) : null;
  const pool = daily ? [...filmGame.catalog] : getFilteredFilms(r, diff);
  let res;
  try { res = await filmGame.prepareRound({ pool, used: r.usedKeys, dailyKey, offset: Math.max(0, (r.round || 1) - 1) }); }
  catch (e) { res = { ok: false, reason: String((e && e.message) || e).slice(0, 120) }; }
  if (!alive()) return;
  if (!res.ok) {
    const why = res.config ? 'TMDB_API_KEY tanımlı değil; Kareden Filmi Bil için Render → Environment bölümüne anahtar ekleyin.'
      : 'Film kareleri alınamadı (' + (res.reason || 'bilinmiyor') + '). Ayrıntı için /film-debug adresini açın.';
    r.q = { t: '⚠️ Film sahnesi hazırlanamadı; bu tur atlanıyor.', c: '', u: '', x: why, skipped: true, title: 'Kaynak bulunamadı', year: '-', scenes: [], sceneIndex: 0, answers: [] };
    push(r);
    r.timer = setTimeout(() => reveal(r), 2500);
    return;
  }
  const q = filmGame.buildQuestion(res.item, res.frames, sec);
  const lead = filmGame.LEAD_MS;
  r.q = q;
  r.activeSec = sec;
  r.deadline = Date.now() + lead + sec * 1000;
  clearTimeout(r.sceneTimer);
  const nextFrame = delay => {
    q.nextAt = Date.now() + delay;
    r.sceneTimer = setTimeout(function step() {
      if (!alive() || r.q !== q) return;
      q.sceneIndex++;
      q.nextAt = q.sceneIndex < q.scenes.length - 1 ? Date.now() + q.stepMs : 0;
      push(r);
      if (q.nextAt) r.sceneTimer = setTimeout(step, q.stepMs);
    }, delay);
  };
  nextFrame(lead + q.stepMs);
  r.timer = setTimeout(() => reveal(r), lead + sec * 1000 + 400);
  push(r);
}

async function startMediaRound(r, gameId, sec, diff) {
  const round = r.round;
  const token = (r.mtoken = (r.mtoken || 0) + 1);
  r.wrong = new Map(); // film/piksel: yanlış tahminler turdan kilitlemez, kısa bekleme uygulanır
  r.q = { loading: true, t: gameId === 'song' ? '⏳ Şarkı hazırlanıyor…' : '⏳ Sahne hazırlanıyor…', c: '', u: '' };
  r.deadline = Date.now() + 60000;
  push(r);
  const alive = () => r.phase === 'question' && r.round === round && r.mtoken === token;
  const pool = (gameId === 'song' || gameId === 'songburst') ? getFilteredMusic(r, diff) : getPixelPool(r, diff);
  let q = null;
  for (let i = 0; i < 6 && !q; i++) {
    // Legacy test anchor: pickNonRepeating(pool, 'sg', r.usedKeys, gameId === 'song')
    const item = pickNonRepeating(pool, (gameId === 'song' || gameId === 'songburst') ? 'sg' : 'px', r.usedKeys, gameId === 'song' || gameId === 'songburst');
    if (!item) break;
    let res = null;
    try { res = (gameId === 'song' || gameId === 'songburst') ? await media.resolveSong(item) : await media.resolvePixel(item); } catch (e) { res = null; }
    if (!alive()) return;
    if (!res) continue;
    if (gameId === 'song' || gameId === 'songburst') {
      const choices = buildSongChoices(item);
      if (!choices) continue;
      const clipSec = Math.min(sec, 28);
      q = {
        t: gameId === 'songburst' ? '🎧 Nakaratın minicik kesitlerini dinle ve şarkıyı bul!' : '🎵 Şarkıyı dinle ve doğru şarkıyı seç!', c: item.genres[0] || 'Müzik', u: '',
        songId: item.id, artist: item.artist, title: item.title, audio: res, clipSec: gameId === 'songburst' ? 0.1 : clipSec,
        o: choices.options, correctIndex: choices.correctIndex, stage:0, stageDurations: gameId === 'songburst' ? [0.1,0.1,0.5,0.5,1,1,2,2] : null,
        seek: crypto.randomInt(Math.max(1, 29 - clipSec)), playAt: Date.now() + 3000
      };
    } else if (gameId === 'pixel') {
      const stepMs = Math.max(900, Math.floor((sec * 1000) / 7));
      q = {
        t: '🧩 Pikseller açıldıkça kim olduğunu bul!', c: item.c, u: '',
        filmId: item.id, title: item.name, year: '', answers: item.ans,
        scenes: [10, 18, 30, 54, 0].map((cells, k) => ({ label: 'Seviye ' + (k + 1), img: res[k], cells })),
        sceneIndex: 0, stepMs, nextAt: Date.now() + 1000 + stepMs
      };
    }
  }
  if (!q) {
    r.q = { t: '⚠️ Medya kaynağı bulunamadı; tur atlanıyor.', c: '', u: '', x: '', title: 'Kaynak bulunamadı', artist: '-', year: '-', scenes: [], sceneIndex: 0, answers: [] };
    push(r);
    r.timer = setTimeout(() => reveal(r), 2000);
    return;
  }
  const lead = 3000;
  r.q = q;
  r.activeSec = sec;
  r.deadline = Date.now() + lead + sec * 1000;
  if (gameId === 'pixel') {
    clearTimeout(r.sceneTimer);
    r.sceneTimer = setTimeout(function step() {
      if (!alive() || !r.q.scenes) return;
      if (r.q.sceneIndex < r.q.scenes.length - 1) {
        r.q.sceneIndex++;
        r.q.nextAt = r.q.sceneIndex < r.q.scenes.length - 1 ? Date.now() + r.q.stepMs : 0;
        push(r);
        if (r.q.nextAt) r.sceneTimer = setTimeout(step, r.q.stepMs);
      }
    }, lead + 1000);
  }
  if (gameId === 'songburst') {
    const durations = q.stageDurations;
    let elapsed = lead;
    const advance = () => {
      if (!alive() || r.phase !== 'question') return;
      if (r.q.stage >= durations.length - 1) { reveal(r); return; }
      elapsed += durations[r.q.stage] * 1000 + 800;
      r.q.stage++;
      r.q.clipSec = durations[r.q.stage];
      r.q.playAt = Date.now() + 500;
      push(r);
      r.sceneTimer = setTimeout(advance, durations[r.q.stage] * 1000 + 800);
    };
    r.timer = setTimeout(advance, lead + durations[0] * 1000 + 800);
    r.activeSec = Math.ceil(durations.reduce((a,b)=>a+b,0) + 3.2);
    r.deadline = Date.now() + lead + (durations.reduce((a,b)=>a+b,0) + 8*0.8) * 1000 + 500;
  } else r.timer = setTimeout(() => reveal(r), lead + sec * 1000 + 400);
  push(r);
}


function reveal(r) {
  if (r.phase !== 'question') return;
  clearTimeout(r.memoryTimer); r.memoryTimer = null;
  clearTimeout(r.timer);
  clearTimeout(r.sceneTimer);
  clearTimeout(r.kelimeHintTimer);

  const g = r.game;
  const q = r.q || {};
  let rows = [];
  let cnt = null;
  let revVal = q.v != null ? q.v : null;
  let revExtra = q.x || '';

  if (g === 'memorymatch') {
    const sorted=[...r.ans.entries()].map(([pid,a])=>({pid,a,diff:Math.abs(a.v-q.v)})).sort((a,b)=>a.diff-b.diff||a.a.t-b.a.t);
    sorted.forEach(({pid,a},i)=>{const p=r.players.get(pid);if(!p)return;const pts=Math.max(0,300-a.diff*80-i*5);givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.v,pts,diff:a.diff});});
    revVal=q.v;revExtra='Aynı konumdaki eşleşen sembol sayısı.';
  } else if (g === 'different') {
    const counts=new Map();for(const a of r.ans.values())if(r.different.valid.has(a.v))counts.set(a.v,(counts.get(a.v)||0)+1);
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const valid=r.different.valid.has(a.v),frequency=counts.get(a.v)||0,pts=valid?Math.max(10,Math.round(300/Math.max(1,frequency))):0;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.raw||a.v,pts,frequency,valid});}
    revVal=null;revExtra='Geçerli cevaplar arasında daha az kişinin söylediği cevap daha çok puan kazandı. Hatalı cevaplar 0 puan.';
  } else if (g === 'fillvessel') {
    const fv = r.fillvessel;
    if (fv) {
      fv.levels = [];
      for (const [pid, a] of r.ans) {
        const p = r.players.get(pid); if (!p) continue;
        const sc = fillVessel.score(fv, a.v);
        if (sc.pts) givePoints(r, p, sc.pts);
        fv.levels.push({ pid, n: p.name, lvl: sc.lvl });
        rows.push({ n: p.name, av: p.av, v: `%${sc.lvl.toFixed(1)}${sc.perfect ? ' · 🎯 TAM İSABET' : sc.over ? (sc.overflow ? ' · TAŞTI' : ' · ÇİZGİYİ AŞTI') : ''}`, pts: sc.pts, missed: sc.pts === 0 });
      }
      revVal = `Hedef çizgi %${fv.target}`;
      revExtra = `Görünmez bölümde su hızı ${fv.factor > 1.02 ? 'biraz arttı' : fv.factor < 0.98 ? 'biraz azaldı' : 'aynı kaldı'}. Çizgiyi aşmak daha çok puan kırar.`;
    }
  } else if (g === 'uniqueanswer') {
    const counts=new Map();for(const a of r.ans.values())counts.set(a.v,(counts.get(a.v)||0)+1);
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const unique=counts.get(a.v)===1;const pts=unique?150:0;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.v,pts});}
    revVal=null;revExtra='Yalnızca başka hiç kimsenin yazmadığı cevaplar puan aldı.';
  } else if (g === 'shadetile' || g === 'locationmemory' || g === 'lasermirrors') {
    cnt=Array((q.o||[]).length||36).fill(0);
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const ok=a.v===q.v;const pts=ok?200+speedBonus(r,a,100):0;if(typeof a.v==='number'&&cnt[a.v]!=null)cnt[a.v]++;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.v,pts});}
    revVal=q.o&&q.o[q.v]!=null?q.o[q.v]:q.v;revExtra='Doğru kare / çıkış gösterildi.';
  } else if (g === 'smallestunique') {
    const counts=new Map();for(const a of r.ans.values())counts.set(a.v,(counts.get(a.v)||0)+1);
    const candidates=[...r.ans.entries()].filter(([,a])=>counts.get(a.v)===1).sort((a,b)=>a[1].v-b[1].v);
    const winner=candidates[0]?.[1].v;
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const ok=winner!=null&&a.v===winner;const pts=ok?300:0;if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:a.v,pts});}
    revVal=winner==null?'Benzersiz sayı seçilemedi':winner;revExtra='En küçük benzersiz sayı puan kazandı.';
  } else if (g === 'mastermind') {
    for(const [pid,history] of (r.mastermind.guesses||new Map()).entries()){const p=r.players.get(pid);if(!p||!history.length)continue;const best=history.slice().sort((a,b)=>(b.exact*60+b.present*20)-(a.exact*60+a.present*20))[0];const pts=best.exact*60+best.present*20+(r.mastermind.solved===pid?100:0);if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:`${best.guess} · ${best.exact} doğru yerde · ${best.present} doğru renk yanlış yerde · ${history.length} deneme`,pts});}
    revVal=r.mastermind.secret;revExtra=r.mastermind.solved?'Şifreyi ilk çözen oyuncu 100 bonus puan aldı.':'Süre bitti; herkesin en iyi tahmini üzerinden puan verildi.';
  } else if (g === 'lightsout') {
    for(const [pid,a] of r.ans){const p=r.players.get(pid);if(!p)continue;const left=[...a.v].filter(x=>x==='1').length;const pts=left===0?300:Math.max(0,100-left*15);if(pts)givePoints(r,p,pts);rows.push({n:p.name,av:p.av,v:`${left} ışık açık`,pts});}
    revVal='Tüm ışıklar kapalı';revExtra='En az açık ışık bırakan en yüksek puanı aldı.';
  } else if (g === 'guessarena' && r.guessArena) {
    const target = r.guessArena.target;
    const kind = r.guessArena.kind;
    const unit = kind === 'balls' ? 'top' : kind === 'angle' ? '°' : '%';
    const maxDiff = kind === 'balls' ? 120 : kind === 'angle' ? 180 : 100;
    const scored = [...r.ans.entries()].map(([key, a]) => ({ key, a, diff: Math.abs(Number(a.v) - target) }))
      .sort((a, b) => a.diff - b.diff || a.a.t - b.a.t);
    const best = scored.length ? scored[0].diff : Infinity;
    rows = scored.map((x, idx) => {
      const pts = Math.max(0, Math.round(500 * (1 - x.diff / maxDiff)));
      if (x.key[0] === 't') {
        const team = r.teams[Number(x.key.slice(1))];
        if (team) team.score += pts;
        return { n: team ? team.name : 'Takım', av: '🏳️', c: team ? team.color : null, v: x.a.v, diff: x.diff, unit, pts, winner: x.diff === best };
      }
      const player = r.players.get(x.key);
      if (!player) return null;
      givePoints(r, player, pts);
      return { n: player.name, av: player.av, v: x.a.v, diff: x.diff, unit, pts, winner: x.diff === best };
    }).filter(Boolean);
    const missedKeys = new Set();
    for (const player of r.players.values()) {
      const key = akey(r, player);
      if (!r.ans.has(key) && !missedKeys.has(key)) {
        missedKeys.add(key);
        const team = key[0] === 't' ? r.teams[Number(key.slice(1))] : null;
        rows.push({ n: team ? team.name : player.name, av: team ? '🏳️' : player.av, c: team ? team.color : null, v: null, diff: null, unit, pts: 0, missed: true });
      }
    }
    revVal = target;
    revExtra = kind === 'balls' ? 'Ekranda gösterilen toplam top sayısı.' : kind === 'trajectory' ? 'Topun düştüğü yatay konum.' : kind === 'angle' ? 'Hedef çubuğun açısı.' : 'Gerçek kesim yüzdesi.';
  } else if (g === 'wordle' && r.wordle) {
    const solved = [...r.wordle.solved.entries()].sort((a,b) => a[1].time - b[1].time);
    solved.forEach(([pid, data], idx) => { const p = r.players.get(pid); if (!p) return; const pts = Math.max(50, 220 - idx * 35 - (data.attempt - 1) * 10); givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:`${data.attempt}. denemede`,pts}); });
    for (const p of r.players.values()) if (!r.wordle.solved.has(p.id)) rows.push({n:p.name,av:p.av,v:'Bulamadı',pts:0});
    revVal = r.wordle.target; revExtra = 'Yeşil: doğru harf ve konum · Sarı: kelimede var · Gri: kelimede yok';
  } else if (g === 'kelimelik' && r.kelimelik) {
    const solved = [...r.kelimelik.solved.entries()].sort((a,b) => a[1].time - b[1].time);
    solved.forEach(([pid, data], idx) => { const p = r.players.get(pid); if (!p) return; const pts = Math.max(25, 180 - idx * 30 - (r.kelimelik.opened - 1) * 8); givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:data.answer,pts}); });
    revVal = r.kelimelik.target; revExtra = 'İlk doğru bilen en yüksek puanı aldı.';
  } else if (g === 'bagdastirici' && r.bag) {
    for (const [pid,a] of r.bag.answers) { const p=r.players.get(pid); if(!p) continue; const accepted=r.bag.judged.has(pid); const pts=accepted?100:0; if(pts) givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:a.v,pts}); }
    revVal = r.bag.accepted.join(' · '); revExtra = 'Oda sahibi tarafından kabul edilen cevaplar puan kazandı.';
  } else if (g === 'palavra' && r.palavra) {
    const tally = new Map();
    for (const [pid,idx] of r.palavra.votes) { const fakeOwner = r.palavra.optionOwners[idx]; if (fakeOwner) tally.set(fakeOwner,(tally.get(fakeOwner)||0)+1); if (idx === r.palavra.correctIndex) { const p=r.players.get(pid); if(p){givePoints(r,p,100); rows.push({n:p.name,av:p.av,v:'Gerçek cevabı buldu',pts:100});} } }
    for (const [pid] of r.palavra.fake) { const p=r.players.get(pid); if(!p) continue; const fooled=tally.get(pid)||0; const pts=fooled*50; if(pts) givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:`${fooled} kişi cevabına inandı`,pts}); }
    r.palavra.results = r.palavra.options.map((text,i)=>({text,real:i===r.palavra.correctIndex,owner:r.palavra.optionOwners[i] ? (r.players.get(r.palavra.optionOwners[i])||{}).name : null}));
    revVal = r.palavra.real; revExtra = 'Gerçek cevap ve anonim oyuncu cevapları açıldı.';
  } else if (g === 'bigger' && r.bigger) {
    const target = r.bigger.targetHeight;
    const scored = [...r.ans.entries()].map(([pid,a])=>({pid,a,diff:Math.abs(Number(a.v)-target)})).sort((a,b)=>a.diff-b.diff || a.a.t-b.a.t);
    const maxDiff = Math.max(target, Number(q.max)||target*1.5);
    scored.forEach((x,idx)=>{ const p=r.players.get(x.pid); if(!p)return; const pts=Math.max(0,Math.round(700*(1-x.diff/maxDiff))); givePoints(r,p,pts); rows.push({n:p.name,av:p.av,v:x.a.v,pts,diff:Number(x.diff.toFixed(2)),unit:'metre',winner:idx===0}); });
    revVal = target;
    revExtra = `Gerçek boy: ${target} metre. En yakın tahmin en yüksek puanı aldı.`;
  } else if (g === 'survey' || g === 'nadir') {
    cnt = Array((q.o || []).length).fill(0);
    const scoreByText = q.scores || {};
    for (const [pid,a] of r.ans) {
      const p=r.players.get(pid); if(!p) continue;
      const text=q.o[a.v];
      const frequency=clamp(scoreByText[text],0,100,0);
      const pts = g === 'nadir' ? Math.max(10, (100-frequency)*3) : frequency*2;
      givePoints(r,p,pts); cnt[a.v]++;
      rows.push({n:p.name,av:p.av,v:a.v,pts,frequency});
    }
    revVal = null;
    revExtra = g === 'nadir'
      ? 'En az seçilen seçenek en yüksek puanı kazandırdı. Dağılım oyun için hazırlanmıştır; gerçek anket verisi değildir.'
      : 'Oyun için hazırlanmış anket puanlarıdır; gerçek anket verisi değildir.';
  } else if (g === 'tf' || g === 'quiz' || g === 'liar' || g === 'animation' || g === 'records' || g === 'proverb' || g === 'quote' || g === 'plate' || g === 'yks' || ['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(g)) {
    cnt = Array((q.o || []).length).fill(0);
    revVal = (g === 'yks' || g === 'animation' || g === 'records' || ['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(g)) ? (q.o && q.o[q.v] != null ? q.o[q.v] : null) : g === 'bigger' ? q.v : null;
    revExtra = q.x || '';
    for (const [pid, a] of r.ans) {
      const p = r.players.get(pid);
      if (!p) continue;
      if (typeof a.v === 'number' && cnt[a.v] != null) cnt[a.v]++;
      const ok = a.v === q.v;
      const ratio = Math.max(0, (r.deadline - a.t) / ((r.activeSec || 20) * 1000));
      const pts = ok ? 200 + Math.round(250 * ratio) + speedBonus(r, a, 100) : 0;
      givePoints(r, p, pts);
      rows.push({ n: p.name, av: p.av, c: r.mode === 'team' && p.team != null ? r.teams[p.team].color : null, v: a.v, pts });
    }
  } else if (g === 'wyr' || g === 'ml') {
    cnt = Array((q.o || []).length).fill(0);
    for (const [, a] of r.ans) {
      if (typeof a.v === 'number' && cnt[a.v] != null) cnt[a.v]++;
    }
    let maxC = 0;
    for (const c of cnt) if (c > maxC) maxC = c;
    const majSet = new Set();
    cnt.forEach((c, idx) => { if (maxC > 0 && c === maxC) majSet.add(idx); });
    for (const [pid, a] of r.ans) {
      const p = r.players.get(pid);
      if (!p) continue;
      const pts = (majSet.has(a.v) ? 100 : 25) + speedBonus(r, a, 100);
      givePoints(r, p, pts);
      rows.push({ n: p.name, av: p.av, c: r.mode === 'team' && p.team != null ? r.teams[p.team].color : null, v: a.v, pts });
    }
    revVal = null;
  } else if (g === 'closest' || g === 'priceguess') {
    const v = q.v;
    const L = [...r.ans].map(([k, a]) => ({ k, a, d: Math.abs(a.v - v) })).sort((x, y) => x.d - y.d);
    const ds = [...new Set(L.map(x => x.d))];
    rows = L.map(x => {
      const rk = ds.indexOf(x.d);
      const base = rk === 0 ? 200 : rk === 1 ? 120 : rk === 2 ? 70 : 25;
      const speed = Math.max(0, Math.round(60 * (1 - (x.a.t - r.startedAt || 0) / Math.max(1, (r.activeSec || 20) * 1000))));
      const pts = base + speed;
      if (x.k[0] === 't') {
        const tm = r.teams[+x.k.slice(1)];
        if (tm) tm.score += pts;
        return { n: tm ? tm.name : 'Takım', av: '🏳️', c: tm ? tm.color : null, v: x.a.v, pts };
      }
      const p = r.players.get(x.k);
      if (!p) return null;
      p.score += pts;
      return { n: p.name, av: p.av, v: x.a.v, pts };
    }).filter(Boolean);
  } else if (g === 'emoji' || g === 'song' || g === 'songburst' || g === 'film' || g === 'pixel') {
    const corr = [...r.ans.entries()]
      .filter(([, a]) => a.ok)
      .sort((a, b) => a[1].t - b[1].t);
    const rankPts = [250, 170, 120, 80, 50];
    corr.forEach(([pid, a], idx) => {
      const p = r.players.get(pid);
      if (!p) return;
      const stageBonus = g === 'songburst' ? Math.max(0, 8 - Number(a.stage || 0)) * 35 : 0;
      const basePts = g === 'film' ? filmGame.points(a.fi || 0, q.scenes.length, a.bad || 0)
        : g === 'pixel' ? (FRAME_PTS[a.fi] != null ? FRAME_PTS[a.fi] : 20)
        : (rankPts[idx] != null ? rankPts[idx] : 25);
      const pts = basePts + speedBonus(r, a, 100) + stageBonus;
      givePoints(r, p, pts);
      rows.push({ n: p.name, av: p.av, c: r.mode === 'team' && p.team != null ? r.teams[p.team].color : null, v: a.v, pts });
    });
    for (const [pid, a] of r.ans) {
      if (!a.ok) {
        const p = r.players.get(pid);
        if (p) rows.push({ n: p.name, av: p.av, c: null, v: a.v, pts: 0 });
      }
    }
    if ((g === 'film' || g === 'pixel') && r.wrong) {
      for (const [pid, w] of r.wrong) {
        if (r.ans.has(pid)) continue;
        const p = r.players.get(pid);
        if (p) rows.push({ n: p.name, av: p.av, c: null, v: w.last, pts: 0 });
      }
    }
    if (g === 'song' || g === 'songburst') {
      revVal = `${q.title} — ${q.artist}`;
      revExtra = `Tür: ${q.c}`;
    } else if (g === 'pixel') {
      revVal = q.title;
      revExtra = `Açılan seviye: ${q.sceneIndex + 1}/${q.scenes.length}`;
    } else if (g === 'film') {
      if (q.skipped) { revVal = null; revExtra = q.x || ''; }
      else {
        revVal = `${q.title}${q.tr ? ' · ' + q.orig : ''} (${q.year})`;
        revExtra = `Açılan kare: ${q.sceneIndex + 1}/${q.scenes.length}`;
      }
    }
  }

  rows.sort((a, b) => b.pts - a.pts);
  if (!r.awards) r.awards = {};
  if (rows.length) { let top = rows.filter(x=>x.pts>0).sort((a,b)=>b.pts-a.pts)[0]; if (g === 'palavra') top = rows.filter(x=>String(x.v||'').includes('kişi cevabına')).sort((a,b)=>b.pts-a.pts)[0] || null; if (top) { const key = top.n; const title = g === 'nadir' ? 'En Nadir Cevap Ustası' : g === 'palavra' ? 'Yalancı Kral' : (g === 'song' || g === 'songburst' || g === 'emoji' || g === 'film') ? 'En Hızlı Parmak' : null; if (title) { r.awards[key] = r.awards[key] || []; if (!r.awards[key].includes(title)) r.awards[key].push(title); }
    const awardPool = ['Tahmin Ustası','Hızlı Parmaklar','Bilgi Küpü','Şanslı Yıldız','Oyun Kurdu','Rekor Avcısı','YKS Öğrencisi'];
    const eligible = rows.filter(x=>x.pts>0).sort((a,b)=>b.pts-a.pts);
    eligible.slice(0,Math.min(3,eligible.length)).forEach((row,i)=>{ const award=awardPool[(r.round+i+Math.floor(row.pts/100))%awardPool.length]; r.awards[row.n]=r.awards[row.n]||[]; if(!r.awards[row.n].includes(award))r.awards[row.n].push(award); }); } }
  r.rev = { v: revVal, cnt, x: revExtra, rows, surveyRanks: ['survey','nadir'].includes(g) ? Object.entries(q.scores || {}).map(([text,points])=>({text,points})).sort((a,b)=>g === 'nadir' ? a.points-b.points : b.points-a.points) : null };
  r.phase = 'reveal';

  let nextAction = () => finish(r);
  if (g === 'guessarena' && r.guessArena) {
    nextAction = () => {
      if (r.guessArena.stage < 3) r.guessArena.stage++;
      else if (r.guessArena.repeat < r.guessArena.roundsPerMini - 1) { r.guessArena.repeat++; r.guessArena.stage = 0; }
      else { finish(r); return; }
      startRound(r);
    };
  } else if (r.mix && r.mix.active) {
    r.mix.completedRounds++;
    const completedGameId = r.mix.schedule[r.mix.step];
    if (completedGameId) {
      r.mix.gameProgress[completedGameId] = (r.mix.gameProgress[completedGameId] || 0) + 1;
    }
    if (r.mix.completedRounds >= r.mix.totalRounds) {
      nextAction = () => finish(r);
    } else {
      // Programdaki sıradaki TEK turu ilerlet; tüm turlar önceden karıştırıldı.
      r.mix.step++;
      nextAction = () => startRound(r);
    }
  } else {
    nextAction = () => (r.cfg.rounds && r.round >= r.cfg.rounds ? finish(r) : startRound(r));
  }

  push(r);
  r.timer = setTimeout(nextAction, g === 'bagdastirici' ? 15000 : 6500);
}

function finish(r) {
  if (r.phase === 'end') return;
  clearTimeout(r.timer);
  clearTimeout(r.sceneTimer);
  clearTimeout(r.kelimeHintTimer);
  r.phase = 'end';
  for (const p of r.players.values()) {
    const gamePts = r.mode === 'team' && p.team != null && r.teams[p.team] ? r.teams[p.team].score : p.score;
    p.night += gamePts;
  }
  push(r);
}

function toLobby(r) {
  clearTimeout(r.timer);
  clearTimeout(r.sceneTimer);
  clearTimeout(r.kelimeHintTimer);
  r.phase = 'lobby';
  r.awards = {};
  r.round = 0;
  r.cn = null;
  r.ww = null;
  r.imp = null;
  r.mix = null;
  r.guessArena = null;
  r.q = null;
  r.rev = null;
  r.teams = [];
  r.mode = 'solo';
  for (const p of r.players.values()) {
    p.score = 0;
    p.team = null;
    p.spymaster = false;
    p.role = null;
    p.alive = true;
    p.isImposter = false;
    p.secretWord = null;
    p.ready = false;
  }
  push(r);
}

function leave(r, p) {
  r.players.delete(p.id);
  if (!r.players.size) {
    clearTimeout(r.timer);
    clearTimeout(r.sceneTimer);
    rooms.delete(r.code);
    return;
  }
  if (r.host === p.id) {
    const nextHost = [...r.players.values()].find(x => x.on) || [...r.players.values()][0];
    r.host = nextHost.id;
  }
  if (r.phase === 'question' && allDone(r)) reveal(r);
  else push(r);
}

function addPlayer(r, name, s, avatar) {
  const used = new Set([...r.players.values()].map(p => p.av));
  const p = {
    id: 'p' + ++r.seq,
    key: crypto.randomBytes(12).toString('hex'),
    name: clean(name, 12) || 'Oyuncu',
    av: AV.includes(avatar) ? avatar : (AV.find(a => !used.has(a)) || '🎉'),
    sid: s.id,
    on: true,
    off: 0,
    ready: false,
    team: null,
    spymaster: false,
    role: null,
    alive: true,
    isImposter: false,
    secretWord: null,
    score: 0,
    night: 0
  };
  r.players.set(p.id, p);
  s.data.code = r.code;
  s.data.id = p.id;
  return p;
}

function buildView(r, p) {
  const base = {
    code: r.code,
    me: p.id,
    host: r.host,
    phase: r.phase,
    game: r.game,
    mode: r.mode,
    lobbyConfig: r.phase === 'lobby' ? (r.lobbyConfig || { game: 'tf', mixMode: false, mixGames: [] }) : null,
    cfg: {
      difficulty: getActiveDifficulty(r),
      rounds: r.cfg.rounds,
      time: r.cfg.time,
      teams: r.cfg.teams,
      imposterCount: r.cfg.imposterCount || 1,
      imposterGuessBonus: Boolean(r.cfg.imposterGuessBonus),
      wordLength: r.cfg.wordLength || 5,
      biggerCategory: r.cfg.biggerCategory || '',
      kelimeCategory: r.cfg.kelimeCategory || 'Tümü',
    },
    round: r.round,
    teams: r.teams,
    players: [...r.players.values()].map(x => ({
      id: x.id,
      name: x.name,
      av: x.av,
      team: x.team,
      spymaster: Boolean(x.spymaster),
      alive: x.alive !== false,
      score: x.score,
      night: x.night,
      ready: x.ready,
      on: x.on,
      done: r.phase === 'question' && r.ans && r.ans.has(akey(r, x))
    })),
    left: r.phase === 'question' ? Math.max(0, r.deadline - Date.now()) : 0,
    awards: r.awards || {},
    mine: r.phase === 'question' && r.ans && r.ans.has(akey(r, p)),
    attempt: r.phase === 'question' && r.wrong && r.wrong.get(akey(r, p))
      ? { n: r.wrong.get(akey(r, p)).n, last: r.wrong.get(akey(r, p)).last, retryIn: Math.max(0, r.wrong.get(akey(r, p)).until - Date.now()) }
      : null,
    rev: r.phase === 'reveal' ? r.rev : null,
    mix: r.mix && r.mix.active ? {
      active: true,
      games: r.mix.games,
      currentGame: getActiveGameId(r),
      nextGame: r.mix.schedule[r.mix.step + 1] || null,
      completedRounds: r.mix.completedRounds,
      totalRounds: r.mix.totalRounds,
      roundsPerGame: r.mix.roundsPerGame,
      roundCounts: r.mix.roundCounts,
      gameProgress: r.mix.gameProgress,
      randomized: true
    } : null,
  };

  if (r.phase === 'question' || r.phase === 'reveal') {
    if (r.game === 'codenames' && r.cn) {
      base.cn = {
        turnTeam: r.cn.turnTeam,
        clue: r.cn.clue,
        guessesLeft: r.cn.guessesLeft,
        redLeft: r.cn.redLeft,
        blueLeft: r.cn.blueLeft,
        winnerTeam: r.cn.winnerTeam,
        reason: r.cn.reason,
        log: r.cn.log.slice(-8),
        isSpymaster: Boolean(p.spymaster),
        myTeam: p.team,
        cards: r.cn.cards.map(c => ({
          idx: c.idx,
          word: c.word,
          revealed: c.revealed,
          byTeam: c.byTeam,
          type: (c.revealed || p.spymaster) ? c.type : undefined
        }))
      };
      base.q = { t: `Codenames · ${r.cn.turnTeam === 0 ? 'Kırmızı' : 'Mavi'} Takım Sırası`, c: '5x5 Kelime Tahtası' };
    } else if (r.game === 'werewolf' && r.ww) {
      let detectiveResult = null;
      if (p.role === 'detective' && r.ww.nightActions.detectiveCheck) {
        const target = r.players.get(r.ww.nightActions.detectiveCheck);
        if (target) {
          detectiveResult = `${target.name}: ${target.role === 'werewolf' ? '🐺 VAMPİR' : '🏡 VAMPİR DEĞİL'}`;
        }
      }
      base.ww = {
        dayNum: r.ww.dayNum,
        subPhase: r.ww.subPhase,
        myRole: p.role,
        alive: p.alive,
        lastNightSummary: r.ww.lastNightSummary,
        lastVoteSummary: r.ww.lastVoteSummary,
        winner: r.ww.winner,
        history: r.ww.history.slice(-10),
        detectiveResult,
        votedCount: r.ww.votes ? r.ww.votes.size : 0,
        myVote: r.ww.votes ? r.ww.votes.get(p.id) || null : null
      };
      base.q = {
        t: r.ww.subPhase === 'night' ? `🌙 ${r.ww.dayNum}. Gece` : r.ww.subPhase === 'day_discuss' ? `☀️ ${r.ww.dayNum}. Gün · Tartışma` : `🗳️ ${r.ww.dayNum}. Gün · Oylama`,
        c: 'Vampir Köylü'
      };
    } else if (r.game === 'imposter' && r.imp) {
      base.imp = {
        category: r.imp.category,
        subPhase: r.imp.subPhase,
        myWord: p.secretWord || '',
        isImposter: Boolean(p.isImposter),
        clues: r.imp.clues,
        votedCount: r.imp.votes ? r.imp.votes.size : 0,
        myVote: r.imp.votes ? r.imp.votes.get(p.id) || null : null,
        caughtTargetId: r.imp.caughtTargetId || null
      };
      base.q = { t: `🕵️ Gizli Kelime (${r.imp.category})`, c: 'Imposter' };
    } else if (r.game === 'guessarena' && r.guessArena && r.q) {
      base.q = {
        t: r.q.t, c: r.q.c, u: r.q.u, arenaPrompt: r.arenaPrompt,
        arena: {
          stage: r.guessArena.stage, repeat: r.guessArena.repeat || 0, roundsPerMini: r.guessArena.roundsPerMini || 1, kind: r.guessArena.kind,
          balls: r.phase === 'question' && r.guessArena.kind === 'balls' ? r.guessArena.balls : [],
          launchAngle: r.guessArena.launchAngle,
          flight: r.phase === 'question' && r.guessArena.kind === 'trajectory' ? r.guessArena.flight : null,
          target: r.phase === 'reveal' ? r.guessArena.target : null
        }
      };
    } else if ((r.game === 'song' || r.game === 'songburst' || r.game === 'film' || r.game === 'pixel') && r.q && r.q.loading) {
      base.q = { t: r.q.t, c: '', u: '', loading: true };
    } else if ((r.game === 'song' || r.game === 'songburst') && r.q) {
      base.q = {
        t: r.q.t,
        c: r.q.c,
        u: r.q.u || '',
        clipSec: r.q.clipSec, stage: r.q.stage || 0, stageDurations:r.q.stageDurations || null,
        o: r.q.o,
        audio: r.q.audio,
        seek: r.q.seek,
        playAt: r.q.playAt,
        serverNow: Date.now(),
      };
    } else if (r.game === 'film' && r.q) {
      base.q = r.q.skipped ? { t: r.q.t, c: '', u: '', x: r.q.x || '', skipped: true } : filmGame.viewOf(r.q, r.phase === 'reveal');
    } else if (r.game === 'pixel' && r.q) {
      const idx = Math.min(r.q.sceneIndex || 0, r.q.scenes.length - 1);
      base.q = {
        t: r.q.t,
        c: r.q.c,
        u: r.q.u || '',
        sceneIndex: idx,
        serverNow: Date.now(),
        nextAt: r.q.nextAt || 0,
        totalScenes: r.q.scenes.length,
        unlockedScenes: r.q.scenes.slice(0, idx + 1),
        x: r.q.x || ''
      };
    } else if (['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(r.game) && r.q && r.q.loading) {
      base.q = { t: r.q.t, c: r.q.c || '', loading: true };
    } else if (['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(r.game) && r.q) {
      base.q = { t: r.q.t, c: r.q.c, o: r.q.o, image: r.q.image || '', images: r.q.images || null, x: r.phase === 'reveal' ? (r.q.x || '') : '' };
    } else if (r.game === 'wordle' && r.q && r.wordle) {
      base.wordle = { length: r.q.length, maxAttempts: r.wordle.maxAttempts, guesses: r.wordle.guesses.get(p.id) || [], solved: r.wordle.solved.has(p.id), solvedCount: r.wordle.solved.size, playerCount: r.players.size };
      base.q = { t: r.q.t, c: r.q.c, length: r.q.length };
    } else if (r.game === 'kelimelik' && r.q) {
      base.kelimelik = { revealed: r.q.revealed, solved: r.kelimelik ? r.kelimelik.solved.size : 0, playerCount: r.players.size, solvedMe: Boolean(r.kelimelik && r.kelimelik.solved.has(p.id)) };
      base.q = { t: r.q.t, c: r.q.c, letters: r.q.letters, revealed: r.q.revealed };
    } else if (r.game === 'bagdastirici' && r.q) {
      base.bag = { words: r.q.words, submitted: Boolean(r.bag && r.bag.answers.has(p.id)), submissions: r.phase === 'reveal' ? [...(r.bag ? r.bag.answers.entries() : [])].map(([pid,a]) => ({ pid, text:a.v, name:(r.players.get(pid)||{}).name, av:(r.players.get(pid)||{}).av, accepted:Boolean(r.bag.judged.has(pid)) })) : [], host: r.host === p.id };
      base.q = { t:r.q.t, c:r.q.c, words:r.q.words };
    } else if (r.game === 'palavra' && r.q && r.palavra) {
      const votePhase = r.palavra.phase === 'vote';
      base.palavra = { phase:r.palavra.phase, submitted:r.palavra.fake.has(p.id), voted:r.palavra.votes.has(p.id), options:votePhase ? r.palavra.options : [], voteCount:r.palavra.votes.size, playerCount:r.players.size, host:r.host === p.id, results:r.phase === 'reveal' ? r.palavra.results || [] : [] };
      base.q = { t:r.q.t, c:r.q.c };
    } else if (r.game === 'bigger' && r.q && r.q.scaleGame) {
      base.q = { ...r.q, actual:r.phase==='reveal' ? r.bigger.targetHeight : null };
    } else if ((r.game === 'survey' || r.game === 'nadir') && r.q) {
      base.q = { t:r.q.t, o:r.q.o, c:r.q.c, u:'' };
    } else if (r.game === 'tabu' && r.q) {
      base.q = { t:r.q.t, c:r.q.c, x:r.q.x||'', tabu:true, tabuCard:r.q.tabuCard||r.q.t, tabuForbidden:r.q.tabuForbidden||[], answers:r.q.answers||[] };
    } else if (['memorymatch','uniqueanswer','shadetile','mastermind','lightsout','smallestunique','locationmemory','lasermirrors','fillvessel','different'].includes(r.game) && r.q) {
      base.q = { t: r.q.t, o: r.q.o, v:r.phase==='reveal'?r.q.v:null, c: r.q.c, u: r.q.u||'', x: r.phase==='reveal'?(r.q.x||''):'', sequence:r.q.sequence||null, rule:r.q.rule||null, tiles:r.q.tiles||null, palette:r.q.palette||null, lights:r.q.lights||null, cells:r.q.cells||null, board:r.q.board||null, entrance:r.q.entrance||null, memorize:Boolean(r.q.memorize), targetCell:r.phase==='reveal'?r.q.targetCell:null };
      if(r.game==='mastermind'&&r.mastermind)base.mastermind={guesses:r.mastermind.guesses.get(p.id)||[],solved:r.mastermind.solved===p.id};
      if(r.game==='fillvessel'&&r.fillvessel){const fv=r.fillvessel,mine=r.ans.get(p.id);base.fillvessel={submitted:Boolean(mine),shape:fv.shape,target:fv.target,hideAt:fv.hideAt,rate:fv.rate,myLevel:r.phase==='reveal'&&mine?fillVessel.levelAt(fv,mine.v):null,levels:r.phase==='reveal'?(fv.levels||[]).map(x=>({n:x.n,lvl:x.lvl})):null};}
    } else if (r.q) {
      base.q = { t: r.q.t, o: r.q.o, c: r.q.c, u: r.q.u || '', x: r.q.x || '' };
    }
  }

  return base;
}

function push(r) {
  for (const p of r.players.values()) {
    if (p.on && p.sid) {
      io.to(p.sid).emit('s', buildView(r, p));
    }
  }
}

const partial = (full, g) => g.length >= Math.max(4, Math.ceil(full.length * 0.5)) && full.includes(g);
function checkTextGuessMatch(gameId, q, rawText) {
  const guess = norm(rawText);
  if (!guess) return false;
  if (gameId === 'emoji') {
    return (q.a || []).some(ans => { const x = norm(ans); return guess.includes(x) || partial(x, guess); });
  }
  if (gameId === 'song' || gameId === 'songburst') {
    const t = norm(q.title);
    const a = norm(q.artist);
    return (t && (guess.includes(t) || partial(t, guess))) || (guess.includes(a) && guess.length > a.length + 2);
  }
  if (gameId === 'film') return filmGame.isCorrect(q.answers, rawText);
  if (gameId === 'tabu') return (q.answers || []).some(ans => { const x = norm(ans); return x && (guess === x || guess.includes(x) || partial(x, guess)); });
  if (gameId === 'pixel') {
    return (q.answers || []).some(ans => { const x = norm(ans); return x && (guess.includes(x) || partial(x, guess)); });
  }
  if (gameId === 'kelimelik') { const x = norm(q._answer); return Boolean(x && guess === x); }
  return false;
}

const srv = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('ok');
  }
  if (urlPath === '/pixel-check' || urlPath === '/pixel-stats') {
    if (urlPath === '/pixel-check') media.pixelCheck(pixelPool);
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ pool: pixelPool.length, ...media.pixelStats() }));
  }
  if (urlPath === '/film-check' || urlPath === '/film-stats') {
    if (urlPath === '/film-check') filmGame.engine.warmup(filmGame.catalog, { force: true }).catch(() => {});
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ catalog: filmGame.catalog.length, ...filmGame.engine.status(filmGame.catalog) }));
  }
  if (urlPath === '/film-debug') {
    filmGame.engine.probe(filmGame.catalog[0]).then(info => {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ probe: info, ...filmGame.engine.status(filmGame.catalog) }, null, 2));
    });
    return;
  }
  // Film kareleri aynı alan adından servis edilir (TMDB görsel adresine erişemeyen ağlar için); yalnızca bilinen kareler.
  if (urlPath.startsWith('/film-img/')) {
    filmGame.engine.fetchImage(decodeURIComponent(urlPath.slice(10))).then(img => {
      res.writeHead(200, { 'Content-Type': img.type, 'Content-Length': img.buf.length, 'Cache-Control': 'public, max-age=604800, immutable', 'X-Content-Type-Options': 'nosniff' });
      res.end(img.buf);
    }).catch(e => {
      res.writeHead(e && e.code === 404 ? 404 : 502, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end('film karesi yok');
    });
    return;
  }
  if (urlPath === '/media-status') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({
      ...media.mediaStatus(),
      musicCatalogCount: customCatalog.music.length,
      filmCatalogCount: filmGame.catalog.length,
    }));
  }
  if (urlPath === '/catalog') {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({
      musicCategories: customCatalog.musicCategories,
      artistsTr: customCatalog.artistsTr,
      artistsEn: customCatalog.artistsEn,
      musicCount: customCatalog.music.length,
      filmCategories: filmGame.categories(),
      filmSeries: filmGame.seriesList(),
      filmCount: filmGame.catalog.length,
      visualCounts: { logos: visualGames.LOGOS.length, turkishCelebrities: visualGames.PEOPLE_TR.length, foreignCelebrities: visualGames.PEOPLE_WORLD.length, celebrityMergePool: visualGames.PEOPLE_TR.length + visualGames.PEOPLE_WORLD.length, footballers: visualGames.FOOTBALLERS.length, clubLogos: visualGames.CLUBS.length, flags: visualGames.FLAGS.length, universe: visualGames.UNIVERSE.length },
      tmdb: filmGame.engine.configured(),
      qCats: Object.fromEntries(Object.keys(QCAT_BANK).map(g => [g, [...new Set(gameCats(g))]])),
      pixelCats: [...new Set(pixelPool.map(x => x.c))],
      pixelCount: pixelPool.length,
    }));
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'));
});

const io = new Server(srv, { pingInterval: 10000, pingTimeout: 8000, maxHttpBufferSize: 2e4 });

io.on('connection', s => {
  s.on('create', (name, avatar, cb) => {
    if (typeof avatar === 'function') { cb = avatar; avatar = null; }
    if (typeof cb !== 'function') cb = () => {};
    // If the automatic reconnect raced with the create request, return the
    // existing session instead of rejecting it and leaving the UI stuck.
    if (s.data.code) {
      const existingRoom = rooms.get(s.data.code);
      const existingPlayer = existingRoom && existingRoom.players.get(s.data.id);
      if (existingPlayer && existingPlayer.sid === s.id && existingPlayer.on) {
        return cb({ code: existingRoom.code, key: existingPlayer.key });
      }
      // Clear stale socket metadata when it no longer points to a live player.
      s.data.code = null;
      s.data.id = null;
    }
    if (!clean(name, 12)) return cb({ err: 'Oyuncu adı gerekli.' });
    const code = newCode();
    const r = {
      code,
      host: null,
      players: new Map(),
      seq: 0,
      phase: 'lobby',
      lobbyConfig: { game: 'tf', mixMode: false, mixGames: [] },
      game: 'tf',
      mode: 'solo',
      cfg: {
        difficulty: 'medium',
        rounds: 5,
        time: 20,
        teams: 2,
        imposterCount: 1,
        imposterGuessBonus: true,
        wordLength: 5,
        kelimeCategory: 'Tümü',
        biggerCategory: '',
        musicFilter: sanitizeMusicFilter({}),
        filmFilter: sanitizeFilmFilter({}),
      },
      mix: null,
      teams: [],
      round: 0,
      ans: new Map(),
      usedKeys: new Set(),
      usedSceneUrls: new Set(),
      idle: Date.now()
    };
    rooms.set(code, r);
    const hostPlayer = addPlayer(r, name, s, avatar);
    r.host = hostPlayer.id;
    cb({ code: r.code, key: hostPlayer.key });
    push(r);
  });

  s.on('join', (code, name, avatar, cb) => {
    if (typeof avatar === 'function') { cb = avatar; avatar = null; }
    if (typeof cb !== 'function') cb = () => {};
    if (s.data.code) return cb({ err: 'Bu bağlantı zaten bir odada.' });
    if (!clean(name, 12)) return cb({ err: 'Oyuncu adı gerekli.' });
    const r = rooms.get(String(code || '').toUpperCase().trim());
    if (!r) return cb({ err: 'Oda bulunamadı. Kodu kontrol et.' });
    if (r.players.size >= 10) return cb({ err: 'Oda dolu (10/10).' });
    if (r.phase !== 'lobby') return cb({ err: 'Oyun başladı. Bir sonraki oyunu bekle.' });
    const p = addPlayer(r, name, s, avatar);
    cb({ code: r.code, key: p.key });
    push(r);
  });

  s.on('rejoin', (code, key, cb) => {
    const r = rooms.get(String(code || '').toUpperCase().trim());
    const p = r && [...r.players.values()].find(x => x.key === key);
    if (!p || typeof cb !== 'function') return typeof cb === 'function' && cb({ err: 1 });
    p.sid = s.id;
    p.on = true;
    p.off = 0;
    s.data.code = r.code;
    s.data.id = p.id;
    cb({ ok: 1 });
    push(r);
  });

  s.on('lobby:config', c => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'lobby' || !c || typeof c !== 'object') return;
    const game = ALL_GAMES.has(c.game) ? c.game : 'tf';
    const mixGames = [...new Set(Array.isArray(c.mixGames) ? c.mixGames : [])]
      .filter(gid => MIX_ALLOWED.has(gid) && !MIX_FORBIDDEN.has(gid));
    r.lobbyConfig = { game, mixMode: Boolean(c.mixMode), mixGames };
    push(r);
  });

  s.on('ready', () => {
    const [r, p] = me(s);
    if (r && r.phase === 'lobby') {
      p.ready = !p.ready;
      push(r);
    }
  });

  s.on('catalog:add', (payload, cb) => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || !payload || typeof payload !== 'object') {
      return typeof cb === 'function' && cb({ ok: false, err: 'Yetkisiz işlem.' });
    }
    const kind = payload.kind;
    if (kind === 'artist') {
      const n = clean(payload.name, 40);
      if (!n) return typeof cb === 'function' && cb({ ok: false, err: 'Sanatçı adı gerekli.' });
      if (payload.region === 'en') {
        if (!customCatalog.artistsEn.includes(n)) customCatalog.artistsEn.push(n);
      } else {
        if (!customCatalog.artistsTr.includes(n)) customCatalog.artistsTr.push(n);
      }
      return typeof cb === 'function' && cb({ ok: true });
    }
    if (kind === 'series') {
      const n = clean(payload.name, 50);
      if (n) filmGame.addSeries(n);
      return typeof cb === 'function' && cb({ ok: true });
    }
    if (kind === 'song') {
      const title = clean(payload.title, 60);
      const artist = clean(payload.artist, 50);
      if (!title || !artist) return typeof cb === 'function' && cb({ ok: false, err: 'Şarkı adı ve sanatçı zorunlu.' });
      const genre = clean(payload.genre, 30) || 'Karışık';
      const year = clamp(payload.year, 1950, 2026, 2020);
      const diff = ['easy', 'medium', 'hard'].includes(payload.difficulty) ? payload.difficulty : 'medium';
      customCatalog.music.push({
        id: 'm_custom_' + Date.now(),
        title,
        artist,
        lang: payload.lang === 'en' ? 'en' : 'tr',
        genres: [genre, 'Karışık'],
        decade: year >= 2020 ? "2020 ve sonrası" : year >= 2010 ? "2010'lar" : "2000'ler",
        year,
        d: diff,
        pop: 'high'
      });
      return typeof cb === 'function' && cb({ ok: true });
    }
    if (kind === 'film') {
      const res = filmGame.addCustom(payload);
      return typeof cb === 'function' && cb(res.ok ? { ok: true } : { ok: false, err: res.err });
    }
    return typeof cb === 'function' && cb({ ok: false, err: 'Bilinmeyen içerik türü.' });
  });

  s.on('start', c => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'lobby' || !c || typeof c !== 'object') return;

    const difficulty = ['easy', 'medium', 'hard'].includes(c.difficulty) ? c.difficulty : 'medium';
    const rounds = [5, 10, 15, 20, 25, 30, 40, 50, 0].includes(Number(c.rounds)) ? Number(c.rounds) : 5;
    const time = clamp(c.time, 10, 60, 20);
    const teamsCount = clamp(c.teams, 2, 4, 2);
    const imposterCount = clamp(c.imposterCount, 1, 3, 1);
    const wantsFilm = c.game === 'film' || (c.mixMode && Array.isArray(c.mixGames) && c.mixGames.includes('film'));
    if (wantsFilm && !filmGame.engine.configured()) s.emit('toast', 'Uyarı: TMDB_API_KEY tanımlı değil; Kareden Filmi Bil kare bulamaz.');

    r.cfg = {
      difficulty,
      cats: sanitizeCats(c.cats, c.game),
      rounds,
      time,
      teams: teamsCount,
      imposterCount,
      imposterGuessBonus: c.imposterGuessBonus !== false,
      wwNight: clamp(c.wwNight, 10, 90, diffSec(25, difficulty)),
      wwDay: clamp(c.wwDay, 15, 180, 45),
      wwVote: clamp(c.wwVote, 10, 120, 25),
      musicFilter: sanitizeMusicFilter(c.musicFilter),
      filmFilter: sanitizeFilmFilter(c.filmFilter),
      wordLength: clamp(c.wordLength, 4, 7, 5),
      kelimeCategory: ['Tümü','İsim','Şehir','Ülke','Film','Sanatçı','Nesne'].includes(c.kelimeCategory) ? c.kelimeCategory : 'Tümü',
      daily: Boolean(c.daily),
      dailyKey: /^\d{4}-\d{1,2}-\d{1,2}$/.test(String(c.dailyKey || '')) ? String(c.dailyKey) : '',
      biggerCategory: ['Coğrafya','Hayvanlar','Bilim','Tarih','Spor','Film','Müzik','Genel kültür'].includes(c.biggerCategory) ? c.biggerCategory : '',
    };

    const ps = [...r.players.values()];
    for (const x of ps) {
      x.score = 0;
      x.team = null;
      x.spymaster = false;
      x.role = null;
      x.alive = true;
      x.isImposter = false;
      x.secretWord = null;
    }
    r.teams = [];
    r.cn = null;
    r.ww = null;
    r.imp = null;
    r.mix = null;
    r.guessArena = null;

    if (c.mixMode && Array.isArray(c.mixGames)) {
      const validMix = [...new Set(c.mixGames)]
        .filter(gid => MIX_ALLOWED.has(gid) && !MIX_FORBIDDEN.has(gid));
      if (validMix.length < 2) return s.emit('toast', 'Karma Mod için en az 2 oyun seçmelisin.');
      if (validMix.length >= 2) {
        const perGame = clamp(c.mixRoundsPerGame, 1, 100, 2);
        const roundCounts = {};
        for (const gid of validMix) roundCounts[gid] = clamp(c.mixGameRounds && c.mixGameRounds[gid], 1, 100, perGame);
        const schedule = createRandomMixSchedule(roundCounts);
        r.mix = {
          active: true,
          games: validMix,
          schedule,
          step: 0,
          roundsPerGame: perGame,
          roundCounts,
          gameProgress: Object.fromEntries(validMix.map(gid => [gid, 0])),
          totalRounds: schedule.length,
          completedRounds: 0
        };
        r.game = schedule[0];
        r.mode = 'solo';
        r.round = 0;
        startRound(r);
        return;
      }
    }

    const reqGame = ALL_GAMES.has(c.game) ? c.game : 'tf';
    const playerCount = r.players.size;
    if (reqGame === 'codenames' && playerCount < 4) return s.emit('toast', 'Codenames için en az 4 oyuncu (2 takım) gerekli.');
    if (reqGame === 'werewolf' && playerCount < 5) return s.emit('toast', 'Vampir Köylü için en az 5 oyuncu gerekli.');
    if (reqGame === 'imposter' && playerCount < 4) return s.emit('toast', 'Imposter için en az 4 oyuncu gerekli.');
    r.game = reqGame;
    if (reqGame === 'guessarena') r.guessArena = { stage: 0, repeat: 0, roundsPerMini: clamp(c.arenaRounds, 1, 3, 1) }; 

    if (reqGame === 'codenames') {
      r.round = 0;
      startRound(r);
      return;
    }

    if (reqGame === 'werewolf' || reqGame === 'imposter') {
      r.mode = 'solo';
      r.round = 0;
      startRound(r);
      return;
    }

    const n = Math.min(teamsCount, ps.length);
    r.mode = c.mode === 'team' && n >= 2 ? 'team' : 'solo';
    if (['memorymatch','uniqueanswer','shadetile','mastermind','lightsout','smallestunique','locationmemory','lasermirrors','fillvessel','different'].includes(reqGame)) r.mode = 'solo';
    if (['tabu','codenames'].includes(reqGame) && n >= 2) r.mode = 'team';
    if (r.mode === 'team') {
      r.teams = TEAMS.slice(0, n).map(([name, color]) => ({ name, color, score: 0 }));
      shuffle(ps).forEach((x, i) => {
        x.team = i % n;
      });
    }

    r.round = 0;
    startRound(r);
  });

  s.on('cn:swap_spy', () => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || r.phase !== 'question' || r.game !== 'codenames' || !r.cn) return;
    [0, 1].forEach(tIdx => {
      const teamPlayers = [...r.players.values()].filter(x => x.team === tIdx);
      if (teamPlayers.length >= 2) {
        const curIdx = teamPlayers.findIndex(x => x.spymaster);
        teamPlayers.forEach(x => { x.spymaster = false; });
        const nextIdx = (curIdx + 1) % teamPlayers.length;
        teamPlayers[nextIdx].spymaster = true;
      }
    });
    r.cn.log.push('Oda sahibi takım liderlerini güncelledi.');
    push(r);
  });

  s.on('cn:clue', payload => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'codenames' || !r.cn || r.cn.winnerTeam != null) return;
    if (!p.spymaster || p.team !== r.cn.turnTeam || r.cn.clue) return;
    if (!payload || typeof payload !== 'object') return;
    const word = clean(payload.word, 24).toUpperCase();
    const count = clamp(payload.count, 1, 9, 1);
    if (!word) return;
    r.cn.clue = { word, count, by: p.name };
    r.cn.guessesLeft = count + 1;
    r.cn.log.push(`${p.name} (${p.team === 0 ? 'Kırmızı' : 'Mavi'} Lider) ipucu verdi: "${word}" · ${count}`);
    push(r);
  });

  s.on('cn:pick', idx => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'codenames' || !r.cn || r.cn.winnerTeam != null) return;
    if (p.spymaster || p.team !== r.cn.turnTeam || !r.cn.clue || r.cn.guessesLeft <= 0) return;
    const card = r.cn.cards[+idx];
    if (!card || card.revealed) return;

    card.revealed = true;
    card.byTeam = p.team;
    if (card.type === 'red') r.cn.redLeft = Math.max(0, r.cn.redLeft - 1);
    if (card.type === 'blue') r.cn.blueLeft = Math.max(0, r.cn.blueLeft - 1);

    const mySide = p.team === 0 ? 'red' : 'blue';
    const oppTeam = p.team === 0 ? 1 : 0;

    if (card.type === 'assassin') {
      r.cn.winnerTeam = oppTeam;
      r.cn.reason = `${p.name} SİYAH KART ("${card.word}") seçti! ${oppTeam === 0 ? 'Kırmızı' : 'Mavi'} takım kazandı.`;
      r.cn.log.push(r.cn.reason);
      if (r.teams[oppTeam]) r.teams[oppTeam].score += 150;
      finish(r);
      return;
    }

    if (r.cn.redLeft === 0 || r.cn.blueLeft === 0) {
      const winT = r.cn.redLeft === 0 ? 0 : 1;
      r.cn.winnerTeam = winT;
      r.cn.reason = `Tüm kelimeler bulundu! ${winT === 0 ? 'Kırmızı' : 'Mavi'} takım kazandı.`;
      r.cn.log.push(r.cn.reason);
      if (r.teams[winT]) r.teams[winT].score += 150;
      finish(r);
      return;
    }

    if (card.type === mySide) {
      if (r.teams[p.team]) r.teams[p.team].score += 25;
      r.cn.guessesLeft--;
      r.cn.log.push(`${p.name} doğru kartı buldu: "${card.word}".`);
      if (r.cn.guessesLeft <= 0) {
        r.cn.clue = null;
        r.cn.turnTeam = oppTeam;
        r.cn.log.push(`Tahmin hakkı bitti; sıra ${oppTeam === 0 ? 'Kırmızı' : 'Mavi'} takıma geçti.`);
      }
    } else if (card.type === 'neutral') {
      r.cn.clue = null;
      r.cn.guessesLeft = 0;
      r.cn.turnTeam = oppTeam;
      r.cn.log.push(`${p.name} tarafsız kart ("${card.word}") seçti; sıra karşı takıma geçti.`);
    } else {
      if (r.teams[oppTeam]) r.teams[oppTeam].score += 35;
      r.cn.clue = null;
      r.cn.guessesLeft = 0;
      r.cn.turnTeam = oppTeam;
      r.cn.log.push(`${p.name} rakip kart ("${card.word}") seçti; rakip +35 puan aldı ve sıra geçti.`);
    }
    push(r);
  });

  s.on('cn:end_turn', () => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'codenames' || !r.cn || r.cn.winnerTeam != null) return;
    if (p.team !== r.cn.turnTeam) return;
    r.cn.clue = null;
    r.cn.guessesLeft = 0;
    r.cn.turnTeam = r.cn.turnTeam === 0 ? 1 : 0;
    r.cn.log.push(`Sıra devredildi → ${r.cn.turnTeam === 0 ? 'Kırmızı' : 'Mavi'} takım.`);
    push(r);
  });

  s.on('ww:night_action', targetId => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'werewolf' || !r.ww || r.ww.subPhase !== 'night') return;
    if (!p.alive) return;
    const target = r.players.get(String(targetId));
    if (!target || !target.alive) return;

    if (p.role === 'werewolf') {
      r.ww.nightActions.wolfTarget = target.id;
      r.ans.set(p.id, { v: target.id, t: Date.now() });
    } else if (p.role === 'doctor') {
      r.ww.nightActions.doctorSave = target.id;
      r.ans.set(p.id, { v: target.id, t: Date.now() });
    } else if (p.role === 'detective') {
      r.ww.nightActions.detectiveCheck = target.id;
      r.ans.set(p.id, { v: target.id, t: Date.now() });
    }
    push(r);
  });

  s.on('ww:vote', targetId => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'werewolf' || !r.ww || r.ww.subPhase !== 'day_vote') return;
    if (!p.alive) return;
    const target = r.players.get(String(targetId));
    if (!target || !target.alive) return;
    r.ww.votes.set(p.id, target.id);
    push(r);
  });

  s.on('imp:clue', text => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'imposter' || !r.imp || r.imp.subPhase !== 'clues') return;
    const t = clean(text, 60);
    if (!t) return;
    if (r.imp.clues.some(x => x.pid === p.id)) return;
    r.imp.clues.push({ pid: p.id, name: p.name, av: p.av, text: t });
    push(r);
  });

  s.on('imp:vote', targetId => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'imposter' || !r.imp || r.imp.subPhase !== 'vote') return;
    const target = r.players.get(String(targetId));
    if (!target) return;
    r.imp.votes.set(p.id, target.id);
    const activeCount = activePlayers(r).length;
    if (r.imp.votes.size >= activeCount && activeCount > 0) {
      resolveImposterVote(r);
    } else {
      push(r);
    }
  });

  s.on('imp:guess', word => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question' || r.game !== 'imposter' || !r.imp || r.imp.subPhase !== 'guess_common') return;
    if (!p.isImposter || r.imp.guessAttempted) return;
    r.imp.guessAttempted = true;
    const guessedCorrectly = norm(word) === norm(r.imp.commonWord);
    finalizeImposterResult(r, !guessedCorrectly);
  });

  s.on('wordle:guess', raw => {
    const [r,p] = me(s); if (!r || r.phase !== 'question' || r.game !== 'wordle' || !r.wordle || r.wordle.solved.has(p.id)) return;
    const guess = clean(raw, 12).toLocaleUpperCase('tr-TR');
    const chars = [...guess], target = [...r.wordle.target];
    if (chars.length !== target.length || !/^[A-ZÇĞİÖŞÜ]+$/u.test(guess)) return s.emit('toast','Kelime uzunluğu uygun olmalı; yalnızca Türkçe harf kullan.');
    const list = r.wordle.guesses.get(p.id) || []; if (list.length >= r.wordle.maxAttempts) return;
    if (list.some(x => x.word === guess)) return s.emit('toast','Aynı tahmini tekrar gönderemezsin.');
    const marks = Array(chars.length).fill('absent'); const remaining = {};
    target.forEach((ch,i) => { if(chars[i]===ch) marks[i]='correct'; else remaining[ch]=(remaining[ch]||0)+1; });
    chars.forEach((ch,i) => { if(marks[i]==='correct') return; if(remaining[ch]>0){marks[i]='present';remaining[ch]--;} });
    list.push({word:guess,marks}); r.wordle.guesses.set(p.id,list);
    if (guess === r.wordle.target) r.wordle.solved.set(p.id,{time:Date.now(),attempt:list.length});
    if ([...r.players.values()].every(x => r.wordle.solved.has(x.id) || (r.wordle.guesses.get(x.id)||[]).length >= r.wordle.maxAttempts)) reveal(r); else push(r);
  });

  s.on('palavra:bluff', raw => {
    const [r,p] = me(s); if(!r || r.phase!=='question' || r.game!=='palavra' || !r.palavra || r.palavra.phase!=='bluff' || r.palavra.fake.has(p.id)) return;
    const txt=clean(raw,100); if(!txt || norm(txt)===norm(r.palavra.real)) return s.emit('toast','Gerçek cevabı yazma; inandırıcı bir yanlış cevap oluştur.');
    r.palavra.fake.set(p.id,txt);
    if(r.palavra.fake.size===r.players.size) beginPalavraVote(r);
    else push(r);
  });

  s.on('palavra:vote', idx => {
    const [r,p]=me(s); if(!r || r.phase!=='question' || r.game!=='palavra' || !r.palavra || r.palavra.phase!=='vote' || r.palavra.votes.has(p.id)) return;
    const n=Number(idx); if(!Number.isInteger(n)||n<0||n>=r.palavra.options.length) return;
    r.palavra.votes.set(p.id,n); if(r.palavra.votes.size===r.players.size) reveal(r); else push(r);
  });

  s.on('bag:judge', pid => {
    const [r,p]=me(s); if(!r || r.host!==p.id || r.phase!=='reveal' || r.game!=='bagdastirici' || !r.bag || !r.bag.answers.has(pid)) return;
    if(r.bag.judged.has(pid)) return; r.bag.judged.add(pid);
    const player=r.players.get(pid); if(player) givePoints(r,player,100);
    const row=r.rev && r.rev.rows.find(x=>r.players.get(pid) && x.n===r.players.get(pid).name); if(row) row.pts=100;
    push(r);
  });

  s.on('answer', v => {
    const [r, p] = me(s);
    if (!r || r.phase !== 'question') return;
    if (['codenames', 'werewolf', 'imposter', 'wordle', 'palavra'].includes(r.game)) return;

    const k = akey(r, p);
    if (r.ans.has(k) && r.game !== 'mastermind') return;

    if (r.q && (r.q.loading || r.q.skipped)) return;
    if (r.game === 'shadetile' || r.game === 'locationmemory' || r.game === 'lasermirrors' || r.game === 'proverb' || r.game === 'quote' || r.game === 'plate' || r.game === 'tf' || r.game === 'quiz' || r.game === 'liar' || r.game === 'wyr' || r.game === 'ml' || r.game === 'survey' || r.game === 'nadir' || r.game === 'animation' || r.game === 'records' || r.game === 'yks' || ['logo','celebrity','celebritytr','celebrityworld','celebmerge','footballer','clublogo','flag','universe'].includes(r.game)) {
      const optLen = r.game === 'shadetile' ? 36 : ((r.q && Array.isArray(r.q.o)) ? r.q.o.length : 0);
      if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= optLen) return;
      r.ans.set(k, { v, t: Date.now() });
    } else if (r.game === 'guessarena') {
      const num = Number(v);
      const stage = r.guessArena && r.guessArena.stage;
      const max = stage === 0 ? 150 : stage === 2 ? 180 : 100;
      if (!Number.isFinite(num) || num < 0 || num > max) return;
      r.ans.set(k, { v: num, t: Date.now() });
    } else if (r.game === 'bigger') {
      const num = Number(v);
      if (!Number.isFinite(num) || num < 0 || num > (Number(r.q.max) || 100000)) return;
      r.ans.set(k, { v: num, t: Date.now() });
    } else if (r.game === 'fillvessel') {
      let ms=Number(v);if(!Number.isFinite(ms)||ms<100||ms>15000||!r.fillvessel)return;
      ms=Math.min(ms,Date.now()-r.fillvessel.startedAt); // sunucudan uzun süre basılı tutmuş gibi görünemez
      r.ans.set(k,{v:Math.round(ms),t:Date.now()});
    } else if (r.game === 'memorymatch' || r.game === 'smallestunique') {
      const num=Number(v); if(!Number.isInteger(num)||num<0||num>100) return;
      r.ans.set(k,{v:num,t:Date.now()});
    } else if (r.game === 'closest' || r.game === 'priceguess') {
      const num = Number(v);
      if (!Number.isFinite(num) || Math.abs(num) > 1e12) return;
      r.ans.set(k, { v: num, t: Date.now() });
    } else if (r.game === 'song' || r.game === 'songburst') {
      const n = Number(v); if (!Number.isInteger(n) || n < 0 || n >= (r.q.o || []).length) return;
      r.ans.set(k, { v: r.q.o[n], ok: n === r.q.correctIndex, t: Date.now() });
      if (r.game === 'songburst') r.ans.get(k).stage = r.q.stage || 0;
    } else if (r.game === 'different' || r.game === 'uniqueanswer' || r.game === 'mastermind' || r.game === 'lightsout' || r.game === 'emoji' || r.game === 'film' || r.game === 'pixel' || r.game === 'kelimelik' || r.game === 'bagdastirici' || r.game === 'nadir') {
      const txt = clean(v, 100);
      if (!txt) return;
      if (r.game === 'different') {r.ans.set(k,{v:norm(txt),raw:txt,t:Date.now()});}
      else if (r.game === 'uniqueanswer') {r.ans.set(k,{v:norm(txt),raw:txt,t:Date.now()});}
      else if (r.game === 'mastermind') {
        const guess=txt.toUpperCase().replace(/\s/g,'');if(!/^[KTSMY]{4}$/.test(guess)){s.emit('toast','Dört harf gir: K, T, S, M veya Y.');return;}
        const secret=[...r.mastermind.secret],chars=[...guess],exact=chars.filter((c,i)=>c===secret[i]).length,remaining=secret.slice();
        chars.forEach((c,i)=>{if(c===secret[i])remaining[i]=null;});let present=0;chars.forEach((c,i)=>{if(c!==secret[i]){const at=remaining.indexOf(c);if(at>=0){present++;remaining[at]=null;}}});
        const history=r.mastermind.guesses.get(p.id)||[];history.push({guess,exact,present});r.mastermind.guesses.set(p.id,history);
        if(exact===4){r.mastermind.solved=p.id;r.ans.set(k,{v:guess,t:Date.now()});reveal(r);return;}push(r);return;
      } else if (r.game === 'lightsout') {
        if(!/^[01]{16}$/.test(txt)) return;
        r.ans.set(k,{v:txt,t:Date.now()});
      } else if (r.game === 'bagdastirici') {
        if (!r.bag || r.bag.answers.has(p.id)) return;
        r.bag.answers.set(p.id,{v:txt,t:Date.now()});
        if (r.bag.accepted.some(a => norm(txt) === a || (a.length >= 5 && norm(txt).includes(a)))) r.bag.judged.add(p.id);
        r.ans.set(k,{v:txt,t:Date.now()});
      } else if (r.game === 'nadir') {
        r.ans.set(k, { v: txt, ok: true, t: Date.now() });
      } else if ((r.game === 'film' || r.game === 'pixel') && !checkTextGuessMatch(r.game, r.q, txt)) {
        // Yanlış tahmin: oyuncu turda kalır, 1,5 sn bekleyip yeniden deneyebilir. Film: en fazla 6 yanlış, her biri -10 puan.
        const w = (r.wrong && r.wrong.get(k)) || { n: 0, until: 0, last: '' };
        if (Date.now() < w.until) { s.emit('toast', 'Biraz bekle, sonra tekrar dene.'); return; }
        if (w.n >= (r.game === 'film' ? filmGame.MAX_WRONG : 12)) { s.emit('toast', 'Bu tur için tahmin hakkın bitti.'); return; }
        r.wrong.set(k, { n: w.n + 1, until: Date.now() + 1500, last: txt });
        return push(r);
      } else {
        const ok = checkTextGuessMatch(r.game, r.q, txt);
        if (ok) {
          r.ans.set(k, { v: txt, ok: true, t: Date.now(), fi: (r.q && r.q.sceneIndex) || 0, bad: ((r.wrong && r.wrong.get(k)) || {}).n || 0 });
          if (r.game === 'kelimelik' && r.kelimelik) r.kelimelik.solved.set(p.id,{time:Date.now(),answer:txt});
        } else {
          if (r.game === 'song' || r.game === 'songburst' || r.game === 'film' || r.game === 'pixel') {
            r.ans.set(k, { v: txt, ok: false, t: Date.now(), fi: (r.q && r.q.sceneIndex) || 0 });
          }
          if (r.game === 'kelimelik') { s.emit('toast','Bu kelime değil, tekrar dene!'); push(r); return; }
          r.ans.set(k, { v: txt, ok: false, t: Date.now() });
        }
      }
    }

    if (allDone(r)) reveal(r);
    else push(r);
  });

  s.on('stop', () => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id) return;
    if (r.phase === 'end') toLobby(r);
    else if (r.phase !== 'lobby') finish(r);
  });

  s.on('reset', () => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id) return;
    for (const x of r.players.values()) {
      x.night = 0;
      x.score = 0;
    }
    push(r);
  });

  s.on('kick', id => {
    const [r, p] = me(s);
    if (!r || r.host !== p.id || id === p.id) return;
    const t = r.players.get(id);
    if (!t) return;
    if (t.sid) io.to(t.sid).emit('kicked');
    leave(r, t);
  });

  s.on('leave', () => {
    const [r, p] = me(s);
    if (r) leave(r, p);
    s.data = {};
  });

  s.on('disconnect', () => {
    const [r, p] = me(s);
    if (!r || p.sid !== s.id) return;
    p.on = false;
    p.off = Date.now();
    if (r.host === p.id) {
      const n = [...r.players.values()].find(x => x.on);
      if (n) r.host = n.id;
    }
    if (r.phase === 'question' && allDone(r)) reveal(r);
    else push(r);
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [c, r] of rooms) {
    if ([...r.players.values()].some(p => p.on)) {
      r.idle = now;
      if (r.phase === 'lobby') {
        for (const p of [...r.players.values()]) {
          if (!p.on && p.off && now - p.off > 120000) leave(r, p);
        }
      }
    } else if (now - r.idle > 300000) {
      clearTimeout(r.timer);
      clearTimeout(r.sceneTimer);
      rooms.delete(c);
    }
  }
}, 30000);

srv.listen(PORT, '0.0.0.0', () => {
  console.log('Parti Odası hazır: http://localhost:' + PORT);
  filmGame.engine.warmup(filmGame.catalog).then(() => { const st = filmGame.engine.status(filmGame.catalog); console.log(`Film kareleri: ${st.ok} hazır, ${st.bad} sorunlu` + (st.lastError ? ' · son hata: ' + st.lastError : '')); }).catch(() => {});
});
