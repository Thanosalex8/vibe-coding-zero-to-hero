# PLAN — Vibe Coding: From Zero to Hero

Κάθε βήμα = ένας subagent με καθαρό context (παίρνει CLAUDE.md, PLAN.md και την περιγραφή του βήματος).
Μετά από κάθε βήμα ο orchestrator: ελέγχει το αποτέλεσμα → σημειώνει ✓ εδώ → commit → push.
Κουτάκια: `[ ]` εκκρεμεί, `[x]` ολοκληρώθηκε.

## Φάση 0 — Προετοιμασία
- [x] **0.1** CLAUDE.md (σκοπός, κανόνες, τεχνικές επιλογές, schema, κατάλογος με ετικέτες και σύνολα)
- [x] **0.2** PLAN.md
- [x] **0.3** Δημόσιο GitHub repo `vibe-coding-zero-to-hero`, πρώτο commit και push
- [ ] **0.4** Έγκριση πλάνου από τον χρήστη ⏸ ΣΤΑΣΗ — αποφασίστηκαν: +4 θέματα στην 01 (brief, CLAUDE.md/context, βήματα, debug), Pages νωρίς (1.8). Zero→Hero και κύκλος ενημέρωσης (Φάση 6) καταγράφηκαν. Εκκρεμεί τελική έγκριση.

## Φάση 1 — Σκελετός εφαρμογής
- [x] **1.1** `content/catalog.json` από τον κατάλογο του CLAUDE.md §9 (όλα `status: "empty"`, `version: 1`, `updates: []`), κενό `content/updates.json`, και `tools/validate_content.py` (μόνο stdlib): schema §7, υποχρεωτικά πλήθη ανά επίπεδο §6.3, 4 ερωτήσεις `placement` με levels 1/2/2/3, συμφωνία catalog ↔ αρχεία (και `version`/`updates`), `version` = μέγιστη έκδοση στο `updates[]`, κάθε update έχει `sources` και `review`, μοναδικά IDs, σωστό `correct`, αναφορά μαθημάτων με `lastReviewed` > 6 μήνες. Τυπώνει σύνολα, exit code ≠ 0 σε λάθος.
- [x] **1.2** App shell: `index.html`, `assets/css/app.css` (mobile-first, φωτεινό/σκοτεινό), hash router, αρχική με κάρτες ενοτήτων + μπάρα προόδου, σελίδα ενότητας (εισαγωγικό πρώτα, λίστα θεμάτων με ετικέτα σημασίας, σκαλί Zero→Hero, ✓), `.claude/launch.json` για τοπικό server.
- [x] **1.3** Lesson renderer: όλα τα blocks του §7.4 (με HTML escape, σήμα «Νέο» από `sinceVersion`), τρία επίπεδα σε μία σελίδα με «Πάμε πιο βαθιά ↓», ασκήσεις με «Υπόδειξη»/«Δείξε λύση» + αυτοαξιολόγηση «Το είχα / Περίπου / Όχι», quiz με εξήγηση, αποστολή, κουμπί αντιγραφής στα prompts, «Έρχεται σύντομα» για `status: empty`. Δοκιμαστικό μάθημα στο `tools/fixtures/` με κάθε τύπο block, `placement` και μία ενημέρωση.
- [x] **1.4** Τοπική πρόοδος (`progress.js`) + μηχανή Zero→Hero (`mastery.js`, κανόνες §6.5, όλοι οι αριθμοί σε ένα αντικείμενο ρυθμίσεων): αρχικό τεστ κατάταξης στην πρώτη είσοδο (με «Ξεκινάω από το μηδέν»), πόντοι μία φορά ανά στοιχείο, οροφές, ποινές από αδιάβαστες ενημερώσεις, επαναφορά μέσω «Τι νέο» + `review`. Μικρό σετ δοκιμών για τη μηχανή (σενάρια του §6.5 με αναμενόμενους πόντους). Outbox για μελλοντικό συγχρονισμό.
- [x] **1.5** (Σημ.: το `unseenUpdates` γεμίζει και σε μη ξεκινημένα μαθήματα — σήμα «Νέο» και κανόνας (1) του μαθήματος της ημέρας ελέγχουν και `started`.) Μάθημα της ημέρας (§6.5), φίλτρο «Μόνο τα Απαραίτητα», αναζήτηση στο catalog (χωρίς τόνους, ς→σ, ελληνικά και αγγλικά), σελίδα «Τι νέο» (`#/news`) από το `updates.json`, «πόσο Hero είσαι» ανά ενότητα και συνολικά.
- [x] **1.6** Pyodide runner: επαλήθευση τρέχουσας έκδοσης και URL CDN (γράφεται στο CLAUDE.md §4), φόρτωμα μόνο στο πάτημα «Τρέξε», ένδειξη φόρτωσης, έξοδος/σφάλματα κάτω από τον κώδικα. `privacy.html` placeholder.
- [x] **1.7** Έλεγχος σε mobile viewport (360px) και desktop στον browser, φωτεινό/σκοτεινό, ροή τεστ κατάταξης → ανέβασμα → ενημέρωση → πτώση → επαναφορά με το fixture, διορθώσεις. Commit, push.
- [x] **1.8** Ενεργοποίηση GitHub Pages (branch `main`, root) μέσω `gh api`, έλεγχος ότι φορτώνουν `catalog.json` και ένα `_intro.json` στο live URL, link στον χρήστη. (Νωρίς, με απόφαση του χρήστη, για να βλέπει την πρόοδο από το κινητό.)

