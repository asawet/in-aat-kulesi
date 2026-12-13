// Mahalleli replikleri ve seçim mantığı (saf, test edilir).

export const LINES = {
  perfect: [
    'Helal olsun usta, jilet gibi oturdu!',
    'Maşallah, terazi gibi koydun!',
    'Ellerine sağlık usta, tıkır tıkır!',
    'Oh be, çay bardağı bile kıpırdamadı!',
    'Bravo! Mahallenin gururusun!',
  ],
  hard: [
    'Yavaş bırak be kardeşim, avize kafamıza düşüyordu, deprem oluyor sandık!',
    'Çay bardağım devrildi be usta! Halıya döküldü!',
    'Maç izliyoruz şurada, ne bu gümbürtü!',
    'Kardeşim burada adam uyuyor, gece vardiyasından geldim!',
  ],
  dust: [
    'Bu ne ya, yeni silmiştim camları, her yer toz duman oldu!',
    'Perdeleri daha dün yıkadım, toz içinde kaldı!',
    'Öhö öhö! Pencereyi açtım, içeri toz doldu!',
    'Çamaşırlarım! Bembeyazdı, şimdi kül rengi oldu!',
  ],
  sway: [
    'Abi bina yan yatıyor, azıcık {dir} koy şunu!',
    'Kulaklık takılı ama bu sallantıyı ben bile hissettim! Biraz {dir}!',
    'Abi bina eğildi resmen, {dir} doğru düzelt!',
    'Usta akvaryum taşıyor, {dir} biraz!',
  ],
  miss: [
    'Eyvah! Aşağıda araba vardı!',
    'Aaa kat gitti! Sigortası var mı onun?',
    'Usta o katta benim kirada oturacağım daire vardı!',
    'Vay vay vay… Bir kat eksik kaldık!',
  ],
  collapse: [
    'Bina gidiyor! Herkes aşağı!',
    'Eyvah eyvah, tüplerimi alayım!',
    'Ben demiştim bu iş olmaz diye!',
  ],
};

/** Hangi karakter hangi tepkiyi verir. */
export const SPEAKER = {
  perfect: ['dayi', 'teyze', 'genc'],
  hard: ['dayi'],
  dust: ['teyze'],
  sway: ['genc'],
  miss: ['dayi', 'teyze', 'genc'],
  collapse: ['dayi', 'teyze', 'genc'],
};

export const PRIORITY = { sway: 4, collapse: 5, miss: 3, hard: 3, dust: 2, perfect: 1 };

/** Eğim yönüne göre düzeltme yönü: bina sağa (+) yatıyorsa "sola". */
export function correctionWord(lean) {
  return lean > 0 ? 'sola' : 'sağa';
}

/** Aynı replik art arda gelmeyecek şekilde seçer. */
export function createLinePicker(rng = Math.random) {
  const last = {};
  return function pick(kind, lean = 0) {
    const list = LINES[kind];
    let i = Math.floor(rng() * list.length);
    if (list.length > 1 && i === last[kind]) i = (i + 1) % list.length;
    last[kind] = i;
    return list[i].replace('{dir}', correctionWord(lean));
  };
}

/**
 * Landing bilgisinden tepki türü seçer (öncelik: kaçırma > kusursuz > sert > toz).
 * Sallantı ayrı izlenir.
 */
export function reactionForLanding(info) {
  if (info.result === 'miss') return 'miss';
  if (info.result === 'perfect') return 'perfect';
  if (info.hard) return 'hard';
  if (info.dusty) return 'dust';
  return null;
}
