# Türk Mahallesi Prefabrik Apartman İnşaatı Oyunu — Varlık ve Teknoloji Araştırması

**Hedef Yığın:** Three.js `r187` · Düz JavaScript (ES Modules) · Vite · WebGL2  
**Lisans Politikası:** Yalnızca **ücretsiz** kaynaklar. Varlıklarda **CC0** (öncelikli) veya **CC-BY 4.0**; kod kütüphanelerinde **MIT / Apache-2.0 / BSD / ISC / Zlib**.  
**Yasaklı ve Elenenler:** CC-BY-NC, CC-BY-ND, CC-BY-SA, GPL/LGPL/AGPL, "kişisel kullanım", lisansı belirsiz, ücretli veya ham dosya dağıtımını yasaklayan kaynaklar (**Mixamo**, **Sonniss GDC Game Audio Bundle** vb.) bu listeden bilinçli olarak elenmiştir.

---

## A) PBR Dokular (Normal + Roughness + AO Haritalı)

> **Tarayıcı Optimizasyon Notu:** Tüm Poly Haven ve ambientCG dokuları 1K–8K arası indirilebilir. Tarayıcıda akıcı 60 FPS ve düşük VRAM için **1K (1024×1024)** veya kahraman yüzeylerde **2K (2048×2048)** JPG/WebP (veya KTX2/BasisU) önerilir; Poly Haven'da AO+Roughness+Metalness (`arm`) tek haritada paketli gelir.

