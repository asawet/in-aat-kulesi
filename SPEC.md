# SPEC — Mahalle Kulesi (çalışma adı)

Kaynak: kullanıcının konsept dosyası `docs/konsept.md`. Bu SPEC onu ölçülebilir kurallara çevirir.

## Özet
Tarayıcıda çalışan 3D kule dizme oyunu (Three.js + Vite, düz JavaScript). Oyuncu sağa sola giden bir
vinçten hazır apartman katlarını bırakır. Bina yükseldikçe alt katlardaki mahalleliler camdan çıkıp
yapılan hamleye göre komik Türkçe tepkiler verir.

## Kontroller
- Masaüstü: Boşluk / sol tık → katı bırak. Mobil: ekrana dokun.
- `P` ya da sekme değişince oyun duraklar.

## Çekirdek döngü
1. Vinç kancası x ekseninde `A·sin(ωt)` ile sallanır (A 6.5→11 m, ω 1.15→2.5 rad/s, kat sayısıyla artar);
   kanca yüksekliği de iner çıkar (düşüş 5–9 m). Oyun yerçekimi g=20 m/s² → çarpma hızı 14–19 m/s.
   Kat, kancanın yatay hızının %25'ini alır.
2. Oyuncu bırakır → kat düşer. Kat havadayken gelen girdiler yok sayılır.
3. Kat, en üst katın (bükülmüş, o anki) konumuna göre `dx` kaymasıyla oturur:
   - `|dx| ≤ 0.3 m` → **kusursuz**: tam ortaya oturur, kombo artar.
   - `|dx| ≤ W/2` → **yerleşir**, kayık kalır.
   - `|dx| > W/2` → **kaçar**: kat devrilip düşer, 1 can gider.
4. Yeni kat ~0.5 s sonra kancaya gelir.
5. Bitiş: 3 kaçırma ya da bina yıkılması.

Ölçüler: kat W=8 m, D=6 m, yükseklik 3 m. Zemin kat (dükkân) sabit ve x=0'da.

## Fizik (özel, deterministik; Rapier yok)
- **Ağırlık merkezi:** her i katı için üstündeki tüm katların x ortalaması, i katının kenarını (`W/2`)
  aşarsa bina i seviyesinden yıkılır.
- **Esneme:** bina tek bir eğim açısı `θ` ile modellenir (yaylı + sönümlü).
  - Denge açısı ağırlık merkezinin kaymasıyla orantılı.
  - Her oturuşta `θ'` hızına bir darbe eklenir: `kayma oranı × çarpma hızı`.
  - Yay sertliği kat sayısı arttıkça azalır (yüksek bina daha çok sallanır).
  - 10. kattan sonra rüzgâr küçük salınımlı bir kuvvet ekler.
  - `|θ| > 0.045` → uyarı; `|θ| > 0.09` → yıkılma.
- **Görsel bükülme:** `N = max(30, bina yüksekliği)`; y yüksekliğindeki kayma `θ·y²/(2N)`, dönme `θ·y/N`
  (tepe kayması en fazla `θ·N/2`, böylece bina menzil dışına kaçmaz).
