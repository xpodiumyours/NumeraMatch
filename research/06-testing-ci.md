# NumeraMatch — Test & CI Araştırması (Expo SDK 57, Ağustos 2026)

> Amaç: Expo SDK 57 + RN 0.86 + React 19.2 TypeScript uygulaması için üretim kalitesinde test ve doğrulama altyapısı kurmak. Bu doküman yalnızca araştırma bulgularıdır; kod değişikliği içermez.

---

## 1. jest-expo SDK 57 kurulumu

### KISA CEVAP
- devDependency'ler: **`jest-expo`, `jest`, `@types/jest`** — hepsi `npx expo install ... --dev` ile. **`react-test-renderer` KURULMAZ** (deprecated, bkz. Soru 2).
- package.json'a `"test": "jest --watchAll"` (lokal) ve CI için `jest --ci` script'i eklenir.
- Jest config: `"preset": "jest-expo"` + `transformIgnorePatterns` (aşağıdaki resmi desen). jest-expo'nun kendi preset'i transformIgnorePatterns'i **zaten içerir**; ek desen yalnızca projeye özel paketler (ör. firebase, reanimated, gesture-handler, safe-area-context) için gerekir.
- güncel jest-expo sürümü: **57.0.4** (SDK 57 ile hizalı).
- Windows'ta `--dev` bayrağı ekstra `"--"` ile: `npx expo install jest-expo jest @types/jest "--" --dev`.
- TypeScript ise tsconfig.json `types` dizisine `"jest"` eklenir.

### KANIT
- Expo resmi dokümanı (30 Haziran 2026 güncelli): https://docs.expo.dev/develop/unit-testing/
  > "Install `jest-expo` and other required dev dependencies... `npx expo install jest-expo jest @types/jest --dev`"
  > `"scripts": { "test": "jest --watchAll" }` ve `"jest": { "preset": "jest-expo" }`
  > npm/Yarn için resmi transformIgnorePatterns:
  > `"node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg)"`
- npm registry: https://www.npmjs.com/package/jest-expo — "57.0.4 • Published 3 days ago".
- jest-expo README (GitHub): https://github.com/expo/expo/blob/main/packages/jest-expo/README.md — `jest-expo/ios`, `jest-expo/android`, `jest-expo/web`, `jest-expo/node`, `jest-expo/universal` preset'leri mevcut.
- Expo SDK 57 changelog (30 Haziran 2026): https://expo.dev/changelog/sdk-57 — "SDK 57 upgrades React Native from 0.85 to 0.86... both SDK 56 and SDK 57 use React 19.2."

### Bizim için sonuç
Kurulum şu komutla yapılacak:
```
npx expo install jest-expo jest @types/jest "--" --dev
npx expo install @testing-library/react-native "--" --dev   (bkz. Soru 2)
```
package.json jest bloğu: `preset: "jest-expo"` + resmi transformIgnorePatterns + gerekirse `react-native-reanimated`, `react-native-worklets`, `react-native-gesture-handler`, `react-native-safe-area-context`, `@react-native-async-storage/async-storage`, firebase paketlerini tek regex'te **birleştirerek** (ayrı string'ler birbirini ezer — gesture-handler dokümanı uyarıyor) eklemek. Test script'leri: `"test": "jest --watchAll"`, `"test:ci": "jest --ci"`.

---

## 2. React 19 + RN 0.86'da bileşen testi: react-test-renderer mı, RNTL v14 mü?