| Kategori | Ad | Tam URL | Lisans (Doğrulandı) | Dosya Boyutu / Çözünürlük | Neden Uygun |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Eski / Boyalı Sıva** | Painted Plaster Wall (Poly Haven) | https://polyhaven.com/a/painted_plaster_wall | CC0 1.0 | 1K–8K · 1K ~1–2 MB / 2K ~4–7 MB (JPG/EXR, `arm`+Normal+Diff) | Tipik Türk apartmanı dış cephe boyalı sıva dokusu; renk tonu `color` çarpanıyla sarı, somon, krem, açık mavi yapılabilir. |
| **Eski / Boyalı Sıva** | Worn Cracked Plaster (Poly Haven) | https://polyhaven.com/a/worn_cracked_plaster | CC0 1.0 | 1K–8K · 1K ~1.5 MB / 2K ~5 MB (`arm`+Normal+Diff) | Eski mahalle binalarında dökülmüş, çatlamış sıva detayları için fotogrametri kalitesinde gerçekçilik. |
| **Eski / Boyalı Sıva** | Plaster 001 (ambientCG) | https://ambientcg.com/view?id=Plaster001 | CC0 1.0 | 1K–8K · 1K JPG ~1.2 MB / 2K JPG ~4 MB (Color+NormalGL+Roughness+AO) | Düz ve temiz prefabrik kat sıvası; dikişsiz (seamless) tekrar için çok uygun. |
| **Tuğla** | Red Brick 03 (Poly Haven) | https://polyhaven.com/a/red_brick_03 | CC0 1.0 | 1K–8K · 1K ~2 MB / 2K ~6 MB (`arm`+Normal+Diff) | Sıvasız yan cephe (sağır duvar) ve şantiye aşamasındaki tuğla duvarlar için yıpranmış kırmızı kil tuğla. |
| **Tuğla** | Bricks 059 (ambientCG) | https://ambientcg.com/view?id=Bricks059 | CC0 1.0 | 1K–8K · 1K JPG ~1.5 MB / 2K JPG ~5 MB (Color+NormalGL+Roughness+AO) | Eski mahalle bahçe duvarları ve bitişik nizam binalar için sıcak tonlu tuğla dokusu. |
| **Beton** | Concrete Wall 002 (Poly Haven) | https://polyhaven.com/a/concrete_wall_002 | CC0 1.0 | 1K–8K · 1K ~1.5 MB / 2K ~5 MB (`arm`+Normal+Diff) | Prefabrik betonarme kat panelleri, kolonlar ve kalıp izli brüt beton yüzeyler için ideal. |
| **Beton** | Concrete Floor Worn 001 (Poly Haven) | https://polyhaven.com/a/concrete_floor_worn_001 | CC0 1.0 | 1K–8K · 1K ~1.5 MB / 2K ~5 MB (`arm`+Normal+Diff) | Şantiye temeli, kat döşemesi ve teras betonları için aşınmış yüzey. |
| **Beton** | Concrete 034 (ambientCG) | https://ambientcg.com/view?id=Concrete034 | CC0 1.0 | 1K–8K · 1K JPG ~1.3 MB / 2K JPG ~4.5 MB (Color+NormalGL+Roughness+AO) | Prefabrik kat modüllerinin yan ve alt yüzeyleri için homojen, tekrar izi düşük beton. |
| **Asfalt** | Asphalt 02 (Poly Haven) | https://polyhaven.com/a/asphalt_02 | CC0 1.0 | 1K–8K · 1K ~2 MB / 2K ~6 MB (`arm`+Normal+Diff) | Aşınmış mahalle sokağı asfaltı; agregalı roughness haritası altın saatte gerçekçi parlama verir. |
| **Asfalt** | Asphalt 012 (ambientCG) | https://ambientcg.com/view?id=Asphalt012 | CC0 1.0 | 1K–8K · 1K JPG ~1.8 MB / 2K JPG ~5.5 MB (Color+NormalGL+Roughness+AO) | Çatlaklı ve yamalı sokak yolu varyasyonu için ikincil asfalt yüzeyi. |
| **Kaldırım Taşı** | Cobblestone Floor 02 (Poly Haven) | https://polyhaven.com/a/cobblestone_floor_02 | CC0 1.0 | 1K–8K · 1K ~2 MB / 2K ~6 MB (`arm`+Normal+Diff) | Arnavut kaldırımı / parke taşlı ara sokaklar için derin normal ve AO haritalı doku. |
| **Kaldırım Taşı** | Paving Stones 130 (ambientCG) | https://ambientcg.com/view?id=PavingStones130 | CC0 1.0 | 1K–8K · 1K JPG ~1.7 MB / 2K JPG ~5.5 MB (Color+NormalGL+Roughness+AO) | Türkiye'de yaygın kilit parke taşı kaldırımlarına en yakın geometrik desen. |
| **Kiremit** | Roof Tiles (Poly Haven) | https://polyhaven.com/a/roof_tiles | CC0 1.0 | 1K–8K · 1K ~2 MB / 2K ~6 MB (`arm`+Normal+Diff) | Geleneksel Türk apartmanı kırma çatıları için doğal pişmiş toprak (terracotta) kiremit. |
| **Kiremit** | Roofing Tiles 010 (ambientCG) | https://ambientcg.com/view?id=RoofingTiles010 | CC0 1.0 | 1K–8K · 1K JPG ~1.6 MB / 2K JPG ~5 MB (Color+NormalGL+Roughness+AO) | Alternatif renk/eskitme tonlu kiremit çatılarla mahalle çeşitliliği sağlar. |
| **Paslı Metal** | Rusty Metal 02 (Poly Haven) | https://polyhaven.com/a/rusty_metal_02 | CC0 1.0 | 1K–8K · 1K ~1.8 MB / 2K ~5.5 MB (`arm`+Normal+Diff) | Kule vinç bomu, şantiye iskelesi, balkon demirleri ve eski klima braketleri için dökülmüş boyalı paslı metal. |
| **Paslı Metal** | Rust 004 (ambientCG) | https://ambientcg.com/view?id=Rust004 | CC0 1.0 | 1K–8K · 1K JPG ~1.5 MB / 2K JPG ~4.5 MB (Color+NormalGL+Roughness+AO) | İnşaat demiri, konteyner ve metal korkuluklarda yoğun pas/korozyon dokusu. |
| **Toprak / Şantiye Zemini** | Gravel Road (Poly Haven) | https://polyhaven.com/a/gravel_road | CC0 1.0 | 1K–8K · 1K ~2 MB / 2K ~6 MB (`arm`+Normal+Diff) | Şantiye alanı mıcır/çakıl kaplı zemin için yüksek detaylı PBR seti. |
| **Toprak / Şantiye Zemini** | Dirt Floor (Poly Haven) | https://polyhaven.com/a/dirt_floor | CC0 1.0 | 1K–8K · 1K ~2 MB / 2K ~6 MB (`arm`+Normal+Diff) | Kazılmış temel çevresi ve toprak şantiye zemini. |
| **Toprak / Şantiye Zemini** | Ground 054 (ambientCG) | https://ambientcg.com/view?id=Ground054 | CC0 1.0 | 1K–8K · 1K JPG ~1.6 MB / 2K JPG ~5 MB (Color+NormalGL+Roughness+AO) | Kuru şantiye toprağı ve moloz arası geçişler için hafif, hızlı yüklenen zemin dokusu. |

