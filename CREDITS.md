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
| Sesler (`src/audio.js`) | WebAudio ile çalışma anında sentezlenir | Projenin kendi kodu (MIT) | Proje |

Not: Üretilmiş görsellerin kaynak PNG'leri `qa/gen/` altındadır (git dışı); yayında yalnız `public/` kullanılır.
