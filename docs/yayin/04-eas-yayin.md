# 04 — EAS Build / Submit ile Yayın (Windows)

> Sürüm 1.0 · Ağustos 2026 · NumeraMatch (Expo SDK 57)

## KISA CEVAP

`eas.json` üretilmedi (henüz yok — aşağıdaki hazır şablonu kullan). EAS Build bulutta imzalı **AAB** (Play) ve **IPA** (App Store) üretir; Windows'tan hem Android hem iOS build + submit çalışır (iOS incelemesi için yerel Mac GEREKMEZ, sadece Apple Developer hesabı + API key yeter). Keystore'u EAS yönetir (yedekle!). `eas submit` için: Play = Google Service Account JSON anahtarı, iOS = App Store Connect API key (.p8). EAS Update ile JS güncellemeleri OTA dağıtılır (hotfix ve geri alma).

## KANIT

1. eas.json referansı ve profiller: https://docs.expo.dev/build/eas-json/ · https://docs.expo.dev/build/eas-json/#build-profiles
2. EAS Submit (tüm OS, iOS dahil): https://docs.expo.dev/deploy/submit-to-app-stores/
3. Google Play'e submit + Service Account key: https://docs.expo.dev/submit/android/ · https://github.com/expo/fyi/blob/main/creating-google-service-account.md
4. iOS submit + App Store Connect API key: https://docs.expo.dev/submit/ios/ · https://docs.expo.dev/eas/metadata/
5. EAS Update kurulum: https://docs.expo.dev/eas-update/getting-started/ · https://docs.expo.dev/build/updates · https://docs.expo.dev/eas-update/deployment/
6. EXPO_TOKEN (CI): https://docs.expo.dev/accounts/programmatic-access/

## ADIMLAR

### A. Kurulum ve giriş

1. `npm i -g eas-cli` (veya `npx eas-cli`).
2. `eas login` — Expo hesabınla giriş. CI/otomasyon için: `eas account:login` yerine ortam değişkeni `EXPO_TOKEN` (Expo dashboard > Account > Access Tokens'da üretilir; asla repo'ya commit etme — `.gitignore`'a ekle).
3. `eas build:configure` → `eas.json` oluşur. Aşağıdaki şablonu kullan:

```json
{
  "cli": {
    "version": ">= 16.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "android": { "buildType": "apk" }
    },
    "production": {
      "autoIncrement": true,
      "channel": "production"
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./secrets/play-service-account.json"
      },
      "ios": {
        "ascApiKeyPath": "./secrets/AuthKey_XXXXXXXXXX.p8",
        "ascApiKeyIssuerId": "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        "ascApiKeyId": "XXXXXXXXXX"
      }
    }
  }
}
```

- `preview` = iç dağıtım APK (test cihazlarına linkle dağıtılır; mağazaya gönderilmez).
- `production` = mağaza imzalı AAB/IPA; `channel: "production"` EAS Update için (bkz. E).
- `appVersionSource: "remote"` sürümü EAS üzerinden yönetir; `autoIncrement` build numarasını otomatik artırır.

### B. Android build

4. Preview (test): `eas build --platform android --profile preview` → APK; çıktıya cihazda açılacak kurulum linki gelir (internal distribution).
5. Production (mağaza): `eas build --platform android --profile production` → **AAB**. Google Play yeni uygulamalarda AAB zorunludur.
6. İlk build sırasında EAS otomatik keystore üretir ve saklar.

### C. Keystore yönetimi (KRİTİK)

7. `eas credentials --platform android` → **"Add/Download existing credentials"** ile keystore'u indir ve `secrets/` klasöründe (gitignore'lu) sakla. Kayıp keystore = uygulama kimliğini güncelleyememek.
8. İmzalama akışı: EAS build keystore'la imzalar → Play App Signing'e yüklersin (Play Console'da anahtar yükleme ilk AAB'de otomatik istenir). **EAS keystore'u ≠ Play App Signing anahtarı**; ikisi de güvenli saklanmalı.

### D. Submit — Google Play

9. Google Cloud Console → proje seç (ya da yeni) → **Service Account** oluştur → **Create key > JSON** indir → `secrets/play-service-account.json`.
10. **Google Play Android Developer API**'yi etkinleştir: `console.cloud.google.com/apis/library/androidpublisher.googleapis.com` → Enable.
11. Play Console → **Users and permissions** → davet et: service account e-postasına şu izinler:
    - App access: *View app information (read-only)*
    - Draft apps: *Edit and delete draft apps*
    - Releases: *Release to production, exclude devices, and use Play App Signing*, *Release apps to testing tracks*, *Manage testing tracks and edit tester lists*
    - Store presence: *Manage store presence*
    (Finans/sipariş/abonelik ve Admin izinlerine GEREK YOK.)