### KISA CEVAP
- **react-test-renderer ölü:** React 19'da `ReactTestRenderer.create()` çağrısında console warning basıyor, bakım yok, gelecekte kaldırılacak. React takımı ve Expo resmî olarak **`@testing-library/react-native`**'e geçmeyi öneriyor.
- **Doğru araç: `@testing-library/react-native` v14** (14.0.1, Haziran 2026). React 19.0+, RN 0.78+, Node `^22.13 || >=24` ister — SDK 57 (React 19.2, RN 0.86) ile tam uyumlu.
- v14'te `render`, `renderHook`, `fireEvent`, `act` **async** — `await render(...)`.
- v14, deprecated react-test-renderer yerine yeni **`test-renderer`** paketini kullanır (React 19.2 → `test-renderer@1.2`; peer dependency).
- reanimated 4 (SDK 57'de 4.5): jest-setup'a `require('react-native-reanimated').setUpTests()` eklenir; öncesinde react-native-worklets'in jest rehberi izlenir. `toHaveAnimatedStyle` matcher'ı gelir.
- gesture-handler 2.32: `setupFiles`'a `react-native-gesture-handler/jestSetup` + transformIgnorePatterns'a ekleme; jest-utils'tan `fireGestureHandler`/`getByGestureTestId`.

### KANIT
- Expo dokümanı (deprecated uyarısı): https://docs.expo.dev/develop/unit-testing/
  > "**[Deprecated]:** `@testing-library/react-native` replaces the deprecated `react-test-renderer` because `react-test-renderer` does not support React 19 and above. Remove the deprecated library from your project if you are currently using it."
- react-test-renderer npm sayfası: https://www.npmjs.com/package/react-test-renderer
  > "`react-test-renderer` is deprecated and no longer maintained. It will be removed in a future version. As of React 19, you will see a console warning when invoking `ReactTestRenderer.create()`."
- RNTL v14.0.0 release notları: https://github.com/callstack/react-native-testing-library/releases
  > "Dropped support for React 18... Replaced the deprecated React Test Renderer with Test Renderer... `render()` now returns `Promise<RenderResult>`... | React 19.2 | `test-renderer@1.2`"
- RNTL migration v14: https://oss.callstack.com/react-native-testing-library/docs/start/migration-v14
  > "In v14, React Native Testing Library uses Test Renderer instead of the deprecated React Test Renderer... Test Renderer works with React 19 and has better TypeScript support."
- Reanimated 4 testing docs: https://docs.swmansion.com/react-native-reanimated/docs/guides/testing/
  > "Add the following line to your `jest-setup.js` file: `require('react-native-reanimated').setUpTests();`"
- Gesture Handler testing docs: https://docs.swmansion.com/react-native-gesture-handler/docs/guides/testing/
  > "In order to load mocks provided by RNGH, add the following to your jest config: `"setupFiles": ["./node_modules/react-native-gesture-handler/jestSetup.js"]`"
  > "Be careful... splitting negative lookaheads into separate strings often causes them to override each other. It is safer to combine your exceptions into a single regex using the `|` operator."

### Bizim için sonuç
- react-test-renderer KESİNLİKLE kurulmayacak. `@testing-library/react-native` v14 + `test-renderer@1.2` (React 19.2 eşleşmesi) kurulacak.
- Tüm bileşen testleri async API ile yazılacak: `await render(...)`.
- jest-setup dosyası: `require('react-native-reanimated').setUpTests()` + `import 'react-native-gesture-handler/jestSetup'`.
- NumeraMatch'te reanimated kullanımı varsa animasyon testleri `toHaveAnimatedStyle` + fake timers ile; yoksa yalnızca setup yeterli.

---

## 3. AsyncStorage, expo-notifications, expo-status-bar, safe-area-context, firebase mock desenleri

### KISA CEVAP
- **jest-expo, Expo SDK modüllerinin native kısmını otomatik mock'lar** (`moduleMocks/expoModules.js`). expo-status-bar, expo-notifications gibi SDK paketleri preset içinde hazır mock'a sahiptir; çoğu durumda elle mock gerekmez. Davranışı değiştirmek gereken durumda ilgili testte `jest.mock('expo-notifications', () => ...)` yazılır.
- **AsyncStorage:** resmî built-in mock — `jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'))`.
- **safe-area-context:** resmî built-in mock — `import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock'; jest.mock('react-native-safe-area-context', () => mockSafeAreaContext)`. Mock değerler `SafeAreaProvider initialMetrics` ile override edilebilir.
- **firebase:** iki yol — (a) firebase JS modular SDK kullanılıyorsa `jest.mock('firebase/auth')`, `jest.mock('firebase/firestore')` gibi modül bazlı mock'lar setup'ta; (b) @react-native-firebase (invertase) kullanılıyorsa her modül `() => ({...})` fonksiyon mock'u olarak yazılır. Rules seviyesinde doğrulama için emulator gerekir (Soru 6).
- **Ne mock'lanmalı (setup file):** AsyncStorage, gesture-handler jestSetup, reanimated setUpTests, safe-area-context (yalnızca doğrudan kullanıyorsa), firebase modülleri (kullanıyorsa), NativeAnimatedHelper (eski kural; jest-expo bunu kapsar).

### KANIT
- Expo modülleri mock rehberi: https://docs.expo.dev/modules/mocking/
  > "Expo SDK includes a set of default mocks for each of our community packages... The `jest-expo` preset will automatically return the exported functions because of a `requireNativeModule` call when running during a unit test."
- AsyncStorage resmî jest dokümanı: https://react-native-async-storage.github.io/async-storage/docs/advanced/jest — built-in mock `@react-native-async-storage/async-storage/jest/async-storage-mock` (ayrıca Nx blog: https://nx.dev/blog/unit-testing-expo-apps-with-jest aynı deseni teyit ediyor).
- Safe Area Context testing dokümanı: https://appandflow.github.io/react-native-safe-area-context/testing
  > "This library includes a built in mock for Jest... To use it, add the following code to the jest setup file: `import mockSafeAreaContext from 'react-native-safe-area-context/jest/mock'; jest.mock('react-native-safe-area-context', () => mockSafeAreaContext);`"
- @react-native-firebase mock desenleri: https://stackoverflow.com/questions/61042999/running-test-with-jest-firebase-react-native
  > `jest.mock('@react-native-firebase/auth', () => () => ({ signInWithCustomToken: mockedFirebaseAuthSignInWithCustomToken }))`

### Bizim için sonuç
Setup dosyası (ör. `jest.setup.ts`) şunları içerecek:
```
import 'react-native-gesture-handler/jestSetup';
require('react-native-reanimated').setUpTests();
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default);
```
expo-notifications/expo-status-bar için **önce hiç mock yazmadan** jest-expo'nun built-in mock'larını deneyeceğiz; eksik kaldığında test bazında `jest.mock('expo-notifications', ...)` ekleyeceğiz. Firebase'i app'in nasıl import ettiğine göre (JS SDK modüler vs @react-native-firebase) modül bazlı mock'layacağız — üretim verisi asla gerçek Firebase'e gitmeyecek.

---

## 4. Expo Router / React Navigation testi

### KISA CEVAP
- **Expo Router için resmî yol:** `expo-router/testing-library` alt modülündeki **`renderRouter`**. Bellek içi sahte dosya sistemi kurar: inline route haritası, `initialUrl` ile deep-link simülasyonu, jest matcher'ları (`toHavePathname`, `toHavePathnameWithParams`, `toHaveSegments`, `useLocalSearchParams`, `toHaveRouterState`).
- **Kritik kural:** test dosyaları **`app/` dizinine konmaz** — `__tests__/` veya ayrı dizin kullanılır (app/ içindeki her dosya route/layout sayılır).
- React Navigation kullanılıyorsa (router yerine): setup'ta reanimated + gesture-handler mock'ları yeterli; ekranlar `NavigationContainer` içinde render edilir (integration test).
- Expo Router zaten React Navigation üstüne kurulu olduğundan, `renderRouter` navigasyon mock'lama derdini tamamen ortadan kaldırır.

### KANIT
- Expo Router testing dokümanı: https://docs.expo.dev/router/reference/testing/
  > "Expo Router's submodule, `expo-router/testing-library`, is a set of testing utilities built on top of the popular `@testing-library/react-native` and allows you to quickly create in-memory Expo Router apps that are pre-configured for testing."
  > "When using Expo Router, do not put your test files inside the **app** directory. All files inside your **app** directory must be either routes or layout files."
  > `renderRouter({ index: MockComponent, 'directory/a': MockComponent }, { initialUrl: '/directory/a' }); expect(screen).toHavePathname('/directory/a');`
- React Navigation testing: https://reactnavigation.org/docs/6.x/testing
  > "If you're using `@react-navigation/stack`, you will only need to mock: `react-native-gesture-handler`... include this line: `import 'react-native-gesture-handler/jestSetup';`"

### Bizim için sonuç
- NumeraMatch Expo Router kullanıyorsa route seviyesi entegrasyon testleri `renderRouter` ile yazılacak: auth guard'ı, redirect'ler, `(tabs)` grupları, `[id]` dinamik route'lar.
- `app/` dışında `__tests__/` + `src/**/__tests__/` yapısı kullanılacak.
- Layout'ları mock'lamak için `renderRouter({ appDir, overrides })` deseni kullanılacak.

---

## 5. CI: GitHub Actions + EAS Build

### KISA CEVAP
- **Ayrım şu:** Jest testleri sıradan Node işidir ve **GitHub Actions'un ücretsiz Ubuntu runner'ında** çalışır (jest-expo native ortam gerektirmez — mock'lu). EAS Build ise sadece **gerçek native binary** üretmek içindir (preview/production).
- Resmî desen: PR'da **önce** `npm ci` + `npm test -- --ci` (ve `tsc --noEmit`, lint) → başarılıysa `eas build --platform android --profile preview --non-interactive --no-wait`. Testler build'in önünde **hard gate** olur.
- GHA workflow iskeleti: `actions/checkout@v5`, `actions/setup-node@v6` (node 24, cache), `expo/expo-github-action@v8` (EXPO_TOKEN secret), sonra test + build komutları.
- **Ücretsiz tier:**
  - EAS Build Free: **ayda 30 build** (en fazla 15 iOS), kuyruk önceliği düşük, aylık sıfırlanır. Her PR'da cloud build tetiklemek bu kotayı hızla tüketir.
  - GitHub Actions Free: aylık **2000 dakika** (Ubuntu) — jest testleri için fazlasıyla yeterli.
  - **Öneri:** testleri GHA'da (ücretsiz) çalıştır; EAS Build'i yalnızca preview (PR) ve production (main/tag) build'lerine sakla. Gereksiz `eas build` çağrısını önlemek için workflow'u path/condition ile sınırla.
- **EAS Workflows** (2026'daki Expo'un kendi CI/CD'si): `.eas/workflows/*.yml` ile `type: custom` job'larda test + `type: build` job'larda EAS build zinciri; Maestro E2E job tipi ve EAS Insights entegrasyonu var. "Workflows'ın kendisi ücretsiz" — EAS Build dakikası zaten ödenen/ücretsiz bakiye üzerinden. GitHub Actions'tan ayrı bir seçenek, zorunlu değil.
- **jest-expo vs "commonjs/node":** Jest'te RN kodu için `preset: jest-expo` şart (haste + react-native transform + Expo mock'ları). `jest-expo/node` yalnızca SSR/Node ortamı testleri içindir. Plain commonjs config RN paketlerini çözemez.

### KANIT
- EAS Build from CI: https://docs.expo.dev/build/building-on-ci/
  > GitHub Actions örneği: `uses: actions/checkout@v5`, `uses: actions/setup-node@v6 with: node-version: 24`, `uses: expo/expo-github-action@v8 with: eas-version: latest, token: ${{ secrets.EXPO_TOKEN }}`, `run: npm ci`, `run: eas build --platform all --non-interactive --no-wait`
- Expo GitHub Action: https://github.com/expo/expo-github-action — "EAS builds or updates" otomasyonu; `eas-version`, `token`, `packager` input'ları.
- EAS Free plan limits: https://expo.dev/changelog/2023-08-01-eas-free-plan-limits
  > "our free users enjoy 30 free, lower-priority builds with EAS Build, up to 15 of which can be for iOS... These limits reset every calendar month."
- EAS Workflows: https://docs.expo.dev/eas/workflows/introduction/ ve örnek: https://reactnativerelay.com/article/expo-eas-workflows-cicd-tutorial-2026
  > "custom — Runs an arbitrary shell script on a Linux or macOS runner. I use this for TypeScript checks, unit tests... tests are a hard gate: if TypeScript or Jest fails, no build starts."
  > "The whole file is 60 lines... Workflows themselves are free."
- jest-expo README: https://github.com/expo/expo/blob/main/packages/jest-expo/README.md — `getNodePreset()`: "Runs in a Node environment for testing SSR".

### Bizim için sonuç
- `.github/workflows/ci.yml` (PR): checkout → setup-node(24, npm cache) → `npm ci` → `npx tsc --noEmit` → `npm run lint` → `npm test -- --ci` → (başarılıysa, main'e push'ta) `eas build --platform android --profile preview --non-interactive --no-wait`. iOS build'leri ücretsiz kota (15/ay) nedeniyle yalnızca release/tag'de.
- EXPO_TOKEN secret'ı ayarlanacak; ilk yerel `eas build` ile projectId + eas.json oluşturulacak.
- Cloud build gerektirmeyen her şey GHA'da ücretsiz çalışacak — jest testleri için EAS kullanılmayacak.

---

## 6. Firebase emulator: rules unit test değer mi?

### KISA CEVAP
- **Evet, rules doğrulaması için değer — ama ayrı, küçük bir suite olarak.** `@firebase/rules-unit-testing` + Firestore emulator, `initializeTestEnvironment` + `assertSucceeds`/`assertFails` + `authenticatedContext` ile kullanıcı rolüne göre allow/deny senaryolarını doğrular. **Rules'da auth mock'lamayı destekleyen tek kütüphane bu.**
- Maliyet: Java kurulumu gerektirir, `firebase emulators:exec` ile çalışır, jest-expo'dan **bağımsız** (Node ortamı) bir test projesidir. Uygulama testlerine bulaşmaz.
- Değer kriteri: NumeraMatch rules'ları ne kadar kritik? Para/puan/veri güvenliği rules'da ise — rules, güvenlik sınırıdır ve üretimdeki tek savunma katmanı olabilir; unit-level mock'lar rules'ı test edemez.
- App seviyesi jest testleri için emulator gerekmez: modül mock'ları yeterlidir (Soru 3). `firestore-jest-mock` (read-only pseudo-db) hızlı unit testler için alternatiftir ama rules doğrulamaz.

### KANIT
- Firebase docs (rules unit tests): https://firebase.google.com/docs/rules/unit-tests
  > "only the `@firebase/rules-unit-testing` library supports mocking `auth` in Security Rules, making unit tests much easier."
- Firebase docs (Firestore rules test): https://firebase.google.com/docs/firestore/security/test-rules-emulator — `initializeTestEnvironment`, `assertSucceeds`, `assertFails` API'leri.
- rules-unit-testing API: https://firebase.google.cn/docs/reference/emulator-suite/rules-unit-testing/rules-unit-testing
  > "`assertFails(pr)` — Assert the promise to be rejected with a 'permission denied' error... `initializeTestEnvironment(config)` — Initializes a test environment for rules unit testing. Call this function first for test setup. Requires emulators to be running."
- Örnek kurulum: https://edwardsmoses.com/unit-testing-firestore-rules/ — `firebase emulators:exec --only firestore "npm run test"`, `clearFirestoreData`, admin seed.

### Bizim için sonuç
- **İki katman:** (1) App jest suite'i — firebase modülleri mock'lu (Soru 3), emulator'süz, her PR'da. (2) `firestore.rules` test suite'i — `@firebase/rules-unit-testing` + emulator, ayrı `rules-tests/` klasörü, `firebase emulators:exec` ile PR CI'ında (Java yüklü runner'da) veya en azından release öncesi çalıştırılır.
- Rules'ta kritik senaryolar: anonim kullanıcı erişimi, kendi dokümanına yazma, başkasının verisini okuma/yazma, silme.
- Kurulum maliyeti düşük (~yarım gün); rules'lar uygulamanın güvenlik çekirdeği ise bu suite zorunlu kabul edilecek.

---

## 7. Ticari kalitede doğrulama: hangi testler, hangi sıklık

### KISA CEVAP
- **Test piramidi (2026 sektör standardı): %70 unit (Jest) + %20 bileşen (RNTL) + %10 E2E (Maestro).**
- **E2E aracı kararı 2026'da net: Expo için Maestro.** Expo resmî dokümanları ve EAS Workflows, Maestro'yu birinci sınıf E2E aracı olarak belgeler; Detox Expo managed workflow'u doğrudan desteklemez (instrumented/custom dev-client build gerektirir), sektörde Detox→Maestro göçü sürüyor. Maestro, EAS build çıktısı veya Expo Go üzerinde YAML flow'larla çalışır; EAS Insights (24 Haziran 2026) flaky test tespiti, failed-only rerun ve JUnit XML çıkarır.
- **Snapshot testleri UI için önerilmez** — Expo resmî olarak "snapshot yerine E2E" diyor.
- **Zorunlu set (her PR):** lint + typecheck + unit + bileşen testleri. **E2E:** kritik kullanıcı yolculukları (onboarding, giriş, ana akış, kaydetme) için PR'da veya nightly; release'de her zaman. Rules suite: release öncesi. E2E sıklığı küçük ekipte haftalık/nightly başlatıp yalnız kritik akışlarla PR'a çekmek pratik.
- Snapshot testleri yalnızca global stil/şema değişikliği koruması için sınırlı kullanılmalı; UI regresyon doğrulaması E2E'ye bırakılmalı.

### KANIT
- Expo unit testing docs: https://docs.expo.dev/develop/unit-testing/
  > "**Note:** For UI testing, we recommend end-to-end tests instead of snapshot unit tests. See the E2E tests with Maestro guide."
- EAS Workflows E2E (Maestro): https://docs.expo.dev/eas/workflows/examples/e2e-tests/ — resmî "Run E2E tests on EAS Workflows with Maestro" rehberi.
- Maestro vs Detox (2026, bağımsız değerlendirme): https://getautonoma.com/blog/detox-alternatives-react-native
  > "Expo Managed Workflow → Recommended: Maestro. No native build access required. YAML flows work against Expo Go or an EAS-built binary. Setup under one hour... Detox does not support Expo's managed flow directly (Detox needs a release-mode build with the JS bundle compiled in)."
- Karar dokümanı (Maestro'yu koruma): https://github.com/mark-2-marquette/mtm-docs/blob/main/decisions/2026-04-26-maestro-vs-detox-evaluation.md
  > "Industry direction in 2025-2026 is Detox → Maestro... Todoist Android: 63 tests, 80 min → <20 min, pass rate 50% → 99% after Detox→Maestro switch."
- EAS Maestro geliştirmeleri (Haziran 2026): https://blog.dante.company/en/articles/expo-maestro-e2e-observability-2026-06-29
  > "EAS Insights can now show Maestro test runs... identify flaky tests, rerun only failed tests, and emit JUnit XML... start with the paths that create the most release risk: onboarding, sign-in, checkout, push permissions, and core create/save flows."
- Test piramidi: https://maestro.dev/insights/best-react-native-testing-frameworks
  > "allocate 70% of your efforts to unit tests with Jest, 20% to component tests, and 10% to E2E tests."

### Bizim için sonuç
NumeraMatch "zorunlu" çekirdeği: **unit + bileşen + (router) entegrasyon** her PR'da; **rules suite** rules değiştiğinde ve release öncesi; **Maestro E2E** 3–5 kritik akışla (anonim giriş, eşleşme/kayıt akışı, veri kaydetme) nightly + release öncesi. Detox kurulmayacak. Snapshot yalnızca tasarım sistemi bileşenlerinde sınırlı.

---

## NumeraMatch Test Planı

| Dosya / Dizin | Ne | Sıklık | Ortam |
|---|---|---|---|
| `package.json` (`test`, `test:ci` scripts) | jest-expo + RNTL v14 async API | — | — |
| `jest.config.js` (veya package.json `jest`) | `preset: jest-expo` + tekleştirilmiş `transformIgnorePatterns` (reanimated, worklets, gesture-handler, safe-area-context, async-storage, firebase) | — | — |
| `jest.setup.ts` | gesture-handler jestSetup, reanimated `setUpTests()`, AsyncStorage mock, safe-area-context mock, firebase modül mock'ları | — | — |
| `src/**/__tests__/*-test.ts(x)` | Unit: puan hesaplama, eşleşme algoritması, util'ler (RNTL `renderHook`/`fireEvent` async) | her PR | GHA Ubuntu |
| `src/components/**/__tests__/` | Bileşen: render, etkileşim, erişilebilirlik (getByRole öncelikli) | her PR | GHA Ubuntu |
| `__tests__/router/*` | `renderRouter` ile route/auth-guard/redirect entegrasyonu | her PR | GHA Ubuntu |
| `rules-tests/` | `@firebase/rules-unit-testing` + firestore emulator (`assertSucceeds/assertFails`, auth context) | rules değişikliği + release | GHA (Java) / `firebase emulators:exec` |
| `e2e/maestro/flows/*.yaml` | Kritik akışlar: onboarding, anonim giriş, eşleşme, kayıt | nightly + release; kritik akışlarda PR | EAS Workflows (Maestro job) |
| `.github/workflows/ci.yml` | `tsc --noEmit` → lint → `npm test -- --ci` → preview EAS build (Android) | her PR / main | GHA + EAS |
| `.github/workflows/release.yml` (veya EAS Workflow) | test gate + iOS/Android production build + (ileride) Maestro E2E | tag / release | GHA/EAS |

**Kota stratejisi (ücretsiz tier):** Jest testleri yalnızca GHA'da (ücretsiz). EAS Build aylık 30 build sınırı (15 iOS) nedeniyle yalnızca preview (Android, PR) ve production (tag) için kullanılır; günlük geliştirme build'leri için EAS Update/yerel dev-client tercih edilir.

**İlk adımlar (uygulama öncesi doğrulama):**
1. DevDeps kurulumu + `jest.config` + setup dosyası; `npm test` boş suite'in yeşile dönmesi.
2. İlk gerçek test: en kritik util (puan/eşleşme mantığı) unit testi + bir ekran bileşeninin RNTL testi.
3. `renderRouter` ile bir auth-guard senaryosu.
4. GHA workflow'un PR'da test gate olarak çalışması.
5. (Sonraki iterasyon) rules suite + Maestro E2E akışı.