## Φάση 2 — Περιεχόμενο ενότητας 00 (Διαβάζω κώδικα)
Κάθε μάθημα γράφεται με `version: 1`, `lastReviewed` = ημερομηνία γραφής, κενό `updates[]` (ισχύει και για τη Φάση 3).
- [x] **2.1** `_intro` + `what-is-a-program`, `variables`, `data-types`, `lists`, `dictionaries`, `conditions` (7)
- [x] **2.2** `loops`, `functions`, `modules-and-imports`, `files-and-json`, `what-is-an-api`, `reading-error-messages`, `reading-a-diff` (7)
- [x] **2.3** Έλεγχος (validator, όλα τα runnable παραδείγματα τρέχουν στο Pyodide, ανάγνωση 2 μαθημάτων στο κινητό viewport), catalog → `ready`, commit, push
- [x] **2.4** ⏸ ΣΤΑΣΗ: ερώτηση στον χρήστη αν του αρέσουν το ύφος και η δομή. Οι διορθώσεις του γράφονται στο CLAUDE.md ως οδηγίες ύφους πριν συνεχίσει οτιδήποτε.

## Φάση 3 — Περιεχόμενο ενοτήτων 01–09
Μία ενότητα τη φορά, πρώτα το εισαγωγικό και τα Απαραίτητα. Ένας subagent ανά γραμμή (≤ 8 μαθήματα). Μετά από κάθε ενότητα: σύντομο μήνυμα προόδου.

