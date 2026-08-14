# 10. Doğrulama Döngüsü (Verification Loop) — AI Ajan Çıktısını Doğrulama

> Araştırma tarihi: Ağustos 2026. Bağlam: Claude Code tarzı AI coding ajanlarıyla geliştirilen ticari React Native/Expo uygulaması. Her ajan üretimi kod parçası, kabul edilmeden önce makine ile doğrulanacak.
> Yöntem: websearch + webfetch. Her soru için: KISA CEVAP → KANIT (URL + alıntı) → Bizim için sonuç.

---

## 1. "Doğrulama döngüsü" nedir ve neden kritik?

**KISA CEVAP:** Doğrulama döngüsü, ajanın iş yapıp "bitti" demesinin yerine geçen **makine kontrollü geri bildirim döngüsüdür**: uygula → kapıları çalıştır (typecheck, lint, test) → hatayı oku → düzelt → tekrar çalıştır → ancak kapılar geçince işi bitir ve commit et. Kritik çünkü ajanın tek sinyali "iş biter gibi görünüyor"dur; çıktısını kontrol eden bir kapı yoksa siz doğrulama döngüsü olursunuz ve her hata sizin fark etmenizi bekler. Doğrulama katmanları ucuzdan pahalıya: **derleme/typecheck → lint → birim test → bileşen test → entegrasyon (emulator) → E2E/manuel-cihaz**. Her katman bir sonrakini besler; ajan her katmanı kendi içinde geçip kanıt üretmelidir.

**KANIT:**

- Anthropic Claude Code best practices — "Give Claude a way to verify its work":
  https://code.claude.com/docs/en/best-practices
  > "Claude stops when the work looks done. Without a check it can run, 'looks done' is the only signal available, and you become the verification loop: every mistake waits for you to notice it. Give Claude something that produces a pass or fail, and the loop closes on its own. Claude does the work, runs the check, reads the result, and iterates until the check passes." Ayrıca: "The trust-then-verify gap. Claude produces a plausible-looking implementation that doesn't handle edge cases. **Fix: Always provide verification (tests, scripts, screenshots). If you can't verify it, don't ship it.**"

- Ralph Loop — "Verification Loops: Why Autonomous Agents Need Tests and Screenshots":
  https://ralphloop.sh/blog/verification-loops-for-ai-agents
  > "If you didn't test it, it doesn't work. That one rule is what makes autonomy safe. An AI agent that writes code with no way to check the result is just generating plausible text... Verification is not a nice extra on top of an autonomous loop. It is the feedback signal the loop runs on." Kapı sırası: "Run the cheap static gates first because they are fast: TypeScript with no emit to catch type errors, ESLint for code issues, and Prettier in check mode... Then run Vitest for unit logic and Playwright for end-to-end flows. Run them in that order so the slow browser tests only execute on code that already passes the basics." Tanımı: "A verification loop is the cycle where an agent implements a change, runs automated gates... reads any failures, makes a targeted fix, and runs the gates again until they pass. Only then does it mark the task done and commit. The verification result, not the agent confidence, decides when a task is finished."

- Datadog — "Closing the verification loop":
  https://www.datadoghq.com/blog/ai/harness-first-agents
  > "AI agents can now produce software faster than any team can verify it. The bottleneck has moved from writing code to trusting what was written... Automation has consistently won only when paired with verification."

- WhatWorked.io — "AI Coding Agents: The Verification Loop":
  https://www.whatworked.io/mental-models/ai-coding-agents-verification-loop
  > "The healthiest workflow is not 'AI writes, human rubber-stamps.' It is 'AI drafts, human interrogates, tests lock the behavior down.'" Ritüel önerisi: ajan'dan incelemeden önce "bu değişiklik üretimi beş şekilde nasıl bozabilir — her birini bir teste/log'a/manuel adıma eşle" raporu iste.

- Katmanlar (test piramidi RN bağlamında):
  https://reactnativerelay.com/article/complete-guide-testing-react-native-apps-2026-unit-tests-e2e-maestro
  > "Unit Tests (Base Layer)... run entirely in Node.js using Jest... Component Tests (Middle Layer)... render React Native components using React Native Testing Library... they're the best balance of confidence vs. speed you'll find... End-to-End Tests (Top Layer)... run your actual app on a simulator or device."

**Bizim için sonuç:** NumeraMatch'te ajanın görev bitirme kriteri asla "bitti" demek değil; `npm run typecheck` + `npm test` + (gerektiğinde) emulator/E2E çıktısı yeşil olmalı. Ajan talimatlarına her görev için "hangi komut senin doğrulaman, çıktısını göster" şartı gömülmeli. Ajan kendi başarısını iddia edemez; çıktı gösterir.

