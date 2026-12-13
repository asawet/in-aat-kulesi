# Oyun Tasarım Dokümanı (GDD): Anadolu Müteahhidi - Amasya İnşaat Simülasyonu

## 1. Genel Konsept ve Teknoloji Yığını
* **Platform & Teknoloji:** Tarayıcı tabanlı 3D oyun (**Three.js** + **Rapier/Cannon.js** fizik motoru + **Blender** `.glb` modelleri).
* **Görsel Stil:** Ekteki referans görsellerdeki renk paleti, ışıklandırma ve detay seviyesi temel alınacaktır. Pastel boyalı, sıvası yer yer dökülmüş, klimalı, uydu antenli, balkonlarında Anadolu halısı ve çamaşır asılı gerçekçi Türk apartmanları; etrafında canlı trafik akan mahalleler.
* **Ana Amaç:** Oyuncu Türkiye'deki (ilk etapta **Amasya** ilindeki) farklı ilçelerde ihaleler alarak prefabrik apartman katlarını en kusursuz şekilde üst üste dizer. Binaları ne kadar düzgün ve hizalı dikerse o kadar yüksek prestij, kira geliri ve ihale parası kazanır; bu gelirle vinç ve inşaat makinelerini güçlendirerek yeni ilçelerin kilidini açar.

---

## 2. Harita ve İlerleme Sistemi (Amasya İlçeleri)
Oyunun ana menüsünde şık bir **Türkiye Haritası** bulunur. İlk aşamada **Amasya** ili aktiftir (diğer şehirler "Yakında" etiketiyle görünür). Amasya seçildiğinde 3 aşamalı ilçe haritası açılır:

### 1. Bölge: Suluova (Başlangıç / Çıraklık)
* **Atmosfer:** Daha sakin, alçak katlı mahalle dokusu, arka planda tarım arazileri ve hafif esinti.
* **Hedef:** 10-15 katlı standart mahalle apartmanlarını tamamlamak.
* **Zorluk:** Düşük rüzgar, standart vinç hızı. Başlangıç sermayesi ve temel makine geliştirmeleri burada kazanılır.

### 2. Bölge: Merzifon (Kalfalık / Orta Seviye)
* **Kilidi Açma Şartı:** Suluova'daki projeleri tamamlayıp belirli bir sermaye ve prestij puanına ulaşmak.
* **Atmosfer:** Daha hareketli cadde trafiği, daha yoğun komşu binalar ve belirgin rüzgar akımları.
* **Hedef:** 20-30 katlı, daha modern ve balkon detaylı apartman blokları dikmek.
* **Zorluk:** Rüzgar hızı artar (balkon çamaşırları şiddetli dalgalanır), vinç daha hızlı sallanır, hizalama hassasiyeti önem kazanır.

### 3. Bölge: Amasya Merkez (Ustalık / Zirve)
* **Kilidi Açma Şartı:** Merzifon ihalelerini başarıyla tamamlamak ve vinç ekipmanlarını belirli bir seviyeye getirmek.
* **Atmosfer:** Yeşilırmak vadisi manzarası, arka planda tarihi Amasya yalıboyu evleri ve kayalık dağ silüetiyle birleşen modern şehir dokusu.
* **Hedef:** 40+ katlı prestijli rezidans/apartman kuleleri dikmek.
* **Zorluk:** Yüksek irtifa rüzgarları, ağır ve geniş kat blokları, zaman kısıtlı özel müteahhitlik görevleri.

---

## 3. Hizalama Kalitesi ve Ekonomi Döngüsü
Katları sadece üst üste koymak yetmez; **ne kadar düzgün ve merkezli koyduğun** doğrudan kazancını belirler:

* **Kusursuz Hizalama (%90 - %100):** Lazer rehber çizgileri yeşile döner. Kat yerine tam oturur, minimum toz çıkar. Daireler "Lüks / Birinci Sınıf" olarak kiralanır ve saniyede maksimum kira/puan geliri üretir.
* **Orta Hizalama (%60 - %89):** Bina hafif çıkıntılı olur, orta düzeyde toz kalkar. Standart kira geliri sağlar.
* **Kötü / Yamuk Hizalama (%60 altı):** Bina ağırlık merkezi bozulur, kule tehlikeli şekilde sallanır, etrafa yoğun toz bulutu ve moloz saçılır. Kira geliri düşer ve tamir masrafı kesilir.

