# SPEC Eleştirisi — Mahalle Kulesi (`SPEC.md`)

İncelenen doküman: `SPEC.md` (Kaynak: `docs/konsept.md`).  
Bu rapor; oynanış dengesi, fizik modelindeki matematiksel/yapısal eksikler, kabul kriterlerindeki ölçülemezlikler ve kenar durumlarını teknik düzeyde inceler ve her bulgu için somut düzeltme önerisi sunar.

---

## Kritik Bulgular Özeti

| # | Kategori | Bulgu | Etki |
|---|---|---|---|
| 1 | Fizik & KK-3 | `5–9 m` düşüşten standart yerçekiminde maksimum çarpma hızı `13.29 m/s`'dir; `> 16 m/s` ("Sert düşüş") **asla tetiklenemez**. | Dayı karakteri hiç çıkmaz, KK-3 doğrudan başarısız olur. |
| 2 | Fizik | Görsel bükülme formülü `θ·y²/(2·30)` paydada sabit `30` kullanır; 30. katta (`y=90 m`) yatay kayma `135·θ` (`~12 m`, yani `1.5×W`) olur. | Yüksek katlarda bina aşırı bükülür, vinç menzilinden çıkabilir. |
| 3 | Fizik | "Deterministik ve ölçülebilir" denmesine rağmen `A`, `ω`, `g`, `k(N)`, `c`, `referans hız`, rüzgâr genliği ve açısal darbe birim katsayısı tanımsızdır. | İki farklı geliştirici tamamen farklı oynanan iki oyun üretir. |
| 4 | Oynanış | Tepki önceliği (`sallantı > ... > kusursuz`) ve `~2.6 s` balon süresi (`~1.8 s` tur süresinden uzun) kusursuz hamle geri bildirimini ezer. | Bina eğikken veya hızlı oynarken oyuncu ödül/uyarı tepkilerini kaçırır. |
| 5 | Oynanış | Kusursuz oturtma (`dx=0`) eğik binayı düzeltmeye yetmez; düzeltmek için bilerek kayık atmak ise komboyu sıfırlar ve devrilme darbesi vurur. | Tek hatadan sonra telafisi cezalandıran "ölüm sarmalı" oluşur. |
| 6 | Kabul Kriterleri | "Hiçbir şeyi bozmaz", "görsel olarak yıkılır", "okunur ve oynanır", donanımsız `FPS > 50` ve "5 durum varken 4 tepki" ifadeleri doğrulanamaz. | Otomatik test ve QA onayı nesnel olarak verilemez. |

---

## 1. Fizik Modelindeki Eksikler ve Matematiksel Çelişkiler

### 1.1. Fiziksel Olarak İmkânsız "Sert Düşüş" Eşiği (`> 16 m/s` vs `5–9 m`)
- **Sorun:** Çekirdek döngüde düşüş mesafesi `h = 5–9 m` verilmiş, mahalleli tepkileri tablosunda ise **Sert düşüş** koşulu `çarpma hızı > 16 m/s` olarak tanımlanmıştır. Standart yerçekimi ivmesinde ($g = 9.81\text{ m/s}^2$) serbest düşüş hızı $v_y = \sqrt{2gh}$ ile:
  - $h = 5\text{ m} \implies v_y \approx 9.90\text{ m/s}$
  - $h = 9\text{ m} \implies v_y \approx 13.29\text{ m/s}$
  $16\text{ m/s}$ hıza ulaşmak için en az $13.05\text{ m}$ serbest düşüş veya $g > 14.3\text{ m/s}^2$ yapay yerçekimi gerekir. SPEC'te $g$ tanımlanmadığı gibi kancanın dikey salınım hızı da belirtilmemiştir.
- **Sonuç:** "Dayı" tepkisi normal oyunda hiçbir zaman tetiklenemez ve Kabul Kriteri #3 (*"Dört tepki türünün her biri oyunda tetiklenir"*) doğrudan kırılır.
- **Öneri:** $g$ değerini açıkça tanımlayın (ör. $g = 9.81\text{ m/s}^2$ veya arcade hissiyat için $g = 18\text{ m/s}^2$) ve sert düşüş eşiğini maksimum düşüş mesafesinin %80'ine karşılık gelen hıza (ör. $g=9.81$ için `> 12.0 m/s`) çekin.