---

## B) HDRI Gökyüzü (Altın Saat & Bulutlu — Poly Haven, 1K–2K)

> **Kullanım Notu:** `Pure Sky` (ufuk zemini temizlenmiş) HDRI'ler, mahalle binalarının arkasında yabancı arazi görüntüsü çıkmasını engeller. `RGBELoader` + `PMREMGenerator` ile **1K `.hdr` (~1.5 MB)** ışıklandırma (IBL) için, **2K `.hdr` (~5–6 MB)** ise hem IBL hem görünür gökyüzü arka planı (`scene.background`) için idealdir.

| Atmosfer | Ad | Tam URL | Lisans (Doğrulandı) | Dosya Boyutu / Çözünürlük | Neden Uygun |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Altın Saat (Sıcak)** | Belfast Sunset (Pure Sky) | https://polyhaven.com/a/belfast_sunset_puresky | CC0 1.0 | 1K (~1.5 MB) / 2K (~5.5 MB) `.hdr` & `.exr` | Sıcak altın ufuk + yumuşak mor-mavi üst gökyüzü; Türk mahallesinde gün batımı atmosferi ve sıcak sıva yansımaları için çok gerçekçi. |
| **Altın Saat (Düşük Güneş)** | Evening Road 01 (Pure Sky) | https://polyhaven.com/a/evening_road_01_puresky | CC0 1.0 | 1K (~1.5 MB) / 2K (~5.5 MB) `.hdr` & `.exr` | Düşük açılı altın güneş ve dağınık bulutlar; vinç ve apartman cephelerinde uzun dramatik gölgeler oluşturur. |
| **Altın Saat (Şehir/Endüstriyel)** | Industrial Sunset 02 (Pure Sky) | https://polyhaven.com/a/industrial_sunset_02_puresky | CC0 1.0 | 1K (~1.6 MB) / 2K (~6 MB) `.hdr` & `.exr` | Hafif puslu gün batımı tonları; büyükşehir şantiye havasına çok yakışır. |
| **Altın Saat (Yumuşak)** | Qwantani Sunset (Pure Sky) | https://polyhaven.com/a/qwantani_sunset_puresky | CC0 1.0 | 1K (~1.5 MB) / 2K (~5.5 MB) `.hdr` & `.exr` | Dengeli dinamik aralık; parlak gökyüzünde patlama yapmadan doğal IBL sağlar. |
| **Parçalı Bulutlu (Gündüz)** | Kloofendal 48d Partly Cloudy (Pure Sky) | https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky | CC0 1.0 | 1K (~1.5 MB) / 2K (~5.5 MB) `.hdr` & `.exr` | Parlak güneşli ama bulutlu gündüz modu; yüksek kontrastlı net gölgeler ve canlı gündüz oynanışı için ideal. |

---

## C) 3D Modeller (glTF / GLB Tercihli)

> **Lisans ve Optimizasyon Notu:** CC-BY 4.0 Sketchfab modellerinde oyun içi "Emeği Geçenler / Credits" ekranında yazar adı + model bağlantısı belirtilmelidir. Poly Haven modelleri çok yüksek poligonlu geldiğinden Blender'da *Decimate* + `gltf-transform` (Draco/Meshopt + 1K WebP) ile tarayıcıya optimize edilmelidir.