### Ενότητα 01-python — Python
- [x] **3.01.1** Απαραίτητα (5): `_intro`, `error-handling`, `logging`, `unit-testing-pytest`, `git-and-github`
- [x] **3.01.2** Απαραίτητα (5): `ai-coding-assistants`, `writing-a-good-brief`, `claude-md-and-context`, `breaking-work-into-steps`, `debugging-with-the-agent`
- [x] **3.01.3** Χρήσιμα (8): `async-programming`, `oop`, `clean-code`, `type-hints`, `integration-testing`, `uv`, `ruff`, `linux-and-terminal`
- [x] **3.01.4** Για προχωρημένους (2): `mypy`, `blocking-calls-in-async`
- [x] **3.01.5** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 02-llms — LLMs
- [x] **3.02.1** Απαραίτητα (5): `_intro`, `tokenization`, `context-windows`, `prompt-engineering`, `system-prompts`
- [x] **3.02.2** Απαραίτητα (4): `structured-outputs`, `token-pricing`, `hallucinations`, `model-selection`
- [x] **3.02.3** Χρήσιμα (5): `temperature-top-p`, `few-shot-prompting`, `prompt-caching`, `token-estimation`, `grounding-with-ids`
- [x] **3.02.4** Χρήσιμα (5): `chain-of-thought`, `reasoning-models`, `multimodal-inputs`, `open-vs-closed-models`, `free-llm-apis`
- [x] **3.02.5** Για προχωρημένους (8): `transformer-architecture`, `self-attention`, `cache-friendly-prompt-order`, `kv-cache`, `fine-tuning-lora`, `qlora`, `quantization`, `distillation`
- [x] **3.02.6** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 03-rag — RAG
- [ ] **3.03.1** Απαραίτητα (8): `_intro`, `data-collection-ingestion`, `document-parsing`, `chunking-strategies`, `embeddings`, `vector-databases`, `metadata-filtering`, `citations`
- [ ] **3.03.2** Χρήσιμα (8): `cosine-similarity`, `pgvector`, `bm25-keyword-search`, `hybrid-search`, `reranking`, `recall-at-k`, `query-rewriting`, `contextual-retrieval`
- [ ] **3.03.3** Για προχωρημένους (6): `agentic-rag`, `hnsw-indexes`, `hyde`, `parent-child-chunking`, `graphrag`, `mrr-and-ndcg`
- [ ] **3.03.4** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 04-system-design — System Design
- [ ] **3.04.1** Απαραίτητα (8): `_intro`, `streaming-responses`, `token-budgets`, `context-window-management`, `provider-rate-limits`, `timeouts`, `rag-vs-fine-tuning`, `cost-optimization`
- [ ] **3.04.2** Χρήσιμα (6): `load-balancing`, `model-routing`, `time-to-first-token`, `circuit-breakers`, `async-job-pipelines`, `multi-tenant-design`
- [ ] **3.04.3** Χρήσιμα (5): `cdns`, `model-fallbacks`, `throughput-vs-latency`, `gpu-vs-api-cost`, `batch-inference`
- [ ] **3.04.4** Για προχωρημένους (5): `llm-gateways-litellm`, `semantic-caching`, `prefix-caching`, `load-shedding`, `single-flight-locks`
- [ ] **3.04.5** Για προχωρημένους (4): `inference-serving-vllm`, `continuous-batching`, `pagedattention`, `speculative-decoding`
- [ ] **3.04.6** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 05-agents — Agents
- [ ] **3.05.1** Απαραίτητα (7): `_intro`, `tool-calling`, `tool-design`, `the-agent-loop`, `stop-conditions`, `fallback-bad-model-output`, `external-api-integration`
- [ ] **3.05.2** Απαραίτητα (6): `mcp-servers`, `human-in-the-loop`, `context-engineering`, `skip-the-llm`, `tool-call-validation`, `mcp-vs-api-vs-tool-call`
- [ ] **3.05.3** Χρήσιμα (6): `tool-execution-workflows`, `react-pattern`, `intent-classification`, `web-search-tool`, `mcp-clients`, `state-and-checkpoints`
- [ ] **3.05.4** Χρήσιμα (6): `context-compaction`, `short-term-memory`, `long-term-memory`, `planning`, `reflection`, `research-writer-split`
- [ ] **3.05.5** Χρήσιμα (6): `orchestrator-worker`, `parallel-steps`, `agent-skills`, `harness-engineering`, `explicit-memory`, `validate-memory-before-saving`
- [ ] **3.05.6** Για προχωρημένους (7): `langgraph`, `memory-extraction`, `memory-updates-conflicts`, `memory-retrieval`, `multi-agent-handoffs`, `openai-agents-sdk`, `a2a-protocol`
- [ ] **3.05.7** Για προχωρημένους (6): `memory-consolidation`, `async-memory-writes`, `time-aware-memory`, `conversation-history-search`, `memory-cold-start`, `checkpoint-pruning`
- [ ] **3.05.8** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 06-backend — Backend
- [ ] **3.06.1** Απαραίτητα (6): `_intro`, `rest-apis`, `http-status-codes`, `sql`, `transactions-acid`, `database-migrations-alembic`
- [ ] **3.06.2** Απαραίτητα (5): `input-validation-pydantic`, `webhooks`, `logging-and-monitoring`, `sql-vs-nosql`, `row-level-security`
- [ ] **3.06.3** Χρήσιμα (6): `fastapi`, `async-and-await`, `streaming-sse`, `database-indexing`, `orm-sqlalchemy`, `caching-redis`
- [ ] **3.06.4** Χρήσιμα (6): `authentication-jwt`, `rate-limiting`, `idempotency-keys`, `retries-with-backoff`, `background-jobs`, `error-tracking`
- [ ] **3.06.5** Χρήσιμα (5): `oauth2`, `rest-api-design`, `layered-architecture`, `pagination`, `file-uploads-s3`
- [ ] **3.06.6** Για προχωρημένους (2): `websockets`, `message-queues`
- [ ] **3.06.7** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 07-evals — Evals
- [ ] **3.07.1** Απαραίτητα (7): `_intro`, `golden-datasets`, `error-analysis`, `failure-handling`, `tracing`, `cost-per-request`, `user-feedback-loops`
- [ ] **3.07.2** Χρήσιμα (8): `llm-as-a-judge`, `synthetic-test-data`, `regression-evals-ci`, `faithfulness`, `hallucination-detection`, `ab-testing-prompts`, `ab-testing-models`, `langfuse`
- [ ] **3.07.3** Χρήσιμα (8): `p95-latency`, `repeat-runs-flaky`, `rubric-scoring`, `answer-relevance`, `tool-call-accuracy`, `human-labeling`, `prompt-drift-checks`, `model-drift`
- [ ] **3.07.4** Για προχωρημένους (6): `multi-turn-evals`, `multi-session-evals`, `opik`, `judge-calibration`, `pairwise-comparison`, `context-precision`
- [ ] **3.07.5** Για προχωρημένους (5): `trajectory-evals`, `opentelemetry-llms`, `interleaving`, `multi-armed-bandits`, `data-drift`
- [ ] **3.07.6** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 08-security — Security
- [ ] **3.08.1** Απαραίτητα (6): `_intro`, `prompt-injection`, `indirect-prompt-injection`, `output-validation`, `pii-redaction`, `data-leakage`
- [ ] **3.08.2** Απαραίτητα (6): `data-privacy`, `least-privilege-tools`, `authorization-for-agents`, `human-approval-for-actions`, `secrets-management`, `mcp-server-trust`
- [ ] **3.08.3** Χρήσιμα (5): `jailbreaks`, `input-guardrails`, `content-moderation`, `access-control-in-rag`, `audit-logging`
- [ ] **3.08.4** Χρήσιμα (5): `owasp-top-10-llms`, `fail-open-vs-fail-closed`, `never-trust-client-history`, `api-key-rotation`, `tool-sandboxing`
- [ ] **3.08.5** Για προχωρημένους (3): `memory-poisoning`, `data-poisoning`, `red-teaming`
- [ ] **3.08.6** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 09-deployment — Deployment
- [ ] **3.09.1** Απαραίτητα (5): `_intro`, `ci-cd-pipelines`, `github-actions`, `environment-configs`, `rollbacks`
- [ ] **3.09.2** Χρήσιμα (6): `docker`, `docker-compose`, `cloud-deployment`, `serverless-functions`, `health-checks`, `alerts-and-dashboards`
- [ ] **3.09.3** Χρήσιμα (5): `prompt-versioning`, `ollama-local-models`, `feature-flags`, `model-versioning`, `dependency-scanning`
- [ ] **3.09.4** Για προχωρημένους (6): `eval-gates-ci`, `infrastructure-as-code`, `canary-releases`, `blue-green-deployments`, `rolling-deployments`, `kubernetes-basics`
- [ ] **3.09.5** Για προχωρημένους (6): `autoscaling`, `gpu-instances`, `model-registry`, `mlflow`, `airflow`, `container-image-scanning`
- [ ] **3.09.6** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