- **Darbe:** `θ' += 0.0015 · dx · çarpma hızı` (işareti dx'in yönünde). En kötü tek iniş alçak binada
  ~0.05 rad, 30 katta ~0.08 rad sallar (yıkılma 0.09).
- **Kusursuz oturuş** `θ'`'yi yarıya indirir: eğik binayı düzeltmenin ödüllü yolu.
- Kare süresi 50 ms ile sınırlanır (sekme dönüşünde fizik patlamaz).
- **Sarsıntı (jolt):** `(çarpma hızı / referans hız) × (0.4 + 2.5 × kayma oranı)`.
  Toz miktarını, kamera sarsıntısını, çamaşır/perde dalgalanmasını ve tepkiyi belirler.
  Alt katlara her katta ×0.85 azalarak iletilir.

## Puan
- Her kat +10. Kusursuz oturuş +5×kombo.
- En iyi skor `localStorage`'da saklanır.
- Arayüzde kat sayısı, puan, can ve kombo görünür.

## Mahalleli tepkileri (en önemli özellik)
- Karakterler: **teyze** (başörtülü), **dayı** (atletli), **genç** (kulaklıklı).
- Seçilen kat, en üstten 1–3 kat aşağıda rastgele bir ön pencere ya da balkondur. Karakter dışarı
  kayar, ~2.6 s durur, geri girer. Başının üstünde çizgi roman balonu çıkar (HTML, 3D konumdan yansıtılır).
- Aynı anda en fazla 1 tepki (~2.2 s). Meşgulken gelen tepki atlanır; sallantı uyarısı ise mevcudu keser.
  Alkış sesi balon çıkmasa da çalar. Karakter yalnız 1. kat ve üstünde çıkar (zemin dükkân hariç).

| Durum | Koşul | Karakter | Örnek replik |
|---|---|---|---|
| Kusursuz | `|dx| ≤ 0.3` | herkes + alkış sesi | "Helal olsun usta, jilet gibi oturdu!" |
| Sert düşüş | çarpma hızı > 17.5 m/s | dayı | "Yavaş bırak be kardeşim, avize kafamıza düşüyordu, deprem oluyor sandık!" |
| Çok toz | kayma oranı > 0.18 | teyze | "Bu ne ya, yeni silmiştim camları, her yer toz duman oldu!" |
| Sallantı | `|θ| > 0.045` | genç | "Abi bina yan yatıyor, azıcık sola koy şunu!" (yön, eğime göre değişir) |
| Kaçırma / yıkılma | — | rastgele | "Eyvah! Aşağıda araba vardı!" |

Her durumda en az 3 farklı replik bulunur; aynı replik art arda gelmez.

## Görsel ve atmosfer
- Kat (yer tutucu, prosedürel): pastel cephe, pencere dokusu, ön yüzde balkon, korkuluk,
  çamaşır ipi ve 3 çamaşır, perde. Bunların hepsi rüzgâr ve sarsıntıyla dalgalanır.
- Toz: oturma çizgisinde halka şeklinde parçacıklar; sayı sarsıntıyla artar.
- Kamera (drone):
  - En üst katı takip eder ve ön yarıda yavaşça sağa sola süzülür (±0.35 rad).
  - Mesafe 30–42 m; yumuşak geçişlidir.
  - Sert düşüşte sarsılır.
- Yükseldikçe manzara değişir:
  - Zeminde yol, hareketli arabalar, ağaçlar ve komşu binalar.
  - ~10. kattan sonra kuş sürüleri; ~15. kattan sonra bulutlar.
  - Gökyüzü gündüzden gün batımına geçer (30. katta tam gün batımı).
- Vinç: sarı kafes kule binanın yanında yükselir. Kolun üstünde araba gider, ondan kablo ve kanca sarkar.

## Ses
- WebAudio ile anlık sentez; dosya yok.
- Sesler: beton gümlemesi, kusursuzda alkış, kaçırmada düşüş, gıcırtı.

## Yer tutucudan sonraki aşama (kullanıcı onayından sonra)
- Katlar, vinç ve karakterler Blender'da kodla modellenip `.glb` olarak `public/models/` altına çıkarılır.
- Ses ve konuşma balonu stilleri iyileştirilir.

## Kabul kriterleri
1. `npm run build` hatasız tamamlanır. `npm test` geçer: iniş sınıflandırması, ağırlık merkezi
   yıkılması, esneme ve puan testleri.
2. Bot modu (`?bot=1`) 60 saniyede en az 15 kat dizer. Konsolda hata yok.
   Kullanıcının makinesinde, görünür Chrome'da, 1280×720'de ortalama FPS ≥ 50.
3. Beş tepki türünün (kusursuz, sert, toz, sallantı, kaçırma) her biri `?bot=1&chaos=1` ile tetiklenir
   (`__game.reactionsSeen` sayaçları > 0); balon ekranın içinde kalır.
4. Kaçırılan kat devrilerek yere düşer. 3 kaçırmadan sonra bitiş ekranı açılır.
5. Ağırlık merkezi kenarı aşarsa ya da |θ|>0.09 olursa üstteki katlar düşer, 4 s içinde bitiş ekranı açılır.
6. Art arda 10 hızlı yeniden başlatma ve sekme değiştirme sonrası: konsol hatası yok, sahnedeki kat sayısı
   mantıktaki ile eşit.
7. 390×844 ekranda kamera mesafesi en-boy oranına göre açılır; bina ve kanca ekranda görünür, dokunarak oynanır.
   Ses ilk dokunuşta başlar; ses/`localStorage` hataları yakalanır.