| Kategori | Ad | Tam URL | Lisans (Doğrulandı) | Dosya Boyutu / Çözünürlük | Neden Uygun |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **İnsan (Rigli, Animasyonlu)** | Universal Base Characters (Quaternius) | https://quaternius.itch.io/universal-base-characters | CC0 1.0 | ~5–15 MB paket · GLB/FBX · ~2K–4K üçgen/karakter | Temiz iskeletli (rigged) düşük-orta poligon insan temel modelleri; inşaat işçisi ve mahalle sakini olarak giydirilebilir. Mixamo yasağına takılmaz. |
| **İnsan Animasyonları** | Universal Animation Library (Quaternius) | https://quaternius.itch.io/universal-animation-library | CC0 1.0 | ~10–25 MB paket · GLB/FBX · 45+ animasyon | Yürüme, bekleme, el sallama, çalışma animasyonları; `Universal Base Characters` iskeletiyle birebir uyumlu, CC0. |
| **İnsan (Düşük Poligon Yedek)** | Mini Characters (Kenney) | https://kenney.nl/assets/mini-characters | CC0 1.0 | ~2–5 MB paket · GLB/FBX · <1K üçgen | Uzak sokak kalabalığı veya performans modu için ultra hafif rigli karakterler. |
| **Araba** | Car Kit (Kenney) | https://kenney.nl/assets/car-kit | CC0 1.0 | ~4 MB paket · GLB/FBX · 20+ araç (<2K üçgen) | Park halindeki mahalle araçları ve trafik akışı için hafif GLB seti; PBR boya materyaliyle gerçekçileştirilebilir. |
| **Ağaç** | Jacaranda Tree (Poly Haven) | https://polyhaven.com/a/jacaranda_tree | CC0 1.0 | 1K–4K doku · GLTF/Blend (~15–40 MB ham, optimize ~1–2 MB) | Gerçekçi yapraklı sokak/bahçe ağacı; Blender'da LOD düşürülüp `InstancedMesh` ile tüm mahalleye yayılır. |
| **Ağaç (Hafif Paket)** | Ultimate Nature Pack (Quaternius) | https://quaternius.com | CC0 1.0 | ~15 MB paket · 150+ model (FBX/OBJ/GLB dönüştürülebilir) | Arka plan mahalle ağaçları ve çalılar için düşük poligon, yüksek FPS dostu. |
| **Sokak Lambası** | Street Lamp 01 (Poly Haven) | https://polyhaven.com/a/street_lamp_01 | CC0 1.0 | 1K–4K doku · GLTF (~5–15 MB ham, optimize <500 KB) | Fotorealistik PBR metal sokak lambası; altın saatte sıcak nokta ışık (emissive + light) ile atmosferi güçlendirir. |
| **Sokak / Şehir Aksesuarları** | City Kit (Commercial & Suburban) (Kenney) | https://kenney.nl/assets/city-kit-suburban | CC0 1.0 | ~5 MB paket · GLB · <1K üçgen/parça | Çit, kaldırım detayı, çatı bacaları ve arka plan mahalle blokları için modüler CC0 set. |
| **Klima (Dış Ünite)** | Realistic Air Conditioning Unit (LukeModels75) | https://sketchfab.com/3d-models/realistic-air-conditioning-unit-lucss-3d-79177242d5474eb4ab3597c55536551b | CC-BY 4.0 | GLB/GLTF indirilebilir · 2K PBR doku (~3–8 MB) | Türk apartmanı cephelerinin vazgeçilmezi dış ünite klima; `InstancedMesh` ile tüm binalara dağıtılır. |
| **Klima (Alternatif)** | Air Conditioner Outdoor Unit (desloo) | https://sketchfab.com/3d-models/air-conditioner-outdoor-unit-5c7e7b925b4249bebb9a69e7be94002e | CC-BY 4.0 | GLB/GLTF indirilebilir · Oyun hazır düşük poligon (~2–5 MB) | Daha düşük üçgen bütçesi isteyen cephe tekrarları için hafif dış ünite. |
| **Uydu Çanağı** | Sketchfab CC-BY Satellite Dish Koleksiyonu (ör. *DSTV DISH* by Majorwillsstudio) | https://sketchfab.com/search?q=satellite+dish&type=models&features=downloadable&licenses=322a749bcfa841b29dff1e8a1bb74b0b | CC-BY 4.0 | GLB/FBX · 1K–2K doku (~1–4 MB) | Balkon demiri ve çatı kenarlarına takılacak çanak anten; *İpucu:* `THREE.LatheGeometry` ile prosedürel yapılırsa ~0 KB ağ maliyetiyle sonsuz varyasyon üretilebilir. |
| **Çamaşır İpi** | Clothes Line (Fridge) | https://sketchfab.com/3d-models/clothes-line-youssefdarwish01-0814981d3f9b4074ae7a6c9d0b04bc5f | CC-BY 4.0 | GLB/GLTF indirilebilir · Kumaş simülasyonlu (~3–8 MB) | İki bina veya balkon arası asılı çamaşırlar; Türk mahallesi hissini anında veren kilit detay. Vertex shader ile hafif rüzgâr salınımı eklenebilir. |
| **Çamaşır Askısı** | Laundry Drying Rack (Ed+) | https://sketchfab.com/3d-models/laundry-drying-rack-ee832cd28fb44bc6ad79a618e47db283 | CC-BY 4.0 | GLB/GLTF indirilebilir · Düşük-orta poligon (~1–3 MB) | Apartman balkonlarına yerleştirilebilecek katlanır metal çamaşır kurutmalığı. |
| **Kule Vinç** | Crane (LingSound) | https://sketchfab.com/3d-models/crane-a538846a8346649bd91d3cceefc1e2e43 | CC-BY 4.0 | GLB/GLTF indirilebilir · Orta poligon (~3–10 MB) | Oyunun ana kahramanı kule vinç; bom (jib), araba (trolley) ve kanca ayrı alt düğümlere bölünerek koddan döndürülüp sürülebilir. |
| **Şantiye: Bariyer** | Concrete Road Barrier (Poly Haven) | https://polyhaven.com/a/concrete_road_barrier | CC0 1.0 | 1K–4K doku · GLTF (~5–12 MB ham, optimize <400 KB) | Şantiye çevresini sokaktan ayıran yıpranmış beton New Jersey bariyeri. |
| **Şantiye: Koni** | Weathered Industrial Traffic Cone (Victor Ogbuka) | https://sketchfab.com/3d-models/weathered-industrial-traffic-cone-e997bca9810a40d588521bc1e114bcfe | CC-BY 4.0 | GLB/GLTF indirilebilir · PBR yıpranmış doku (~2–4 MB) | Gerçekçi güneşten solmuş, kirli şantiye trafik konisi. |
| **Şantiye: İskele** | Modular Scaffolding Pack (Arsen Ismailov) | https://sketchfab.com/3d-models/modular-scaffolding-pack-8a072765b2f844a4b2da801c40ea0281 | CC-BY 4.0 | GLB/GLTF indirilebilir · Modüler + branda opsiyonlu (~5–15 MB) | Yükselen apartmanın etrafına veya komşu tadilat binasına kurulacak gerçekçi modüler iskele seti. |
| **Şantiye: Çimento Torbası** | Cement Bag (Poly Haven) | https://polyhaven.com/a/cement_bag | CC0 1.0 | 1K–4K doku · GLTF (~4–10 MB ham, optimize <300 KB) | Palet üstünde istiflenebilecek fotorealistik çimento torbası. |