## Φάση 3β — Νέες ενότητες 10–12 και επεκτάσεις (προστέθηκε 2026-12-02)
Προέκυψε από λίστα θεμάτων που προτείνει ένα reel για vibe coding. Προστέθηκαν **233 θέματα** (σύνολο 495 θέματα, 508 μαθήματα) στον κατάλογο CLAUDE.md §9: νέες ενότητες `10-web-security`, `11-reliability-ops`, `12-frontend-product` και επεκτάσεις στις `01-python`, `04-system-design`, `06-backend` (στο τέλος κάθε ενότητας, οι θέσεις μπορούν να αλλάξουν χωρίς να πειραχτούν τα IDs).
Σειρά γραφής: πρώτα τα Απαραίτητα (Α) ανά ενότητα, μετά τα Χρήσιμα, τελευταία τα Για προχωρημένους. Ισχύουν οι κανόνες 10–15 (validator, επαλήθευση ευμετάβλητου υλικού, αρκτικόλεξα, εικόνα).
- [x] **3β.0** Κατάλογος §9, σύνολα §9.1, `tools/build_catalog_from_claude_md.py`, `catalog.json`, README
- [ ] **3β.1** Ενότητα 10 Web Security: `_intro` + 15 Απαραίτητα (SQL injection, XSS, CSRF, CORS, IDOR, …)
- [ ] **3β.2** Ενότητα 12 Frontend και προϊόν: `_intro` + 12 Απαραίτητα (mobile, πληρωμές, VAT, email, cookie consent, GDPR requests, …)
- [ ] **3β.3** Επεκτάσεις Απαραίτητων: `01-python` (6), `06-backend` (15), ενότητα 11 (`_intro` + 9)
- [ ] **3β.4** Χρήσιμα των 10, 11, 12 και των επεκτάσεων 01/04/06 (ανά 5–6 μαθήματα)
- [ ] **3β.5** Για προχωρημένους (21 θέματα σε επεκτάσεις και νέες ενότητες)
- [ ] **3β.6** Ενημέρωση `_intro` της `01-python` (νέο `sectionMap` για τα 39 νέα θέματα, μέσω κύκλου §10, κανόνας 11) και αντίστοιχα των `04`/`06` όταν γραφτούν
- [ ] **3β.7** Έλεγχος (validator, δειγματοληπτικός έλεγχος στον browser), commit, push

