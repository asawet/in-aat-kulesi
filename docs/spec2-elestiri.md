# SPEC v2 Teknik ve Tasarım Eleştirisi (`Amasyalı Müteahhit: Toz Koparan`)

**İncelenen Dokümanlar:** `SPEC.md` (v2), `docs/SPEC-v1.md` (v1), `docs/arastirma-dongu.md`, `docs/gdd-amasya.md`

Bu rapor; `SPEC.md` (v2) dokümanındaki **ekonomi dengesi**, **aşama (milestone) sırası**, **ölçülemeyen kabul kriterleri** ve **üç kritik teknik riski** (Rapier + deterministik fizik geçişi, Web Speech API Türkçe ses kısıtları, 40+ kat `.glb` mobil performansı) kodlamaya geçmeden önce düzeltilebilir somut yamalarla eleştirir.

---

## Özet Risk Matrisi

| Kod | Alan | Sorun | Şiddet | Etki |
| :---: | :--- | :--- | :---: | :--- |
| **E1** | Ekonomi | Kira tabanı, malzeme/ilçe çarpanları ve prestij kazanımı tanımsız | **P0 (Bloklayıcı)** | `src/economy.js` yazılamaz; ilçe kilitleri açılamaz. |
| **E2** | Ekonomi | Süresiz kontratlarda saniye bazlı canlı kira (`+₺/sn`) | **P0 (Enflasyon)** | Teslim etmeden bekleyerek (AFK) sınırsız para basılır. |
| **E3** | Ekonomi | 5 seviyeli yükseltmelere aynı `1200·1.58^(L-1)` formülünün uygulanması | **P1 (Denge)** | Lazer/Toz/Malzeme Sv.5 ~4.7k–7.5k ₺'ye biter; geç oyunda hedef kalmaz. |
| **E4** | Ekonomi | Ek kat çarpanı (`×1.15^n`) tavansız, yıkılma (`%35`) ana ödülü yakıyor | **P1 (Denge)** | Ya kimse risk almaz (`p > %81.3` gerekir) ya da tavansız üstel gelir patlar. |
| **E5** | Ekonomi / Fizik | Sv.10 motor + Merkez `×1.3` vinç ve "daha geniş blok" (`W`) çelişkisi | **P1 (Denge)** | Merkez zorluğu Suluova'nın altına düşer; geniş blokta `%90` hizalama kolaylaşır. |
| **A1** | Aşama Sırası | M1'in Görsel, M4'ün Rapier, M7'nin Karakter olması | **P1 (Mimari)** | Mekanik kesinleşmeden model üretimi rework doğurur; yıkılma ekonomisi M3'te test edilemez. |
| **K1** | Kabul Kriterleri | "Her aşamada geçerli" çelişkisi, muğlak FPS ve "okunur" ifadeleri | **P1 (Kalite)** | Otomatik test yazılamaz; M1–M2'de kayıt/ekonomi kriteri kırılır; mobil FPS korumasız. |
| **T1** | Teknik (Fizik) | Parabolik bükülmüş deterministik kulenin Rapier kutularına anlık geçişi | **P0 (Teknik)** | Köşeleri iç içe doğan 40 rijit kutu penetrasyon darbesiyle havaya patlar. |
| **T2** | Teknik (Ses) | Web Speech API'de `tr-TR` ses yokluğu, `voiceschanged` ve mobil jest kilidi | **P1 (UX)** | İngilizce aksanlı bozuk okuma veya iOS/Android'de tamamen sessiz kalma. |
| **T3** | Teknik (Mobil) | 40+ kat `.glb` + donatılar + komşu mahalle + gölge + özel shader | **P0 (Performans)** | `clone()` ile 500–1000+ draw call; mobilde 15–20 FPS ve WebGL bellek çökmesi. |

---

## 1. Ekonomi Dengesi Eleştirisi (Tutarlılık, Enflasyon ve Kilitlenme)

