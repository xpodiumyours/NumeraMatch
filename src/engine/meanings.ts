export interface NumberMeaning {
  genel: string;
  guclu: string;
  zayif: string;
  element: string;
  renk: string;
  gokyuzu: string;
}

export const NUMBER_MEANINGS: Record<number, NumberMeaning> = {
  1: {
    genel: "Liderlik, bağımsızlık ve özgünlük. Yeni başlangıçların ve irade gücünün sayısı.",
    guclu: "Kararlı, cesur, yaratıcı, öncü",
    zayif: "İnatçı, sabırsız, yalnız kalmayı abartan",
    element: "Ateş",
    renk: "Kırmızı, altın",
    gokyuzu: "Güneş",
  },
  2: {
    genel: "Uyum, denge ve iş birliği. Duyarlılığın ve diplomasinin sayısı.",
    guclu: "Nazik, sezgili, barışçıl, uyumlu",
    zayif: "Kararsız, fazla duyarlı, çekingen",
    element: "Su",
    renk: "Gümüş, mavi",
    gokyuzu: "Ay",
  },
  3: {
    genel: "Yaratıcılık, iletişim ve neşe. Sanatın ve ifadenin sayısı.",
    guclu: "Espritüel, sosyal, ilham dolu, yaratıcı",
    zayif: "Dağınık, yüzeysel, eleştiriye hassas",
    element: "Hava",
    renk: "Sarı, turkuaz",
    gokyuzu: "Jüpiter",
  },
  4: {
    genel: "Düzen, istikrar ve emek. Sağlam temellerin sayısı.",
    guclu: "Güvenilir, disiplinli, pratik, sadık",
    zayif: "Katı, inatçı, değişime kapalı",
    element: "Toprak",
    renk: "Yeşil, kahverengi",
    gokyuzu: "Uranüs",
  },
  5: {
    genel: "Özgürlük, macera ve değişim. Hareketin ve merakın sayısı.",
    guclu: "Esnek, cesur, zeki, maceracı",
    zayif: "Sabırsız, sorumsuz, kaçamak",
    element: "Hava",
    renk: "Turuncu, mor",
    gokyuzu: "Merkür",
  },
  6: {
    genel: "Sorumluluk, sevgi ve aile. Şefkatin sayısı.",
    guclu: "Merhametli, sorumlu, koruyucu, idealist",
    zayif: "Kurtarma takıntısı, müdahaleci",
    element: "Toprak",
    renk: "Pembe, gök mavisi",
    gokyuzu: "Venüs",
  },
  7: {
    genel: "Bilgelik, içe dönüklük ve sezgi. Gizemli arayışın sayısı.",
    guclu: "Analitik, derin, ruhani, araştırmacı",
    zayif: "İçine kapanık, şüpheci, yalnız",
    element: "Su",
    renk: "Mor, lavanta",
    gokyuzu: "Neptün",
  },
  8: {
    genel: "Güç, başarı ve maddi bolluk. Karmik denge sayısı.",
    guclu: "Hırslı, organizatör, güçlü, kararlı",
    zayif: "İşkolik, maddiyatçı, otoriter",
    element: "Toprak",
    renk: "Siyah, koyu kırmızı",
    gokyuzu: "Satürn",
  },
  9: {
    genel: "Tamamlanma, insanlık sevgisi ve bilgelik. Büyük resmin sayısı.",
    guclu: "Cömert, idealist, sanatsal, anlayışlı",
    zayif: "Fazla fedakar, hayalperest, bırakıvermeye meyilli",
    element: "Ateş",
    renk: "Kızıl, gül kurusu",
    gokyuzu: "Mars",
  },
  11: {
    genel: "Usta sayı. Sezgi, ilham ve ruhani aydınlanma. Yüksek ideallerin titreşimi.",
    guclu: "Sezgisel, ilhamlı, karizmatik, şifacı",
    zayif: "Aşırı duyarlı, kaygılı, hayallere boğulan",
    element: "Işık",
    renk: "İnci beyazı",
    gokyuzu: "Parlak Yıldız",
  },
  22: {
    genel: "Usta inşaatçı. Büyük vizyonları gerçeğe dönüştüren usta sayı.",
    guclu: "Pratik vizyoner, güçlü, hayal kuran ve kuran",
    zayif: "Ağır sorumluluk yükü, mükemmeliyetçilik",
    element: "Kristal",
    renk: "Zümrüt yeşili",
    gokyuzu: "Usta Yıldız",
  },
};

export function meaningOf(n: number): NumberMeaning {
  return NUMBER_MEANINGS[n] || NUMBER_MEANINGS[9];
}

