# Vibe Engineering Metodolojisi — Araştırma Raporu

**Tarih:** 14 Ağustos 2026
**Amaç:** AI coding ajanlarıyla ticari ürün geliştiren bir ekip olarak "vibe engineering" metodolojisinin doğru tanımını, resmi/uzman rehberlerini ve NumeraMatch'e uygulanabilir kurallarını belirlemek.
**Yöntem:** Web araştırması (websearch + webfetch). Birincil kaynaklar: Anthropic Claude Code rehberleri, OpenAI Codex rehberleri, Simon Willison, Andrej Karpathy, swyx, sektör makaleleri.

---

## Terim Tarihçesi (önemli düzeltme)

Görev tanımındaki "swyx'in The Rise of Vibe Engineering yazısı (Nisan 2025)" referansı tam doğrulanamadı; swyx'in Nisan 2025 tarihli ayrı bir "vibe engineering" makalesi bulunamadı (latent.space/p/rise-of-vibe-engineering 404 döndürdü). Gerçek tarihçe şöyle:

1. **Vibe coding** — Andrej Karpathy, 6 Şubat 2025, X gönderisi: *"There's a new kind of coding I call 'vibe coding', where you fully give in to the vibes, embrace exponentials, and forget that the code even exists."* (Alıntı: https://simonwillison.net/2025/Mar/19/vibe-coding/)
2. **Vibe Engineering Manifesto** — Feifan Wang, 9 Nisan 2025 (Nisan 2025 eşleşmesi budur): https://www.vibeengineering.ai/p/the-vibe-engineering-manifesto
3. **Vibe engineering** — Simon Willison, 7 Ekim 2025, terimin kanonik tanımı: https://simonwillison.net/2025/Oct/7/vibe-engineering/
4. **Agentic engineering** — Karpathy, Nisan 2026 (AI Ascent konuşması "From Vibe Coding to Agentic Engineering"). Willison 23 Şubat 2026 güncellemesi: *"It looks like the term 'Agentic Engineering' is coming out on top for this now."*

swyx'in gerçek katkısı: "vibe coding is a slop attractor" eleştirisi, "tiny teams" kavramı ve "Someone will pay you to AI Engineer, no one will pay you to Vibe code" sözü (RedMonk röportajı, Temmuz 2025, https://redmonk.com/blog/2025/07/23/shawn-swyx-wang-ai-engineer/).

---

## 1. Vibe engineering nedir? Tanım ve prensipler

**KISA CEVAP:** Vibe engineering = "vibe coding"in (Karpathy'nin tanımladığı, kodun varlığını unutup çıktıyı kabul eden hızlı/özensiz yöntem) profesyonel karşıtı. Profesyoneller LLM ve coding ajanlarıyla hızlanırken üretim kalitesinden ve sorumluluktan vazgeçmez. Prensipler: niyet üzerine kurulu yönlendirme (implementation değil intent), test-odaklı doğrulama, spec-first, insanın mimari/ürün kararlarında kalması, ajanın doğrulama döngüleriyle sınırlanması. swyx'in vurgusu: "trust boundaries" (güven sınırları) — ajana ne kadar yetki devredildiği en kritik ve en çok ihmal edilen unsur.

**KANIT:**
- Simon Willison (https://simonwillison.net/2025/Oct/7/vibe-engineering/): *"vibe coding is pretty well established now as covering the fast, loose and irresponsible way of building software with AI—entirely prompt-driven, and with no attention paid to how the code actually works. This leaves us with a terminology gap: what should we call the other end of the spectrum, where seasoned professionals accelerate their work with LLMs while staying proudly and confidently accountable for the software they produce? I propose we call this vibe engineering."*
- Xylos (https://xylos.com/vibe-engineering-the-mindset-behind-any-scalable-ai-approach/, 2026): *"Vibe coding is a technique. Vibe engineering is a mindset. It determines the difference between more productivity and more risk."* Beş sütun: (1) Intention over implementation — insan "ne ve neden"i tanımlar, AI "nasıl"ı yapar; (2) critical reviewing as a core skill; (3) prompt engineering as an architectural language; (4) governance by design — güvenlik/uyum en baştan; (5) continuous learning from AI.
- The New Stack (https://thenewstack.io/from-vibe-coding-to-vibe-engineering-its-time-to-stop-riffing-with-ai/, 2025): *"Vibe engineering retains the generative power of AI but embeds it within structure, intent, and constraint... Instead of prompting 'write a billing function', developers guide the AI: 'Extend the existing processInvoice() logic to support usage-based tiers. Use formatCurrency() from utils.'"*
- swyx, Agent Engineering yazısı (https://www.latent.space/p/agent, Mart 2025): *"Delegated Authority: Trust is the most overlooked element and yet the oldest. 'Stutter-step agents' get old fast. For read-heavy workflows you can Trust but Verify... but success in the enterprise needs more."*
- Feifan Wang Manifesto (https://www.vibeengineering.ai/p/the-vibe-engineering-manifesto, Nisan 2025): *"Vibe coding makes developers faster. Vibe Engineering makes entire organizations exponentially more capable."* Prensipler: AI as a first-class team member, Verification-Driven Development, Structured Workflows, Relentless Knowledge Capture, Human Strategic Direction.

**Bizim için sonuç:** NumeraMatch'te hedef, "vibe engineering" ucu olmalı: ajanlar hız için kullanılacak ama niyet/doğrulama/sorumluluk insanda kalacak. "İntent over implementation" bizim finansal domain'de doğal olarak zorunlu (ödeme/ödeme akışı mantığını ajan kafasına göre kurmamalı).

---

## 2. Trust boundary: ajan nereye kadar kendi başına karar verir, nerede insan onayı?

**KISA CEVAP:** Trust boundary, ajana devredilen yetkinin sınırıdır. Kural: ajanın kendi doğrulayabileceği, geri alınabilir, düşük riskli işlerde otonom; geri alınamaz/zarar verici/değerli işlemlerde (kredili işlem, üretim deploy'u, güvenlik hassas kod) insan onayı zorunlu. İki mekanizma: (a) izin katmanı (permission/approval) — araç düzeyinde, (b) deterministik guardrail'ler (hooks, linters, CI kuralları) — ajanın "kendini konuşturarak" atlayamayacağı kapılar.

**KANIT:**
- Karpathy (AI Ascent 2026, https://www.youtube.com/watch?v=96jN2OCOfLs): *"people have to be in charge of this spec, this plan... you're in charge of the oversight and the top-level categories, but the agents are doing a lot of the under the hood... you're in charge of the taste, the engineering, the design... and the engineers are doing the fill in the blanks."*
- Anthropic, Claude Code best practices (https://code.claude.com/docs/en/best-practices): *"By default, Claude Code requests permission for actions that might modify your system... This is safe but tedious. After the tenth approval you're not really reviewing anymore, you're just clicking through."* Çözüm: auto mode (sınıflandırıcı onayları yönetir), /permissions (komut beyaz listesi), /sandbox (OS izolasyonu).
- Anthropic, Steering Claude Code (https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more, Haziran 2026): *"When there's something that absolutely must not happen, an instruction is the wrong tool... A real guardrail needs to be deterministic, and the enforcement methods are hooks and permissions. A PreToolUse hook can inspect a call and exit with code 2 to block it."*
- Sola Security (https://sola.security/blog/vibe-coding-security-vulnerabilities/, 2025): *"the model has no sense of your threat model, your data sensitivity, or who should be allowed to do what... Prompts describe what to build, not who may use it or how secrets are handled... 'authenticated' ≠ 'authorized'."*
- amux.io (https://amux.io/guides/vibe-coding-quality-gates/, 2026): AI kod oranına göre risk: *"50-70%: High risk — 23% more incidents, 30% higher failure rates"; ">70%: Danger zone"* — kapılar olmadan güvenli tavan %25-40 AI kodu.
- Anthropic best practices, adversarial review: *"The longer Claude works unattended, the more an independent check matters before you count the work as done."*

**Bizim için sonuç:** Finansal ürün olduğumuz için: kod üretimi ve test yazımı ajana devredilebilir; ama (1) kredili/parasal işlem mantığı, (2) auth/authorization katmanı, (3) üretim deploy'u, (4) veri şeması/migration'lar — dört alanda insan onayı zorunlu. Onayları "tıklama yorgunluğuna" düşürmeden, risk seviyesine göre kademeli izin sistemi (permissions/hooks) kurulmalı.

---

## 3. Spec-first yaklaşım: koddan önce ne kadar spesifikasyon?

**KISA CEVAP:** Bütün resmi rehberler aynı yerde buluşuyor: karmaşık işlerde "önce keşfet → sonra plan → sonra kod" ve plan insan onayından geçer. Spec ne kadar ayrıntılı olmalı? Cevap: kodun değerlendirilebileceği bir "ölçüt" olacak kadar (ne, hangi kurallar, hangi adımlar, "done when" kriterleri) — ama 50 sayfalık PRD değil. Spesifikasyon sürekli yaşayan, repo'da tutulan, sürümü takip edilen bir artefakt olmalı; sohbet geçmişi değil.

**KANIT:**
- Anthropic (https://code.claude.com/docs/en/best-practices): *"Explore first, then plan, then code. Letting Claude jump straight to coding can produce code that solves the wrong problem. Use plan mode to separate exploration from execution."*
- OpenAI Codex best practices (https://developers.openai.com/codex/learn/best-practices): *"Plan first for difficult tasks... Plan mode lets Codex gather context, ask clarifying questions, and build a stronger plan before implementation."* Prompt yapısı: Goal + Context + Constraints + "Done when".
- OpenAI, "Run long horizon tasks with Codex" (https://developers.openai.com/blog/run-long-horizon-tasks-with-codex, Şubat 2026): 25 saatlik otonom çalışmanın sırrı olarak "durable project memory" — Prompt.md (spec + non-goals + done-when), Plan.md (milestones + validation + "stop-and-fix rule"), Implement.md (runbook), Documentation.md (status log). *"That prevented drift and kept a stable definition of 'done'."*
- 010 Coding Collective (https://010codingcollective.com/en/lab/vibe-coding-vs-spec-driven-development, 2026): *"A well-phrased prompt gets you a good answer today. A spec gets you a codebase you can still reason about in a year... Reviewing AI-generated code without a spec means reconstructing the intent from the code itself."* İşi plana bölme kuralı: *"A step that touches thirty files is a step nobody reviews."*
- BrainGrid (https://www.braingrid.ai/blog/agentic-engineering-vs-vibe-coding, 2026): *"The line is whether a reviewable plan and a gate existed before the agent started writing. Everything else is vocabulary... Autonomy multiplies whatever you pointed it at. If you pointed it at a vague hope, it multiplies the vagueness."*
- DAE metodolojisi (https://github.com/swingerman/atdd): GitHub Speckit'ten katmanlı spec kalıbı — feature.md (niyet) → acs.md (domain dilinde davranış) → spec.md (Gherkin, çalıştırılabilir) → plan.md (mimari); *"Each layer is reviewed and approved before the next is written."*

**Bizim için sonuç:** NumeraMatch'te her feature için: (1) tek sayfalık davranış spec'i + kabul kriterleri ("done when" ile biten), (2) ajanın önce plan üretmesi + insan onayı, (3) kabul kriterlerinin teste bağlanması. Spec repo'da yaşayacak (docs/ veya .specs/), sohbetten bağımsız olacak.

---

## 4. Agentic testing: testleri ajanın yazması, test-first, testlerin doğrulanması

**KISA CEVAP:** Evet — testleri ajan yazabilir ve yazmalıdır, ama iki kritik şartla: (1) **test önce yazılır** (kod değil, davranış önce teste dökülür; test "specification" olarak insan tarafından okunur), (2) **aynı model hem kodu hem testi yazmamalı** (aynı modelin testi, kendi hatalı varsayımlarını kodlar → "geçen ama hiçbir şey doğrulamayan tautolojik test"). İnsan çekirdek sözleşme testlerini yazar/onaylar, ajan sınır durum testlerini genişletir. Ajan testleri kendini de kanıtlamalı: önce kırmızı görmeli, hermetic olmalı.

**KANIT:**
- Simon Willison (https://simonwillison.net/2025/Oct/7/vibe-engineering/): *"Automated testing. If your project has a robust, comprehensive and stable test suite agentic coding tools can fly with it. Without tests? Your agent might claim something works without having actually tested it at all... Test-first development is particularly effective with agents that can iterate in a loop."*
- Anthropic (https://code.claude.com/docs/en/best-practices): *"Give Claude a way to verify its work: tests, a build, a screenshot to compare. It's the difference between a session you watch and one you walk away from... Claude does the work, runs the check, reads the result, and iterates until the check passes."*
- Code With Seb, Test-Driven Agentic Development (https://www.codewithseb.com/blog/test-driven-agentic-development-guide, Ağustos 2026): *"If the same model writes the implementation and then the test, the test encodes the implementation's assumptions—including its misunderstandings. You get a tautology with a passing badge. The test has to exist before the implementation, and it has to be reviewed as a specification."* Veri: ajan yazılımı assertion'ların %11,58'i standart olmayan/metod yazımı hatalı — bazıları hiçbir şey assert etmiyor; flakiness adayı oranı insanın ~1.4 katı. Çözüm: insan sözleşme testini yazar, ajan sınır durumlarını ekler; "test ajanı src/ düzenleyemez" şeklinde rol ayrımı; hermeticity denetimi (gerçek saat/ağ/rastgelelik yok); "Run the suite before claiming a task is done."
- amux.io (https://amux.io/guides/vibe-coding-quality-gates/): *"The test agent has a different incentive than the implementation agent. The implementer wants the code to work. The test agent wants to find cases where it doesn't. This adversarial dynamic is what makes multi-agent validation effective."*
- Autonoma (https://getautonoma.com/blog/quality-gate-vibe-coding, 2026): agentic testing katmanı: *"agents read the changed code, generate behavioral tests for the new flows, and run E2E verification against your deployed environment before the merge gate opens... The agentic testing layer tests what the code does, not what the PR description says it does."*
- The New Stack (https://thenewstack.io/from-vibe-coding-to-vibe-engineering-its-time-to-stop-riffing-with-ai/): *"By asking the AI to write tests based on your intent first, you expose any assumptions, contradictions, or vague logic early in the process."*

**Bizim için sonuç:** NumeraMatch'te kural: *her feature önce kabul testiyle başlar* — testi insan yazar veya ajan yazar ama insan satır satır onaylar; test önce kırmızı görülür; uygulama farklı bir oturum/ajanla yazılır; test hermeticity'si CI'da denetlenir. Finans mantığında "yeşil test" yeterli değil, testin gerçekten hata yakaladığı gösterilmeli.

---

## 5. Doğrulama döngüleri: "let me verify" refleksi ve kısa geri bildirim

**KISA CEVAP:** Ajan çalışmasının her adımında derleme/test/lint/typecheck koşturulmalı ve hata görünce aynı turda onarmalı ("stop-and-fix"). Bu, ajanın "iş bitti" demesinin tek güvenilir sinyalidir; doğrulama döngüleri skill/hook olarak kodlanmalı ki insan hatırlamak zorunda kalmasın. İnsanın refleksi de: ajan "tamam" dediğinde kabul etmek değil, "kanıtla" demek (test çıktısı, build çıktısı, ekran görüntüsü).

**KANIT:**
- Anthropic, best practices: *"Claude stops when the work looks done. Without a check it can run, 'looks done' is the only signal available, and you become the verification loop: every mistake waits for you to notice it."*
- Anthropic, "Building verification loops in Claude Code with skills" (https://claude.com/blog/building-verification-loops-in-claude-code-with-skills, Temmuz 2026): ajan döngüsü = *"1. gathering context, 2. taking action, 3. verifying results."* İnsanın tekrar tekrar yaptığı manuel kontrolleri skill'e çevirin; *"Reject any migration that drops a column without a backfill step" is a deterministic rule no generic linter will catch but a project-specific one will."* Skill zincirleme: /simplify her zaman /verify çalıştırır; sonra aynı kapılar CI/PR'a taşınır.
- OpenAI Codex best practices: *"Don't stop at asking Codex to make a change. Ask it to create tests when needed, run the relevant checks, confirm the result, and review the work before you accept it. Codex can do this loop for you, but only if it knows what 'good' looks like."*
- OpenAI, "Run long horizon tasks with Codex": ajan döngüsü *"1. Plan 2. Edit code 3. Run tools (tests/build/lint) 4. Observe results 5. Repair failures 6. Update docs/status 7. Repeat"*; *"Codex did not just write code and hope it worked. After milestones, it ran verification commands and repaired failures before continuing."* Plan.md'de: *"Stop-and-fix rule: if validation fails, repair before moving on."*
- Autonoma 5 katmanlı kalite kapısı: lint → typecheck → güvenlik taraması → test kapsamı → agentic (E2E davranış) testi; sıralama: hızlı kontroller önce, güvenlik+agentic test paralel, high-risk yollara (auth, payments) öncelik.

**Bizim için sonuç:** NumeraMatch'te her ajan görevi bir "doğrulama sözleşmesi" ile bitecek: çalıştırılan komutlar ve çıktıları kanıt olarak dönecek. CI'da Autonoma tarzı kademeli kapı (lint→type→security→tests) ve ajan için "stop-and-fix" zorunlu kural.

---

## 6. İnsanın rolü: neresi insanda, neresi ajanda?

**KISA CEVAP:** Ajan: kod yazma, refactor, test üretme/genişletme, keşif, araştırma, bug avı, dokümantasyon. İnsan: spec/niyet tanımı, mimari ve tasarım kararları, ürün kararları, kabul kriterleri, kod review, QA, deploy onayı, risk/trust boundary kararları ve — kilit nokta — sorumluluk. Ajan ne kadar otonomlaşırsa insanın rolü "yazmak"tan "tanımlamak + denetlemek"e kayar; swyx'in deyişiyle "tuhaflıkların yönetimi" (management) ve yoğun code review.

**KANIT:**
- Simon Willison (https://simonwillison.net/2025/Oct/7/vibe-engineering/): *"You're not just responsible for writing the code—you're researching approaches, deciding on high-level architecture, writing specifications, defining success criteria, designing agentic loops, planning QA, managing a growing army of weird digital interns who will absolutely cheat if you give them a chance, and spending so much time on code review... AI tools amplify existing expertise."*
- Karpathy (AI Ascent, https://www.youtube.com/watch?v=96jN2OCOfLs): *"You're in charge of the taste, the engineering, the design, and that it makes sense and that you're asking for the right things... you're doing some of the design and development and the engineers are doing the fill in the blanks."* API detaylarını unutmak serbest; temel model (tensor/view/storage) bilgisi hâlâ gerekli.
- The New Stack, spec-driven röportaj (https://thenewstack.io/vibe-coding-spec-driven/, Şubat 2026): *"While AI can handle the micro-decisions of code generation, the macro-decisions—boundary definition, dependency management, pattern governance, and aligning technical choices with business outcomes—still require human judgment."*
- Josh Hornby (https://joshhornby.com/vibe-coding-vs-agentic-engineering, 2026): *"When AI writes the code, the work moves to the two things either side of it. You specify what to build. You review what got built."* Kural: riski törenle eşleştir — *"vibe code the dashboard and agentic-engineer the payment flow."* Prototip→üretim geçişi bilinçli bir kapı olmalı.
- pdxDiver (https://pdxdiver.io/posts/aiengineering/, 2026): *"AI proposes, humans decide and approve. Explicit ownership preserves trust and keeps responsibility clear."*
- Anthropic: büyük feature'larda ajanın önce soru sorarak röportaj yapması (AskUserQuestion) ve bitişte adverserial review subagent'ı kullanılması (https://code.claude.com/docs/en/best-practices).

**Bizim için sonuç:** NumeraMatch'te iş bölümü net: ürün/mimari/finansal mantık kararları ve tüm onaylar insanda; yazım, test, keşif, refactor ajanda. Ajan "bitti" dediğinde insan yine de riskli kısımları okur (özellikle para akışı, auth, migration).

---

## 7. Prompt yönetimi: hangi yapılar işe yarıyor, build vs buy

**KISA CEVAP:** Kalıcı bağlam dosyaları (CLAUDE.md / AGENTS.md) en yüksek getirili yatırım: proje kuralları, komutlar, kabul kriterleri, yasaklar. Yanında katmanlı araçlar: skills (talep üzerine yüklenen prosedürler), hooks (deterministik kurallar — kuralları "hatırlamaya" bırakma), subagents (izole bağlam), MCP (repo dışı canlı bağlam), rules (path'li kısıtlar). Prompt şablonu: Goal + Context + Constraints + "Done when". Build vs buy: önce hazır plugin/skill ara; yoksa kendin yaz (skill-creator ile), olgunlaşınca plugin olarak paketle; MCP'ye her şeyi değil, tekrarlı iş akışını çözen 1-2 aracı bağla.

**KANIT:**
- Anthropic, best practices: CLAUDE.md için /init; *"Keep it concise. For each line, ask: 'Would removing this cause Claude to make mistakes?' If not, cut it. Bloated CLAUDE.md files cause Claude to ignore your actual instructions!"* Hooks: *"unlike CLAUDE.md instructions which are advisory, hooks are deterministic and guarantee the action happens."* (https://code.claude.com/docs/en/best-practices)
- Anthropic, Steering Claude Code (https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more): yedi yöntem tablosu; *"Keep CLAUDE.md under 200 lines, give it an owner, and review changes to it like code."* *"Every time X, always do Y" in CLAUDE.md... use a hook... The model choosing to run a formatter is different from the formatter running automatically."*
- OpenAI AGENTS.md rehberi (https://developers.openai.com/codex/guides/agents-md): *"Codex reads AGENTS.md files before doing any work."* Katmanlı: global (kişisel) + proje + dizin override'ları. AGENTS.md bir geri bildirim döngüsü: *"When the agent makes incorrect assumptions about your codebase, correct them in AGENTS.md... Treat it as a feedback loop."*
- OpenAI, Codex customization (https://developers.openai.com/codex/concepts/customization): kurulum sırası *"1. AGENTS.md... 2. Install a plugin when a reusable workflow already exists. Otherwise, create a skill... 3. MCP when workflows need external systems... 4. Subagents when you're ready to delegate."* *"Pair AGENTS.md with infrastructure that enforces those rules: pre-commit hooks, linters, and type checkers."*
- OpenAI, best practices: *"Add tools only when they unlock a real workflow. Do not start by wiring in every tool you use."* Skills: *"Keep each skill scoped to one job... Start with 2 to 3 concrete use cases."*
- Karpathy, context engineering (https://pureai.com/articles/2025/09/23/karpathy-puts-context-at-the-core-of-ai-coding.aspx): *"context engineering is the delicate art and science of filling the context window with just the right information for the next step. Too little or of the wrong form and the LLM doesn't have the right context for optimal performance. Too much or too irrelevant, and the LLM costs might go up, and performance might come down."*
- OpenAI, How OpenAI uses Codex (https://openai.com/business/guides-and-resources/how-openai-uses-codex/): *"Structure your prompt as if you are writing a GitHub Issue... including file paths, component names, diffs, and doc snippets. Prompting with patterns like 'Implement this the same way it's done in [module X]' improves results."*

**Bizim için sonuç:** NumeraMatch'te: köklü bir AGENTS.md (build/test/lint komutları, mimari kısıtlar, yasaklar, "done" tanımı) + finans domain skill'leri + deterministik hooks (test/lint zorunluluğu, migration kuralı) + MCP (Linear/issue tracker varsa). Önce hazır araç ara, sonra build et. AGENTS.md'i kod gibi review et, <200 satır tut.

---

## 8. 2026'nın güncel durumu: terminoloji, resmi rehberler, alternatif metodolojiler

**KISA CEVAP:** "Vibe engineering" terimi 2026'da büyük ölçüde "agentic engineering" ile rekabet ediyor ve Willison'a göre ikincisi öne geçiyor. 2026'nın hâkim metodolojileri: spec-driven development (GitHub Spec Kit, OpenSpec, Amazon Kiro, Tessl), DAE (disciplined agentic engineering / ATDD + mutation testing), ve "context engineering" (Karpathy). Resmi rehberler olgunlaştı: Anthropic'in best practices'i ve Claude Code blog serisi (verification loops, steering, context yönetimi), OpenAI'nin Codex best practices + uzun ufuklu ajan rehberleri. Aralık 2025 ajanlar için kırılma noktası olarak anılıyor (Karpathy: "coding agents basically didn't work before December and basically work since").

**KANIT:**
- Simon Willison güncellemesi (https://simonwillison.net/2025/Oct/7/vibe-engineering/): *"Update 23rd February 2026: It looks like the term 'Agentic Engineering' is coming out on top for this now."*
- 4ge blog (https://www.4ge.dev/blog/vibe-coding-vs-spec-driven-development, Nisan 2026): *"Willison himself noted in May 2026 that vibe coding and agentic engineering are 'getting closer than I'd like.'"*
- Karpathy (Forbes, https://www.forbes.com/sites/josipamajic/2026/03/22/ai-agents-wrote-80-of-karpathys-code-junior-developers-are-paying-the-price/): *"Coding agents basically didn't work before December and basically work since... Programming is becoming unrecognizable."* Karpathy Aralık 2025'ten beri satır kod yazmıyor; kodunun ~%80'ini ajanlar yazıyor (No Priors, Mart 2026).
- OpenAI, "Run long horizon tasks with Codex": *"In September 2025, OpenAI introduced GPT-5-Codex as the first version of GPT-5 optimized for agentic coding. In December 2025, we launched 5.2 which was the moment that people began to believe that using autonomous coding agents could be reliable."*
- Manning: "Vibe Engineering" kitabı yayında (https://livebook.manning.com/book/vibe-engineering, 2026).
- Collins, 2025'in Yılın Kelimesi: "vibe coding" (https://www.thoughtworks.com/insights/podcasts/technology-podcasts/vibe-coding-reflections-2025-word-year, Kasım 2025).
- swyx, "RIP Vibe Coding" (https://share.snipd.com/episode/f17ea4e2-551a-47b2-8ddc-db020b0dbaf2, Kasım 2025): *"AI coding emerged as 2025's defining product-market fit."*
- The New Stack, spec-driven (https://thenewstack.io/vibe-coding-spec-driven/, Şubat 2026): *"Vibe coding got us here. Spec-driven development is what comes next—if enterprises want AI-generated code they can actually maintain."*

**Bizim için sonuç:** 2026 itibarıyla disiplinli yaklaşımın adı ne olursa olsun (vibe engineering / agentic engineering / spec-driven), içerik aynı: spec + plan onayı + test-first + deterministik kapılar + insan sorumluluğu. NumeraMatch'in dokümanında terimi "vibe engineering" olarak kullanmaya devam edebiliriz, ama alternatif adları da not düşelim.

---

## NumeraMatch'te uygulanacak vibe engineering kuralları (10 madde)

1. **Spec-first, onay önce:** Her feature, repo'da yaşayan tek sayfalık bir spec ile başlar (hedef, kapsam dışı, kabul kriterleri, "done when"). Kod yazılmadan önce spec ve ajanın planı insan tarafından onaylanır. (Kaynak: OpenAI long-horizon Prompt.md/Plan.md; Anthropic plan mode.)

2. **Test-first zorunluluğu:** Uygulama kodundan önce kabul testi yazılır; test önce kırmızı görülür; kabul testini yazan ajan, uygulamayı yazan ajandan farklıdır (aynı oturumda "önce test sonra kod" yasağı). (Kaynak: Code With Seb; Willison test-first.)

3. **Trust boundary haritası:** Dört alan ajansız onaylanmaz — parasal işlem mantığı, auth/authorization, üretim deploy'u, veri şeması/migration. Bu alanlara dokunan değişiklikler her zaman insan review + ayrı kapıdan geçer. (Kaynak: Karpathy "you're in charge of the spec"; Sola "authenticated ≠ authorized".)

4. **Doğrulama sözleşmesi:** Her ajan görevi, kanıt üretmeden "tamam" diyemez: çalıştırılmış test/lint/typecheck komutları ve çıktıları görev çıktısına yazılır. "İş bitti" = test yeşil, kanıt var. (Kaynak: Anthropic "Give Claude a way to verify its work"; Codex "only if it knows what good looks like".)

5. **Deterministik kapılar, hatırlatma değil:** Test/format/lint ve migration kuralları hooks/CI ile zorunlu kılınır (ajanın "unuttuğu" değil, çalıştığında çalışan mekanizmalar). CLAUDE.md/AGENTS.md'e güvenlik kuralı olarak değil, kısa yol tarifi olarak bakılır. (Kaynak: Anthropic "an instruction is the wrong tool... a real guardrail needs to be deterministic".)

6. **AGENTS.md yaşayan belge:** <200 satır, sahibi belli, kod gibi review edilir. Ajan yanlış varsayım yaptığında düzeltme AGENTS.md'e işlenir (geri bildirim döngüsü). İçerik: komutlar, mimari kısıtlar, yasaklar, "done" tanımı. (Kaynak: Anthropic CLAUDE.md; OpenAI "Treat it as a feedback loop".)

7. **Kademeli izin sistemi:** Düşük riskli, geri alınabilir işlerde ajan otonom; onaylar risk seviyesine göre sınıflandırılır (permissions/hooks). İnsan onayı "tıklama yorgunluğu"na dönüşürse sistem yanlış kurulmuştur — her onay bir denetim noktasıdır. (Kaynak: Anthropic "After the tenth approval you're not really reviewing anymore".)

8. **Rol ayrımı:** İnsan: spec, mimari, ürün, kabul, review, deploy onayı, sorumluluk. Ajan: yazım, test genişletme, keşif, refactor, bug avı. Ajan "kendi yazdığı kodu kendi onaylamaz"; bitişte bağımsız bir review (subagent veya insan) istenir. (Kaynak: Willison "specify + review"; Anthropic adversarial review.)

9. **Önce hazır, sonra üret:** Skill/plugin/MCP için önce piyasada hazır çözüm ara; yoksa skill-creator ile üret, olgunlaşınca paylaş. MCP'ye 1-2 gerçek iş akışı çözen araçtan fazlası eklenmez. (Kaynak: OpenAI "Do not start by wiring in every tool you use".)

10. **Prototip→üretim kapısı:** "Vibe" (hızlı/keşif) modu ile "engineering" modu bilinçli ayrılır; prototip üretime ancak spec + test + review + onay kapısından geçerek taşınır. Finans domain'inde hiçbir şey "demo güzel görünüyordu" diye üretime sızmaz. (Kaynak: Josh Hornby "put a gate at the boundary"; The New Stack "that's engineering, not vibes".)

---

## Kaynaklar (özet)

- https://simonwillison.net/2025/Oct/7/vibe-engineering/ — terimin kanonik tanımı + pratik listesi
- https://code.claude.com/docs/en/best-practices — Anthropic Claude Code best practices (güncel resmi rehber)
- https://claude.com/blog/building-verification-loops-in-claude-code-with-skills — doğrulama döngüleri
- https://claude.com/blog/steering-claude-code-skills-hooks-rules-subagents-and-more — CLAUDE.md/skills/hooks/subagents
- https://developers.openai.com/codex/learn/best-practices — OpenAI Codex best practices (güncel resmi rehber)
- https://developers.openai.com/codex/guides/agents-md — AGENTS.md rehberi
- https://developers.openai.com/codex/concepts/customization — katmanlı özelleştirme
- https://developers.openai.com/blog/run-long-horizon-tasks-with-codex — uzun ufuklu ajan + spec/plan/implement/dokümantasyon kalıbı
- https://openai.com/business/guides-and-resources/how-openai-uses-codex/ — OpenAI içi kullanım
- https://www.youtube.com/watch?v=96jN2OCOfLs — Karpathy, AI Ascent 2026 (spec/plan insanda)
- https://www.forbes.com/sites/josipamajic/2026/03/22/ai-agents-wrote-80-of-karpathys-code-junior-developers-are-paying-the-price/ — Karpathy Aralık 2025 kırılması
- https://redmonk.com/blog/2025/07/23/shawn-swyx-wang-ai-engineer/ — swyx: slop attractor / tiny teams
- https://www.latent.space/p/agent — swyx: Delegated Authority / trust
- https://www.vibeengineering.ai/p/the-vibe-engineering-manifesto — Feifan Wang Manifesto (Nisan 2025)
- https://thenewstack.io/from-vibe-coding-to-vibe-engineering-its-time-to-stop-riffing-with-ai/ — New Stack, vibe engineering pratikleri
- https://thenewstack.io/vibe-coding-spec-driven/ — New Stack, spec-driven (Tessl/Steiner)
- https://www.codewithseb.com/blog/test-driven-agentic-development-guide — test-first + tautoloji tuzağı + veriler
- https://amux.io/guides/vibe-coding-quality-gates/ — 4 ajanlı kalite kapısı + risk oranları
- https://getautonoma.com/blog/quality-gate-vibe-coding — 5 katmanlı CI kalite kapısı + agentic testing
- https://sola.security/blog/vibe-coding-security-vulnerabilities/ — güvenlik ve trust boundaries
- https://joshhornby.com/vibe-coding-vs-agentic-engineering — prototip/üretim kapısı
- https://010codingcollective.com/en/lab/vibe-coding-vs-spec-driven-development — spec = yaşayan artefakt
- https://www.braingrid.ai/blog/agentic-engineering-vs-vibe-coding — "plan + gate" çizgisi
- https://github.com/swingerman/atdd — DAE / ATDD + mutation testing + Speckit katmanları
- https://xylos.com/vibe-engineering-the-mindset-behind-any-scalable-ai-approach/ — 5 sütun
- https://pureai.com/articles/2025/09/23/karpathy-puts-context-at-the-core-of-ai-coding.aspx — context engineering
- https://www.thoughtworks.com/insights/podcasts/technology-podcasts/vibe-coding-reflections-2025-word-year — Collins yılın kelimesi