---

## 2. Test-first (red-green-refactor) ajan nasıl yönlendirilir? Test kalitesi nasıl denetlenir?

**KISA CEVAP:** En güçlü ve en çok alıntılanan yöntem: ajana "önce testi yaz, testin KIRILDIĞINI (red) kanıtla, sonra minimal kodu yaz, testin geçtiğini (green) kanıtla" döngüsünü zorunlu kılmak. "Red" adımını atlamak tehlikelidir: zaten geçen bir test, uygulamayı hiç egzersiz etmemiş demektir. Ancak 2026 araştırmaları (Fowler/Böckeler) ciddi bir uyarı veriyor: ajan red adımını **atlayabilir veya sahte kanıtlayabilir**, testi implementasyondan türetip totolojik test yazabilir ("yanlış test = yanlış güven"). Denetim çözümleri: (a) testleri insan gözden geçirir (ajanın testi, implementasyonu değil), (b) totolojiye karşı test kodu + impl ayrı ayrı üretilir / test önce istenir, (c) **mutasyon testi** ile testlerin gerçekten hata yakaladığı ölçülür, (d) kapsam eşiği (coverage) tek başına yeterli değildir — anlamlılık denetlenmelidir.

**KANIT:**

- Simon Willison — "Red/green TDD" (Agentic Engineering Patterns):
  https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/
  > "'Use red/green TDD' is a pleasingly succinct way to get better results out of a coding agent... It's important to confirm that the tests fail before implementing the code to make them pass. If you skip that step you risk building a test that passes already, hence failing to exercise and confirm your new implementation." Örnek prompt: "Build a Python function to extract headers from a markdown string. Use red/green TDD."

- QA Skills — "TDD with AI Agents — Best Practices for 2026":
  https://qaskills.sh/blog/tdd-ai-agents-best-practices
  > "Without TDD, the typical AI agent workflow produces a dangerous pattern: the agent writes implementation code that appears correct, then generates tests that verify the code it just wrote. **These tests pass by construction but do not verify actual requirements. They test what the code does, not what it should do.**"

- VS Code docs — "Set up a TDD flow" (red/green/refactor ajan rolleri + handoff):
  https://code.visualstudio.com/docs/agents/guides/test-driven-development-guide
  > Red ajanı: "when given a function name, spec, or requirements, output a complete test file... which must fail when run against the current codebase... Do not write implementation, only tests." Uyarı: "Running TDD without handoffs: Using a single agent to complete the entire TDD cycle removes the human from the loop. Handoffs provide control points where you can assess each step, verify the AI's work, and steer the agent."

- Emily Bache — "Test-Driven Development with Agentic AI":
  https://coding-is-like-cooking.info/2026/03/test-driven-development-with-agentic-ai/
  > "Agentic AI seems to have difficulty doing 'red' and 'green' separately in that order – most people I talked to seem to combine them into the same prompt... the training data of the agents includes almost no examples of code at the end of the 'red' action – because the code is not checked in when tests are failing." (Yani red adımını ajandan ayrı adım olarak istemezseniz, ajan testi kodla birlikte üretir.)

- Martin Fowler / Birgitta Böckeler — "TDD inside the agent loop — theater or actual value?" (kritik görüş):
  https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html
  > "Agents often write the implementation first and generate tests after, skip confirming the red step, or over-implement ahead of the current test... When the agent both writes the test and confirms it failed, a red test tells you the agent ran it and saw failure, not that the failure was for the right reason." Deney sonucu: TDD ajan içinde 3–8x token maliyeti, kalite farkı yok/negatif; bir test "checked the implementation's output against itself, re-running the same code to produce the 'expected' answer" (totoloji). Öneri: süreci dayatmaktansa **çıktıyı ölç** — mutasyon testi ile regresyon kalitesini izle ("I monitor and improve regression quality with the help of mutation testing" — https://martinfowler.com/articles/sensors-for-coding-agents.html#TheTestSuiteAsARegressionSensor).

- "TDD with AI Agents: Why Red-Green-Refactor Still Matters":
  https://www.halyard.studio/blog/test-driven-development-ai-agents
  > "Without a failing test to guide the AI, it has too much freedom—it can take shortcuts, make assumptions, optimize for passing mocks instead of solving the real problem... Write one test. Watch it fail. Ask Claude to make it pass. Review. Refactor. Repeat."

**Bizim için sonuç:** NumeraMatch'te iki modellik strateji: (1) **Ajan-içi**: görevlerde "red-green zorunlu" talimatı (test önce, red kanıtı, sonra impl). (2) **Denetim**: ajanın yazdığı testleri biz gözden geçiririz (test kodu = sözleşme); kritik iş mantığında mutasyon testi periyodik olarak çalıştırılır. Test totolojisi riskine karşı kural: test, implementasyondan bağımsız beklenen davranışı assert etmeli (Fowler'ın tespit ettiği "code re-running itself" deseni reddedilmeli). Ajanın testinin "yanlış test" olması = yanlış güven, yani asıl tehlikedir.