export const DAILY_MESSAGES: Record<number, string[]> = {
  1: [
    "Bugün öncü ruhunuzu dinleyin. Bir adımı siz atın; evren o kapıyı sonuna kadar açar.",
    "Liderliğiniz bugün başkalarına ilham olacak. Yol gösterin, ama yolu tek başına yürümeyin.",
    "İçinizdeki cesaret uyanıyor. Korku bir sesten ibaret; karar sizin kaleminizde.",
  ],
  2: [
    "Bugün küçük jestler büyük bağlar kurar. Bir dostu arayın, sözleriniz şifa olsun.",
    "Denge günü: önce kendinize, sonra dünyaya verin. Uyum, zorlamadan gelir.",
    "Sezgileriniz bugün çok güçlü. İç sesinize güvenin, o sizi doğru kapıya götürür.",
  ],
  3: [
    "Yaratıcılığınız bugün parlayacak. Bir cümle, bir fikir, bir çizim — içinizden akmasına izin verin.",
    "Neşe bulaşıcıdır. Bugün gülümseyin; dünya gülüşünüzün frekansına ayarlanacak.",
    "İfade günü: söyleyecekleriniz var. Kalbinizi konuşturun, kelimeler sizi takip edecek.",
  ],
  4: [
    "Bugün temel atmak için doğru gün. Küçük adımlar, sağlam yarınlar kurar.",
    "Disiplin sınırlama değil, özgürlüktür. Bugün düzeniniz gücünüz olacak.",
    "Sabır günü: bir şey yavaş ilerliyorsa, temeli sağlamlaşıyordur.",
  ],
  5: [
    "Bugün değişim kapıda. Sürprizlere açık olun; macera sizi çağırıyor.",
    "Özgürlüğünüzü hissedin. Zincirler kafanızdaysa, bugün onları çözün.",
    "Merak günü: yeni bir bilgi, yeni bir rota. Bugün öğrendiğiniz yarınızı kurar.",
  ],
  6: [
    "Bugün kalbiniz evinizdir. Sevdiklerinize vakit ayırın; en değerli yatırım odur.",
    "Şefkat günü: birine yardım eli uzatın. Verdiğiniz huzur size geri döner.",
    "Sorumluluk duygunuz bugün güçlü. Ama önce kendinize de 'evet' demeyi unutmayın.",
  ],
  7: [
    "Bugün sessizlik size konuşacak. Bir köşe, bir kitap, bir düşünce — derinlikte cevap var.",
    "Sezgi günü: gözlerinizle değil, hislerinizle bakın. Perde aralanıyor.",
    "Yalnızlık eksiklik değil, derinleşme günüdür. Bugün içinizdeki bilgeyle tanışın.",
  ],
  8: [
    "Bugün gücünüzü fark edin. Hedef koyun; evren hazineleri cesurlara gösterir.",
    "Karmik denge günü: ne ekerseniz onu biçersiniz. Bugün iyi tohumlar ekin.",
    "Bolluk kapıda. Şükredin; şükür, daha fazlasının anahtarıdır.",
  ],
  9: [
    "Bugün büyük resmi görün. Küçük dertler, büyük yolculuğun duraklarıdır.",
    "Cömertlik günü: paylaşın. En çok verdiğinizde, en çok alırsınız.",
    "Tamamlanma enerjisi: eski bir sayfayı bugün kapatın, yenisi sizi bekliyor.",
  ],
  11: [
    "Bugün ilham kapılarınız sonuna kadar açık. Gördüğünüz ışığı başkalarına da gösterin.",
    "Sezgileriniz bugün radar gibi. İlk hissiniz, en doğru hissiniz.",
    "Yüksek titreşim günü: bir meditasyon, bir dua, bir şükran — ruhunuz bugün uçacak.",
  ],
  22: [
    "Bugün hayalinizi inşa edin. Somut bir adım atın; vizyonunuz temel istiyor.",
    "Usta günü: dünün hayali, bugünün planı olsun. Kalem ve kağıt, sonra eylem.",
    "Büyük düşünün ama küçük başlayın. Bugün atacağınız ilk tuğla, kalenizin kapısıdır.",
  ],
};

export const ZODIAC_DAILY: Record<string, string[]> = {
  Koç: ["Enerjiniz zirvede: bugün ilk adımı siz atın.", "Cesaret günü; korktuğunuz şeyi yapın, korku büyüsünü kaybeder."],
  Boğa: ["İstikrar günü; bugün kazandıklarınızı koruyun.", "Duyularınız keskin; güzellik sizi çağırıyor, bir mola verin."],
  İkizler: ["Kelam günü; konuştuğunuz her cümle bir kapı açar.", "Merakınız yön bulsun; bir yetenek bugün sizi bekliyor."],
  Yengeç: ["Duygularınız pusula; kalbinize güvenin.", "Yuva günü; sevdiklerinize kendinizi hatırlatın."],
  Aslan: ["Sahne sizin; parlayın ve ilham verin.", "Onur günü; kendinize büyük bir jest yapın."],
  Başak: ["Düzen günü; küçük dokunuşlar büyük fark yaratır.", "Analiz keskinliğinizle bugün bir çözüm sizden gelecek."],
  Terazi: ["Denge günü; ikili ilişkilerde doğru söz bugün bulunacak.", "Estetik size gülüyor; çevrenizi güzelleştirin."],
  Akrep: ["Derinlik günü; bir sırrı bugün çözeceksiniz.", "Tutku enerjiniz güçlü; dönüşümden korkmayın."],
  Yay: ["Ufuk günü; bugün bir plan yapın, yarın yola çıkın.", "İyimserliğiniz bulaşıcı; çevrenizi yükseltin."],
  Oğlak: ["Zirve günü; adımlarınız yükselişte.", "Sabır günü; dağ yavaş çıkılır, ama tepesi kesindir."],
  Kova: ["Farklılık günü; sıradışı fikriniz bugün bir kapı açar.", "Topluluk günü; iyi bir davanın parçası olun."],
  Balık: ["Sezgi günü; rüyalarınız size mesaj gönderiyor.", "Şefkat günü; birine umut olun, umudunuz ikiye katlansın."],
};

export function pickDaily(seedKey: string, options: string[]): string {
  const today = new Date().toISOString().slice(0, 10);
  let hash = 0;
  const str = today + seedKey;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) % 997;
  return options[hash % options.length];
}

export function dailyMessage(number: number, zodiac: string): string {
  const nMsg = pickDaily(String(number), DAILY_MESSAGES[number] || DAILY_MESSAGES[9]);
  const zMsg = pickDaily(zodiac, ZODIAC_DAILY[zodiac] || ZODIAC_DAILY.Koç);
  return `${nMsg} ${zMsg}`;
}