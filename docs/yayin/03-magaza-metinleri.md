# 03 — Mağaza Metinleri (Play + App Store)

> Sürüm 1.0 · Ağustos 2026 · NumeraMatch — kopyala-yapıştır hazır metinler

## KISA CEVAP

Play kısa açıklama ≤ **80 karakter**, Apple başlık altı ≤ **30 karakter**. Uzun açıklama TR (öncelik) + EN. 4.3(b) için farklılaşma paragrafı hazır ve ilk ekran görüntüsü uyum skorunu gösterir. Mağaza ikonu `assets/icon.png`'den **ayrı tasarlanacak**; `assets/notification-icon.png` yalnızca bildirim ikonudur.

## KANIT

1. Play listing kısa açıklama limiti (80 karakter): Play Console > Store listing şartları — https://support.google.com/googleplay/android-developer/answer/6112435
2. Apple: 2.3.8 metadata (ekran görüntüleri 4+ uygun) ve 4.3(b) farklılaşma: https://developer.apple.com/app-store/review/guidelines/
3. 4.3 farklılaşmayı ekran görüntüsü + açıklamada öne çıkarma: https://aitoolsguidebook.com/en/articles/app-review-4-3-b-rejection/

## ADIMLAR

### A. Kısa açıklamalar (kopyala-yapıştır)

**Google Play — kısa açıklama (≤ 80 karakter):**

```
Numeroloji ve burç uyumuna göre eşleş; isim + doğum tarihiyle doğru kişiyi bul.
```
(79 karakter — uygun)

**App Store — alt başlık (≤ 30 karakter):**

```
Numeroloji ile Uyumlu Tanışma
```
(28 karakter — uygun)

**EN alternatifleri:**

- Play kısa: `Match by numerology & zodiac: find your person with name + birth date.` (72)
- Apple alt: `Numerology Matchmaking` (22)

### B. Uzun açıklama — Türkçe (Play uzun açıklama / Apple açıklaması)

```
NumeraMatch, numeroloji ve burç uyumunu birleştiren yeni nesil tanışma
uygulamasıdır. Rastgele görünüm yerine, isminizden ve doğum tarihinizden
hesaplanan Pisagor sayılarınız (Yaşam Yolu, Kader ve Kişilik sayıları) ile
burcunuzu birleştirir; sizi uyum skoru en yüksek kişilerle buluşturur.

Nasıl çalışır?
• Kaydolun: adınızı ve doğum tarihinizi girin; sayı profiliniz anında hesaplanır.
• Keşfedin: 0–100 arası uyum skoruna göre sıralanmış adayları inceleyin.
• Eşleşin: skoru yüksek adaylarla eşleşince detaylı uyum raporunu açın.
• Sohbet edin: sayı profili uyumlu kişilerle anlamlı sohbetler kurun.
• Her gün: kendi Yaşam Yolu sayınız ve burcunuza özel günlük mesaj alın.

Öne çıkan özellikler
• Pisagor numeroloji motoru: Yaşam Yolu, Kader, Kişilik sayıları
• Burç + sayı kombinasyonlu uyum analizi
• Uyum skorlu keşif akışı
• Eşleşme sonrası detaylı uyum raporu
• Kişiye özel günlük sayı mesajı ve bildirim
• Premium: sınırsız beğeni, kim baktı, öncelikli sohbet, derin uyum analizi

NumeraMatch yalnızca 18 yaş ve üzeri kullanıcılara yöneliktir. Üyelik ₺99,99/ay;
7 gün ücretsiz deneme içerir, dilediğiniz an iptal edebilirsiniz.
```

### C. Uzun açıklama — İngilizce (EN)

```
NumeraMatch is a new-generation matchmaking app combining numerology and
zodiac compatibility. Instead of random swiping, it computes your Pythagorean
numbers (Life Path, Destiny and Personality) from your name and birth date,
mixes in your zodiac sign, and ranks candidates by a 0-100 compatibility score.

How it works:
• Sign up: enter your name and birth date; your number profile is calculated instantly.
• Discover: review candidates ranked by compatibility score.
• Match: unlock a detailed compatibility report after matching.
• Chat: connect with people whose number profiles align with yours.
• Daily: receive a personalized daily message for your Life Path and sign.

Key features
• Pythagorean numerology engine: Life Path, Destiny, Personality numbers
• Zodiac + number compatibility analysis
• Score-ranked discovery feed
• Detailed compatibility report after matching
• Personalized daily number message and notification
• Premium: unlimited likes, profile views, priority chat, deep analysis

NumeraMatch is for users aged 18 and over. Membership ₺99,99/month with a
7-day free trial; cancel anytime.
```