### 1.1. Tanımsız Bırakılan Kritik Parametreler (Kodlanamaz Formüller)
`SPEC.md` ekonomiyi birim testli bir modül (`src/economy.js`) olarak şart koşuyor ancak şu değişkenler dokümanda **hiç tanımlanmamış**:
1. **Taban kira (`₺/sn` / daire), malzeme kalitesi çarpanı (Sv.1..5) ve ilçe çarpanı:** Satır 37 yalnızca *"hizalama çarpanı × malzeme kalitesi × ilçe çarpanı"* diyor; sayısal değer yok. Ayrıca menüdeki *"kontrat başına Günlük Gelir özeti"* (satır 39) ile oyun kapalıyken gelirin birikmemesi birbiriyle çelişiyor ("günlük" hangi zaman birimi?).
2. **Prestij kazanım formülü:** Merzifon `40 prestij`, Amasya Merkez `150 prestij` istiyor (satır 57, 61) ve 5 unvan prestije bağlı (satır 49); ancak **bir kontrattan kaç prestij kazanıldığı, hizalamanın/ek katın prestiji etkileyip etkilemediği ve yıkılmada prestij verilip verilmediği** yazmıyor. (`docs/arastirma-dongu.md`'de 150 ve 650 prestij eşiği vardı; SPEC v2 eşikleri düşürmüş ama kazanım tablosunu silmiş.)
3. **Komşu memnuniyeti (0–100) başlangıç ve değişim miktarları:** Başlangıç değeri (50 mi, 100 mü?), mükemmel/sert/tozlu inişte kaç puan değiştiği ve puanın kontrat bazlı mı yoksa ilçe/profil genelinde kalıcı mı olduğu belirsiz.
4. **Kontrat zorluk kademesi (`k = 1..10`) ile 3 ilçenin eşleşmesi:** Suluova, Merzifon ve Merkez hangi `k` değerlerini kapsıyor? (`arastirma-dongu.md`'deki 1–3, 4–7, 8–10 dağılımı SPEC v2'ye aktarılmamış.)

### 1.2. Enflasyon Riski 1: Süresiz Kontratta Canlı Kira (`+₺/sn`) AFK İstismarı
* **Sorun:** Satır 36'ya göre *"Süre sınırı yalnız Amasya Merkez özel görevlerinde var."* Satır 37–38'e göre ise her daire oyun içinde **saniyede canlı gelir (`+₺/sn`)** üretiyor.
* **Sonuç:** Suluova ve Merzifon'da oyuncu 14 katı dizip "Teslim" düğmesine basmadan (veya son kat vinçte sallanırken) sekmesini açık bırakırsa saniye başına kira sınırsız akar. Tek bir kontratta AFK kalarak tüm oyun sonu yükseltmeleri satın alınabilir.
* **Çözüm:** Kira "gerçek duvar saati saniyesi" üzerinden sınırsız akmamalıdır. İki güvenli seçenek vardır:
  1. Kira yalnızca **aktif kat yerleştirme penceresinde** (kat başına en fazla `5 sn` tavanlı) işler; kat bırakılmazsa sayaç duraklar ("Şantiye Beklemede").
  2. Daha temizi: Oyun içindeki `₺/sn` göstergesi **portföy kira hızını** temsil eder; kontrat sonundaki kira ödemesi gerçek süreyle değil, **yerleştirilen katların toplam kira puanıyla** (`Σ kat_kirası`) hesaplanır.

### 1.3. Enflasyon Riski 2: 5 Seviyeli Yükseltmelerde Fiyat Çöküşü
* **Sorun:** Yükseltme fiyatı için tek bir formül verilmiş: `1200 · 1.58^(seviye−1)` ₺ (satır 45).
  * Öncelikle `seviye` indisi muğlaktır: Başlangıç seviyesi `1` ise ilk yükseltme (Sv.1→2) `seviye=1` (`1.200 ₺`) mi, `seviye=2` (`1.896 ₺`) mi?
  * Daha önemlisi: Vinç motoru ve halat **10 seviye** iken; Lazer rehber, Toz bastırma ve Malzeme kalitesi **5 seviyedir**.
* **Sayısal Çöküş:** Başlangıç Sv.1 kabul edilip 4 satın alma (Sv.2..5) aynı formülle fiyatlandırılırsa, 5 seviyeli bir yükseltmenin **son seviyesi (Sv.5)** yalnızca `1200 · 1.58^3 = 4.733 ₺` (indis 2..5 alınırsa `7.478 ₺`), toplam 1→5 maliyeti ise sadece `10.175 ₺` (`16.077 ₺`) tutar!
* Oysa `k=8..10` (Amasya Merkez) kontratlarının sadece taban ödemesi `15.557 ₺ – 33.814 ₺` arasındadır:

| Kademe (`k`) | Kontrat Tabanı `1000·1.48^(k-1)` | 10 Sv. Yükseltme Maliyeti `1200·1.58^(k-1)` | 5 Sv. Yükseltme (Aynı Formülle!) |
| :---: | :---: | :---: | :---: |
| 1 | 1.000 ₺ | — (Başlangıç Sv.1) | — (Başlangıç Sv.1) |
| 2 | 1.480 ₺ | 1.200 ₺ (Sv.2) | 1.200 ₺ (Sv.2) |
| 4 | 3.242 ₺ | 3.005 ₺ (Sv.4) | 3.005 ₺ (Sv.4) |
| 5 | 4.798 ₺ | 4.748 ₺ (Sv.5) | **4.748 ₺ (Sv.5 — TAVAN!)** |
| 8 | 15.557 ₺ | 18.926 ₺ (Sv.8) | *Satın alınacak seviye kalmadı* |
| 10 | 33.814 ₺ | 47.400 ₺ (Sv.10) | *Satın alınacak seviye kalmadı* |

* **Sonuç:** Oyuncu daha Merzifon'un başında Lazer L5, Toz L5 ve Malzeme L5'i tamamen bitirir; oyunun ikinci yarısında para harcayacak 3 ana sistem devre dışı kalır.
* **Çözüm:** `docs/arastirma-dongu.md` (Bölüm 2.4) tablosundaki gibi 5 seviyeli yükseltmelerin taban fiyatı ayrıştırılmalı ve adım çarpanı **iki kat dik** (`1.58² ≈ 2.50`, örn. `1800 · 2.50^(L-2)` → `1.800, 4.500, 11.250, 28.125 ₺`) yapılmalıdır.

### 1.4. Ek Kat Riski (`×1.15`) vs Yıkılma Cezası (`%35`) Dengesizliği
* **Sorun 1 (Caydırıcı Beklenen Değer):** Hedef kata ulaşmış oyuncu teslim ederse ödülün `%100`'ünü alır. `+1` ek kat dener ve yıkılırsa toplam ödül `%35`'e düşüyorsa, tek bir ek kat denemesinin matematiksel olarak kârlı olması için başarı olasılığı `p`:
  $$1.15 \cdot p + 0.35 \cdot (1 - p) > 1.00 \implies 0.80p > 0.65 \implies p > \%81.25$$
  30–40. katta yüksek rüzgârda `%81.25` üzeri başarı şansı çok yüksek bir eşiktir; rasyonel oyuncu birkaç acı kayıptan sonra **asla ek kat denemez**, "Push-Your-Luck" mekaniği ölür.
* **Sorun 2 (Üst Sınır Yokluğu → Enflasyon):** Tersine, Sv.10 ekipmanlı usta bir oyuncu ek katlarda yıkılmıyorsa ve ek kat sayısında üst sınır yoksa `1.15^n` üstel patlar (`+10` ek kat = `×4.05`, `+15` ek kat = `×8.14`).
* **Çözüm:**
  1. Ek kat sayısına kontrat başına **tavan** koyun (örn. en fazla `+5` çatı/teras katı → maks. `1.15^5 ≈ ×2.01`).
  2. Hedef kata ulaşıldığında **ana taban ihale bedelinin `%60–70`'i garantiye alınsın**, ek katta yıkılma yalnızca ek kat bonusunu ve kalan kısmı yaksın (hedef öncesi yıkılmada `%35` kuralı aynen kalsın).

### 1.5. Kilitlenme (Soft-Lock), Negatif Gelir ve Ölçeklenmeyen Sayılar
* **Tamir Kesintisi (`%15`) Belirsizliği:** Satır 22'de kötü hizalama (`a < 60`) için *"kira ×0.45, tamir kesintisi %15"* deniyor. Eğer bu `%15` **kontrat taban ödemesinin** `%15`'i ise, 7 kötü iniş yapan acemi oyuncunun kontrat geliri **sıfırın altına (negatife)** düşer (`7 × %15 = -%105`). Kesintinin **yalnızca o katın ürettiği brüt gelirin** veya toplam kazancın en fazla `%30` tavanlı bir kesintisi olduğu açıkça yazılmalı, net kontrat kazancı asla `< 0` olmamalıdır.
* **Kaçan Kat Kuralı Kayıp:** `SPEC-v1`'de `|dx| > W/2` olduğunda kat kaçıyor ve **3 kaçırmada oyun bitiyordu**. `SPEC v2`'de can/kaçırma sınırı var mı, kaçan katta `%35` ödeme mi veriliyor yoksa inşaat devam mı ediyor hiç belirtilmemiş.
* **Bahşişin Geç Oyunda Anlamsızlaşması:** `20 + 5·seri` ₺ (satır 40) sabit kalmış. `k=1`'de (1.000 ₺ kontrat) 12 mükemmel iniş `690 ₺` bahşiş verirken (kontratın `%69`'u!), `k=10`'da (33.814 ₺ kontrat) aynı seri yine `690 ₺` verir (kontratın `%2`'si). Bahşiş formülü kontrat kademesi veya malzeme çarpanıyla ölçeklenmelidir: `(20 + 5·min(seri, 10)) · malzemeÇarpanı · ilçeÇarpanı`.
* **Zorluk Eğrisinin Tersine Dönmesi & Geniş Blok Paradoksu:**
  * Vinç motoru 10 seviyede `−%4 / seviye` (Sv.1→10 arası 9 adımda `−%36`, 10 adımda `−%40`) salınım hızı/genliği düşürüyor. Amasya Merkez'de vinç çarpanı `×1.3` (satır 60). `1.3 × (1 − 0.36) = 0.832 < 1.0`! Yani **Amasya Merkez'deki Sv.10 vinç, Suluova'daki başlangıç vincinden (`1.0`) daha yavaş ve kolay** hale geliyor.
  * Satır 60'ta Amasya Merkez için *"Kat blokları daha ağır ve geniş"* deniyor. Hizalama formülü `r = |dx| / (W/2)` olduğu için blok genişliği `W` büyüdükçe aynı `dx` hatası **daha yüksek hizalama yüzdesi** üretir (`W=8 m` iken `%90` için `|dx| ≤ 0.40 m`; `W=10 m` olursa `|dx| ≤ 0.50 m`!). En zor ilçede mükemmel oturtmak matematiksel olarak kolaylaşır. (Not: `SPEC-v1`'de kusursuz eşiği `|dx| ≤ 0.30 m` yani `%92.5` idi; `SPEC v2` bunu `%90` ile zaten `%33` kolaylaştırmış durumda.)

