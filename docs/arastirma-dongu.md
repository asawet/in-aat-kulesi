# Oyun Tasarımı Araştırması: Döngüler, Ödül Ekonomisi ve Mahalle Teması

> **Kapsam:** Tarayıcı tabanlı 3D kule dizme + müteahhitlik (tycoon) oyunu (*Anadolu Müteahhidi - Amasya İnşaat Simülasyonu*) için çekirdek/oturum/meta döngü mimarisi, somut sayısal ödül-ekonomi modeli, etik sınırlar, tür mekanikleri ve Türk mahallesi temasına özel ödül tasarımı.
> **Referans Dokümanlar:** [gdd-amasya.md](file:///C:/Users/samet/Desktop/oyunlar/in%C5%9Faat%20kulesi/docs/gdd-amasya.md), [konsept.md](file:///C:/Users/samet/Desktop/oyunlar/in%C5%9Faat%20kulesi/docs/konsept.md)

---

## 1. Üç Katmanlı Oyun Döngüsü ve Aralarındaki Bağlar

Bu oyun iki farklı oyuncu motivasyonunu birleştirir: **anlık beceri/zamanlama gerilimi** (kule dizme) ve **uzun vadeli büyüme/ustalaşma** (müteahhitlik). İki katmanın birbirini beslemesi için döngüler üç zaman ölçeğine ayrılır.

### 1.1. Çekirdek Döngü (Saniyelik: 2,5 – 5 saniye)
Her tekil kat yerleştirme hamlesi eksiksiz bir mikro döngüdür:

1. **Oku & Hazırlan (1,0 – 2,0 sn):** Vinç ucundaki prefabrik kat salınır; rüzgar yönü (balkon çamaşırları + ok göstergesi) ve lazer hizalama rehberi okunur.
2. **Bırak (Anlık):** Oyuncu tıklama / boşluk tuşuyla katı serbest bırakır. Kat, yapay mıknatısla değil gerçek ağırlık ve ivmeyle düşer.
3. **Otur & Hesapla (0,5 – 1,0 sn):** Kat alttaki bloğa temas eder. Sistem 3 veriyi anında ölçer:
   * **Hizalama Yüzdesi:** `%90–100` (Kusursuz), `%60–89` (Orta), `<%60` (Kötü/Yamuk).
   * **Ağırlık Merkezi & Eğim:** Kulenin salınım genliği ve devrilme riski.
   * **Çarpışma Şiddeti & Toz Miktarı:** İrtifa + toz bastırma seviyesine göre hesaplanır.
4. **Tepki & Yüksel (1,0 – 2,0 sn):**
   * Görsel/işitsel geri bildirim (toz bulutu, tok oturuş sesi, lazer parlaması, mikro kamera sarsıntısı).
   * Alt kat camlarından mahalleli tepkisi (konuşma balonu + Türkçe seslendirme).
   * Anlık kira/bahşiş pop-up'ı ekranda belirir, kamera bir kat yukarı süzülür, yeni kat vinçte belirir.

### 1.2. Oturum Döngüsü (İhale / Kontrat: 1,5 – 4 dakika)
Bir tarayıcı oyunu için ideal "kahve molası" süresi 2–3 dakikadır.

1. **İhale Seçimi (10 – 15 sn):** Aktif ilçede (Suluova / Merzifon / Amasya Merkez) 2–3 kontrat seçeneği sunulur (hedef kat sayısı, rüzgar profili, özel koşul, tahmini kazanç).
2. **İnşa Aşaması (60 – 210 sn):** Oyuncu çekirdek döngüyü tekrarlayarak hedef kata ulaşır. Yükseldikçe rüzgar artar, manzara değişir, gerilim tırmanır.
3. **Risk-Ödül Kararı (Opsiyonel +15 – 30 sn):** Hedef kata ulaşıldığında oyuncu binayı güvenle **teslim edebilir** veya ekstra gelir için **+2/+3 teras-çatı katı** riski alabilir.
4. **Teslim & Hesap Özeti (10 – 15 sn):**
   * `İhale Bedeli + Kat Kira Geliri + Hizalama/Kombo Bonusu + Mahalleli Bahşişi - Tamir Kesintisi = Net Kazanç (₺)`
   * `Prestij Puanı` + `Komşu Memnuniyeti` güncellenir.
   * Kule devrilirse oyuncu sıfır almaz; tamamlanan sağlam katlardan **%35–40 enkaz/işçilik ödemesi** alır (emeğe saygı).

### 1.3. Meta Döngü (Oturumlar Arası: 15 dk – birkaç saat)
1. **Sermaye & Prestij Birikimi:** Kontratlardan gelen `₺` ve `Prestij` birikir.
2. **Atölye / Garaj Yükseltmeleri:** 5 ana ekipman geliştirilir (Vinç Motoru, Çelik Halat, Lazer Rehber, Toz Bastırma, Prefabrik Malzeme).
3. **Bölge & Harita İlerlemesi:** Belirli sermaye, prestij ve ekipman eşiğinde yeni ilçe açılır (`Suluova → Merzifon → Amasya Merkez → Türkiye Haritasında Yeni İller`).
4. **Şehir İzi & Rekorlar:** Tamamlanan en iyi binalar ilçe silüetinde görünür, `LocalStorage` üzerinde ilçe rekorları ve unvanlar saklanır.

### 1.4. Döngüler Arası Bağlantı Mimarisi

```mermaid
flowchart TD
    subgraph Core["Çekirdek Döngü (2.5 - 5 sn)"]
        A["Salınımı & Rüzgarı Oku"] --> B["Katı Bırak"]
        B --> C["Fiziksel Oturuş & Hizalama %"]
        C --> D["Toz, Mahalleli Tepkisi, Bahşiş"]
        D --> A
    end

    subgraph Session["Oturum Döngüsü (1.5 - 4 dk)"]
        E["İhale / Kontrat Seç"] --> A
        C -- "Hedef Kata Ulaşıldı" --> F["Teslim Et veya Ekstra Kat Riski"]
        F --> G["Hesap Özeti: ₺ + Prestij + Memnuniyet"]
    end

    subgraph Meta["Meta Döngü (Oturumlar Arası)"]
        G --> H["Atölye Yükseltmeleri (5 Sistem)"]
        G --> I["İlçe Kilidi (Suluova -> Merzifon -> Merkez)"]
        H -- "Daha Stabil Vinç, Lazer, Az Toz, Yüksek Kira" --> A
        I -- "Yeni Rüzgar, Yüksek Kat, Yeni Manzara" --> E
    end
```

**Kritik Bağ Kuralları:**
* **Aşağıdan Yukarıya (Beceri → Ekonomi):** Çekirdek döngüdeki `%90+` hizalama yalnızca anlık puan değil; oturum sonu kira çarpanını, bahşiş havuzunu ve prestij hızını belirler.
* **Yukarıdan Aşağıya (Meta → His):** Meta yükseltmeler yalnızca sayı artırmaz; doğrudan çekirdek döngüdeki **oynanış hissini** (salınım kontrolü, rüzgar direnci, lazer görüşü) ve **görsel kaliteyi** (sıvasız betondan klimalı/çiçekli daireye) değiştirir.

---

## 2. Ödül ve Dopamin Döngüsü (Somut Sayılarla)

### 2.1. Psikolojik Ödül Mekanizmaları

| Mekanizma | Uygulama Biçimi | Oyuncu Hissi |
| :--- | :--- | :--- |
| **Beceri Tabanlı Değişken Ödül** | Rastgele sandık yok; bunun yerine şantiye anında ortaya çıkan **Rüzgar Hamlesi Bonusu** (sert rüzgarda `%90+` koyunca `x1.5` anlık bahşiş), rastgele gelen **Muhtar/Belediye Teftişi** (3 kat üst üste tozsuz koy = ekstra prestij) ve yeni taşınan kiracıdan **Sürpriz Bahşiş** (`%15` şansla çay/tatlı ikramı). | Beklenmedik ama hak edilmiş ödül; monotoni kırılır. |
| **Kombo (Jilet Serisi)** | Arka arkaya `%90+` hizalama serisi: `1. kat: x1.0`, `2. kat: x1.25`, `3. kat: x1.50`, `4. kat: x1.80`, `5+ kat: x2.20` (tavan). **Yumuşak Kırılma:** Orta hizalamada (`%60–89`) kombo sıfırlanmaz, 1 kademe düşer; yalnızca kötü hizalamada (`<%60`) sıfırlanır. | Akış (flow) korunur; tek küçük sapma oyuncuyu küstürmez. |
| **Near-Miss (Kıl Payı)** | 1) **Pozitif Near-Miss:** `%86–89` hizalamada *"Neredeyse Jilet!"* uyarısı (hedefe çok yakın olma hissi). 2) **Dramatik Near-Miss:** Kule devrilme eşiğinin `%75`'ine eğilip geri dengelendiğinde 80 ms mikro yavaşlama + dayı repliği (*"Ucuz atlattık usta!"*) + **Denge Kurtarma Bonusu** (`+₺150–₺500`). | Gerilim tatmin edici rahatlamaya dönüşür. |
| **Juice & Geri Bildirim** | **Hit-stop:** Kusursuz temasta `45 ms` mikro duraklama. **Ses:** Kombo arttıkça her katta yarım ton yükselen ritmik onay sesi + tok beton darbesi + Türkçe mahalleli tepkisi. **Görsel:** Yeşil lazer parlaması, balkonda dalgalanan çamaşırlar, kat kenarından yükselen parçacık tozu, ekranda süzülen `₺` ikonları. | Her tıklama fiziksel ağırlık ve tatmin taşır. |
| **İlerleme Hissi (3 Eksen)** | 1) **Dikey:** Sokak → çatı → bulut → gün batımı manzarası. 2) **Estetik:** Gri kaba beton → sıvalı → boyalı → klimalı/tenteli/çiçekli balkon. 3) **Coğrafi:** Suluova → Merzifon → Amasya Merkez. | Sayıların ötesinde gözle görülür büyüme. |
| **"Bir Tur Daha" Etkisi** | Kontrat sonu ekranında **Yakın Eşik (Goal-Gradient)** çubuğu: *"Vinç Motoru Sv.4 için sadece ₺1.100 kaldı!"* + tek tıkla *"Yeni İhale"* butonu (sıfır bekleme, sıfır menü kalabalığı). | Baskısız, doğal devam etme isteği. |

