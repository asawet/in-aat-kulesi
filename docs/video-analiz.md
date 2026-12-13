# Referans Oynanış Videosu Teknik Analizi (`qa/ref/oyun.mp4`)

> **Video Genel Bilgisi:** Yaklaşık 8 saniyelik (`00:00` – `00:07`), dikey (9:16) formatta bir YouTube Shorts ekran kaydı (`@MaymunAkli` — *"Bu Bir Video Değil, Kod (ChatGPT Astra 6.2)"*). Gerçek zamanlı 3D sahnede, Sovyet/Doğu Bloku tarzı prefabrik betonarme apartman katlarının (*panelka / Khrushchyovka*) kule vinçlerle üst üste dizilmesini ve sinematik kamera uçuşunu göstermektedir.

---

## 1. Kamera (Açı, Yükseklik, Takip Davranışı, Zoom, Sarsıntı)

* **Kamera Tipi ve Hareket Karakteri:** Sabit bir oyun kamerasından ziyade, drone benzeri serbest uçuş (cinematic orbit / fly-through) davranışı sergiler. Bina ve vinç kuleleri etrafında sürekli yay çizerek döner, yükselir ve dar aralıklardan (vinç ile cephe arası) süzülür.
* **Açı (Pitch & Roll / Dutch Angle):**
  * `00:00`: Cepheye çok yakın, hafif sağa yatık (yaklaşık `5°–8°` Dutch angle), göz hizasında / hafif aşağıdan bakan dinamik geçiş.
  * `00:01–00:02`: Orta yükseklikten hafif yukarı bakan (`+5°` ile `+10°` arası) üç çeyrek (3/4) açı; havada asılı katı ve iki vinci aynı kadraja alır.
  * `00:03–00:04`: Yüksek drone / kuşbakışı üç çeyrek açı (yaklaşık `-35°` ila `-45°` aşağı eğim); hem düşen katın eğimini hem de alttaki şantiye zeminini gösterir.
  * `00:05–00:06`: Bina yan-ön köşesinde orta yükseklikte, ufuk çizgisini alt üçlüye alan hafif yukarı bakış (`+5°` ile `+15°`).
  * `00:07`: Belirgin **Dutch Angle** (yaklaşık `20°–25°` saat yönünün tersine yatış) ile vinç kafesi ve bina cephesi arasından yakın geçiş.
* **Yükseklik ve Takip Davranışı:** Kamera aktif olarak üstte indirilen/oturan yeni kata odaklanır; kat indikçe ve oturdukça hedef noktası (lookAt) yeni katın birleşim hattı etrafında yumuşak sönümlü (damped) bir yörüngede kalır.
* **Odak Uzaklığı / Zoom (FOV):** Geniş-orta açı lens hissi verir (tahmini dikey FOV `50°–60°` civarı). `00:00` ve `00:07`'de yakın geçişlerde perspektif bozulması (foreshortening) belirginleşir; `00:02–00:04` arasında geri çekilme (dolly-out) etkisiyle sahne genişler.
* **Kamera Sarsıntısı ve Hareket Bulanıklığı:** `00:00` ve `00:07` gibi hızlı yakın geçişlerde hafif hareket bulanıklığı (motion blur) ve organik el/drone salınımı hissedilir. Katın oturduğu `00:05–00:06` anında sert bir titreşimden çok ağır, sönümlü bir kamera geçişi vardır (oyun içi çarpma anında kısa süreli düşük frekanslı shake eklenmesi gerçekçiliği daha da artıracaktır).

---

## 2. Çevre (Zemin, Yollar, Komşu Binalar, Bitki, Gökyüzü, Sis, Işık, Renk Paleti)