---

## 2. Aşama Sırası (M1 → M7) Eleştirisi

Mevcut sıra: `M1 Görsel → M2 Hizalama ve his → M3 Meta → M4 Rapier → M5 Ses → M6 İlçe atmosferleri → M7 Karakterler`.

### Neden Riskli?
1. **"Önce Sanat, Sonra Oyun" Tuzağı (M1 en başta):** M1'de Blender kat modelleri (`floors.glb`), Gemini dokuları ve sıva shader'ı üretiliyor. Ancak katların görsel varyasyonları doğrudan **M3'teki Malzeme Kalitesi (Kademe 1/3/5)** yükseltmesine ve **M6'daki Amasya Merkez geniş kat bloklarına** bağlı. Mekanik ve blok boyutları (M2–M4) test edilmeden M1'de üretilen `.glb` modelleri ve çarpıştırıcı ölçüleri M3/M4/M6'da tekrar modellenecek (rework).
2. **M3 (Ekonomi/Kontrat) ile M4 (Rapier Yıkılma) Tersliği:** M3'te kontrat teslimi, ek kat riski ve *"yıkılırsa yapılan işin %35'i ödenir"* kuralı kodlanıyor; fakat yıkılma ve devrilme fiziği M4'e bırakılmış. M3'te kontrat başarısızlık akışı eksik kalacak veya geçici kod yazılıp M4'te çöpe atılacak. Daha kritiği, Rapier WASM entegrasyonu ve 40+ kat fizik geçişi en büyük teknik risktir; projenin ortasına (M4) bırakılmamalıdır.
3. **Çekirdek Özelliğin Parçalanması (M2 – M5 – M7):** `SPEC-v1`'de *"en önemli özellik"* olarak tanımlanan mahalleli tepkileri üç ayrı aşamaya dağılmış: tozdan etkilenen teyze bahşişi M2/M3'te, konuşma sentezi M5'te, karakterler/HUD portreleri/replik defteri ise en sonda (M7). Oyunun ruhunu veren mahalleli tepkisi son aşamaya kadar yarım kalır.