### 1.2. Görsel Bükülme Formülünde Sabit Ölçek Hatası (`θ·y²/(2·30)`)
- **Sorun:** Yüksekliği $y$ olan katın yatay kayması $\Delta x(y) = \theta \cdot y^2 / (2 \cdot 30)$ ve dönmesi $\phi(y) = \theta \cdot y / 30$ olarak verilmiş. Buradaki `30` ($10\text{ kat} \times 3\text{ m}$) sabit bırakıldığı için $\theta$ yalnızca 10 katlı bir binada tepe eğim açısını temsil eder.
  - 30. katta ($y = 90\text{ m}$, gün batımı hedefi):
    - Uyarı eşiğinde ($\theta = 0.045\text{ rad}$): tepe katı yatayda $0.045 \times 8100 / 60 = \mathbf{6.075\text{ m}}$ kayar.
    - Yıkılma sınırında ($\theta = 0.089\text{ rad}$): tepe katı yatayda $\mathbf{12.02\text{ m}}$ ($1.5 \times W$!) kayar, dönme açısı $3\theta = 0.27\text{ rad}$ ($\approx 15.5^\circ$) olur.
  - 40. katta ($y = 120\text{ m}$): yıkılma öncesi tepe kayması $\mathbf{21.3\text{ m}}$'ye ulaşır; vinç salınım genliği $A < 21\text{ m}$ ise vinç kulenin tepesine yetişemez bile.
- **Öneri:** Paydadaki sabit `30` yerine anlık bina yüksekliği $H = \max(30, N \cdot 3)$ kullanılmalı ($\Delta x(y) = \theta \cdot y^2 / (2H)$, $\phi(y) = \theta \cdot y / H$) ya da yıkılma eşiği tepe açısı/sapması üzerinden tanımlanmalıdır.

### 1.3. Tanımsız Fizik Sabitleri ve Kararsızlık Riski
- **Sorun:** SPEC *"konsepti ölçülebilir kurallara çevirir"* ve *"özel, deterministik fizik"* iddiasındadır ancak hareket denklemini kurmak için gereken hiçbir parametre verilmemiştir:
  - Vinç yatay genliği $A$, açısal frekansı $\omega$ (ve kat sayısıyla değişimi), kanca dikey salınım fonksiyonu $y_{hook}(t)$.
  - Yay-sönümleyici denklemi ($\ddot{\theta} + c\dot{\theta} + k(N)(\theta - \theta_{eq}) = F_{wind}(t)$) için başlangıç sertliği $k_0$, sönüm katsayısı $c$ ve $k(N)$ azalma yasası (doğrusal azaltılırsa belirli bir katta $k(N) \le 0$ olur ve bina kendiliğinden devrilir).
  - $\theta_{eq} = \alpha \cdot \Delta x_{CoM}$ denge açısı orantı sabiti $\alpha$, rüzgâr genliği/frekansı ve sarsıntı (jolt) formülündeki `referans hız`.

### 1.4. `kayma oranı` Tanım Belirsizliği, İşaret Kaybı ve Birim Hatası
- **Sorun:**
  1. `kayma oranı` hiçbir yerde tanımlanmamıştır: `dx / W` mi, yoksa `dx / (W/2)` mi? (`W=8 m` için `0.18` toz eşiği ilkinde `1.44 m`, ikincisinde `0.72 m` demektir.)
  2. Tabloda `kayma oranı > 0.18` (pozitif skaler) gibi kullanılmıştır; ancak esneme maddesinde `θ'` açısal hızına `kayma oranı × çarpma hızı` darbesi eklendiği yazmaktadır. Eğer `kayma oranı` mutlak değerse (`|dx|/(W/2)`), **sola (`dx < 0`) konan kat bile binaya sağa doğru (`+θ`) açısal hız darbesi verir.**
  3. Boyut analizi: `(boyutsuz) × (m/s)` çarpımı doğrudan `(rad/s)` olan `θ'`'ye ölçek katsayısız eklenirse, `0.5 × 12 m/s = 6 rad/s` darbe oluşur ve `0.09 rad` yıkılma eşiği **15 milisaniyede** aşılarak bina tek darbede yıkılır. Atalet momentiyle ($1/H$ veya $1/N^2$) ölçeklenen bir darbe katsayısı $\beta$ zorunludur.