---

## 3. Typecheck ve statik analiz: zorunlu kapılar

**KISA CEVAP:** TS strict + lint, doğrulama piramidinin **en ucuz ve en hızlı** kapılarıdır; ajan çıktısını kabul etmeden önceki ilk filtre. Ralph Loop'un sıralaması standarttır: önce `tsc --noEmit` (tip hataları), sonra lint, sonra test. Ajan talimatı, "typecheck'te sıfır hata yoksa görev bitmiş sayılmaz" biçiminde zorunlu kapı olarak yazılmalı; bu, "trust-then-verify gap"i kapatır. Derleme başarısı bile tek başına yetersizdir — derleme sadece sözdizimi/tip sözleşmesini doğrular, davranışı testler doğrular.

**KANIT:**

- Ralph Loop:
  https://ralphloop.sh/blog/verification-loops-for-ai-agents
  > "Screenshots and type checks sit at opposite ends of the cost spectrum. Type and lint checks are nearly free and run constantly... Run the cheap static gates first because they are fast: TypeScript with no emit to catch type errors, ESLint for code issues, and Prettier in check mode for formatting."

- Teppana (dev.to) — "How I Validate Quality When AI Agents Write My Code" (pre-completion validation):
  https://dev.to/teppana88/how-i-validate-quality-when-ai-agents-write-my-code-481c
  > "Before reporting back, every developer agent must run and pass three checks: 1. Type-check: zero errors 2. Lint: zero errors 3. Test suite: all tests pass + coverage >= 90% for new/modified files." Ayrıca: kompakt çıktı önemli — "These checks use custom validation scripts that produce compact, structured output: a 5-line summary instead of hundreds of lines... verbose tool output slows AI agents down significantly."

- Anthropic best practices (trust-then-verify fix):
  https://code.claude.com/docs/en/best-practices
  > "The trust-then-verify gap... Fix: Always provide verification (tests, scripts, screenshots)."

**Bizim için sonuç:** NumeraMatch'te iki ayrı script netleştirilmeli: `npm run typecheck` (tsc --noEmit, strict) ve lint. Ajan talimat kuralı: **"Her görev sonunda `npm run typecheck` ve lint çalıştır; çıktıda sıfır hata yoksa işi bitmiş ilan edemezsin; çıktının son satırlarını göster."** CI'da bu ikisi en hızlı job olarak her PR'da koşar ve ajanın yerel atlama ihtimalini kapatır.

---

## 4. Bileşen testi altyapısı (RNTL + jest-expo)

**KISA CEVAP:** Expo projesinde standart kurulum: `jest-expo` preset + `@testing-library/react-native` + `@types/jest`. Gerekli mock'lar: AsyncStorage (`@react-native-async-storage/async-storage/jest/async-storage-mock`), React Navigation (gesture-handler/reanimated mock'ları veya NavigationContainer ile gerçek render; useNavigation/useRoute mock'ları), native-animated uyarı susturma, transformIgnorePatterns'e expo/react-navigation paketleri eklenir. En iyi uygulama: tek bir `test-utils.tsx` içinde `renderWithProviders` wrapper'ı (NavigationContainer + provider'lar), sorgularda öncelik getByRole → getByText → getByTestId (testID son çare), API için MSW, mock temizliği `afterEach`. React Navigation'ı mock'lamak yerine gerçek navigator'ı render etmek entegrasyon davranışını gerçekçi kılar (navigation testleri resmi olarak dokümante edilmiştir).

**KANIT:**

- Expo docs — "Unit testing with Jest":
  https://docs.expo.dev/develop/unit-testing
  > Preset config: "preset": "jest-expo", transformIgnorePatterns "react-native|@react-native(-community)?|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@sentry/react-native|native-base|react-native-svg"; "Install React Native Testing Library... @testing-library/react-native is a lightweight solution for testing React Native components. It provides utility functions and works with Jest" (`npx expo install @testing-library/react-native --dev`).

- Expo docs — "Mocking native calls in Expo modules":
  https://docs.expo.dev/modules/mocking
  > "The recommended way to write unit tests for an Expo project is to use Jest and the jest-expo preset."