* **Zemin ve Şantiye Alanı:** Binanın oturduğu alan sıkıştırılmış toprak, çakıl ve yıpranmış beton/asfalt karışımı düz bir şantiye avlusu şeklindedir. Zemin tekdüze değil; kirli gri beton yamaları, kuru toprak/toz tonları ve kenarlarda yer yer otlanma bulunur.
* **Yollar ve Yapılar (Şantiye İçi):** Şantiye avlusunda gri, düz çatılı prefabrik şantiye kulübeleri / trafo-depo benzeri küçük dikdörtgen yapılar yer alır (`00:02–00:06`). Avlu kenarlarında kaba beton geçiş yolları ve sınır çizgileri seçilir.
* **Komşu Binalar:** Şantiyenin çevresinde, ağaçların arasından yükselen benzer mimarideki (gri/kırık beyaz prefabrik bloklar) orta yükseklikte komşu apartmanlar ve ufuk hattında siluet halinde uzanan şehir blokları bulunur. Bu çevre yapıları ölçek hissini (scale cue) çok güçlendirir.
* **Bitki Örtüsü:** Şantiye sınırını çevreleyen yoğun, koyu ve orta yeşil yapraklı geniş taçlı ağaç kümeleri (Doğu Avrupa / şehir içi park-avlusu dokusu) görülür. Ağaçlar tek tek seyrek değil, kütleler halinde yerleştirilmiştir.
* **Gökyüzü ve Bulutlar:** `00:05–00:07` karelerinde son derece net görüldüğü üzere, canlı orta-koyu mavi bir gökyüzü kubbesi ve üzerinde yoğun, hacimli, alt kısımları gölgeli-gri, üst kısımları parlak güneş ışığı alan **kümülüs bulutları** vardır.
* **Sis ve Atmosferik Derinlik:** Yakın mesafede hava berrak; ancak uzak ufukta (`00:05`) komşu binalar ve ağaçlarda hafif mavi-gri atmosferik pus (aerial perspective / exponential fog) seçilir.
* **Işık Yönü, Rengi ve Günün Saati:**
  * **Günün Saati:** Öğleden sonra veya geç sabah (güneş orta-yüksek açıda, yaklaşık `40°–55°` elevasyon).
  * **Işık Rengi:** Hafif sıcak doğal gün ışığı (`~5500K–6000K`), gölgelerde ise gökyüzünden gelen soğuk mavi-gri dolgu ışığı (sky ambient bounce).
  * **Gölgeler:** Yönlü (directional) ve net kenarlı ama yumuşak geçişli gölgeler. `00:06`'da şantiye kulübelerinin ve binanın sağ-arka yöne doğru düşen tutarlı gölgeleri, ayrıca balkon içlerindeki ve kat birleşim derzlerindeki güçlü **Ambient Occlusion (AO)** derinliği gerçekçiliğin ana kaynağıdır.

### Tahmini Renk Paleti (Hex)

| Eleman | Açıklama | Tahmini Hex |
| :--- | :--- | :--- |
| Gökyüzü (Üst / Ufuk) | Canlı mavi → açık gök mavisi | `#2E5B9A` → `#6B94C8` |
| Bulut (Işıklı / Gölgeli) | Kırık beyaz / soğuk gri-mavi | `#E8ECF0` / `#8A94A3` |
| Prefabrik Beton Cephe | Eskimiş sıcak gri-bej beton | `#9A958C` / `#8A867E` |
| Beton Kir / Akıntı İzi | Koyu yağmur lekesi / derz kiri | `#595650` / `#4A4640` |
| Balkon — Pas Kırmızısı | Soluk kiremit / oksit kırmızı | `#A24436` |
| Balkon — Turkuaz / Petrol | Eskimiş yeşilimsi mavi | `#4E8082` |
| Balkon — Hardal Sarısı | Soluk sıcak sarı / hardal | `#C89B42` |
| Kule Vinç | Sanayi sarısı (hafif kirli) | `#C9971A` / `#B58414` |
| Ağaç / Bitki Örtüsü | Koyu ve orta doğal yaprak yeşili | `#2D4A1E` / `#4A6B2F` |
| Şantiye Zemini / Toprak | Tozlu gri-toprak karışımı | `#8C857A` / `#6E6A63` |
| Şantiye Kulübesi / Çatı | Koyu kurşuni gri | `#4A4F52` / `#6E7275` |
| Toz Bulutu (Efekt) | Açık bej-gri beton tozu | `#C8C3B8` → `#E2DFD7` |