### Önerilen Yeni Aşama Sırası
1. **M1 — Çekirdek Hizalama, His ve Hibrit Fizik İskeleti (Eski M2 + M4):** Mevcut prosedürel/yer tutucu kutularla `a = 100·(1-r)`, lazer L1–L5, Jilet Serisi, hit-stop, near-miss **ve** deterministik modelden Rapier yıkılmasına geçişin 45 katlı stres testiyle doğrulanması.
2. **M2 — Ekonomi, Kontratlar, Meta ve Kayıt (Eski M3):** `src/economy.js`, kontrat/ek kat döngüsü, yükseltmeler, ilçe kilitleri, sürümlü `localStorage` ve ana menü akışı. (Oyun uçtan uca oynanabilir hale gelir.)
3. **M3 — Blender Kat Mimarisi, Shader ve Optimizasyon (Eski M1):** Ölçüleri kesinleşmiş `floors.glb` (A/B/C + çatı + `PROP`), `InstancedMesh`/atlas mimarisi, malzeme kalitesi (1/3/5) görünüm geçişleri ve sıva shader'ı.
4. **M4 — Yaşayan Mahalleli: Karakterler, HUD Portreleri ve Ses/TTS (Eski M7 + M5):** 3D teyze/dayı/genç, HUD portreleri, replik defteri, iki kanallı WebAudio ortam sesi + Türkçe TTS (ve sessiz/prosedürel ses yedeği).
5. **M5 — İlçe Atmosferleri ve Cilalama (Eski M6):** Suluova, Merzifon ve Amasya Merkez (Yeşilırmak, kaya mezarları, yalıboyu, trafik yoğunluğu) sahne farklılaştırması ve son performans/mobil cilası.