---

## D) Ses Efektleri ve Ortam Sesleri (CC0)

> **Tarayıcı Optimizasyon Notu:** Freesound'dan indirilen WAV/FLAC dosyaları tarayıcı dağıtımı için **OGG Opus / MP3 (96–128 kbps, mono SFX / stereo ambiyans)** formatına dönüştürülmelidir; dosya boyutları %85–90 küçülür.

| Kategori | Ad | Tam URL | Lisans (Doğrulandı) | Dosya Boyutu / Format | Neden Uygun |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Vinç Motoru** | Construction Ext Crane Various Engine (DreamArtSoundDesigners) | https://freesound.org/people/DreamArtSoundDesigners/sounds/702758/ | CC0 1.0 | WAV/FLAC (OGG'de ~150–400 KB) · 44.1/48 kHz | Kule vinç dönerken ve yük kaldırırken döngüsel (loop) motor/mekanik sesi olarak kullanılır. |
| **Vinç Mekanik** | Scrapyard Claw Crane.wav (BeeProductive) | https://freesound.org/people/BeeProductive/sounds/434316/ | CC0 1.0 | WAV (OGG'de ~200 KB) | Metalik vinç halat ve makara gıcırtısı katmanı için uygun. |
| **Beton Çarpma (Ağır)** | Concrete SMASH 2 (magnuswaker) | https://freesound.org/people/magnuswaker/sounds/522099/ | CC0 1.0 | WAV (OGG'de ~50–100 KB) | Prefabrik apartman katı sert/hatalı düştüğünde veya yıkıldığında tok beton çarpma efekti. |
| **Beton Çarpma (Parça)** | Concrete Breaks Several Denoised (loganzsound) | https://freesound.org/people/loganzsound/sounds/782296/ | CC0 1.0 | WAV (OGG'de ~80–150 KB) | Kat oturtulduğunda dökülen ufak sıva/moloz sesleri; gürültüsü temizlenmiş. |
| **Metal / Beton Temas** | 34 Wrench on Concrete Floor, 5 Impacts.wav (Bibow) | https://freesound.org/people/Bibow/sounds/430752/ | CC0 1.0 | WAV (OGG'de ~60 KB) | Kanca kilitleme, çelik pim oturma ve şantiye metal tıklama sesleri (5 varyasyon tek dosyada). |
| **İnşaat / Çekiç** | Hammer On Concrete (Gammelsmurfen778) | https://freesound.org/people/Gammelsmurfen778/sounds/473959/ | CC0 1.0 | WAV (OGG'de ~50 KB) | Dış mekan betona çekiç darbesi; arka plan şantiye canlılığı ve kat sabitleme geri bildirimi. |
| **İnşaat / Matkap** | SFX – Heavy Construction (Drill) (RutgerMuller) | https://freesound.org/people/RutgerMuller/sounds/589578/ | CC0 1.0 | WAV (OGG'de ~150 KB) | Aralıklı çalınacak ağır şantiye matkap/kırıcı ambiyans katmanı. |
| **Trafik + Şantiye** | Traffic humming + Construction (DaniloSFX) | https://freesound.org/people/DaniloSFX/sounds/391582/ | CC0 1.0 | WAV (OGG'de ~300–600 KB) | Uzaktan şehir trafiği uğultusu ve şantiye taban sesi; kesintisiz mahalle arka planı (bed track). |
| **Şantiye Makine + Kuş** | machinery.wav (soundofsong) | https://freesound.org/people/soundofsong/sounds/680327/ | CC0 1.0 | WAV (OGG'de ~250 KB) | Ağır makine çalışırken arka planda hafif kuş sesleri; gündüz şantiye atmosferi. |
| **Kalabalık / Sokak** | People talking (Adults & Children) (Breviceps) | https://freesound.org/people/Breviceps/sounds/473703/ | CC0 1.0 | WAV (OGG'de ~200 KB) | Mahalle sokağında yetişkin ve çocuk sohbet uğultusu; canlı yerleşim hissi verir. |
| **Kalabalık (Uzun Loop)** | Crowd_Talking.wav (ken788) | https://freesound.org/people/ken788/sounds/384729/ | CC0 1.0 | WAV (~1.5 dk, OGG'de ~700 KB) | Tekrar hissettirmeyen uzun sokak/çevre insan uğultusu. |
| **Kuş Sesleri (Sabah)** | Freesound CC0 Morning Birds (*Morning Birds* by nick121087 / *birds052313.wav* by moxobna) | https://freesound.org/search/?q=morning+birds&f=license:%22Creative+Commons+0%22 | CC0 1.0 | WAV/FLAC (OGG'de ~200–500 KB) | Şehir içi mahalle sabah kuş cıvıltıları; altın saat sahnesinde huzurlu mahalle kontrastı sağlar. |
| **❌ ELENEN (YASAK)** | Sonniss GDC Game Audio Bundle | https://sonniss.com/gameaudiogdc | Özel Royalty-Free (**CC0 DEĞİL**) | 20+ GB | **KULLANILMAMALI:** Ham dosya dağıtımını (açık kaynak repo / paketleme) ve yeniden lisanslamayı yasaklar; kurallara aykırıdır. |