---

## 3. Bina / Kat Tasarımı (Oranlar, Malzemeler, Detaylar, Eskime, Varyasyon)

* **Kat Oranları:** Her bir kat modülü, dikdörtgen prizma formunda (kabaca `4–5` balkon açıklığı genişliğinde, `~1.8–2.2` en/derinlik oranında ve standart bir apartman kat yüksekliğinde — yaklaşık `2.8–3.0 m` ölçeğinde) tek parça prefabrik blok olarak tasarlanmıştır.
* **Cephe Malzemeleri ve Doku Türleri:**
  * **Yan Cepheler (Sağır Duvar):** Büyük modüler prefabrik **brüt beton paneller**. Paneller arasındaki yatay ve dikey derz (ek) çizgileri belirgin şekilde oyuk/koyu tondadır. Tuğla veya pürüzsüz modern sıva yerine tamamen Sovyet panel beton dokusu hakimdir.
  * **Ön Cephe (Balkonlar):** Boyalı oluklu metal / sac veya boyalı beton parapet panelleri, beyaz/gri ahşap-PVC pencere doğramaları ve cam yüzeyler.
  * **Alt Döşeme (Tavan/Taban Plağı):** `00:01` karesinde havada asılı katın alt yüzeyinde ızgara/panel birleşimli ham gri beton döşeme dokusu görünür.
* **Pencere ve Balkon Detayları:**
  * Balkonlar sadece düz kutu değil; derinliği olan girintili nişler (recessed balconies) şeklindedir.
  * Kimi balkonlar camla kapatılmış (kapalı balkon), kimileri açık bırakılmıştır.
  * Balkon içlerinde koyu iç mekan derinliği, pencere bölmeleri, küçük eşya siluetleri ve **ipe asılı sallanan beyaz/açık mavi çarşaflar / çamaşırlar** (`00:00`, `00:01`, `00:06`) bulunur. Bu mikro detaylar sahneyi "cansız 3D küp" hissinden çıkarıp yaşanmışlık katar.
* **Kirlenme ve Eskime (Weathering):**
  * Panel birleşim çizgileri boyunca koyu nem ve yağmur akıntısı izleri (grime streaks).
  * Kat alt ve üst kenarlarında koyulaşma (edge dirt / ambient occlusion).
  * Yan beton cephede şablonla (stencil) boyanmış **`08`** gibi soluk koyu gri panel/kat numaraları (`00:04`, `00:05`).
  * Balkon boyalarında solma, kirlilik ve renk tonu eşitsizlikleri.
* **Her Katın Farkı (Modüler Varyasyon):**
  * Katlar birebir aynı prefabın kopyası değildir; her katta farklı balkon bölmeleri farklı renklere (kiremit kırmızı, petrol mavisi/turkuaz, hardal sarısı, kırık beyaz/gri) sahiptir.
  * Pencere açıklıkları, kapalı/açık balkon dağılımı ve asılı çarşaf konumları katlar arasında çeşitlilik gösterir.

---

## 4. Vinç (Tip, Halat, Kanca, Salınım Hareketi)

* **Vinç Tipi:** İki adet yüksek **sanayi sarısı kafes gövdeli kule vinç (tower crane)** binanın hemen arkasında/yanında konumlandırılmıştır (`00:01`, `00:02`, `00:06`, `00:07`).
* **Yapısal Detay:** Kule gövdesi, üçgen/kare kesitli metal kafes (lattice truss) yapısındadır; dikey ana kolonlar ve çapraz gergi çubukları net şekilde modellenmiştir (`00:07` yakın planda çok belirgindir).
* **Halat ve Bağlantı:** `00:02–00:03` karelerinde havada asılı katın üst köşelerinden yukarıya (kadraj dışındaki vinç koluna/arabasına) uzanan ince koyu çelik halatlar/sapanlar görülür. Kanca bloğunun kendisi kadrajın üstünde kaldığı için doğrudan yakın planda görülmez; ağırlık dört köşeden halatlarla dengelenmiş bir taşıyıcı düzenek hissi verir.
* **Salınım Hareketi:** `00:01–00:04` arasında havada asılı kat tamamen rijit ve durağan inmez; hafifçe yalpalayarak, `00:03–00:04`'te ise belirgin bir açısal eğimle (`~25°–30°`) sarkarak/salınarak alt kattaki bloğun üzerine yaklaşır.