## Φάση 4 — Supabase: login, πρόοδος, ερωτήσεις χρηστών (επανεισήχθη 2026-12-02)
Η αρχική κατάργηση της ίδιας μέρας ακυρώθηκε από τον χρήστη. Αποφάσεις στο CLAUDE.md §8, αναλυτικό σχέδιο στο `HANDOFF-supabase.md`.
- [x] **4.1** Συζήτηση: login = email magic link· ερωτήσεις μόνο με login· απαντήσεις σε βάση + JSON στο repo
- [x] **4.2** Ενημέρωση CLAUDE.md (§1, §3.7, §4, §5, §6.5, §8)
- [ ] **4.3** Supabase project (βήμα-βήμα για τον χρήστη), SQL schema, RLS policies, δοκιμή: ο anon/άλλος χρήστης δεν διαβάζει pending ξένων ούτε σβήνει. Επαλήθευση ορίων δωρεάν πλάνου.
- [ ] **4.4** `assets/js/db.js` (Supabase client, anon key), χωρίς να σπάσουν `progress.js` και `node --test`
- [ ] **4.5** Login (Google) και συγχώνευση προόδου
- [ ] **4.6** Ερωτήσεις: επιλογή κειμένου (και κουμπί ανά block στο κινητό), φόρμα, λίστα κάτω από το μάθημα, highlight
- [ ] **4.7** Εργαλείο ιδιοκτήτη στο `tools/`: διάβασμα νέων ερωτήσεων, γράψιμο απάντησης, εξαγωγή σε `content/qa/`
- [ ] **4.8** Έλεγχος σε 360px, ενημέρωση `privacy.html` και README, validator, stamp_assets, commit+push ανά βήμα