---

## 3. Ölçülemeyen ve Çelişkili Kabul Kriterleri

### Tespit Edilen Sorunlar
1. **"Her aşamada geçerli" Başlığı Çelişkisi (Satır 122):** Kabul kriterleri listesinin tamamı *"her aşamada geçerli"* olarak işaretlenmiş; ancak listede *"Ekonomi fonksiyonları birim testli"* ve *"Kayıt: sayfa yenilenince ₺, seviyeler ve kilitler aynen geri gelir"* maddeleri var. Mevcut plana göre ekonomi ve kayıt **M3'te** eklendiği için **M1 ve M2 bu kabul kriterlerini geçemez**. Kriterler *"Taban Kriterler (M1+)"* ve *"Aşama Kapısı Kriterleri"* olarak ikiye ayrılmalıdır.
2. **Bağlamsız Performans Kriteri (`1280×720'de ortalama FPS ≥ 50`):**
   * Hangi sahnede? Suluova 5. katta 60 FPS alan oyun, Amasya Merkez 45. katta yıkılma + Rapier + trafik + toz anında 12 FPS'e düşebilir ve "ortalama FPS ≥ 50" kriterini yine de kağıt üzerinde geçebilir.
   * **%1 Low / maksimum kare süresi (frame spike)** kriteri yok (örn. Rapier devreye girdiğinde 200 ms takılma ortalamayı bozmaz ama deneyimi bozar).
   * **Mobil performans kriteri tamamen eksik:** `390×844` yalnızca arayüz okunurluğu için yazılmış; 40+ katlı `.glb` sahnesinin mobil/orta segment GPU veya CPU kısıtlaması (4× CPU throttle) altındaki FPS, draw call ve VRAM bütçesi tanımlanmamış.
3. **Öznel Arayüz Kriteri (`390×844'te HUD ve menü okunur`):** "Okunur" kelimesi otomatik veya nesnel test edilemez. Küçük ekranda parmakla basılamayan `20×20 px` düğmeler veya üst üste binen konuşma balonu ile "Teslim Et" butonu bu muğlak tanımı geçebilir.
4. **`SPEC-v1`'den Kaybolan Regresyon Kriterleri:** `SPEC-v1`'de bulunan çok değerli üç otomatik kriter v2'de silinmiş:
   * `?bot=1&chaos=1` ile 5 tepki türünün tamamının tetiklenmesi (`__game.reactionsSeen > 0`) ve balonun ekran içinde kalması.
   * Art arda 10 hızlı yeniden başlatma + sekme değiştirme sonrası sahnedeki 3D nesne/Rapier gövde sayısı ile oyun mantığındaki kat sayısının eşit kalması (bellek sızıntısı koruması).
   * Ana menü eklendikten sonra `?bot=1` parametresinin menüyü atlayıp hangi ilçe/kontratta başlayacağı tanımsız.

### Önerilen Ölçülebilir Kriter Dönüşümü

| Mevcut İfade (Muğlak) | Ölçülebilir / Test Edilebilir Yeni Kriter |
| :--- | :--- |
| *"Konsolda hata yok."* | 60 sn bot + yıkılma + yeniden başlatma turunda `console.error`, yakalanmamış `pageerror` ve `unhandledrejection` sayısı `= 0`; Three.js WebGL shader derleme hatası `= 0`. |
| *"1280×720'de ortalama FPS ≥ 50."* | **Stres sahnesinde** (Amasya Merkez, 45 kat + trafik + toz + Rapier yıkılma tetiklenmesi): 1280×720'de ort. FPS `≥ 55`, P99 kare süresi `≤ 33 ms` (30 FPS altı spike yok); sahne genelinde `renderer.info.render.calls ≤ 120`, üçgen sayısı `≤ 150.000`. |
| *"390×844'te HUD ve menü okunur."* | 390×844 görünümünde: yatay taşma yok (`scrollWidth <= 390`), tüm etkileşimli düğmelerin (`Teslim`, `Şantiyeye Gir`, `Yükselt`, `Ayarlar`) dokunma alanı `≥ 44×44 CSS px`, gövde metinleri `≥ 13 px`, HUD kutuları ve konuşma balonu `getBoundingClientRect()` ile birbirinin üzerine binmez. |
| *"Ekonomi fonksiyonları birim testli."* | Birim testlere ek olarak **denge simülasyon testi**: `%35 mükemmel / %55 orta / %10 kötü` oynayan deterministik simülasyon botu hiçbir kontratta negatif `₺` almaz; Merzifon kilidini `4–6` kontratta, Merkez kilidini toplam `12–18` kontratta açar; 60 sn AFK beklemek kontrat gelirini `>%10` artıramaz. |