### 1.5. Statik Ağırlık Merkezi (CoM) ile Dinamik Bükülme Koordinat Çatışması
- **Sorun:** İniş kuralı *"en üst katın (bükülmüş, o anki) konumuna göre `dx` kaymasıyla oturur"* derken, ağırlık merkezi kuralı *"her i katı için üstündeki tüm katların x ortalaması, i katının kenarını (`W/2`) aşarsa"* demektedir:
  - Katların kalıcı konumu yerel (bükülmemiş) eksende $x_{local, n} = x_{local, n-1} + dx_n$ olarak mı tutulacak, yoksa çarpışma anındaki bükülmüş dünya koordinatı mı kaydedilecek? Dünya koordinatı kaydedilirse $\theta$ dengeye dönerken katlar kayar veya ışınlanır; yerel koordinat tutulursa elastik bükülmenin yarattığı ek devrilme momenti ($P\text{-}\Delta$ etkisi) CoM yıkılmasında tamamen yok sayılır.
  - Ayrıca ifade matematiksel olarak `|mean(x_{j>i}) - x_i| > W/2` şeklinde yazılmalıdır (mevcut metin $x_i = 0$ varsayar gibi okunmaktadır).
  - İki ayrı yıkılma koşulu (`CoM > W/2` ve `|θ| > 0.09`) arasındaki ilişki tanımsızdır: $\theta_{eq}$ katsayısına bağlı olarak biri diğerini tamamen işlevsiz bırakabilir.

### 1.6. Yatay Fırlatma Hızı (`v_x`) ve 3D Kamera Paralaksı
- **Sorun:**
  - *"Kat yerçekimiyle düşer, yatay hızını korur."* Vinç $x(t) = A\sin(\omega t)$ hareketi yaparken hız $v_x(t) = A\omega\cos(\omega t)$ olur; yani **vinç tam merkezdeyken ($x=0$) yatay hız maksimumdur!** $5\text{–}9\text{ m}$ düşüş yaklaşık $1.0\text{–}1.35\text{ s}$ sürer; oyuncu merkezde bıraktığında kat havada $A\omega \cdot t_{fall}$ kadar yana savrulur (nişan almayı aşırı zorlaştırır) ve bu yatay çarpma momentumunun `θ'` darbesine etkisi modelde hiç yoktur.
  - Oyun 3D ($W=8, D=6$) ve kamera ön yarıda `±0.35 rad` ($\approx \pm 20^\circ$) yanal açıyla gezinirken fizik yalnızca 2D ($x$ ekseni) çalışır. Perspektif kamera yan açıdayken $z$ derinliği yüzünden oyuncu kancanın üst katla $x$ hizasını yanlış algılar (paralaks hatası).

---

## 2. Oynanış Dengesi (Gameplay Balance)

### 2.1. Hata Telafisi Cezası ve "Ölüm Sarmalı"
- Binanın ağırlık merkezi sağa kaydığında (`+x`), oyuncunun "kusursuz" hamle (`|dx| ≤ 0.3 → dx = 0`) yapması ağırlık merkezini merkeze çekmez, yalnızca mevcut üst katın hizasını korur (hatta üst kat zaten sağdaysa sağdaki kütleyi artırarak alt katlardaki momenti büyütür!).
- Binayı düzeltmek için oyuncunun **bilerek sola kayık (`dx < -0.3 m`)** kat bırakması gerekir. Ancak bilerek kayık bırakmak:
  1. Komboyu sıfırlar (puan cezası),
  2. Büyük bir `kayma oranı × çarpma hızı` darbesi üreterek o an sallanan binayı `|θ| > 0.09` sınırının üstüne itip yıkabilir.