---

## 5. Fizik (Düşüş, Oturma, Sallanma, Devrilme, Yıkılma, Moloz, Toz ve Zamanlamalar)

> **Önemli Gözlem:** Bu 8 saniyelik referans klipte **tam bina devrilmesi, yıkılma veya moloz yığını oluşumu gerçekleşmemektedir.** Klip, katın havada taşınması, eğimli şekilde bırakılması/temas etmesi, ağır biçimde oturması ve temas hattından toz kalkması döngüsüne odaklanır.

* **Havada Asılı Konum ve Yaklaşma (`00:01` – `00:02`, ~1.5 sn):** Yeni kat bloğu üst katın yaklaşık `1–1.5` kat yüksekliği kadar üzerinde asılı durur ve yavaşça alçalır.
* **Eğimli Düşüş / Köşe Teması (`00:03` – `00:04`, ~1.5 sn):**
  * `00:03`'te kat bloğu alt binaya göre belirgin şekilde dönük ve açılıdır.
  * `00:04`'te blok yaklaşık `25°–30°` eğimle aşağı doğru iner ve sol-alt köşesi alttaki katın üst kenarına temas eder (off-center / tilted impact başlangıcı). Bu açısal düşüş, bloğa yüksek kütle ve gerçekçi yerçekimi/atalet hissi kazandırır.
* **Oturma ve Hizalanma (`00:04.5` – `00:05.5`, ~1.0 sn):** Eğik temas eden blok, ağırlığının etkisiyle alt katın düzlemine oturur (settling). Oturma sonrası bloklar arasında ince ama belirgin bir gölge derzi oluşur.
* **Toz Çıkışı ve Dağılımı (`00:05` – `00:06.5`, ~1.5 sn):**
  * `00:05`'te birleşim hattında hafif bir toz başlangıcı görülür.
  * `00:06`'da katın tam oturmasıyla birlikte iki kat arasındaki yatay yarık boyunca **yoğun, dışarı doğru püsküren bir beton tozu bulutu** yayılır ve yavaşça dağılmaya başlar.
* **İkincil Fizik (Kumaş/Çarşaf):** Anlatıcının da belirttiği gibi balkonlardaki çarşaflar rüzgar ve katın oturma sarsıntısıyla hafifçe sallanır.

---

## 6. Efektler (Toz, Parçacık, Kamera Sarsıntısı, Ekran Yazıları, HUD)

* **Toz ve Parçacık Efektleri:** En çarpıcı VFX, `00:06`'da katların birleşme çizgisinden yanlara doğru taşan **hacimli (volumetric/billboard) gri-bej beton tozu bulutudur**. Parçacıklar keskin nokta tanecikleri değil, yumuşak kenarlı, yarı saydam, katmanlı duman/toz bulutları (soft smoke sprites) şeklinde görünür.
* **Kamera Sarsıntısı / Hareket Bulanıklığı:** Hızlı yakın geçişlerde (`00:00`, `00:07`) sinematik motion blur ve dinamik kamera yatışı (roll) bulunur.
* **Oyun İçi HUD:** 3D sahnenin kendisine ait **hiçbir oyun HUD'u (skor, kat sayacı, can, zamanlayıcı, buton vb.) yoktur**; tamamen temiz, sinematik bir sahnedir.
* **Ekran Yazıları (Video Platformu / İçerik Üreticisi Katmanı):**
  * Ekran ortasında sabit, kalın siyah konturlu sarı-beyaz el yazısı/eğik fontla *"bu bir video değil"* yazısı.
  * Alt-orta bölümde konuşmayla senkronize beyaz, siyah gölgeli altyazılar.
  * Sağ kenarda ve en altta YouTube Shorts arayüz simgeleri (Beğen, Yorum, Paylaş, Remix, kanal adı).