---

## 4. Teknik Riskler ve Çözüm Mimarisi

### 4.1. Rapier + Deterministik Model Geçişi (Hibrit Fizik Çatışması)

`SPEC.md` (satır 92–95), normal oynanışta `SPEC-v1`'in deterministik esneme modelini (`θ`), yalnızca kaçan kat ve yıkılma anında ise **Rapier** rijit gövde fiziğini kullanmayı öngörüyor. Bu geçişte üç ciddi tuzak vardır:

1. **Parabolik Bükülme Kaynaklı Çarpıştırıcı Patlaması (Penetration Explosion):**
   * `SPEC-v1` (satır 37) binayı tek bir `θ` açısıyla eğri bir yay gibi büker: `y` yüksekliğindeki katın görsel yatay kayması `θ·y²/(2N)` ve dönmesi `θ·y/N`'dir.
   * Bu matematiksel bükülmede ardışık eğik katların iç köşeleri geometrik olarak **birbirinin birkaç santimetre içine girer (overlap)**.
   * Yıkılma eşiği (`|θ| > 0.09` veya ağırlık merkezi aşımı) tetiklendiği karede 40 katın tamamına tam boy (`W × 3 × D`) Rapier `Cuboid` çarpıştırıcısı verip `Dynamic` yaparsanız, Rapier iç içe geçmiş 40 kutuyu ayırmak için devasa bir penetrasyon düzeltme itkisi uygular ve **kule doğal devrilmek yerine mermi gibi havaya/yana patlar**.
   * **Çözüm:**
     * Rapier kutu çarpıştırıcılarının dikey yarı-yüksekliğini görsel yüksekliğin `%1–1.5` altında tanımlayın (`halfHeight = 1.48 m` yerine `1.50 m` görsel) veya `solverIterations` ile `maxLinearCorrection` (ERP/depenetration hızı) değerini sınırlayın.
     * Kırılma `i` katında gerçekleştiyse `0 .. i-1` arasındaki sağlam alt katları **`Fixed` (statik)**, yalnızca `i` ve üstündeki katları **`Dynamic`** gövde olarak oluşturun.

2. **`θ'` Açısal Türevinden Başlangıç Hızı Hesabı:**
   * Satır 95 *"yıkılma anındaki esneme hızı başlangıç hızı olur"* diyor; ancak `θ'` tek bir skaler açısal değişim hızıdır (`rad/s`), doğrudan `setLinvel` olarak verilemez.
   * **Çözüm:** Kırılma anında her `j ≥ i` katının görsel konum türevi alınarak kat yüksekliğiyle uyumlu başlangıç hızları atanmalıdır:
     * Çizgisel yatay hız: $v_x(y_j) = \dot{\theta} \cdot \frac{y_j^2}{2N}$ (devrilme yönünde minimum bir eşik hızla birlikte, örn. `sign(θ) · max(|v_x|, 0.6)` m/s, böylece statik ağırlık merkezi yıkılmasında `θ' ≈ 0` olsa bile bina kararlı biçimde devrilir).
     * Açısal hız (Z ekseni): $\omega_z(y_j) = -\dot{\theta} \cdot \frac{y_j}{N}$.

3. **Kaçan Tek Katın Ayaktaki Deterministik Kuleyle Çarpışması ve WASM Maliyeti:**
   * Oyuncu tek bir katı kaçırdığında (`|dx| > W/2`) kule yıkılmaz, deterministik `θ` ile sallanmaya devam eder; sadece kaçan kat Rapier ile devrilip düşer. Eğer ayaktaki kulenin en azından en üst 3–5 katı Rapier dünyasında **`KinematicPositionBased`** çarpıştırıcı olarak her kare senkronize edilmezse, kaçan kat kenardan sekip devrilmek yerine binanın içinden hayalet gibi geçer.
   * Ayrıca `@dimforge/rapier3d-compat` ~1.6–2.2 MB WASM yükü getirir. Başlangıç yüklemesini bloklamamak için asenkron `import()` ile şantiye yüklenirken arka planda başlatılmalı ve her kontrat sıfırlamasında `world.free()` çağrılarak WASM heap sızıntısı önlenmelidir.