---

### 2.2. Hizalama Kalitesi Çarpanları

| Hizalama Aralığı | Etiket | Kat Kira Çarpanı | Kombo Etkisi | Bahşiş Şansı | Tamir Kesintisi | Toz Çarpanı |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **%90 – %100** | Kusursuz (Jilet) | `x1.50` | `+1 kademe` | `%100` (yüksek) | `%0` | `x0.3` |
| **%60 – %89** | Orta (Standart) | `x1.00` | `-1 kademe` | `%20` (küçük) | `%0` | `x1.0` |
| **%0 – %59** | Kötü (Yamuk) | `x0.45` | `Sıfırlanır` | `%0` | `Kat gelirinin %15'i` | `x2.0` |

---

### 2.3. 10 Seviyelik Kontrat Süresi ve Ödül Eğrisi

Oyunun 3 Amasya ilçesi toplam **10 ilerleme kademesine** (Seviye 1–10) bölünür. Bu yapı hem zorluk artışını pürüzsüzleştirir hem de 10 seviyelik makine yükseltmeleriyle birebir hizalanır.

* **Taban İhale Geliri Formülü:** `Taban(L) = 1.000 * (1.48 ^ (L - 1))` (okunaklı yuvarlama ile)
* **Ortalama Net Kazanç:** Ortalama bir oyuncunun (`%35` kusursuz, `%55` orta, `%10` kötü hizalama + bahşiş) tek kontrattan elde edeceği beklenen `₺`.

