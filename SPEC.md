# SPEC v2 — Amasyalı Müteahhit: Toz Koparan

Kaynaklar: `docs/konsept.md` (çekirdek his), `docs/gdd-amasya.md` (müteahhitlik + Amasya),
`docs/referans/*.jpg` (görsel hedef), `docs/arastirma-dongu.md` (döngü/ekonomi araştırması, Neon).
Çekirdek kurallar (iniş, esneme, tepkiler) `docs/SPEC-v1.md`'deki gibi geçerli; burada değişen ve eklenenler var.

## Döngüler
- **Çekirdek (2.5–5 s):** salınımı ve rüzgârı oku → bırak → otur. Ardından hizalama yüzdesi, toz, ses,
  mahalleli tepkisi ve anlık bahşiş gelir.
- **Kontrat (1.5–4 dk):** ilçede ihale seç → hedef kata çık → **teslim et** ya da riskli ek kat çık
  → ₺, prestij ve komşu memnuniyeti.
  - Hedefe ulaşınca kontrat **güvenceye alınır**. Her ek kat +%10 bonus verir (en çok 5 ek kat).
    Ek katlarda yıkılırsa yalnız ek bonus kaybedilir.
  - Hedeften önce yıkılırsa ödülün %35'i × (çıkılan kat / hedef) ödenir.
- **Meta:** ₺ ile 5 atölye yükseltmesi alınır. Prestij ve tamamlanan kontratlar ilçe kilitlerini açar
  (Suluova → Merzifon → Amasya Merkez).
  Yükseltmeler vinç hissini, rüzgâr direncini ve dairelerin görünüşünü değiştirir.
- **Etik:** gerçek para, loot box, enerji sayacı ve FOMO yok. Ekonomi şeffaf, oturumlar kısa.

## Hizalama (kayma oranı r = |dx| / (W/2))
- Hizalama yüzdesi `a = 100 · (1 − r)`, alt sınır 0.
  - **Mükemmel** a ≥ 90: kira ×1.5, bahşiş, "Jilet Serisi" komboyu artırır.
  - **Orta** 60–89: kira ×1.0; kombo bir kademe düşer (sıfırlanmaz).
  - **Kötü** < 60: kira ×0.45, tamir kesintisi %15, yoğun toz ve moloz.
- Near-miss: a 86–89 ise "Az kaldı!" yazısı çıkar, bahşiş yarı.
- Jilet Serisi çarpanı: ×1.0 → ×2.2 (her mükemmelde +0.15, üst sınır 2.2).
- Lazer rehber (yükseltme seviyesi L):
  - L1: hedef çerçevesi.
  - L2: çerçeve hizalanınca yeşil, değilse turuncu.
  - L3: dikey lazer çizgileri.
  - L4: düşüş sürüklenmesini gösteren tahmini iniş noktası (yarı saydam).
  - L5: L4 + rüzgâr oku.

## Ekonomi (ilk ayar, `src/economy.js`, test edilir)
- Kontrat taban ödemesi:
  - Formül: `1000 · 1.48^(k−1)` ₺ (k = 1..10 zorluk kademesi).
  - Hedef kat: Suluova 10–15, Merzifon 20–30, Amasya Merkez 40+.
  - Süre sınırı yalnız Amasya Merkez özel görevlerinde var.
- Kira:
  - Teslim edilen her bina bir kira hızı kazanır: `2 ₺/sn × daire sayısı × ortalama hizalama çarpanı`
    × malzeme (1.0 + 0.15·(kalite−1)) × ilçe (1.0 / 1.4 / 2.0).
  - Portföy kirası yalnız oynarken birikir; her kontrat sonunda tahsil edilir. Üst sınır: son
    tahsilattan bu yana en çok 300 s. Böylece bekleyerek para basılamaz.
  - Oyun içinde canlı sayaç (+₺/sn) görünür.
- Kat ödemesi ve tamir: kat başı `taban/hedef × hizalama çarpanı`.
  - Kötü inişte bu tutarın %15'i tamir olarak kesilir; kat ödemesi hiçbir zaman negatif olmaz.
- Bahşiş: mükemmel iniş `(20 + 5·seri) × 1.48^(k−1)` ₺.
  - Toz bastırma seviyesi ≥ 3 ise teyzenin şikâyeti %50 ihtimalle memnuniyete döner (+bahşiş).