---

### 4.2. Web Speech API: Türkçe Ses Bulunamaması ve Tarayıcı Kısıtları

`SPEC.md` (satır 99–101), mahalleli replikleri için Web Speech API (`speechSynthesis`) kullanımını ve *"ses yoksa yalnız balon çıkar"* kuralını koyuyor. Pratikte dört kritik tarayıcı davranışı bu varsayımı bozar:

1. **Türkçe (`tr-TR`) Ses Yokluğunda "İngilizce Aksanla Türkçe Okuma" Felaketi:**
   * Linux masaüstü tarayıcılarında, Türkçe TTS paketi indirilmemiş Windows/Android kurulumlarında veya bazı gizlilik odaklı tarayıcılarda `speechSynthesis.getVoices()` listesinde `tr` dil kodlu ses bulunmaz.
   * Bu durumda `utterance.lang = 'tr-TR'` atayıp `speechSynthesis.speak()` çağırırsanız birçok tarayıcı hata fırlatmaz; **varsayılan İngilizce (`en-US`) ses motoruyla Türkçe metni hecelemeye çalışır** (*"Helal olsun usta"* → anlaşılmaz robotik İngilizce fonetik).
   * **Çözüm:** Kesin filtre zorunludur: `voices.filter(v => /^tr([-_]|$)/i.test(v.lang))`. Liste boşsa **`speak()` kesinlikle çağrılmamalıdır**.

2. **Asenkron Ses Listesi (`voiceschanged`) Yarış Durumu:**
   * Chromium tabanlı tarayıcılarda sayfa ilk açıldığında `speechSynthesis.getVoices()` boş dizi (`[]`) döner; sesler birkaç yüz milisaniye sonra yüklenir. İlk karede kontrol yapılıp sonuç önbelleğe alınırsa sistem Türkçe ses varken bile "ses yok" sanır. `voiceschanged` olayı dinlenmeli ve her seslendirme öncesi dinamik yedek kontrol yapılmalıdır.

3. **Mobil Otomatik Oynatma (User-Gesture) Kilidi:**
   * iOS Safari ve mobil Chrome'da `speechSynthesis.speak()` doğrudan kullanıcı dokunuşu (`pointerdown`/`click`) çağrı yığını içinde tetiklenmezse engellenebilir. Oyunda oyuncu ekrana dokunup katı **bırakır**, ancak mahalleli tepkisi kat **0.6–0.9 saniye düşüp alttaki kata çarptığında** (`requestAnimationFrame` fizik adımında) tetiklenir — yani kullanıcı jesti bağlamı kaybolmuştur!
   * **Çözüm:** Oyuncunun ilk dokunuşunda ("Şantiyeye Gir" veya ilk kat bırakma anında) WebAudio `AudioContext.resume()` ile birlikte `volume = 0` olan boş/tek boşluklu bir `SpeechSynthesisUtterance(' ')` gönderilerek TTS motoru "unlock" edilmelidir.

4. **`pitch` Yok Sayılması, Kuyruk Donması ve Yedek Ses Tasarımı:**
   * Çevrimiçi/bulut tabanlı bazı Türkçe TTS sesleri `pitch` parametresini tamamen yok sayar; teyze/dayı/genç ayrımı sadece `pitch` ile garanti edilemez (varsa kadın/erkek Türkçe ses seçimi + `rate` farkı birlikte kullanılmalı).
   * Chrome'da hızlı art arda `cancel()` + `speak()` çağrılarının kuyruğu kilitlediği bilinen bir hatadır; konuşma başlamadan önce en az 50 ms debounce ve 4 sn watchdog zaman aşımı uygulanmalıdır.
   * **Öneri (Tam Sessizlik Yerine Prosedürel Tepki):** Türkçe TTS bulunamadığında yalnız sessiz balon çıkması oyunun en güçlü mizah/geri bildirim anını zayıflatır. Yedek olarak mevcut WebAudio sentezleyicisiyle karaktere özgü çok kısa (150–300 ms) **duygu tonlamalı mırıldanma/efekt** (teyze: tiz şaşkınlık/kızgınlık tonu, dayı: pes homurdanma, mükemmel: ıslık + alkış) çalınması deneyimi her cihazda canlı tutar.

---

### 4.3. Mobil Performans: 40+ Kat `.glb` + Mahalle + Trafik + Gölgeler