---

## 7. Ses İpuçları

* **Mevcut Ses Kanalı:** Videoda baskın olarak Türkçe bir dış ses anlatımı (*"Şu gördüğünüz şey video değil kankiler. Vinçler apartmanı kat kat üst üste diziyor, toz kalkıyor, balkonlardaki çarşaflar sallanıyor, kamera da aralarında uçup..."*) ve altında hafif ritmik bir arka plan müziği yer alır. Doğrudan oyun içi ortam/çarpma efektleri anlatım sesi tarafından bastırılmış veya videoda kısıktır.
* **Görsellerin İşaret Ettiği (Oyunda Olması Gereken) Ses İpuçları:**
  * Ağır beton bloğun oturma anında (`00:04`–`00:06`) düşük frekanslı tok bir **beton çarpma / gümleme (sub-bass thud)** ve hemen ardından **toz/çakıl hışırtısı**.
  * Vinç halatları ve makara hareketi için hafif **metalik gıcırtı ve çelik halat gerilme sesi**.
  * Yüksek irtifada esen **hafif şehir rüzgarı + çarşaf çırpınma sesi** ve uzaktan gelen hafif şehir/şantiye ambiyansı.

---

## 8. Zaman Damgalı Önemli Anlar Listesi (`mm:ss`)

| Zaman | Olay / Görsel Detay |
| :--- | :--- |
| `00:00` | Balkon cephesine çok yakın, hafif eğik sinematik geçiş; renkli balkonlar, asılı çarşaflar ve sağ arka planda sarı vinç. |
| `00:01` | Kamera geri çekilir; iki sarı kule vinç arasında havada asılı duran yeni kat bloğu ve altındaki beton döşeme yüzeyi görünür. |
| `00:02` | Üç çeyrek geniş açı; halatlarla asılı kat bloğu, çevredeki yoğun ağaçlar, şantiye kulübeleri ve komşu apartmanlar kadraja girer. |
| `00:03` | Yüksek kuşbakışı drone açısı; üst kat bloğu açılı/dönük şekilde çatı hizasına yaklaşır, yan cephe beton panel derzleri netleşir. |
| `00:04` | **Kritik fizik anı:** Üst kat ~25°–30° eğimle inerken sol-alt köşesi alt binanın üst kenarına temas eder; yan duvardaki `"08"` şablon numarası görünür. |
| `00:05` | Kamera yan-ön köşeye iner; parlak mavi gökyüzü, hacimli kümülüs bulutları, `"08"` yazılı eskitilmiş yan cephe ve ilk hafif tozlanma görünür. |
| `00:06` | **Kritik VFX anı:** Yeni katın oturduğu yatay birleşim hattından yoğun, dışarı doğru yayılan gri-bej beton tozu bulutu patlar; balkon çarşafları ve şantiye gölgeleri net görülür. |
| `00:07` | Güçlü Dutch angle (`~20°–25°`) ile sarı kule vincin kafes gövdesi ve renkli apartman cephesi arasından yakın, hızlı sinematik uçuş. |

---

## 9. Three.js Oyununda Bu Gerçekçiliğe Ulaşmak İçin Öncelikli 10 Öneri