- Prestij:
  - Kontrat teslimi `+10·k`. Mükemmel oranı ≥ %70 ise `+5·k`. Yıkılma −`3·k` (alt sınır 0).
- Komşu memnuniyeti 0–100, başlangıç 60:
  - Toz −3, sert iniş −2, mükemmel +1.
  - 80 ve üstü: %8 esnaf indirimi + "Muhtar Teşekkür Belgesi".
- Yükseltme fiyatı:
  - 10 seviyeli olanlar: `1200 · 1.58^(L−1)`.
    - Vinç motoru: salınım −%3 / seviye.
    - Halat sabitleyici: rüzgâr savrulması −%6 / seviye.
  - 5 seviyeli olanlar: `2500 · 2.3^(L−1)`.
    - Lazer rehber.
    - Toz bastırma: toz −%15 / seviye.
    - Malzeme kalitesi.
  - İlçe çarpanları yükseltmeden sonra uygulanır. Aynı yükseltme seviyesinde Merkez her zaman
    Suluova'dan zordur.
- Unvanlar (prestije göre): Çırak Müteahhit → Kalfa → Usta → Büyük Usta → Anadolu Efsanesi.

## İlçeler
- **Suluova:**
  - Ortam: alçak kiremit çatılı mahalle, tarlalar, hafif esinti.
  - Rüzgâr ×0.6, vinç ×1.0. Açılış: başlangıçta açık.
- **Merzifon:**
  - Ortam: yoğun cadde trafiği, daha sık bina, belirgin rüzgâr.
  - Rüzgâr ×1.0, vinç ×1.15. Açılış: 3 Suluova kontratı + 40 prestij.
- **Amasya Merkez:**
  - Ortam: Yeşilırmak, kayalık dağ siluetinde kaya mezarları, yalıboyu evleri.
  - Rüzgâr ×1.5, vinç ×1.3. Kat blokları daha ağır (atalet ve sarsıntı ×1.3); genişlik aynı,
    hizalama ölçüsü değişmez.
  - Açılış: 3 Merzifon kontratı + vinç motoru seviye 4 + 150 prestij.
- Türkiye haritasında yalnız Amasya aktif; diğer iller "Yakında" görünür.

## Görsel hedef (referans: `docs/referans/oyun-ici.jpg`)
- Katlar Blender'da kodla modellenir (`tools/blender/build_floor.py` → `public/models/floors.glb`).
  - 3 varyant: A, B, kapalı balkonlu C. Ek parça: çatı başlığı (su deposu, güneş paneli, anten, çanak).
  - Donatılar `PROP` mesh'inde: kilim, klima, çanak, saksı, saçak, çamaşır ipi.
- Sıva: pastel renk + gürültü maskesiyle dökük sıva altından tuğla (shader). Dokular Gemini ile
  üretilir; kaynak ve şartlar `CREDITS.md`'de.
- Malzeme kalitesi:
  - Kademe 1: sıvasız gri beton, donatı yok.
  - Kademe 3: boyalı + kısmi donatı.
  - Kademe 5: tüm donatılar + çiçekli balkon + yeni boya (dökük sıva az).
- Mahalle: kiremit çatılı 4–6 katlı komşu binalar, sokak lambaları, yaya geçitleri, akan trafik.
- Işık: altın saat (sıcak, alçak güneş), ACES, yumuşak gölge. Yükseldikçe gün batımı ve bulutlar.
- Karakterler: 3D teyze, dayı (atlet + ekose gömlek) ve genç. HUD'da tepki veren karakter portresi
  (Gemini ile üretilmiş çizgi film yüzü).

## Arayüz
- **Ana menü** (`docs/referans/menu.jpg` düzeni):
  - Üst bar: profil, unvan ve seviye; ₺ + ₺/sn; rekor; ayarlar.
  - Bölge seçimi: Amasya ilçe haritası. Makine yükseltmeleri listesi.
  - "Şantiyeye gir" düğmesi.
- **Oyun içi HUD:**
  - Hizalama metresi (kırmızı → yeşil). Kat, ₺ ve kontrat hedef çubuğu.
  - Hizalama etiketi, ör. "MÜKEMMEL (%94)". Seri çarpanı.
  - Teslim düğmesi (hedefe ulaşınca).
- **Ayarlar:** iki bağımsız ses kanalı (şehir/trafik ortamı, mahalleli sesleri), efekt sesi,
  titreşim (`navigator.vibrate`).

