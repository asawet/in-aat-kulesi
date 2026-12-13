# R1 Görsel Gerçekçilik Karşılaştırması

Karşılaştırılan görseller:
- **Mevcut sahne:** `qa/r1-sahne.jpg`
- **Gerçekçilik referansı:** `qa/ref/video-kareler.jpg`
- **Sanat yönü (Amasya mahallesi):** `qa/gen/konsept/cevre-mahalle.png`

Aşağıdaki 10 madde, gerçekçilik etkisine göre büyükten küçüğe sıralanmıştır.

1. **Işık, gölge ve ortam kapatması (AO)**
   - **Eksik:** Aydınlatma aşırı düz ve parlak; sert yönlü güneş gölgesi, güneşli/gölgeli cephe kontrastı ve bina dipleri, saçak altları ile kat birleşimlerinde karanlık temas gölgesi (AO) yok.
   - **Nerede:** Tüm sahne, sokaklar, saçak altları, bina tabanları ve kule kat birleşimleri.
   - **Three.js'te nasıl giderilir:** `HemisphereLight` şiddetini düşürüp alçak açılı sıcak `DirectionalLight` (PCFSoft veya CSM gölge, `normalBias` ayarlı) + HDRI `scene.environment` (`PMREMGenerator`) kullan; bina/kat diplerine bake edilmiş `aoMap` + temas gölgesi decal'i veya post-processing'de `N8AO`/`GTAOPass` ekle. **Maliyet: Düşük–Orta** (baked AO + HDRI düşük; CSM/AO pass orta).

2. **Renk paleti, tonlama ve atmosferik derinlik**
   - **Eksik:** Oyuncak hissi veren aşırı doygun renkler (neon sarı vinç, parlak turuncu çatılar, keskin beyaz cepheler); uzak mesafede hava perspektifi/sis yok, arka plan dağları yapıştırılmış gibi duruyor.
   - **Nerede:** Vinç, tüm çatılar, çamaşır/cephe renkleri ve Amasya kayalık/ufuk hattı.
   - **Three.js'te nasıl giderilir:** `ACESFilmicToneMapping` + `toneMappingExposure` (~0.95) aç, malzeme albedo'larını sıcak-toprak tonlara çekip doygunluğu düşür; `FogExp2` (veya yükseklik bazlı shader sisi) ile uzak binaları ve dağları yumuşat, çizgi film bulutu yerine HDR gökyüzü dokusu kullan. **Maliyet: Düşük**.

