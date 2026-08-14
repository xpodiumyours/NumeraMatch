# UX Eksik Listesi — NumeraMatch (14 Ağustos 2026)

Eksik tespiti sonucu. Her madde mağaza incelemesi, hukuk belgesi veya UX bütünlüğü kaynaklı. Durum: açık → düzeltiliyor → kapandı.

## A. Mağaza İncelemesi Engelleyicileri (ZORUNLU)
| # | Eksik | Kaynak | Durum |
|---|---|---|---|
| A1 | 18+ yaş onayı (hard gate) — onboarding'de | Play Restrict Declared Minors, Apple 1.1.4 | AÇIK |
| A2 | Hesap silme akışı (uygulama içi) | Apple 5.1.1(v) | AÇIK |
| A3 | Premium "Geri Yükle" (restore) butonu | Apple 3.1.2 | AÇIK |
| A4 | Raporlama + engelleme akışı | Play Child Safety Standards | AÇIK |

## B. Bağlantı / Akış Hataları
| # | Eksik | Durum |
|---|---|---|
| B1 | **MatchModal "Mesaj Gönder" sohbete AÇMIYOR** — sadece modalı kapatıyor (App.tsx: `onChat={() => setMatchVisible(false)}`) | AÇIK |
| B2 | Premium'a erişim yalnızca Günlük ekranından; Profil'den de olmalı | AÇIK |
| B3 | Keşif'te yükleme hatası → sonsuz spinner, retry yok | AÇIK |
| B4 | Sohbet ekranında yükleme durumu yok | AÇIK |

## C. UX Bütünlüğü (Tinder/Happn kalitesi)
| # | Eksik | Durum |
|---|---|---|
| C1 | Arkadaş davet paylaşımı (Share API) yok | AÇIK |
| C2 | Profil düzenleme (bio) yok — v2 notu | AÇIK (v2) |
| C3 | Fotoğraf yükleme yok — v2 (Storage kısıtı, MASTER_PLAN Faz 1 notu) | AÇIK (v2) |

## D. E2E Hazırlığı
| # | Eksik | Durum |
|---|---|---|
| D1 | Maestro flow'ları yok (e2e/maestro/flows) | AÇIK |
| D2 | testID'ler eksik (kritik öğelerde) | AÇIK |
| D3 | Maestro CLI + Android emulator doğrulaması | AÇIK |

## E. Doğrulama Kapıları (kapanışta)
- [ ] Tam jest suite yeşil
- [ ] typecheck (kök + functions) temiz
- [ ] E2E flow'ları çalışır (veya cihaz hazır değilse adım adım talimat)
- [ ] Kullanıcı onayı — YAYINA ALINMAZ