- React Navigation docs — "Writing tests":
  https://reactnavigation.org/docs/testing/
  > Stack için `react-native-gesture-handler` mock'u (`import 'react-native-gesture-handler/jestSetup'`), drawer için reanimated + gesture-handler; setupFilesAfterEnv'de global mock'lar; gerçek navigatörle render: "const Navigation = createStaticNavigation(MyTabs); render(<Navigation />); await user.press(button); expect(screen.getByText('Settings screen')).toBeVisible();"

- AsyncStorage resmi jest desteği:
  https://react-native-async-storage.github.io/async-storage/docs/advanced/jest/
  > `jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));`

- Nx blog — "Unit Testing Expo Apps With Jest" (Navigation mock desenleri):
  https://nx.dev/blog/unit-testing-expo-apps-with-jest
  > "Couldn't find a navigation object... fix: mock the @react-navigation/native library" — useNavigation: `navigate/dispatch/setOptions` jest.fn(), useRoute: params döner. AsyncStorage: "unit testing with Jest only tests JS/TS file logic, I need to mock this library."

- React Native Relay — "Testing React Native Apps in 2026":
  https://reactnativerelay.com/article/complete-guide-testing-react-native-apps-2026-unit-tests-e2e-maestro
  > "Query Priority: 1. getByRole — Best for accessibility... 2. getByText... 5. getByTestId — Last resort."; `renderWithProviders` pattern'i (NavigationContainer wrapper); MSW: "Mock at the boundary, not the internals. Mock the API client, not every internal function."

**Bizim için sonuç:** NumeraMatch'te sabit altyapı şöyle olmalı: jest.config.js (jest-expo preset + transformIgnorePatterns + setupFilesAfterEnv), jest.setup.ts (AsyncStorage mock, gesture-handler/reanimated mock'ları, NativeAnimatedHelper susturma, afterEach temizlik), test-utils.tsx (renderWithProviders: NavigationContainer + QueryClient/context'ler), API mock'u MSW ile sınırda. Ajan bileşen testi yazdığında kullanacağı sorgu önceliği ve wrapper'ı test-utils'ten import etmesi talimatlara yazılır — bu, ajanın her seferinde yeni mock deseni icat etmesini engeller.

---

## 5. Entegrasyon testleri: Firebase emulator (rules + functions)

**KISA CEVAP:** Firebase'de iki entegrasyon katmanı vardır: (a) **Security Rules testi** — `@firebase/rules-unit-testing` ile: `initializeTestEnvironment({ projectId: "demo-...", firestore: { rules } })`, farklı auth durumları için `authenticatedContext(uid, { customClaims })` ve `unauthenticatedContext()`, izin beklenen işlemlerde `assertSucceeds()`, reddedilmesi gerekenlerde `assertFails()`. Bu kütüphane auth'u mock'layabilen tek kütüphanedir ve emülatör dışına çıkmaz, üretim verisine asla dokunmaz. (b) **Cloud Functions testi** — `firebase-functions-test` SDK ile `test.wrap(fn)` ve emulator içinde `firebase emulators:exec` çalıştırılır (CI'da da aynı komut). App'i emülatöre bağlayıp (FIREBASE_EMULATOR varsayılanları veya connectFunctions) gerçek backend akışı da çalıştırılabilir — rules testlerinden daha gerçekçi ama daha yavaş.

**KANIT:**

- Firebase resmi — "Test your Cloud Firestore Security Rules":
  https://firebase.google.com/docs/firestore/security/test-rules-emulator
  > "Only the @firebase/rules-unit-testing library supports mocking auth in Security Rules, making unit tests much easier... The v9 Rules Unit Testing library is always aware of the emulators and never touches your production resources." Örnek: `let testEnv = await initializeTestEnvironment({ projectId: "demo-project-1234", firestore: { rules: fs.readFileSync("firestore.rules", "utf8") } });` Auth: "The Firebase handle created using this method will behave as though it has successfully authenticated as whatever entity you provide. If you pass in null, it will behave as an unauthenticated user."

- Firebase resmi — "Build unit tests | Firebase Security Rules":
  https://firebase.google.com/docs/rules/unit-tests
  > "assertSucceeds(pr): asserts that the supplied Promise wrapping an emulator operation will be resolved with no Security Rules violations... assertFails(pr): asserts that the supplied Promise will be rejected with a Security Rules violation."

- Firebase quickstart-testing (rules + functions örnekleri):
  https://github.com/firebase/quickstart-testing
  > Rules: "write unit tests for your Realtime Database and Cloud Firestore security rules using mocha and the @firebase/rules-unit-testing library." Functions: "write unit tests for your Cloud Functions using the firebase-functions-test SDK" — çalıştırma: `firebase emulators:exec --project=fakeproject 'npm run test'`.