---

## E) Three.js `r187` Gerçekçilik Kütüphaneleri

> **`r187` Mimari Uyarısı:** Three.js `r183+` itibarıyla `WebGPURenderer` + TSL (`RenderPipeline`) hızla gelişse de tüm tarayıcılarda (Safari/eski mobil dahil) kesintisiz çalışmak için düz JS + Vite projesinde **`WebGLRenderer`** hâlâ en güvenli üretim yoludur. Aşağıdaki kütüphanelerin tamamı `WebGLRenderer` ile uyumludur.

| Özellik | Kütüphane / Modül | Tam URL | Kod Lisansı (Doğrulandı) | Paket Boyutu (min+gzip) | `r187` Uyumu ve Neden Uygun |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Post-Processing Çatısı** | `postprocessing` (pmndrs) | https://github.com/pmndrs/postprocessing | **Zlib** | ~45 KB | **Uyumlu (WebGLRenderer):** Bloom, SMAA, ToneMapping ve Vignette efektlerini tek tam ekran shader pass'inde birleştirir; Three.js yerleşik `EffectComposer`'dan belirgin biçimde hızlıdır. `peerDependencies` olarak `three` alır, r187 ile render-target/depth uyumu kurulumda test edilmelidir. |
| **Gerçekçi AO (Öncelikli)** | `n8ao` (`N8AOPostPass`) | https://github.com/N8python/n8ao | **CC0-1.0** (npm: ISC/CC0-1.0) | ~18 KB | **Uyumlu (WebGLRenderer):** `pmndrs/postprocessing` içine doğrudan takılır. Yarı çözünürlükte (`halfRes`) bile temiz, gürültüsüz temas gölgesi üretir; apartman kat birleşim çizgilerini ve balkon altlarını anında gerçekçi kılar. |
| **Gerçekçi AO (Yerleşik Yedek)** | `GTAOPass` (`three/addons/postprocessing/GTAOPass.js`) | https://github.com/mrdoob/three.js | **MIT** | Three.js içi (0 ek paket) | **%100 r187 Yerleşik:** Harici kütüphane uyum riski olmadan Ground Truth Ambient Occlusion sağlar; klasik `SSAOPass`'tan çok daha kaliteli ancak `n8ao`'dan biraz daha ağırdır. |
| **Kenar Yumuşatma (AA)** | `SMAAEffect` (`postprocessing`) veya `SMAAPass` (`three/addons`) | https://github.com/pmndrs/postprocessing | **Zlib** / **MIT** | ~8 KB (LUT dahil) | **Uyumlu:** Post-processing açıkken MSAA maliyetini düşürür; ince kule vinç kafes demirleri ve çamaşır iplerindeki tırtıklanmayı (aliasing) temizler. |
| **Parlama (Bloom)** | `BloomEffect` (`postprocessing`, `mipmapBlur: true`) | https://github.com/pmndrs/postprocessing | **Zlib** | Paket içi | **Uyumlu:** Altın saat güneş yansımaları, vinç tepe ikaz lambası ve sokak lambalarında yumuşak sinematik hale (glow) üretir. |
| **Ton Eşleme (Tone Mapping)** | `THREE.AgXToneMapping` (veya `ACESFilmicToneMapping`) | https://github.com/mrdoob/three.js | **MIT** | Çekirdekte yerleşik | **%100 r187 Yerleşik:** `AgXToneMapping`, parlak güneş ve doygun renklerde (sarı vinç, kırmızı kiremit) renk kaymasını (hue-shift) önler; gerçekçi fotoğrafik kontrast verir. |
| **Kademeli Gölge (CSM)** | `CSM` (`three/addons/csm/CSM.js`) | https://github.com/mrdoob/three.js | **MIT** | Three.js içi (~6 KB) | **%100 r187 Yerleşik:** 3–4 kademeli güneş gölgesi; hem kule vinç tepesindeki yakın kamerada hem de aşağıdaki mahalle sokağında pikselsiz, keskin gölge sağlar. |
| **Yüzey Çıkartmaları (Decal)** | `DecalGeometry` (`three/addons/geometries/DecalGeometry.js`) | https://github.com/mrdoob/three.js | **MIT** | Three.js içi (~3 KB) | **%100 r187 Yerleşik:** Prefabrik kat cephelerine yağmur/kir akıntısı, sıva çatlağı, klima su izi ve grafiti yansıtır; bina geometrisini bölmez. |