- **Öneri:** Kusursuz oturuşlara küçük bir "sönümleme / denge toplama" bonusu (ör. `θ'` hızını %40 sönümleme) eklenmeli ve denge açısının hangi referansa göre hesaplandığı netleştirilmelidir.

### 2.2. Zorluk Eğrisinin Tanımsızlığı ve Oyuncu Kontrolü Dışındaki Değişkenler
- Vinç salınım hızının ($\omega$) veya genliğinin ($A$) kat sayısıyla artıp artmadığı belirtilmemiştir. Zorluk sadece bina esnemesinden gelirse ilk 10 kat aşırı tekdüze, yüksek katlar ise rüzgâr + düşük yay sertliği yüzünden rastgele/kontrolsüz hissedilir.
- Oyuncu yalnızca **bırakma anını** seçer; kanca aynı anda hem yatay hem dikey (`5–9 m`) salındığı için oyuncu yatayda doğru anı beklerken düşüş yüksekliğini bağımsız kontrol edemez. Buna rağmen yüksekten düşüşte "Yavaş bırak be kardeşim!" diye uyarılması ve sarsıntı cezası (`jolt`) yemesi oyuncu kontrolü (agency) ile geri bildirim arasında kopukluk yaratır.

### 2.3. Puanlamada Aşırı Kombo Dominasyonu
- Taban puan `+10` sabitken kusursuz bonusu `+5×kombo` doğrusal artar (toplam skor kombonun karesiyle $\mathcal{O}(K^2)$ büyür).
- 20 kat üst üste kusursuz yapan oyuncu `1250` puan alırken, 10. katta yalnızca `0.31 m` ile tek bir kusursuz kaçırıp diğer 19 katı kusursuz yapan oyuncu `750` puana düşer (%40 kayıp). Buna karşılık 1. katı koymakla 35. katta rüzgâr altında kat koymak aynı `+10` taban puanı verir.
- **Öneri:** Kombo çarpanına üst sınır (cap, ör. maks `×10`) konmalı veya yüksek katlara hayatta kalma/yükseklik çarpanı eklenmelidir.

### 2.4. Mahalleli Tepkilerinde Öncelik Ezilmesi, Süre Çakışması ve Ölü Bölge
- **Öncelik ezilmesi:** Öncelik sırası `sallantı > sert düşüş > toz > kusursuz` olarak verilmiş. Yüksek katlarda bina sürekli `|θ| > 0.045` salınımındayken oyuncu **kusursuz (`|dx| ≤ 0.3`)** atış yapsa bile öncelik kuralı yüzünden alkış/övgü tepkisi ezilir; oyuncu sürekli yalnızca gencin sallantı uyarısını görür.
- **Tur süresi vs tepki süresi çakışması:** Bir katın düşmesi (`~1.1 s`) + yeni katın gelmesi (`~0.5 s`) = minimum tur süresi `~1.6 s`'dir; oysa karakter animasyonu `~2.6 s` sürer ve *"aynı anda en fazla 1 tepki olur"* kuralı vardır. Aktif tepki varken gelen yeni tepkinin iptal mi edileceği yoksa mevcut tepkiyi yarıda mı keseceği (preempt) belirtilmemiştir. İptal edilirse her iki hamleden birinin tepkisi yutulur.
- **Tepkisiz ölü bölge:** `0.3 m < |dx| ≤ toz eşiği` aralığında, bina sallanmıyorsa hiçbir mahalleli tepkisi tetiklenmez; oyunun "en önemli özelliği" standart hamlelerde sessiz kalır.

---

## 3. Kabul Kriterlerindeki Ölçülemezlikler

