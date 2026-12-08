# Vayrav5 · v2.5.0

Çok oyunculu parti oyunu. Bu sürüm, önceki v2.4.0 paketinin üzerine hazırlanmıştır.

## v2.5.0 değişiklikleri

- **Işıkları Söndür:** 4×4 tahta durumunun gönderimi ve kilitleme akışı sağlamlaştırıldı; gönderilen durum tur boyunca korunur.
- **Lazer Aynaları:** 9×9 aynalar belirgin `/` ve `\\` yüzeyleriyle gösterilir, giriş noktası belirtilir, tahta 5 saniye sonra gizlenir ve cevaplar tam kenar + satır/sütun olarak seçilir.
- **Şifre Kırıcı:** 90 saniyelik bağımsız süre, sınırsız deneme ve her denemede doğru konum / doğru renk geri bildirimi eklendi.
- **Hangisi Daha Büyük?:** Hedef nesnenin görsel ölçek aralığı genişletildi; slider görseli gerçek boy oranına göre güncellenir.
- **Kabı Doldur:** Basılı tutma süresiyle dolum, kısmi görünür dolum göstergesi, gizli son bölüm ve taşırma cezası eklendi.
- **Farklı Ol:** Herkes aynı açık uçlu soruyu yanıtlar; geçerli cevaplar içinde daha az tekrarlanan cevap daha yüksek puan alır, geçersiz cevap sıfır puandır.
- **YKS Bilgi Arenası:** TYT/AYT matematik, geometri, fizik, kimya ve biyoloji konularında 53 özgün soru eklendi.
- Yeni oyunlar tekli ve Karma Mod oyun listelerine eklendi; ilgili oyun kategorilerine yerleştirildi.

## Çalıştırma

```bash
npm install
npm start
```

## Kontroller

```bash
npm test
node --check server.js
```

`npm test` içerik ve oyun bağlantı kontrollerini çalıştırır. Çok oyunculu canlı test için bağımlılıkların kurulması ve sunucunun iki veya daha fazla istemciyle açılması gerekir.

## v2.6 geliştirmeleri (2026-12)

- Oda oluşturma/katılma socket event'lerinde callback ve ad kontrolü, oda içindeki bağlantıya tekrar oda işlemi uygulanmasını engelleyen hata dönüşleri.
- Tabu oyununda takım moduna geçiş ve genişletilmiş hedef/yasaklı kelime kartları.
- Kareden Filmi Bil oyununda tek/iki kareli zayıf sonuçlar atlanır; aynı filme ait en az üç ayrı doğrulanmış kare aranır, aday taraması artırıldı.
- Süre bitimine son 5 saniye kala sentezlenmiş sesli tik uyarısı.
- Ünlü yüzü harmanlama portre kırpma ve opaklık düzenlemeleri.
- Yakın tahmin ve doğru/yanlış bilgi içerik havuzlarına yeni sorular.

### Test notu

`node --check server.js`, HTML içindeki JavaScript bloklarının sözdizimi kontrolü ve `npm test` içerik kontrolü bu paket oluşturulurken geçti. Socket.IO bağımlılıkları bu ortamda indirilemediği için oda sistemi iki istemciyle canlı uçtan uca test edilmedi. Sunucuyu kendi ortamında çalıştırmak için `npm install` ardından `npm start` gerekir.

## v3 yeniden yazımlar (2026-12)

- **Kareden Filmi Bil:** v4'te baştan yazıldı, ayrıntılar aşağıda.
- **Kabı Doldur:** Basılı tutma süresiyle dolum, kısmi görünür dolum göstergesi, gizli son bölüm ve taşırma cezası eklendi.
- **Farklı Ol:** Herkes aynı açık uçlu soruyu yanıtlar; geçerli cevaplar içinde daha az tekrarlanan cevap daha yüksek puan alır, geçersiz cevap sıfır puandır.
- **YKS Bilgi Arenası:** TYT/AYT matematik, geometri, fizik, kimya ve biyoloji konularında 53 özgün soru eklendi.
- Yeni oyunlar tekli ve Karma Mod oyun listelerine eklendi; ilgili oyun kategorilerine yerleştirildi.

## Çalıştırma

```bash
npm install
npm start
```

## Kontroller

```bash
npm test
node --check server.js
```

`npm test` içerik ve oyun bağlantı kontrollerini çalıştırır. Çok oyunculu canlı test için bağımlılıkların kurulması ve sunucunun iki veya daha fazla istemciyle açılması gerekir.

## v2.6 geliştirmeleri (2026-12)

- Oda oluşturma/katılma socket event'lerinde callback ve ad kontrolü, oda içindeki bağlantıya tekrar oda işlemi uygulanmasını engelleyen hata dönüşleri.
- Tabu oyununda takım moduna geçiş ve genişletilmiş hedef/yasaklı kelime kartları.
- Kareden Filmi Bil oyununda tek/iki kareli zayıf sonuçlar atlanır; aynı filme ait en az üç ayrı doğrulanmış kare aranır, aday taraması artırıldı.
- Süre bitimine son 5 saniye kala sentezlenmiş sesli tik uyarısı.
- Ünlü yüzü harmanlama portre kırpma ve opaklık düzenlemeleri.
- Yakın tahmin ve doğru/yanlış bilgi içerik havuzlarına yeni sorular.