## Fizik
- Oynanış adil kalsın diye iniş, hizalama ve esneme kendi deterministik modelimizde kalır.
- Rapier (Apache-2.0) yalnız şunlar için kullanılır: kaçan katın devrilmesi, yıkılma, enkaz ve moloz.
  - Ayaktaki kule `Kinematic` kutulardır (her kare esneme pozuna taşınır); kaçan kat `Dynamic`.
  - Yıkılmada kırılma noktasının altı `Fixed`, üstü `Dynamic` olur.
    - Başlangıç hızı esneme hızından (θ') türetilir.
    - İç içe geçmeyi önlemek için dönüşte katlar 2 cm aralıkla yeniden konumlanır.

## Ses
- Ortam: trafik uğultusu, korna, rüzgâr, şantiye. WebAudio sentezi; rüzgâr şiddetiyle değişir.
- Mahalleli sesleri: tarayıcının Türkçe konuşma sentezi (Web Speech API, ücretsiz, cihaza bağlı).
  - Yalnız `lang` değeri `tr` ile başlayan sesler kullanılır.
  - Ses motoru ilk dokunuşta sessizce açılır; `voiceschanged` beklenir.
  - Türkçe ses yoksa WebAudio "mırıltı" sesi çalar (anlamsız hece taklidi).
  - Karaktere göre perde (pitch) ve hız farklıdır.

## Kayıt (localStorage, sürümlü)
- Saklananlar: ₺, prestij, yükseltme seviyeleri, ilçe kilitleri, rekorlar (ilçe başına), memnuniyet,
  replik defteri ve ayarlar.
- Bozuk ya da eski kayıt güvenle varsayılana döner.

## Aşamalar (her biri derlenir, test edilir, commit edilir; sıra Carbon önerisiyle düzeltildi)
1. **M1 Görsel temel** (büyük ölçüde bitti):
   - Blender katları, dokular, sıva shader'ı, çatı başlığı.
   - Kiremit çatılı mahalle, altın saat ışığı, kuşbakışı kamera.
2. **M2 Hizalama ve his:**
   - Hizalama yüzdesi, lazer rehber, HUD metresi, Jilet Serisi.
   - Bahşiş, hit-stop, near-miss.
3. **M3 Rapier:** kinematik kule, devrilme, yıkılma, moloz.
4. **M4 Meta:**
   - Ekonomi ve kontratlar, ana menü ve harita, yükseltmeler.
   - Kayıt, unvanlar, malzeme kademeleri.
5. **M5 Ses ve karakter:**
   - Ortam kanalları, konuşma sentezi, ayarlar, titreşim.
   - Blender karakterleri, HUD portreleri, replik defteri.
6. **M6 İlçe atmosferleri:** Suluova, Merzifon, Amasya Merkez (ırmak, kaya mezarları, yalıboyu).
7. **Performans** (her aşamada ölçülür):
   - Katlar `InstancedMesh`'e geçer (çizim çağrısı kat sayısından bağımsız).
   - Gölge yalnız üst katlarda.

## Kabul kriterleri
- **Her aşamada:**
  - `npm test` ve `npm run build` temiz. Konsolda hata yok. v1 testleri korunur.
  - Bot 60 s'de ≥ 15 kat dizer.
- **Performans:**
  - 1280×720 masaüstünde 45 kat + yıkılma anında p95 kare süresi ≤ 25 ms.
  - Çizim çağrısı ≤ 400 (`renderer.info`). DPR ≤ 1.75.
  - 10 dakikalık bot oturumunda geometri ve doku sayısı sabit kalır (sızıntı yok).
- **Mobil (390×844):**
  - Dokunma alanları ≥ 44×44 px.
  - HUD öğeleri birbirine ve balona taşmaz (DOM kutu kesişim testi).
- **Ekonomi ve kayıt (M4 ve sonrası):**
- Ekonomi fonksiyonları birim testli:
  - Kontrat ödemesi, kira, yükseltme fiyatı, kilit şartları.
  - Kayıt sürüm geçişi ve bozuk kayıt.
- Kayıt: sayfa yenilenince ₺, seviyeler ve kilitler aynen geri gelir.
- Hiçbir varlık lisanssız değil: her dış/üretilmiş dosya `CREDITS.md`'de.