| Kriter | Mevcut İfade | Ölçülemezlik / Sorun | Ölçülebilir Revizyon Önerisi |
|---|---|---|---|
| **KK-1** | `npm test` geçer: iniş sınıflandırması, ağırlık merkezi yıkılması, esneme ve puan testleri. | Fizik sabitleri tanımsızken birim testlerin hangi sınır değerleri ve sayısal toleransları doğrulayacağı belirsizdir. | Her alt modül için sınır değer senaryoları (`dx = ±0.3, ±4.0, ±4.01`, çok katmanlı CoM devrilmesi, `dt` bağımsızlığı) tanımlanmalı. |
| **KK-2** | Bot modu (`?bot=1`) 60 saniyede en az 15 kat dizer. Konsolda hata olmaz, FPS 50'nin üstünde kalır. | **1)** `FPS > 50` için hedef donanım, çözünürlük, tarayıcı ve metrik (ortalama vs p95 kare süresi) yok; CI/headless yazılım render'ında (SwiftShader) 50 FPS imkânsızdır. **2)** Botun nasıl oynadığı tanımsız: hep `dx=0` hilesi yaparsa esneme/kaçırma hiç test edilmez. | Donanım profili (ör. M1 / orta seviye masaüstü GPU, 1080p) veya maksimum draw-call/triangle bütçesi verilmeli; botun gerçek girdiyle hedeflenen `dx` dağılımı tanımlanmalı. |
| **KK-3** | Dört tepki türünün her biri oyunda tetiklenir; balon doğru karakterin üstünde görünür. | **1)** Tabloda **5** durum var (Kusursuz, Sert düşüş, Çok toz, Sallantı, Kaçırma/yıkılma), kriter **4** diyor. **2)** Sert düşüş (`>16 m/s`) mevcut fizikle imkânsız. **3)** "Üstünde görünür" için ekran kırpılması (viewport clipping) ölçütü yok. | "Tablodaki 5 tepki durumunun tümü deterministik test senaryolarıyla tetiklenir; balon kutusu karakterin 2D projeksiyonunun üstünde ve %100 viewport sınırları içinde kalır." |
| **KK-4 & 5** | Kaçırılan kat devrilerek düşer. / Bina görsel olarak yıkılır ve oyun biter. | Rapier yokken "devrilerek düşme" ve "görsel yıkılma" tamamen özneldir (animasyon süresi, kırılma noktası `i` katı üstünün hareketi, bitiş ekranı gecikmesi tanımsız). | "Yıkılma tetiklendiğinde girdi kilitlenir, kırılma katı `i` üzerindeki katlar açısal ivmeyle devrilip kamera alt sınırından çıkana (veya `1.5 s` sonunda) oyun bitiş ekranı açılır." |
| **KK-6** | Hızlı yeniden başlatma ve sekme değiştirme hiçbir şeyi bozmaz. | **"Hiçbir şeyi bozmaz"** doğrulanamaz bir ifadedir. Bellek sızıntısı, çift `requestAnimationFrame` döngüsü, sızan zamanlayıcılar veya ses bağlamı kontrolü belirtilmemiştir. | "Arka arkaya 20 yeniden başlatma sonunda Three.js `renderer.info.memory` (geometries/textures) artmaz, eski oyuna ait balon/ses kalmaz; sekme dönüşünde ilk kare `dt ≤ 50 ms` ile sınırlandırılır." |
| **KK-7** | Dar (mobil, 390×844) ekranda arayüz okunur ve dokunarak oynanır. | **"Okunur"** ve **"oynanır"** özneldir: minimum yazı boyutu, kontrast, dokunma alanı, balonların 390px dışına taşmaması ve kaydırma/yakınlaştırma engeli tanımsız. | "`390×844` viewport'ta tüm HUD ve balon metinleri `≥ 14px`, ekran dışına taşma `0px`, buton dokunma hedefleri `≥ 44×44px`, `touch-action: manipulation` ile çift dokunma zoom kapalı." |

---

## 4. Kenar Durumları (Edge Cases)

1. **İlk Katlarda (Kat 1–2) Mahalleli Seçimi ve Zemin Dükkân Katı:**
   - Kural *"en üstten 1–6 kat aşağıda rastgele bir ön pencere ya da balkon"* diyor. Oyuncu henüz 1. katı koyduğunda altında yalnızca zemin kat (dükkân) vardır; dükkânın mahalleli balkonu/çamaşırı olup olmadığı veya karakter çıkıp çıkamayacağı tanımsızdır (dizi indeksi negatif katlara düşebilir).