### Test notu

`node --check server.js`, HTML içindeki JavaScript bloklarının sözdizimi kontrolü ve `npm test` içerik kontrolü bu paket oluşturulurken geçti. Socket.IO bağımlılıkları bu ortamda indirilemediği için oda sistemi iki istemciyle canlı uçtan uca test edilmedi. Sunucuyu kendi ortamında çalıştırmak için `npm install` ardından `npm start` gerekir.

## v3 yeniden yazımlar (2026-12)

- **Kareden Filmi Bil:** TMDB'nin yazısız sahne kareleriyle sıfırdan yazıldı (`data/film-frames.js`). Film kimliği başlık + yıl ile doğrulanır, kareler açılışta önceden çekilip diske yazılır. `TMDB_API_KEY` gerekir; durum için `/film-stats`.
- **Kabı Doldur:** Kapta görünür sarı hedef çizgisi vardır; su çizgiye yaklaşınca taralı "görünmez bölge"ye girer ve oyuncular son kısmı tahminle durdurur (`data/fill-vessel.js`). 5 farklı kap şekli, görünmez bölgede gizli küçük hız değişimi, çizgiyi aşmak için ağır ceza, tam isabet bonusu, sonuç ekranında herkesin durduğu seviyeler.

## Kareden Filmi Bil (v4, 2026-12)

Eski `data/frame-to-film.js`, `data/film-frames.js` ve `data/film-additions.js` kaldırıldı; oyun `data/film/` altında üç dosyadır:

| Dosya | Görevi |
|---|---|
| `catalog.js` | 85 film (özgün ad, Türkçe ad, yıl, bölge, kategori, seri, zorluk, takma adlar). Tek kaynak. |
| `engine.js` | TMDB istemcisi, başlık + yıl doğrulama, yazısız kare seçimi, disk önbelleği, görsel vekili, teşhis. |
| `game.js` | Filtre, cevap eşleştirme, ipuçları, puan, tur hazırlama, oyuncuya giden görünüm. Soket bilmez; `test/film-test.js` ile test edilir. |

**Oynanış**

- Kare 1 hemen açılır; her kare `stepFor()` süresi sonra bir sonraki açılır. Kareler **zordan kolaya** dizilir (TMDB oylamasında en az beğenilen önce), yazılı yedek kareler en sona gider. Son kare her zaman turun bitmesinden en az 2 sn önce açılır, bu yüzden 10 sn'lik turlarda da tüm kareler görünür.
- İpuçları: 3. karede yıl + tür, 4. karede harf maskesi (kelime boşlukları görünür), 5. karede baş harfler. Maske Türkçe adı varsa onu gösterir.
- Puan: kare 1 → 100, kare 5 → 20 (doğrusal) + hız bonusu. Her yanlış tahmin −10 puan (en az 10 kalır), en fazla 6 yanlış, yanlışlar arası 1,5 sn bekleme.
- Cevap: Türkçe/özgün ad, takma adlar, "Başlık: Alt başlık" kısımları, Türkçe karakter ve noktalama farkı, küçük yazım hatası kabul edilir. Rakamlar birebir eşleşmelidir ("Dune 2" ≠ "Dune"). Seride tek filmse ana başlık yeter; birden çok filmde yetmez ("Harry Potter" tek başına yanlıştır).
- Tur sonunda tüm kareler ve doğru ad gösterilir. Açılmamış karelerin adresi ve cevap oyunculara tur bitene kadar gönderilmez.
- Filtre: kategori ve seri seçimleri birlikte "ya da" ile çalışır; ayrıca bölge (Türk / Hollywood / Dünya), yıl aralığı, popülerlik. Hiç film kalmazsa tüm katalog kullanılır.
- Günün Kareden Filmi: tarihe göre herkes için aynı film ve aynı kareler.

**Görsel vekili:** Kareler tarayıcıya `/film-img/<dosya>` adresinden, aynı alan adıyla gelir (TMDB'nin görsel adresine erişemeyen ağlar için). Yalnızca önbellekte bilinen dosyalar servis edilir. Vekil başarısız olursa istemci doğrudan TMDB adresini dener.

**Kurulum:** Render → Environment → `TMDB_API_KEY` (v3 api_key ya da v4 read access token). Anahtar yoksa oyun kare bulamaz ve turu açıklayıcı bir mesajla atlar. İsteğe bağlı: `FILM_CACHE_FILE` (önbellek yolu).

### Sorun giderme

- `/film-debug`: anahtar türü, TMDB erişimi, örnek film kare sayısı ve görsel vekili sınaması. `/film-stats`: kaç film hazır/sorunlu ve nedenleri. `/film-check`: önbelleği zorla yeniler.
- TMDB'de yazısız kareler `null` **veya** `"xx"` dil koduyla etiketlenir; ikisi de kabul edilir. En az 3 yazısız ve toplam 4 kare gerekir.
- Ağ/anahtar hataları film hatası sayılmaz: yalnızca ~1 dk bellekte tutulur, diske yazılmaz.
- Ana adres (`api.themoviedb.org`) ulaşılamazsa otomatik olarak `api.tmdb.org` denenir.
- Yönetici panelinden eklenen film, TMDB'de başlık + yılla doğrulanır; elle görsel adresi (https) verilirse en az 4 tane gerekir.