- RapidDev — "Test Firestore Security Rules" (CI + best practices):
  https://www.rapidevelopers.com/firebase-tutorial/how-to-test-firestore-security-rules
  > "Run rules tests in CI/CD using firebase emulators:exec to catch rule regressions... Write tests for every CRUD operation, every user role, and every edge case to catch permission gaps before deploying to production." Ayrıca: testler arası `testEnv.clearFirestore()` izolasyonu, custom claims ikinci argümanla, update ayrı create ayrı test edilmeli.

**Bizim için sonuç:** NumeraMatch'in güvenlik açısından en kritik katmanı bu. Kurallar: her `firestore.rules` değişikliğinde "her rol x her CRUD işlemi" matrisi test edilir; `npm run test:rules` script'i `firebase emulators:exec --only firestore` ile CI'da koşar. Functions için `firebase-functions-test` + `wrap()`; emulatör tabanlı akış testleri (app → emulator) manuel/cihaz öncesi son otomatik kapı olarak değerlendirilebilir. Ajanın backend değişikliği ancak bu testler yeşilse kabul edilir.

---

## 6. E2E: Maestro ile Expo testi (2026 durumu)

**KISA CEVAP:** 2026'da Maestro, Expo ekosisteminde resmi olarak önerilen E2E aracıdır; YAML tabanlı, detaylı native build hook'ları gerektirmez, hem iOS hem Android'de çalışır. Ne zaman değer: sadece en yüksek release riskli kullanıcı yollarında (onboarding, giriş, satın alma, push izinleri, temel create/save akışları) — test piramidinin tepesi, her ekranı kapsamak amaç değil. Haziran 2026 itibarıyla EAS Insights + Maestro entegrasyonu olgunlaştı: dashboard, flaky tespiti, sadece başarısız testleri yeniden çalıştırma, JUnit XML çıktısı (GitHub Actions ile birleştirme). EAS Workflows'ta `eas/workflows` YAML dosyalarıyla build + E2E + submit tek hatta koşar. Kısıtlar: Maestro JS mantığını test etmez (UI/erisilebilirlik katmanından konuşur), zamanlama/CI kaynak duyarlılığı yüzünden flaky olabilir — bu yüzden ajanın her görevinde değil, kritik akışlarda ve release öncesi kullanılır.

**KANIT:**

- Expo docs — "Run E2E tests on EAS Workflows with Maestro":
  https://docs.expo.dev/eas/workflows/examples/e2e-tests/
  > EAS Workflows içinde Maestro flow'larının nasıl koşulacağını gösteren resmi Expo rehberi (Temmuz 2026 güncellemeli).

- Dante Blog — "Expo Maestro testing improvements" (Haziran 2026 değişiklikleri):
  https://blog.dante.company/en/articles/expo-maestro-e2e-observability-2026-06-29
  > "EAS Insights can now show Maestro test runs in dashboards and trends, identify flaky tests, analyze the failed step, rerun only failed tests, and emit JUnit XML... JUnit output gives teams a standard integration point for GitHub Actions." Pratik: "Instead of trying to cover every screen with E2E, start with the paths that create the most release risk: onboarding, sign-in, checkout, push permissions, and core create/save flows." Rerun politikası: "One rerun, mark repeated instability as flaky, notify the owner, and only block releases when the same critical flow stays flaky across several runs."

- AddJam — "E2E Testing React Native Apps with Maestro":
  https://addjam.com/blog/2026-02-18/our-experience-adding-e2e-testing-react-native-maestro/
  > "Maestro is well worth a look. It slots in nicely alongside unit tests and snapshot tests as part of a broader testing strategy rather than replacing them."

- OneUptime — "How to Set Up E2E Testing for React Native with Maestro":
  https://oneuptime.com/blog/post/2026-01-15-react-native-maestro-testing/view
  > Best practices: "Start simple with text-based selectors, then add testIDs for critical paths; use reusable flow components (login-helper.yaml); integrate with CI/CD early; consider Maestro Cloud for parallel execution on real devices."

- Reddit (r/reactnative) — Maestro sınırları tartışması:
  https://www.reddit.com/r/reactnative/comments/1ig4de0/endtoend_e2e_testing_for_new_react_native_new/
  > Expo docs Maestro'yu öneriyor ancak topluluk uyarıyor: Maestro UI/aksesibilite katmanından çalışır, JavaScript mantığını (state/API/Redux) doğrudan test etmez — bu JS mantığı Jest/RNTL katmanının işidir.