## Φάση 5 — Τελικός έλεγχος στο live site
- [ ] **5.1** Πλήρης έλεγχος σε Android viewport στο live URL (όλες οι ενότητες, , README με το link.

## Φάση 6 — Κύκλος ενημέρωσης περιεχομένου (CLAUDE.md §10)
- [ ] **6.1** `updates/sources.md`: έμπιστες πηγές ανά ενότητα (επίσημα changelogs/release notes, τεκμηρίωση, φόρουμ ως σήμα). Κάθε URL ελέγχεται ότι υπάρχει.
- [ ] **6.2** Οδηγίες του κύκλου σε `updates/README.md` (έρευνα → πρόταση → έγκριση → εφαρμογή → έλεγχος) και πρότυπο αρχείου πρότασης. Δοκιμαστικός κύκλος σε μία ενότητα (π.χ. 01) από άκρη σε άκρη, με έγκριση του χρήστη.
- [ ] **6.3** Επαλήθευση και ρύθμιση του μηνιαίου αυτοματισμού (τοπική προγραμματισμένη εργασία ή cloud routine: τι χρειάζεται, πότε τρέχει, τι γίνεται αν το Mac είναι κλειστό). Καταγραφή στο CLAUDE.md §10. ⏸ Έγκριση του χρήστη πριν ενεργοποιηθεί.

## Σημειώσεις υλοποίησης (αποφάσεις του orchestrator όπου το αίτημα άφηνε περιθώριο)
1. «Ολοκληρωμένο» = σκαλί «Ικανός» ή πάνω· «επίπεδο που έφτασε» = το βαθύτερο που άνοιξε (CLAUDE.md §6.5).
2. Τα εισαγωγικά μετράνε ως Απαραίτητα για το «Μάθημα της ημέρας» και το φίλτρο.
3. Η αναζήτηση ψάχνει μόνο στο catalog (τίτλος, summary, keywords), όχι στο σώμα των μαθημάτων, για να μη φορτώνονται 268 αρχεία στο κινητό.
4. Το πεδίο απάντησης στις ασκήσεις δεν αποθηκεύεται.
5. Repo-local git email = GitHub noreply (το global email του Mac είναι χαλασμένο: `you@example.com8.alexandris@gmail.com`).

6. Zero→Hero: πτώση **μόνο** από αδιάβαστες ενημερώσεις του μαθήματος, όχι από χρόνο (απόφαση χρήστη). Αριθμοί πόντων/ποινών είναι πρώτη πρόταση και ρυθμίζονται σε ένα σημείο (`mastery.js`).
7. Πόντοι/σκαλί δεν αποθηκεύονται· υπολογίζονται από τα ακατέργαστα στοιχεία, ώστε ο συγχρονισμός να μη συγκρούεται.

8. Προσωρινή διαδρομή `#/fixture` (μόνο σε localhost) για δοκιμή του renderer: `assets/js/app.js` μετά το `ROUTES` και `renderFixture` στο `lesson.js`.

Απόφαση χρήστη: η αποτυχημένη πρώτη προσπάθεια σε quiz/review αποθηκεύεται (`qx:`/`rvx:` στο `awarded`, χωρίς πόντους, §6.6), ώστε μετά από reload σωστή δεύτερη να μην δίνει πόντους.

9. Κανόνας 12 (CLAUDE.md §3): ξεχωριστός agent επαλήθευσης ευμετάβλητου υλικού μετά από κάθε ομάδα μαθημάτων που αγγίζει εργαλεία/εκδόσεις/τιμές. Στις ενότητες 01, 04, 05, 06, 07, 08, 09 μπαίνει ως επιπλέον βήμα πριν από τον «Έλεγχο ενότητας».

Δεν έγιναν: —

## Αλλαγή πορείας 2026-12-02 (απόφαση χρήστη)
- Καταργήθηκαν: τεστ κατάταξης, πόντοι, σκαλιά Zero→Hero, ποινές από ενημερώσεις, `mastery.js`, Supabase (φάση 4). Οι σημειώσεις 1, 6, 7 και η απόφαση για `qx:`/`rvx:` παραπάνω **δεν ισχύουν πια**.
- Η πρόοδος είναι μόνο ✓ «διαβάστηκε» (τέλος επιπέδου 1) στο `localStorage`. Η αρίθμηση μαθημάτων ανά ενότητα ξεκινά από το 1 με το εισαγωγικό ως Μάθημα 1· οι ενότητες εμφανίζονται ως 1–10.
- Αφαιρέθηκε το `placement` από τα 61 υπάρχοντα μαθήματα και από τον validator. Νέα μαθήματα δεν το γράφουν.