1. **PBR + Eskitilmiş Prefabrik Beton Trim Sheet ve Decal Kullanımı:** Düz renkli kutular yerine; panel derzleri, yağmur akıntısı lekeleri, kenar kirlenmesi ve şablon kat numaraları (`01`, `02`, ..., `08`) içeren yüksek çözünürlüklü PBR haritalar (`map`, `roughnessMap`, `normalMap`, `aoMap`) kullanın. Her katta farklı numara için hafif `CanvasTexture` veya decal katmanı uygulayın.
2. **Gerçek Girintili Balkon Geometrisi ve Modüler Renk Varyasyonu:** Balkonları düz dokularla boyamak yerine gerçekten içeri gömülü (recessed) geometriyle modelleyin; her katta balkon bölmelerine paletten (`#A24436`, `#4E8082`, `#C89B42`, `#9A958C`) rastgele ama uyumlu renkler, açık/kapalı cam varyasyonları ve koyu iç mekan derinliği ekleyin.
3. **Vertex Shader ile Sallanan Balkon Çarşafları (Mikro Hayat Detayı):** Küçük düzlem (plane) geometrilerini balkon korkuluklarına yerleştirip, basit bir sinüs + gürültü tabanlı vertex shader ile rüzgarda ve kat oturma şokunda dalgalandırın; çok düşük GPU maliyetiyle muazzam gerçekçilik sağlar.
4. **ACES Filmic Tone Mapping + Gerçekçi Gün Işığı Kurulumu:** `renderer.toneMapping = THREE.ACESFilmicToneMapping`, güçlü bir sıcak `DirectionalLight` (PCFSoftShadowMap, 2048+ gölge haritası, kule yükseldikçe takip eden gölge kamerası) ve gökyüzü/zemin geçişli `HemisphereLight` (`#6B94C8` üst, `#6E6A63` alt) ile gölgelerdeki doğal mavi dolguyu yakalayın.
5. **Hacimli Bulutlu Skybox + Uzak Atmosferik Sis:** Düz mavi arkaplan yerine, yüksek kontrastlı kümülüs bulutlu bir HDRI / equirectangular skybox (hem arkaplan hem `scene.environment` IBL yansıması için) ve uzak komşu binaları yumuşatan `THREE.FogExp2` ekleyin.
6. **Ölçek Hissi Veren Çevre Katmanı (InstancedMesh):** Şantiye zemini (toprak + beton karışımı), 2–3 düşük poligonlu şantiye kulübesi, çevreye `InstancedMesh` ile yerleştirilmiş yoğun ağaç kümeleri ve uzak siluet halinde komşu *panelka* blokları ekleyin. Boşlukta yüzen bina yerine gerçek bir mahalle hissi oluşturun.
7. **Sarkaç + Rijit Cisim Fizik Geçişi (Vinç → Düşüş → Oturma):** Kat havadayken halat gerginliği ve sönümlü sarkaç (pendulum) salınımı uygulayın; bırakıldığında (Rapier / Cannon-es gibi bir fizik motoruyla) hafif açısal momentumla düşüp önce bir köşesiyle temas etmesini, ardından ağırlık merkeziyle oturup hafifçe yaylanmasını (settling) sağlayın.
8. **Birleşim Hattı Boyunca Yumuşak Toz Bulutu (Soft Billboard Particles):** Kat alttaki kata çarptığında, yalnızca temas noktasına değil **tüm yatay birleşim kenarı boyunca** dışa doğru hızlanan, boyutu büyüyüp opaklığı azalan, yumuşak duman dokulu (soft alpha radial noise) `InstancedMesh` veya `Points` tabanlı toz bulutları üretin.
9. **Kafes Gövdeli Kule Vinç (Gerçekçi Siluet ve Halatlar):** Düz sarı sütun yerine modüler kafes (lattice truss) parçalarından oluşan `InstancedMesh` kule vinç gövdesi ve katın dört köşesine bağlanan dinamik ince koyu çelik halatlar (`Line` veya ince `CylinderGeometry`) kullanın.
10. **Sinematik Sönümlü Kamera, Hafif Dutch Angle ve Çarpma Sarsıntısı:** Sabit kamera yerine hedefi yumuşak `lerp/damp` ile takip eden, kat yükselirken hafifçe yörünge çizen, çarpma anında kısa ve düşük frekanslı (ağır kütle hissi veren) kamera sarsıntısı + opsiyonel hafif SSAO/N8AO (post-processing ambient occlusion) uygulayan bir kamera sistemi kurun.