2. **Sekme Değiştirme (`visibilitychange`) Sonrası `dt` Patlaması ve Vinç Faz Sıçraması:**
   - Sekme arka plana alınıp 30 saniye sonra dönüldüğünde `requestAnimationFrame` zaman farkı (`dt = 30 s`) üstten kırpılmazsa (`dt` clamp yoksa) yay-sönümleyici tek adımda patlayarak binayı anında yıkar. Benzer şekilde vinç konumu `A·sin(ω·t)` içinde duvar saati (`performance.now()`) yerine duraklatılabilir birikimli oyun zamanı (`t_sim`) kullanmazsa kanca aniden başka konuma ışınlanır.
3. **Kat Havadayken Gelen Girdiler, Duraklatma ve Eşzamanlı Yıkılma:**
   - Kat düşerken (`~1.1 s`) veya yeni kat kancaya yüklenirken (`~0.5 s`) oyuncunun art arda tıklaması/Boşluk tuşuna basması durumunda girdi kilidi (input debounce/state lock) tanımlanmamıştır.
   - Kat havadayken altındaki bina önceki darbenin salınımıyla veya rüzgârla `|θ| > 0.09` eşiğini aşıp yıkılırsa havadaki kata ve can sayacına ne olacağı belirsizdir.
4. **"Kusursuz" Snap (`|dx| ≤ 0.3 m` → Tam Ortaya Oturma) Sırasında Görsel Sıçrama ve Darbe:**
   - `dx = 0.29 m` ile çarpan kat "tam ortaya oturur" kuralıyla `dx = 0`'a çekildiğinde `29 cm`'lik anlık görsel ışınlanma (pop) oluşur; kısa bir kayma interpolasyonu (`~80–120 ms`) tanımlanmalıdır. Ayrıca bu durumda açısal hız darbesi (`θ'`) ve toz hesabı için `dx = 0` mı yoksa gerçek çarpma anındaki `0.29 m` mi kullanılacağı belirtilmemiştir.
5. **Kaçan Katın (`|dx| > W/2`) Alt Katlardaki Çıkıntıların İçinden Geçmesi (Clipping):**
   - Fizik motoru (Rapier) kullanılmadığı için, üst katların sağa kaydığı bir binada soldan kaçırılan bir kat düşerken daha solda kalmış alt katların içinden hayalet gibi geçecektir. Basit bir AABB çarpışma/sekme veya dışa doğru devrilme hızı tanımlanmalıdır.
6. **Mobil Dikey Ekranda (`390×844`) Yatay Görüş Alanı (FOV) ve HTML Balon Taşması:**
   - Three.js varsayılan olarak dikey FOV'u sabit tutar; `390×844` (en-boy oranı `0.46`) ekranda yatay FOV yarıdan fazla daralır. `30–42 m` kamera mesafesinde hem vincin sol/sağ salınım uçları hem de 3D konumdan yansıtılan uzun Türkçe çizgi roman balonları ekranın sağından/solundan dışarı taşar. Dikey ekranlarda kamera mesafesi/FOV en-boy oranına göre uyarlanmalı ve HTML balon koordinatları ekran kenarlarına kıstırılmalıdır (viewport clamping).
7. **Tarayıcı Kısıtları (`AudioContext` Autoplay ve `localStorage` İstisnaları):**
   - `?bot=1` ile sayfa doğrudan açıldığında kullanıcı tıklaması gerçekleşmediği için tarayıcı `AudioContext`'i engeller; hata yönetimi yoksa konsola uyarı/hata düşer veya ses hiç çalışmaz.
   - Gizli sekme veya kısıtlı depolama ortamlarında `localStorage.getItem/setItem` çağrısı `SecurityError` / `QuotaExceededError` fırlatabilir; `try/catch` bellekte yedekleme (fallback) zorunlu tutulmalıdır ki KK-2 ("Konsolda hata olmaz") kırılmasın.