3. **Yüzey yıpranması, PBR malzeme ve kat derzleri**
   - **Eksik:** Cepheler ve beton yüzeyler lekesiz plastik gibi; sıva/beton pürüzlülüğü, dikey yağmur-kir akıntısı, katlar arası koyu derz/gölge hattı ve vinç/çit aşınması yok (`video-kareler`'deki temel gerçekçilik farkı).
   - **Nerede:** Oynanan kule modüllerinin yan duvarları ve kat araları, çevre bina sıvaları, şantiye çiti, vinç.
   - **Three.js'te nasıl giderilir:** `MeshStandardMaterial` için `normalMap` + `roughnessMap` (sıva/beton varyasyonu) ekle; `onBeforeCompile` ile world-space kir/yağmur akıntısı ve zemin dibi nem maskesi uygula; kule kat kenarlarına koyu derz bandı ve şablon/aşınma decal'i yerleştir. **Maliyet: Düşük–Orta**.

4. **Bina cepheleri: pencere derinliği ve 3B balkon hacmi**
   - **Eksik:** Pencereler düz yüzeye yapıştırılmış 2B çıkartma gibi; balkonlar gerçek girintiye/çıkıntıya sahip değil, korkuluklar duvara yapışık.
   - **Nerede:** Tüm çevre apartman cepheleri ve oynanan kule modülleri.
   - **Three.js'te nasıl giderilir:** Oynanan kulede gerçek iç girintili 3B balkon boşluğu, kalın döşeme/parapet ve pencere pervazı modelle; çevre binalarda pencereler için `parallax interior mapping` shader'ı, çıkıntılı balkon tablası, denizlik, korkuluk ve klima dış ünitesi için `InstancedMesh` kullan. **Maliyet: Orta**.

5. **Zemin, yollar ve şantiye alanı**
   - **Eksik:** Şantiye zemini düz ve tekrarlı tek bir toprak dokusu; yollar kaldırımsız/bordürsüz düz gri şerit, çukurluk, malzeme yığını ve yüzey aşınması yok.
   - **Nerede:** Kulenin oturduğu şantiye içi, çevre sokaklar ve çit dipleri.
   - **Three.js'te nasıl giderilir:** Vertex-color/splatmap ile toprak, çakıl, teker izi, asfalt ve kilit taşı karışımı (normal + roughness) kur; yükseltilmiş kaldırım/bordür ekle; şantiye içine tuğla paleti, kum yığını, konteyner, mini kepçe ve çit dibi kir decal'leri (`InstancedMesh`/merged mesh) yerleştir. **Maliyet: Orta**.

6. **Çatı detayları, saçak gölgesi ve bina kütlesi çeşitliliği**
   - **Eksik:** Tüm çevre binalar aynı dikdörtgen kutu ve aynı parlak turuncu piramit çatı; saçak çıkıntısı, oluk, baca, çanak anten, güneş enerjisi ve kiremit ton farkı yok; binalar ayrık bloklar hâlinde.
   - **Nerede:** Çevre apartmanların tamamı ve çatı silueti.
   - **Three.js'te nasıl giderilir:** 4–6 farklı yükseklik/plan ve bitişik nizam L/U blok şablonu oluştur; belirgin saçak çıkıntısı (altı koyu), mahya kiremidi ve instance bazlı kiremit renk/kir varyasyonu (`setColorAt`) ekle; baca, çanak anten ve güneş enerjisi panellerini `InstancedMesh` ile dağıt. **Maliyet: Orta**.

7. **Zemin kat dükkânları ve cephe alt kırılımı**
   - **Eksik:** Cepheler üst katla birebir aynı şekilde zemine iniyor; subasman, dükkân vitrini, tente, kepenk, tabela ve bina girişi yok.
   - **Nerede:** Çevre binaların caddeye bakan zemin katları.
   - **Three.js'te nasıl giderilir:** Zemin katlar için ayrı modüler cephe bandı (koyu yansıtıcı vitrin camı, taş/beton subasman, giriş kapısı) oluştur; tente, tabela ve kepenkleri tek atlas dokulu `InstancedMesh` ile cadde cephelerine ekle. **Maliyet: Orta**.

8. **Ölçek hissi, kentsel yoğunluk ve Amasya vadi geçişi**
   - **Eksik:** İri vinç kafesi, büyük kiremitler, küçük ağaçlar ve ayrık bina yerleşimi maket hissi veriyor; mahalle ile Amasya kayalıkları arasında Yeşilırmak/orta plan katmanı yok, ufuk sert kesiliyor.
   - **Nerede:** Vinç–bina–ağaç oranları, sokak genişlikleri ve arka plan ufuk/kayalık sınırı.
   - **Three.js'te nasıl giderilir:** Tüm elemanları tek metrik ölçeğe (kat ≈ 3m, araç ≈ 4.3m, ince vinç kafesi, sık kiremit UV tiling) hizala ve kamera FOV'unu ~38–45° aralığına çek; arka plana düşük poli Yeşilırmak su şeridi, köprü/kıyı binaları ve sisle harmanlanan katmanlı 3B/2.5B kayalık ekle. **Maliyet: Orta–Yüksek** (ölçek/UV/FOV düşük; orta plan vadi/nehir yüksek).

9. **Sokak hayatı ve yaşanmışlık prop'ları**
   - **Eksik:** Sokaklar boş; park etmiş araçlar, farklı boy ve yoğun yapraklı ağaçlar, sokak mobilyaları ve çevre balkonlarda doğal çeşitlilikte eşya yok.
   - **Nerede:** Cadde kenarları, kaldırımlar, bahçe duvarları ve çevre balkonlar.
   - **Three.js'te nasıl giderilir:** 3–4 düşük poli araç modeli (renk varyasyonlu `InstancedMesh`), gölge atan alfa-kartlı çok katmanlı 2–3 ağaç tipi, sokak lambası, çöp kutusu, bariyer ve seçici balkon eşyalarını (klima, çamaşır, halı) `InstancedMesh` ile yerleştir. **Maliyet: Düşük–Orta**.

10. **Dinamik fiziksel etkiler (toz, enkaz, salınım)**
    - **Eksik:** Kat inişinde toz bulutu veya dökülen parçacık yok; balkon kumaş/halıları hareketsiz olduğundan sahne durağan duruyor (`video-kareler`'deki canlılık farkı).
    - **Nerede:** Oynanan kulenin kat temas yüzeyi ve balkonlardaki halı/çamaşırlar.
    - **Three.js'te nasıl giderilir:** Kat temas anında hızla genişleyip sönen yumuşak billboard toz partikülleri (`InstancedMesh`/`Points` + radial alpha doku) ve birkaç küçük moloz parçacığı tetikle; halı/çamaşırlara `uTime` + blok hızına bağlı basit vertex shader salınımı ekle. **Maliyet: Düşük**.