**Bizim için sonuç:** NumeraMatch'te Maestro: ilk aşamada 3–5 kritik yol için (kayıt/giriş, maç oluşturma/kaydetme, ödeme varsa satın alma) kurulur; `testID`'ler kritik bileşenlere ajan tarafından eklenir (storybook gibi konvansiyonla). CI'da EAS Workflows içinde koşar; JUnit XML çıktısı GitHub Actions'a bağlanır. Ajan geliştirmesinin **her** görevi E2E gerektirmez — E2E, release öncesi ve kritik akış değişikliklerinde kapıdır; günlük kapılar Jest/RNTL'dir.

---

## 7. "Ajan işini kanıtlasın" deseni (çıktı paylaşma zorunluluğu)

**KISA CEVAP:** 2026'nın en güçlü deseni: prompt'a "tamamlandı çubuğu" (completion bar) yaz — ölçülebilir bitiş durumu + adlandırılmış kontrol + **zorunlu kanıt** + "geçene kadar tekrarla" talimatı. Kanıt kuralı: ajan "çalıştı ve geçti" **demez**, test çıktısının kendisini, koştuğu komutu ve dönen sonucu, hata mesajını yapıştırır ("show evidence rather than asserting success"). Gerekçe: "başarı iddiası" modelin kendini notlamasıdır; kanıt, notlamayı modelin dışına taşır. Bu desen ajanın kendi kendini kandırmasını (sahte "bitti") engeller ve insan incelemesini saniyelere indirir. Uygulama yolları: prompt seviyesinde, `/goal` koşulu olarak (her turdan sonra ayrı evaluator yeniden kontrol eder), Stop hook olarak (deterministik kapı, turu bloklar) ve "işi yapan ajan işi notlamasın" ilkesiyle ikinci görüş/verification subagent. Ayrıca ayrıntılı değil kompakt çıktı istenmeli — aşırı uzun log ajanı yavaşlatır.

**KANIT:**

- Anthropic Claude Code best practices:
  https://code.claude.com/docs/en/best-practices
  > "Have Claude show evidence rather than asserting success: the test output, the command it ran and what it returned, or a screenshot of the result." Ve uygulama katmanları: "As a deterministic gate: a Stop hook runs your check as a script and blocks the turn from ending until it passes"; "By a second opinion: a verification subagent... has a fresh model try to refute the result, so the agent doing the work isn't the one grading it."

- Digital Applied — "Define Done, Not Effort: Prompts That Make Agents Verify":
  https://www.digitalapplied.com/blog/define-done-acceptance-criteria-agent-prompts-2026
  > "An assertion of success is the model grading itself, which is precisely the loop the research says to distrust. Evidence moves the grading outside the model, where you (or a hook, or a reviewer) can check it in seconds." Bitiş çubuğu: "one measurable end state; a stated check; how the agent should prove the check passed; and the constraints that must not change on the way there." Not: iki rakip (Anthropic /goal ve xAI Grok Build /goal, 22 Haziran 2026) aynı deseni ürünleştirdi — desen 2026'da standarttır.

- ai-devkit (kontrol düzlemi) — "Agent says 'done' without proof":
  https://github.com/codeaholicguy/ai-devkit
  > "Agent says 'done' without proof → `verify` blocks completion claims without fresh test/build evidence." Ayrıca: "Requires fresh command output before completion claims" — statik kural dosyalarından farkı: kanıt olmadan "bitti" ilanı sistem tarafından bloklanır.

- Prompt örnekleri (SSOJet — "25 Best Prompts for AI Coding Agents"):
  https://ssojet.com/blog/best-coding-agent-prompts
  > "Run `tsc --noEmit` after and fix only type errors you introduced. Show me the type-check output as evidence." ve "Run the test suite after refactoring and confirm every test still passes before stopping."

- OpenMRS topluluk standardı — "Testing Evidence":
  https://talk.openmrs.org/t/using-ai-coding-agents-and-llm-generated-code/47562
  > "Every PR should/must include: ... Testing Evidence: Show that the solution works before reviewers dive into code. This shifts the burden of proof to the contributor and makes reviewers' jobs easier."

- Teppana (dev.to) — kompakt çıktı ilkesi:
  https://dev.to/teppana88/how-i-validate-quality-when-ai-agents-write-my-code-481c
  > "These checks use custom validation scripts that produce compact, structured output: a 5-line summary instead of hundreds of lines of test runner noise. This matters because verbose tool output slows AI agents down significantly."