| Seviye | İlçe | Hedef Kat | Kontrat Süresi | Rüzgar Profili | Taban İhale (₺) | Ortalama Net Kazanç (₺) | Kusursuz Tavan (₺) | Prestij Ödülü |
| :---: | :--- | :---: | :---: | :--- | :---: | :---: | :---: | :---: |
| **1** | Suluova | 10 | 55 – 70 sn | Çok Hafif | 1.000 | 1.350 | 1.950 | +20 |
| **2** | Suluova | 12 | 65 – 85 sn | Hafif | 1.500 | 2.050 | 3.000 | +30 |
| **3** | Suluova | 15 | 80 – 100 sn | Hafif-Orta | 2.200 | 3.050 | 4.500 | +45 |
| **4** | Merzifon | 20 | 105 – 130 sn | Orta | 3.300 | 4.600 | 6.800 | +65 |
| **5** | Merzifon | 24 | 120 – 150 sn | Orta-Sert | 4.800 | 6.750 | 10.000 | +90 |
| **6** | Merzifon | 28 | 135 – 165 sn | Değişken | 7.100 | 10.000 | 15.000 | +120 |
| **7** | Merzifon | 30 | 145 – 180 sn | Sert Hamleli | 10.500 | 14.800 | 22.500 | +160 |
| **8** | Amasya Merkez | 36 | 170 – 205 sn | Vadi Rüzgarı | 15.500 | 22.000 | 33.500 | +220 |
| **9** | Amasya Merkez | 42 | 195 – 230 sn | Yüksek İrtifa | 23.000 | 32.800 | 50.000 | +300 |
| **10** | Amasya Merkez | 48+ | 220 – 260 sn | Fırtına Aralıklı | 34.000 | 49.000 | 75.000 | +420 |