Amasya Merkez kontratlarında **40–50+ katlı** apartman, donatılar (`PROP`: kilim, klima, çanak, saksı, saçak, çamaşır ipi), 3D karakterler, komşu 4–6 katlı binalar, akan trafik, yumuşak gölgeler, ACES ton eşleme ve özel sıva shader'ı aynı sahnededir.

1. **Draw Call Patlaması (`Object3D.clone()` Tuzağı):**
   * `floors.glb` her kat yerleştirildiğinde `scene.clone()` ile çoğaltılırsa ve her katta gövde, pencere/cam, korkuluk, sıva ve 5–6 ayrı donatı mesh/materyali bulunursa: yalnızca apartman kulesi `50 kat × ~8 mesh = ~400 draw call` üretir.
   * Komşu binalar, sokak lambaları, hareketli araçlar, vinç kafesi ve parçacıklarla birlikte sahne **700–1.000+ draw call** sınırına ulaşır. Mobil tarayıcılarda (WebGL2 sürücü darboğazı nedeniyle) 150–200 draw call üzerinde FPS hızla 20'nin altına çakılır.
   * **Çözüm (`InstancedMesh` + Doku Atlası):**
     * 3 kat varyantı (A, B, C) ve tüm `PROP` donatıları **tek bir paylaşımlı doku atlası / materyal** kullanacak şekilde Blender çıkışında birleştirilmeli (`build_floor.py` içinde materyal birleştirme).
     * Kuledeki yerleşmiş katlar ayrı `Mesh` yerine varyant başına birer **`THREE.InstancedMesh`** (toplam 3 gövde + donatı instanced mesh'leri = **< 15 draw call**) olarak çizilmelidir. Her karede deterministik esneme (`θ`) veya Rapier yıkılması sırasında yalnızca `setMatrixAt(i, matrix)` güncellenir; 50 kat için CPU maliyeti mikro-saniyeler mertebesindedir.
     * Malzeme kalitesi (Kademe 1/3/5) farkı ayrı materyal yerine **instance attribute** (`aQualityTier`, `aBaseColor`, `aPlasterWear`) üzerinden shader'a geçirilmelidir.

2. **Özel Sıva Shader'ı ve Yüksek İrtifa Gölge Haritası Darboğazı:**
   * **Fragment Maliyeti:** Sıva dökülme maskesi için fragment shader içinde gerçek zamanlı 3D Simplex/Perlin noise hesaplamak, mobil ekranlarda (`390×844` @ `3x DPR` = `1170×2532` ≈ **3 milyon piksel**) yüksek overdraw ile GPU'yu boğar. Bunun yerine `256×256` tekrarlanan (tileable) tek kanallı bir **gürültü dokusu (baked noise mask)** okunmalı ve `devicePixelRatio` mobilde `Math.min(window.devicePixelRatio, 1.75)` ile sınırlandırılmalıdır.
   * **Gölge Haritası (Shadow Frustum):** 45 katlı bina `135 m` yüksekliğe ulaşır. Tek bir `DirectionalLight` gölge kamerası tüm binayı ve mahalleyi kapsayacak şekilde büyütülürse gölgeler pikselleşir; çözünürlük `4096²` yapılırsa mobil GPU çöker. **Çözüm:** Gölge kamerası (frustum) aktif drone kamerasını takip ederek yalnızca **en üst ~10–12 katlık pencereyi** (veya kamera zemin yakınındayken sokağı) kapsamalı; kameranın görüş alanı altında kalan alt katlarda donatı dalgalanma animasyonları ve karakter güncellemeleri durdurulmalıdır (mesafe bazlı uyutma / LOD).

3. **Gemini Dokuları ve Mobil VRAM Sınırı (iOS WebGL Context Lost):**
   * Gemini ile üretilen ham görseller genellikle `1024×1024` veya `2048×2048` sıkıştırılmamış RGBA tamponlarına açılır (`2048²` tek doku mipmap'lerle ~22 MB VRAM tüketir). İlçe dokuları, karakter portreleri ve bina dokuları birleştiğinde iOS Safari'nin sekme başına VRAM tavanı aşılıp sayfa yeniden yüklenebilir.
   * **Çözüm:** Üretim boru hattında (`npm run build` öncesi veya asset hazırlığında) tüm dokular `≤ 1024×1024` (portreler `256×256`, yüzey dokuları `512×512`) boyutuna indirilmeli, tercihen KTX2 (`Basis Universal`) veya sıkıştırılmış WebP atlas olarak paketlenmeli ve ilçe değişimlerinde önceki ilçenin geometri/dokuları `dispose()` edilmelidir.