---

## 4. Makine ve Ekipman Yükseltme (Atölye / Garaj Sistemi)
Oyuncu her ilçede tamamladığı inşaatlardan kazandığı parayla makinelerini güçlendirir. Bu yükseltmeler hem oynanışı kolaylaştırır hem de görsel olarak fark edilir:

1. **Kule Vinç Motoru & Hidrolik Sistemi (Seviye 1 → 10):**
   * Vincin sağa-sola salınımını daha kontrollü hale getirir, ağır kat bloklarını daha stabil taşır. Seviye arttıkça vinç görsel olarak daha modern ve güçlü bir modele dönüşür.
2. **Çelik Halat ve Denge Sabitleyici (Seviye 1 → 10):**
   * Rüzgarlı havalarda (özellikle Merzifon ve Amasya Merkez'de) havada asılı duran daire bloğunun savrulmasını azaltır.
3. **Lazer Hizalama Rehberi (Seviye 1 → 5):**
   * Referans görsellerdeki yeşil/turuncu hizalama çerçevesini geliştirir. Üst seviyelerde bloğun nereye düşeceğini gösteren dikey lazer çizgileri ekler.
4. **Toz Bastırma ve Sulama Sistemi (Seviye 1 → 5):**
   * Kat yere indiğinde kalkan toz bulutunu azaltır. Toz azaldıkça alt katlardaki mahalle sakinleri sinirlenmek yerine memnun kalır ve **ekstra bahşiş** verir.
5. **Prefabrik Malzeme Kalitesi (Seviye 1 → 5):**
   * İnşa edilen katların dış görünüşünü (sıvasız gri betondan -> boyalı, klimalı, tenteli ve çiçekli balkonlu kaliteli dairelere) yükseltir; bu da daire başına kira gelirini katlar.

---

## 5. Yaşayan Mahalle, Karakter Tepkileri ve Ses Sistemi
* **3D Mahalle Sakinleri ve Sesli Tepkiler:** Kat her yerleştiğinde alt katlardaki pencerelerden veya balkonlardan (atletli dayı, başörtülü teyze, genç) 3D karakterler kafasını uzatır. Konuşma balonlarıyla birlikte **gerçek Türkçe seslendirmeler** duyulur:
  * *Çok toz çıkınca:* "Ulan bu ne toz ya, her yer battı!" / "Yeni silmiştim camları evladım!"
  * *Sert bırakınca:* "Yavaş bırak be kardeşim, deprem oluyor sandık!"
  * *Tam hizalı (Mükemmel) koyunca:* "Helal olsun usta, jilet gibi oturdu!" (ve ekrana ekstra bahşiş ikonu fırlar).
* **Canlı Şehir Akışı:** Sokaklarda sürekli hareket eden arabalar, rüzgarda sallanan balkon çamaşırları ve halılar bulunur.
* **Gelişmiş Ses Ayarları Menüsü:** Sağ üst köşedeki ayarlar ikonundan oyuncu şu iki ses kanalını **birbirinden bağımsız** açıp kapatabilir:
  * `[Açık / Kapalı]` **Şehir ve Trafik Ortam Sesleri** (Araba sesleri, korna, rüzgar, şantiye sesi)
  * `[Açık / Kapalı]` **Mahalleli / Dayı Sesleri** (Camdan çıkan karakterlerin komik tepki sesleri)

---

## 6. Teknik Uygulama Talimatı (Claude Code & Blender İçin)
1. **Modelleme (Blender):** Suluova, Merzifon ve Amasya Merkez için ayrı arka plan şehir dokuları; farklı seviyelerde 3D apartman katı modülleri (balkon, halı, klima, uydu anteni dahil), kule vinç ve araç modelleri `.glb` formatında hazırlanıp sahneye optimize şekilde yüklenmelidir.
2. **Fizik (Three.js + Rapier/Cannon):** Her kat gerçek kütle ve ağırlık merkezine sahip olmalıdır. Kule çok yamulursa fizik kurallarına göre devrilme animasyonu gerçekleşmelidir.
3. **Kayıt Sistemi (LocalStorage):** Oyuncunun açtığı ilçeler, topladığı para, makine seviyeleri ve Amasya rekorları tarayıcıda otomatik kaydedilmelidir.