### D. Özellik listesi (bullets — her iki mağaza)

- Pisagor numeroloji motoru (Yaşam Yolu, Kader, Kişilik sayıları)
- İsim + doğum tarihinden otomatik sayı profili
- Burç entegrasyonu ve çift yönlü uyum analizi
- 0–100 uyum skorlu keşif akışı
- Eşleşme sonrası detaylı uyum raporu
- Kişiye özel günlük mesaj ve bildirim
- 18+ yaş sınırı ve güvenli sohbet
- Premium (₺99,99/ay): sınırsız beğeni, kim baktı, öncelikli sohbet, derin analiz

### E. "Neden NumeraMatch" — Apple 4.3(b) farklılaşma paragrafı (açıklamanın başına veya Review Notes'a)

```
NumeraMatch is not a generic swipe app. Its core is a proprietary Pythagorean
numerology + zodiac engine: every profile is computed from the user's name and
birth date, and discovery is ranked by a 0-100 compatibility score that no
mainstream dating app provides. Matching unlocks a detailed number-level
compatibility report, and a daily personalized message keeps users engaged with
their own Life Path and sign. No other dating app on the App Store computes
match quality from name numerology and zodiac data as its primary matching
mechanism.
```

### F. Ekran görüntüsü planı (6 kare — her iki mağaza, 6.9" iPhone + 6.5"+ Android)

| # | Ekran | Amaç / içerik | 4.3 etkisi |
|---|---|---|---|
| 1 | **Onboarding + uyum formu** | İsim + doğum tarihi girişi, hesaplanan sayı profili (Yaşam Yolu vs.) | Farklılaşmayı ilk karede gösterir |
| 2 | **Keşif / swipe** | Aday kartı: fotoğraf, ad, yaş, burç, **uyum skoru 87**, sayı pill'leri | Skor görünür → "different experience" |
| 3 | **Eşleşme** | Eşleşme ekranı + uyum raporu özeti (hangi sayılar uyumlu) | Eşleşme sonrası derinlik |
| 4 | **Sohbet** | Mesajlaşma; rapor/engelle seçenekleri görünür | 1.2 UGC güvenlik |
| 5 | **Günlük bildirim** | DailyScreen: kişiye özel günlük sayı mesajı | Düzenli etkileşim farkı |
| 6 | **Premium** | ₺99,99/ay, 7 gün deneme, özellik listesi | Abonelik şeffaflığı (3.1.2) |

Notlar:
- Ekran görüntülerinde **gerçek içerik** kullan (placeholder "Lorem"/boş kart yok — 2.1 reddi).
- 2.3.8: görseller 4+ uyumlu — açık saçık kıyafet/imâ yok.
- Play: 2–8 ekran görüntüsü zorunlu (en az 2); önerilen: yukarıdaki 6 + 2 yatay (feature graphic 1024×512).
- Her ekranın üst/alt bandına TR kısa etiket: "Uyum Skoru", "Sayı Profili", "Günlük Mesaj" vb.

### G. Uygulama ikonu notları

- Mevcut: `assets/icon.png` (uygulama içi), `assets/notification-icon.png` (bildirim — expo-notifications plugin'inde kullanılıyor), `assets/android-icon-*` (adaptive).
- **Mağaza ikonu ayrı tasarlanacak** (Play 512×512 + App Store 1024×1024):
  - 1024×1024, kenarları YUVARLATILMAMIŞ (Play/Apple kendi maskeler), saydamlık YOK, 1024'te doku.
  - Metin/kelime içermez; küçük boyutta okunur tek sembol (örn. yıldız ✦ + sayı).
  - Play adaptive: foreground 432×432 (66dp viewport) → mevcut `android-icon-foreground.png` buna göre yeniden üretilmeli; arka plan `#0F0C1D` (app.json).
  - App Store ikonu yaş derecesi görseliyle çelişmemeli (2.3.8).
- Feature graphic (Play): 1024×500, metinsiz veya büyük tipografili, koyu tema uyumlu.

### H. Mağaza kimliği ve eşleşme notları

- Uygulama adı: her iki mağazada "NumeraMatch" (marka tutarlılığı).
- Kategoriler: Play → **Tanışma (Dating)** (Restrict Declared Minors + Child Safety Standards'ı tetikler — bkz. `01-play-hazirlik.md` G); Apple → **Social Networking**.
- İletişim: destek e-postası ve gizlilik politikası URL'si her iki listing'de aynı olmalı (docs/hukuk/02'den).