> **İlçe Kilidi Eşikleri:**
> * **Merzifon Kilidi:** Suluova'da en az 3 kontrat tamamlama + `150 Prestij` + Vinç Motoru en az `Sv. 3`.
> * **Amasya Merkez Kilidi:** Merzifon'da en az 4 kontrat tamamlama + `650 Prestij` + Çelik Halat en az `Sv. 6`.

---

### 2.4. Yükseltme Fiyat Eğrisi (10 Seviye) ve Tempo (Pacing)

Fiyat eğrisi, gelir eğrisinden (`1.48x`) biraz daha dik (`1.58x`) kurgulanır. Böylece:
* **Erken oyun (Sv. 1–3):** Her **1–2 kontratta** bir yükseltme alınır (hızlı tatmin).
* **Orta oyun (Sv. 4–7):** Her **2–3 kontratta** bir yükseltme alınır (stratejik tercih: önce rüzgar mı, kira mı?).
* **Geç oyun (Sv. 8–10):** Her **3–4 kontratta** büyük bir yatırım yapılır (ustalık ve planlama).

**Fiyat Formülü:** `Fiyat(L) = Taban * (1.58 ^ (L - 1))` (yuvarlanmış değerler)

| Seviye | Kule Vinç Motoru (Taban: ₺1.200) | Çelik Halat & Denge (Taban: ₺1.400) | Lazer Rehber (5 Sv. Eşleme) | Toz Bastırma (5 Sv. Eşleme) | Prefabrik Malzeme (5 Sv. Eşleme) | Hedef Tempo (Kontrat Sayısı) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **1** | Başlangıç | Başlangıç | Başlangıç (Çerçeve) | Başlangıç | Başlangıç (Kaba Beton) | — |
| **2** | 1.200 ₺ | 1.400 ₺ | — | 1.600 ₺ (Sv.2) | 1.800 ₺ (Sv.2 - Sıvalı) | 1 kontrat |
| **3** | 1.900 ₺ | 2.200 ₺ | 2.400 ₺ (Sv.2) | — | — | 1–1,5 kontrat |
| **4** | 3.000 ₺ | 3.500 ₺ | — | 3.800 ₺ (Sv.3) | 4.500 ₺ (Sv.3 - Boyalı) | 1,5–2 kontrat |
| **5** | 4.800 ₺ | 5.600 ₺ | 6.000 ₺ (Sv.3) | — | — | 2 kontrat |
| **6** | 7.500 ₺ | 8.800 ₺ | — | 9.200 ₺ (Sv.4) | 11.000 ₺ (Sv.4 - Klimalı) | 2–2,5 kontrat |
| **7** | 12.000 ₺ | 14.000 ₺ | 15.000 ₺ (Sv.4) | — | — | 2,5 kontrat |
| **8** | 19.000 ₺ | 22.000 ₺ | — | 23.000 ₺ (Sv.5) | 27.000 ₺ (Sv.5 - Lüks/Çiçekli) | 3 kontrat |
| **9** | 30.000 ₺ | 35.000 ₺ | 38.000 ₺ (Sv.5) | — | — | 3–3,5 kontrat |
| **10** | 47.000 ₺ | 55.000 ₺ | — | — | — | 3,5–4 kontrat |