12. `eas credentials --platform android` → production profili → **Google Service Account** → JSON yolunu ver (ya da EAS dashboard > Credentials).
13. İlk gönderim: `eas submit --platform android --profile production` → sürüm **internal testing** track'ine gider (draft). Sonraki sürümlerde Play Console'dan track seç: `eas submit --platform android --profile production --android-track internal|beta|production`. Kapalı test için `--android-track beta` → Play Console'da "Closed testing" track'iyle eşleştir.
14. Doğrudan build+submit: `eas build --platform android --profile production --auto-submit`.

### E. Submit — App Store (Windows'tan da çalışır)

15. App Store Connect → **Users and Access > Integrations > App Store Connect API** → "+" → rol **App Manager** (minimum) → `.p8` indir + Issuer ID + Key ID'yi not al → `eas.json` submit.ios'a yaz (şablondaki gibi) ya da env: `EXPO_ASC_API_KEY_PATH / _ISSUER_ID / _ID`.
16. Alternatif (API key yoksa): `eas submit -p ios` sorularına Apple ID + app-specific password ile cevap ver (2FA'lı hesapta app-specific password üret: appleid.apple.com > Sign-In and Security).
17. `ascAppId` = App Store Connect'te uygulamanın Apple ID'si (App Information sayfasında görünür) → `eas.json`'a yaz (submit'te app oluşturma adımını atlar).
18. Build: `eas build --platform ios --profile production` → **IPA** (EAS otomatik dağıtım sertifikası + provisioning profile yönetir). Not: iOS ilk build'i Android'den uzun sürer (~20-40 dk); Windows'ta sorunsuz çalışır.
19. `eas submit --platform ios --profile production` → IPA, App Store Connect'e yüklenir → TestFlight'da 10-15 dk içinde görünür → App Store Connect'te metadata + build seç → **Submit for Review** (bkz. `02-apple-hazirlik.md`).

### F. EAS Update (OTA) — kurulum ve strateji

20. `npx expo install expo-updates` (SDK 57'de eksikse ekle — mevcut package.json'da `expo-updates` YOK; eklenmeli).
21. `eas update:configure` → `eas.json`'a `channel` alanlarını yazar (şablonda zaten var: `preview` / `production`) ve app.json'a `runtimeVersion: { "policy": "appVersion" }` ekler. `updates.fallbackToCacheTimeout` önerisi: app.json > expo.updates:
    `"updates": { "fallbackToCacheTimeout": 30000 }` (30 sn içinde güncelleme bulunamazsa önbellekten açılır).
22. JS-only hotfix yayını: `eas update --channel production --message "fix: sohbet boş ekran hatası"` → üretim kullanıcıları uygulamayı yeniden açınca güncellemeyi alır (native değişikliği GEREKTİRMEZ).
23. **Geri alma (rollback)**: `eas update:republish --branch production` → listeden eski güncellemeyi seç; kullanıcıların cihazı o sürüme döner. Store sürümü geri alınmaz, OTA ile düzeltilir.
24. **Kural**: yalnızca **JS/asset** değişiklikleri OTA ile gider (Yeni SDK, config plugin, native modül, app.json değişikliği → YENİ BUILD gerekir). Güncelleme başına sınır ~50 MB.
25. Kanallar: preview build'leri `preview` kanalından, production build'leri `production` kanalından beslenir — preview'da test etmeden production'a OTA atma.
26. CI/otomasyon: `EXPO_TOKEN` ile `eas update` çalıştırılabilir; git commit'ine tetiklenen GitHub Action önerilir (repo'da Actions kurulu değilse elle çalıştırman yeterli).

### G. Windows'tan sürüm akışı özeti

```
1. eas build -p android --profile preview            → APK, test cihazları
2. eas build -p android --profile production         → AAB (Play'e)
3. eas submit -p android --profile production        → internal track (draft)
4. Play Console: kapalı test / üretim (bkz. 01)
5. eas build -p ios --profile production             → IPA
6. eas submit -p ios --profile production            → App Store Connect
7. App Store Connect: metadata + Submit for Review (bkz. 02)
8. Hotfix: eas update --channel production --message "..."
9. Rollback: eas update:republish --branch production
```