---

## F) Gerçekçi Bina Render Teknikleri (10 Kısa, Uygulanabilir Madde)

1. **Parallax / Interior Mapping Pencereler:** Her pencereyi gerçek oda modellemek yerine tek bir quad üzerine *Interior Mapping* fragment shader'ı uygulayın; kamera açısına göre derinlikli oda, perde, tavan ve gece/gündüz ışık varyasyonu vererek draw call'u sıfıra yakın tutun.
2. **Decal Kir, Su Akıntısı ve Çatlaklar:** `DecalGeometry` (veya alfa-karışımlı yüzen quad'lar) ile pencere pervazı altına yağmur izi, klima dış ünitesi altına pas/su lekesi, zemin kata yosun ve sokak kiri ekleyin; "temiz CG" görüntüsünü anında kırar.
3. **Baked AO (`aoMap` + İkinci UV Kanalı `uv1`):** Tekrarlayan sıva/beton dokusunu `uv0`'da tutarken, balkon altları, pencere nişleri ve saçak içlerinin statik gölgesini Blender'da `uv1`'e bake edip `material.aoMap` olarak bağlayın.
4. **Vertex AO ve Kat Bazlı Renk Varyasyonu:** Prefabrik kat modüllerinin alt kenar ve köşelerine hafif koyu vertex color (Vertex AO) basın; her yeni kat yerleştirildiğinde `color` veya `instanceColor` ile %3–5 ton/parlaklık kayması vererek yapay tekrarı yok edin.
5. **Agresif Instancing (`InstancedMesh` / `BatchedMesh`):** Klima dış üniteleri, uydu çanakları, balkon korkulukları, sokak lambaları, koniler, bariyerler ve ağaçları `InstancedMesh` ile tek draw call'da çizin; r187'deki `BatchedMesh` ile farklı geometrili sokak eşyalarını aynı materyalde birleştirin.
6. **ORM Kanal Paketleme + KTX2/BasisU Sıkıştırma:** AO (R), Roughness (G) ve Metalness (B) haritalarını tek RGB dokuda birleştirin (Poly Haven `arm` hazır verir). `gltf-transform` ile dokuları KTX2 (UASTC/ETC1S) formatına çevirerek VRAM kullanımını %70–80 azaltın.
7. **Dünya Uzayı (World-Space) Mikro-Detay ve Kir Harmanlama:** `onBeforeCompile` ile bina materyaline düşük frekanslı dünya uzayı gürültü (noise) ekleyerek büyük cephelerdeki sıva/tuğla tekrar (tiling) izlerini tamamen gizleyin.
8. **CSM Güneş Gölgesi + Ucuz Temas Gölgesi (Blob Shadow):** Ana güneş ışığı için 3 kademeli `CSM` (2048×2048, `PCFSoftShadowMap`) kullanın; park halindeki arabaların ve yürüyen insanların altına yumuşak alfa dokulu düzlem (blob shadow) koyarak uzak kademelerde gölge kaybını önleyin.
9. **Fiziksel IBL (`PMREMGenerator`) + `AgXToneMapping` + `N8AO`:** Poly Haven `Pure Sky` HDRI'sini `PMREMGenerator` ile `scene.environment` yapın; `renderer.toneMapping = THREE.AgXToneMapping` ve yarım çözünürlüklü `N8AOPostPass` ile sinematik derinlik elde edin.
10. **Siluet Kırıcı Çatı/Balkon Detayları ve Mesafe LOD'u:** Gerçekçilik en çok bina siluetinde hissedilir: oynanan binada ve yakın komşularda kiremit mahya, baca, çamaşır ipi, klima ve anten kullanın; 60 m ötedeki arka plan mahalle binalarını düşük poligon kutu + Interior Mapping pencereye (LOD1) düşürün.