**Yükseltme Etki Bütçesi (Seviye Başına):**
* **Vinç Motoru (1→10):** Salınım sönümleme ve kontrol hassasiyeti her seviyede `+%7` (Sv.10'da `+%63` daha stabil kontrol).
* **Çelik Halat & Denge (1→10):** Rüzgar savrulma direnci her seviyede `+%8` (Sv.10'da `+%72` rüzgar sönümleme).
* **Lazer Rehber (1→5):** Sv.1: Alt çerçeve; Sv.2: Renk geçişi; Sv.3: Dikey hizalama çizgileri; Sv.4: Rüzgar sapma tahmini noktası; Sv.5: Ağırlık merkezi denge göstergesi.
* **Toz Bastırma (1→5):** Her seviyede toz hacmi `-%16` azalır, mahalleli bahşiş çarpanı `+%15` artar.
* **Prefabrik Malzeme (1→5):** Daire kira geliri çarpanı: `x1.00 → x1.25 → x1.55 → x1.95 → x2.50` + görsel cephe evrimi.

---

## 3. Etik Sınır ve Oyuncuya Saygılı Bağlılık

Bu oyun **bağımlılık mühendisliği** değil, **tatmin ve ustalık** üzerine kuruludur.

### 3.1. Kesin Olarak Yasaklanan Öğeler (Kırmızı Çizgiler)
* **Gerçek para / mikro ödeme (IAP) yok:** Tüm yükseltmeler ve ilçeler yalnızca oyun içi emekle açılır.
* **Loot box / gacha / şans kutusu yok:** Oyuncu neye para harcadığını ve tam olarak ne alacağını önceden bilir.
* **Enerji / can / bekleme sayacı yok:** "İnşaatın bitmesi için 15 dakika bekle" veya "5 hakkın bitti" gibi yapay duvarlar kesinlikle konmaz.
* **FOMO ve kayıp baskısı yok:** "Bugün girmezsen mahalleli küser / binaların yıkılır / serin silinir" gibi cezalandırıcı mekanikler bulunmaz.
* **Karanlık UI desenleri yok:** Yanıltıcı butonlar, gizli kesintiler veya oyuncuyu çıkmaktan caydıran sahte uyarılar kullanılmaz.

### 3.2. Oyuncuya Saygılı Bağlılık İlkeleri
1. **Temiz Oturum Sınırları:** Her kontrat 1,5–4 dakikada doğal bir kapanış sunar. Oyuncu dilediği an durabilir; `LocalStorage` otomatik kayıt yapar.
2. **Adil Başarısızlık:** Kule devrildiğinde oyuncunun tüm süresi çöpe gitmez; sağlam çıkılan katlara göre kısmi ödeme (`%35–40`) verilir ve "neden devrildiği" (örn. rüzgar + sola kayma) görsel olarak anlaşılır.
3. **Şeffaf Ekonomi:** Hesap özetinde her kalem (kira, kombo, bahşiş, tamir kesintisi) tek tek gösterilir; oyuncu bir sonraki turda neyi iyileştireceğini bilir.
4. **Duyusal Kontrol:** GDD'de belirtildiği gibi **Şehir/Trafik Sesleri** ve **Mahalleli/Dayı Sesleri** birbirinden bağımsız açılıp kapatılabilir; ek olarak "Kamera Sarsıntısını Azalt" erişilebilirlik seçeneği eklenir.
5. **Doğal Doygunluk:** Bir ilçe tamamlandığında (örn. Suluova bitince) kısa bir kutlama ve nefes alma anı sunulur; oyun oyuncuyu sonsuz ve yorucu bir koşu bandına zorlamaz.

---

## 4. Türde (Kule Dizme + Tycoon) İyi Çalışan Genel Tasarım İlkeleri

Mevcut oyunların adını veya içeriğini kopyalamadan, bu hibrid türde kanıtlanmış 7 temel tasarım ilkesi:

1. **Okunabilir Tehlike Telgrafı (Fair Telegraphing):** Fizik motorlu kule oyunlarında haksızlık hissi oyuncu kaybının bir numaralı sebebidir. Rüzgar yönü veya şiddeti değişmeden `1,5–2 saniye` önce çamaşırların şiddetlenmesi, ses yükselmesi ve hafif yön okuyla oyuncuya ön uyarı verilir.
2. **Ağırlık Merkeziyle Hata Kurtarma (Counter-Weighting):** Tek bir kötü yerleştirmede oyunun anında bitmesi yerine, oyuncu bir sonraki katı hafifçe ters yöne koyarak ağırlık merkezini dengeleyebilmelidir. Bu, gerilimi cezadan **taktiksel kurtarışa** çevirir.
3. **Push-Your-Luck (Teslim Et veya Devam Et):** Kontrat hedefine (örn. 15 kat) ulaşıldığında güvenli teslim hakkı verilir. İsteyen oyuncu "+1 Teras / +2 Çatı Katı" ekleyerek ekstra çarpan kazanabilir; ancak bu ekstra katlarda kule devrilirse yalnızca ekstra bonus yanar, ana ihale garantilenmiş olur (veya risk açıkça belirtilir).
4. **Diegetik (Görsel-Mekanik) İlerleme:** Yükseltmeler yalnızca menüdeki rakamlarda kalmamalı; vinç büyümeli, halat kalınlaşmalı, lazer sahnede görünmeli ve katlar estetik olarak zenginleşmelidir.
5. **Pasif Gelir ile Aktif Becerinin Dengelenmesi:** Tamamlanan binalar ilçe portföyünde küçük bir **pasif kira katkısı** (örneğin bir sonraki kontratın sonunda `%10–20` portföy bonusu) üretebilir. Böylece "kurduğum mahalle bana çalışıyor" tycoon hissi oluşur, ancak pasif bekleyiş aktif oynanışın önüne geçmez.
6. **Kontrat Modifikatörleri ile Çeşitlilik:** Aynı mekaniği farklı bağlamlarda taze tutmak için ihalelere tekil kurallar eklenir:
   * *Hassas Mahalle:* Toz/sarsıntı cezası `x1.5`, ama komşu bahşişi `x2.0`.
   * *Rüzgarlı Vadi:* Yüksek rüzgar, ama taban ihale `+%35`.
   * *Dar Temel:* İlk kat %10 daha dar, ama kusursuz hizalama prestiji `x1.5`.
7. **Kademeli Yükseklik ve Manzara Ödülü:** Her 10 katta bir atmosferik eşik geçilir (sokak gürültüsü azalır, rüzgar sesi artar, ışık sıcaklaşır, kuşlar/bulutlar görünür). Yükselmenin kendisi başlı başına görsel bir ödüle dönüşür.

---

## 5. Türk Mahallesi Temasına Özel Ödül Fikirleri

Oyunun en ayırt edici gücü, soğuk bir şantiye yerine **yaşayan, mizahi ve sıcak bir Anadolu mahallesi** sunmasıdır. Ödül sistemi bu kültürle bütünleşmelidir:

### 5.1. Mahalle Bahşiş Sistemi (Anlık & Sıcak Ödüller)
* **Çay-Simit Parası:** Arka arkaya 3 kat tozsuz/sarsıntısız konduğunda alt kattan teyze veya dayı balkondan uzanır (`+₺100–₺400` ölçeklenen anlık bonus).
* **Usta Eli Bahşişi:** `%95+` hizalamada *"Jilet gibi oturdu usta!"* repliğiyle ekrana fırlayan altın madeni para/bahşiş ikonu.
* **İkram Bonusu (Nadir):** Bir binada sıfır kötü hizalama yapıldığında teslim anında *"Aşure / Börek İkramı"* — bir sonraki kontratta ücretsiz toz bastırma desteği veya `+%10` moral bonusu.

### 5.2. Komşu Memnuniyeti Endeksi (0 – 100 Puan)
Her kontratta toz miktarı, sert düşüş sayısı ve hizalama kalitesi **Komşu Memnuniyeti** puanını belirler:
* **85 – 100 (Mahallenin Gözdesi):**
  * **Esnaf İndirimi:** Atölyedeki bir sonraki yükseltmede `%8` indirim ("Nalbur Ahmet Abi'den komşu kıyağı").
  * **Muhtar Teşekkür Belgesi:** Kontrat prestijine `+%25` bonus.
* **50 – 84 (İdare Eder):** Standart ödüller, karışık ama sevimli mahalleli yorumları.
* **0 – 49 (Şikayet Yağmuru):** İlerleme engellenmez; ancak bahşişler kesilir, pencerelerden bolca komik serzeniş (*"Camları yeni silmiştim!"*, *"Avize düştü!"*) duyulur ve küçük bir temizlik/tamir bedeli düşülür.

### 5.3. Prestij ve Unvan Basamakları
Prestij yalnızca bir sayı değil, oyuncunun Amasya'daki sosyal statüsüdür:
1. `0 – 149:` **Çırak Müteahhit** (Suluova)
2. `150 – 399:` **Mahalle Kalfası** (Merzifon Kilidi)
3. `400 – 649:` **İyi Niyetli Usta** (Merzifon Özel İhaleleri)
4. `650 – 1.199:` **Amasya Müteahhidi** (Amasya Merkez Kilidi)
5. `1.200 – 1.999:` **Yeşilırmak Mimarı** (Prestijli Rezidans İhaleleri)
6. `2.000+:` **Anadolu Efsanesi** (Şehir silüetinde altın tabela + sonraki il hazırlığı)

### 5.4. Yaşayan Apartman Kozmetik Ödülleri
Yüksek hizalama ve memnuniyetle bitirilen binalar, şehir silüetinde ve bina detaylarında kalıcı/görsel ödüller kazanır:
* **Apartman İsim Tabelası:** Bina girişine tematik tabelalar (*"Huzur Apt."*, *"Yeşilırmak Konakları"*, *"Amasya Elması Apt."*) veya oyuncunun belirlediği müteahhit adı.
* **Çatı & Balkon Süslemeleri:** Kusursuz binaların çatısında güneş enerjisi paneli, güvercinlik; balkonlarında sardunya saksıları, gölgelik tente ve akşam saatlerinde sıcak pencere ışıkları.
* **Mahalleli Replik Defteri (Koleksiyon):** Oyuncunun farklı durumlarda (toz, sarsıntı, rüzgar, kusursuz seri, kıl payı kurtarış) tetiklediği komik Türkçe karakter replikleri bir "Mahalle Günlüğü"nde toplanır — tamamen keşif ve mizah odaklı, sıfır baskı.