**Bizim için sonuç:** NumeraMatch talimat kuralı (AGENTS.md/CLAUDE.md + her görev prompt'una): **"İşin bittiğini asla iddia etme. `npm run typecheck`, lint ve ilgili testleri koş; son çıktıyı (geçti/fail satırlarını) yapıştır. Çıktı olmadan görev kapanmaz."** Kritik görevlerde `verify` alt ajanı veya bizim gözden geçirmemiz "ikinci görüş" olur. Görev tanımlarındaki kabul kriterleri "makine kontrol edilebilir" olmalı: her kriter bir komut/ teste eşlenmeli (Ralph Loop: "If you cannot point at the command that proves a criterion, it is too vague for an autonomous task").

---

## 8. CI: GitHub Actions'da ajan geliştirmesini doğrulayan pipeline

**KISA CEVAP:** Standart mimari: **PR kapıları GitHub Actions'ta, mobile build işleri EAS'ta.** PR kapıları: install → typecheck → lint → birim/bileşen testleri → (varsa) emulator kuralları testi. Ayrı kapılar tablosu: PR checks (her PR), preview build (label/manual, QA'ya QR), release candidate (main/release dalında EAS build), submission (manuel onaylı). EAS Workflows (2025'ten beri) lint+typecheck+build+E2E+submit'i tek YAML hattında birleştirir; GitHub Actions ile entegre olur. EAS Update `preview` action'ı her PR'a taranabilir QR'lu update yayınlar — ajan değişikliği cihazda test edilmeden önce bile görülebilir. Güvenlik kuralları: EXPO_TOKEN/keystore'lar secret'ta, fork PR'lara signing/secret verilmez, store submission asla otomatik değil (manuel onay kapısı).

**KANIT:**

- Instamobile — "Continuous Integration for React Native Apps with Fastlane and GitHub Actions" (Mayıs 2026 güncellemeli):
  https://instamobile.io/blog/continuous-integration-react-native-fastlane-github-actions/
  > "Use GitHub Actions for pull request checks: install, typecheck, lint, unit tests, and lightweight static checks." Kapı tablosu: "PR checks | Pull requests | Catch TypeScript, lint, unit test, formatting, and dependency issues early"; "Preview build | Labels, manual trigger | Give QA a signed build from a known commit"; "Do not submit to stores from every push to main. App store release should be a deliberate action." Fork uyarısı: "Be careful with pull requests from forks. Do not expose signing or submission secrets to untrusted PR workflows." Ayrıca `expo-doctor` kompatibilite sinyali olarak önerilir.

- Expo docs — "GitHub Action for PR previews (EAS Update)":
  https://docs.expo.dev/eas-update/github-actions
  > PR'da `expo/expo-github-action/preview@v8` ile `eas update --auto`: "It adds a comment to the pull request with basic information about the update and a QR code to scan the update" — yani her PR'ın değişikliği cihazda test edilebilir.

- Expo blog — "EAS Workflows: React Native CI/CD built for your app":
  https://expo.dev/blog/expo-workflows-automate-your-release-process
  > "You need to run lint, run type checks, kick off builds of your app, end-to-end test them, then submit them to the stores... EAS Workflows: a product that can automate your development and release processes." Pre-packaged jobs: build, submit, "run Maestro end-to-end tests."

- Medium (React Native Journal) — GitHub Actions + EAS Build pipeline:
  https://medium.com/react-native-journal/ship-react-native-apps-like-a-pro-ci-cd-with-github-actions-expo-eas-build-d51f70ae12ac
  > "You'll have a CI/CD system that automatically runs your tests on every pull request, builds your app for both iOS and Android on every merge to main, and distributes preview builds."

- Expo CI/CD builder (GitHub Actions alternatifi):
  https://github.com/TanayK07/expo-react-native-cicd
  > "Quality Checks: TypeScript — Type checking; ESLint — Code quality and standards; Prettier — Code formatting... Pull Requests: Build verification for PRs."

**Bizim için sonuç:** NumeraMatch CI hedefi (iki katman): **Katman 1 — GitHub Actions (her PR, zorunlu):** `npm ci` → `npm run typecheck` → lint → `npm test -- --ci` → `test:rules` (firebase emulators:exec) → `expo-doctor`. Bu job ajanın atladığı her kapıyı kapatır; PR yeşil değilse merge yok. **Katman 2 — EAS (release öncesi):** preview build (QR) her PR'da, release candidate main'de, Maestro E2E kritik akışlarda, store submission manuel onaylı. Bu, "ajan üretimi kod ancak CI kanıtıyla kabul edilir" ilkesinin mekanik garantisidir.

---

## NumeraMatch doğrulama kapıları

Her kapının altında: komut + ne zaman geçilmesi gerektiği. Ajan, işini **ancak tüm geçerli kapılar yeşilse ve çıktıyı gösterirse** tamamlamış sayılır.

| # | Kapı | Komut | Ne zaman geçilir |
|---|------|-------|------------------|
| 1 | **Typecheck (tip güvenliği)** | `npm run typecheck` (tsc --noEmit, strict) | Her ajan görevinde, son adım olarak. Çıktıda sıfır hata yoksa iş "bitti" denemez. CI'da her PR. |
| 2 | **Lint / statik analiz** | `npm run lint` | Her görevde typecheck'ten hemen sonra. Sıfır hata + sıfır uyarı (kural ihlali = kapı). CI'da her PR. |
| 3 | **Birim test (iş mantığı)** | `npm test -- --ci` (jest, jest-expo preset) | Her görevde; değişen dosyaya ait testler önce, tam suite sonra. Mutasyon testi kritik modüllerde periyodik (örn. her sprint). CI'da her PR. |
| 4 | **Bileşen test (ekran/UI)** | `npm test -- --ci` (RNTL + renderWithProviders) | Ekran, bileşen, navigasyon akışı değişikliklerinde zorunlu; ajan testi "red→green" ile üretir, test kodu insan onayından geçer. CI'da her PR. |
| 5 | **Firebase rules testi** | `npm run test:rules` → `firebase emulators:exec --only firestore 'npx jest tests/firestore.rules.test.ts'` | Her `firestore.rules`/`storage.rules` değişikliğinde; rol × CRUD matrisi yeşil olmadan deploy yok. CI'da her PR. |
| 6 | **Functions entegrasyon testi** | `firebase emulators:exec --only functions,firestore 'npm run test:functions'` (firebase-functions-test) | Backend/functions değişikliklerinde zorunlu. CI'da her PR (emulator job'ı). |
| 7 | **E2E (Maestro)** | `maestro test .maestro/flows/` (yerel) / EAS Workflows `e2e` job (CI) | Sadece kritik kullanıcı yolları (giriş, maç oluşturma/kaydetme, satın alma) ve release öncesi; her görevde değil. JUnit çıktısı GitHub Actions'a bağlanır. |
| 8 | **Expo kompatibilite** | `npx expo-doctor` | Her PR'da (bağımlılık/konfigürasyon sürüklentisini erken yakalar). |
| 9 | **Preview build + cihaz testi** | `eas update --auto` (PR preview action) / `eas build --profile preview` | Ajan değişikliği gerçek cihazda görülmek isteniyorsa PR'da QR ile; native değişiklik varsa EAS build. |
| 10 | **Kanıt zorunluluğu** | (komut değil, kural) Ajan her görev sonunda çalıştırdığı kapıların **çıktısını** yapıştırır | Her görevde. "Testler geçti" iddiası kabul edilmez; çıktı istenir. Kritik görevlerde ikinci görüş (verify subagent veya insan) aynı kapıları yeniden koşar. |

