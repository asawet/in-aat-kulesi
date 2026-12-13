# Varlık kaynakları

| Dosya | Kaynak | Lisans / şart | Yazar |
|---|---|---|---|
| `public/models/floors.glb` | `tools/blender/build_floor.py` (Blender 5.3'te kodla üretildi) | Projenin kendi varlığı (lisans kararı bekliyor) | Proje |
| `public/textures/plaster.jpg`, `brick.jpg`, `concrete.jpg`, `rooftiles.jpg`, `asphalt.jpg` | Gemini görsel üretimi (Antigravity, Nano Banana tabanlı araç), 2026-12-13 | Google Generative AI Ek Şartları; gerçek kişi/marka içermez | Yapay zekâ ile üretildi, proje için |
| `public/textures/kilim1.jpg` | Gemini görsel üretimi (Antigravity), kırpıldı | Google Generative AI Ek Şartları; özgün desen | Yapay zekâ ile üretildi, proje için |
| `public/textures/concrete2.jpg`, `siteground.jpg` | Gemini görsel üretimi (Antigravity, Nano Banana), 2026-12-13 | Google Generative AI Ek Şartları; özgün | Yapay zekâ ile üretildi, proje için |
| `public/textures/concrete2_n.jpg`, `siteground_n.jpg` | Yukarıdaki dokulardan Python ile türetilen normal haritaları | Projenin kendi varlığı | Proje |
| `public/textures/panorama.webp` | Gemini görsel üretimi (Amasya manzarası, özgün kurgu), gökyüzü saydam yapıldı ve aynalandı | Google Generative AI Ek Şartları | Yapay zekâ ile üretildi, proje için |
| Kod içi dokular (`src/textures.js` bulut, `src/trees.js` yaprak, `src/site.js` oluklu saç, `src/city.js` cephe) | Canvas ile çalışma anında çizilir | Projenin kendi kodu (MIT) | Proje |
| `public/textures/sky_1k.hdr` | Poly Haven — "Kloofendal 48d Partly Cloudy (Pure Sky)", 1K HDR — https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky | CC0 1.0 (https://polyhaven.com/license) | Greg Zaal, Jarod Guest |
| `public/models/cars.glb` | Kenney "Car Kit" (sedan, taxi, hatchback-sports, suv, van, sedan-sports, suv-luxury, delivery, truck, police, ambulance) — https://kenney.nl/assets/car-kit ; `tools/bl_cars.py` ile tek GLB'ye birleştirildi | CC0 1.0 (paket içi License.txt) | Kenney (kenney.nl) |
| `public/models/nature.glb` | Quaternius "Ultimate Nature Pack" (Bush_1, Bush_2, BushBerries_1, Flowers, Plant_1) — https://quaternius.com ; `tools/bl_nature.py` ile birleştirildi | CC0 1.0 (paket içi License.txt) | Quaternius |
| `public/models/char_dayi.glb`, `char_teyze.glb`, `char_genc.glb` | Quaternius "Universal Base Characters" (Standard, ücretsiz sürüm; gövde + saç/sakal/kaş) — https://quaternius.itch.io/universal-base-characters ; `tools/bl_chars.py` ile giysi dokusu boyandı, yemeni kabuğu eklendi, dokular 1024'e indirildi | CC0 1.0 (paket içi License_Standard.txt) | Quaternius; değişiklikler proje |
| `public/models/char_anims.glb` | Quaternius "Universal Animation Library" (Standard; 10 klip: Idle, Idle_Talking, Walk, Sitting_Idle, Sitting_Talking, Dance, Hit_Chest, Crouch_Idle, Jump, Interact) — https://quaternius.itch.io/universal-animation-library | CC0 1.0 (paket içi License.txt) | Quaternius |
| Sesler (`src/audio.js`) | WebAudio ile çalışma anında sentezlenir | Projenin kendi kodu (MIT) | Proje |

Not: Üretilmiş görsellerin kaynak PNG'leri `qa/gen/` altındadır (git dışı); yayında yalnız `public/` kullanılır.
İndirilen orijinal paketler `qa/indirilen/<paket>/` altında durur (git dışı); dönüştürme betikleri `tools/bl_*.py`.