**İnsan kapısı (otomatize edilemez):** ajanın yazdığı **testlerin** kalitesi ve anlamlılığı — totolojik assert'ler ("kod kendini test ediyor"), sahte red adımları ve eksik edge case'ler insan incelemesiyle yakalanır; bu, "yanlış test = yanlış güven" riskine karşı tek garantidir.

### Kaynak özeti (ana URL'ler)
- https://code.claude.com/docs/en/best-practices (Anthropic — verification, evidence, trust-then-verify)
- https://ralphloop.sh/blog/verification-loops-for-ai-agents (kapı sırası, makine kontrol edilebilir kriterler)
- https://simonwillison.net/guides/agentic-engineering-patterns/red-green-tdd/ (red/green)
- https://qaskills.sh/blog/tdd-ai-agents-best-practices (test-first, pass-by-construction tuzağı)
- https://martinfowler.com/articles/exploring-gen-ai/tdd-in-the-agent-loop.html (TDD ajan içinde: eleştirel veri)
- https://code.visualstudio.com/docs/agents/guides/test-driven-development-guide (red/green/refactor ajan rolleri)
- https://docs.expo.dev/develop/unit-testing ve https://docs.expo.dev/modules/mocking (jest-expo)
- https://reactnavigation.org/docs/testing/ (navigation testleri)
- https://firebase.google.com/docs/firestore/security/test-rules-emulator ve https://firebase.google.com/docs/rules/unit-tests (rules-unit-testing)
- https://github.com/firebase/quickstart-testing (functions/rules örnekleri)
- https://docs.expo.dev/eas/workflows/examples/e2e-tests/ ve https://blog.dante.company/en/articles/expo-maestro-e2e-observability-2026-06-29 (Maestro + EAS 2026)
- https://www.digitalapplied.com/blog/define-done-acceptance-criteria-agent-prompts-2026 (completion bar)
- https://instamobile.io/blog/continuous-integration-react-native-fastlane-github-actions/ ve https://docs.expo.dev/eas-update/github-actions (CI mimarisi)