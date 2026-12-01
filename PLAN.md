# PLAN — Vibe Coding: From Zero to Hero

Κάθε βήμα = ένας subagent με καθαρό context (παίρνει CLAUDE.md, PLAN.md και την περιγραφή του βήματος).
Μετά από κάθε βήμα ο orchestrator: ελέγχει το αποτέλεσμα → σημειώνει ✓ εδώ → commit → push.
Κουτάκια: `[ ]` εκκρεμεί, `[x]` ολοκληρώθηκε.

## Φάση 0 — Προετοιμασία
- [x] **0.1** CLAUDE.md (σκοπός, κανόνες, τεχνικές επιλογές, schema, κατάλογος με ετικέτες και σύνολα)
- [x] **0.2** PLAN.md
- [x] **0.3** Δημόσιο GitHub repo `vibe-coding-zero-to-hero`, πρώτο commit και push
- [ ] **0.4** Έγκριση πλάνου από τον χρήστη ⏸ ΣΤΑΣΗ — αποφασίστηκαν: +4 θέματα στην 01 (brief, CLAUDE.md/context, βήματα, debug), Pages νωρίς (1.7). Εκκρεμούν αλλαγές που θα πει ο χρήστης.

## Φάση 1 — Σκελετός εφαρμογής
- [ ] **1.1** `content/catalog.json` από τον κατάλογο του CLAUDE.md §9 (όλα τα μαθήματα `status: "empty"`) + `tools/validate_content.py` (μόνο stdlib: έλεγχος schema §7, υποχρεωτικών πληθών ανά επίπεδο §6.3, συμφωνία catalog ↔ αρχεία, μοναδικά IDs, σωστό `correct` στα quiz). Ο validator τυπώνει σύνολα και επιστρέφει exit code ≠ 0 σε λάθος.
- [ ] **1.2** App shell: `index.html`, `assets/css/app.css` (mobile-first, φωτεινό/σκοτεινό), hash router, αρχική με κάρτες ενοτήτων + μπάρα προόδου, σελίδα ενότητας (εισαγωγικό πρώτα, λίστα θεμάτων με ετικέτα σημασίας, ✓, ένδειξη επιπέδου), `.claude/launch.json` για τοπικό server.
- [ ] **1.3** Lesson renderer: όλα τα blocks του §7.4 (με HTML escape), τρία επίπεδα σε μία σελίδα με «Πάμε πιο βαθιά ↓», ασκήσεις με «Υπόδειξη»/«Δείξε λύση», quiz με εξήγηση, κουμπί αντιγραφής στα prompts, «Έρχεται σύντομα» για `status: empty`. Ένα δοκιμαστικό μάθημα στο `tools/fixtures/` που χρησιμοποιεί κάθε τύπο block.
- [ ] **1.4** Τοπική πρόοδος (`progress.js`): ✓, `maxLevel`, καλύτερο σκορ quiz, outbox για μελλοντικό συγχρονισμό. Μάθημα της ημέρας, φίλτρο «Μόνο τα Απαραίτητα», αναζήτηση στο catalog (χωρίς τόνους, ς→σ, ελληνικά και αγγλικά).
- [ ] **1.5** Pyodide runner: επαλήθευση τρέχουσας έκδοσης και URL CDN (γράφεται στο CLAUDE.md §4), φόρτωμα μόνο στο πάτημα «Τρέξε», ένδειξη φόρτωσης, έξοδος/σφάλματα κάτω από τον κώδικα. `privacy.html` placeholder.
- [ ] **1.6** Έλεγχος σε mobile viewport (360px) και desktop στον browser, φωτεινό/σκοτεινό, διορθώσεις. Commit, push.
- [ ] **1.7** Ενεργοποίηση GitHub Pages (branch `main`, root) μέσω `gh api`, έλεγχος ότι φορτώνουν `catalog.json` και ένα `_intro.json` στο live URL, link στον χρήστη. (Μεταφέρθηκε νωρίτερα με απόφαση του χρήστη, ώστε να βλέπει την πρόοδο από το κινητό.)

## Φάση 2 — Περιεχόμενο ενότητας 00 (Διαβάζω κώδικα)
- [ ] **2.1** `_intro` + `what-is-a-program`, `variables`, `data-types`, `lists`, `dictionaries`, `conditions` (7)
- [ ] **2.2** `loops`, `functions`, `modules-and-imports`, `files-and-json`, `what-is-an-api`, `reading-error-messages`, `reading-a-diff` (7)
- [ ] **2.3** Έλεγχος (validator, όλα τα runnable παραδείγματα τρέχουν στο Pyodide, ανάγνωση 2 μαθημάτων στο κινητό viewport), catalog → `ready`, commit, push
- [ ] **2.4** ⏸ ΣΤΑΣΗ: ερώτηση στον χρήστη αν του αρέσουν το ύφος και η δομή. Οι διορθώσεις του γράφονται στο CLAUDE.md ως οδηγίες ύφους πριν συνεχίσει οτιδήποτε.

## Φάση 3 — Περιεχόμενο ενοτήτων 01–09
Μία ενότητα τη φορά, πρώτα το εισαγωγικό και τα Απαραίτητα. Ένας subagent ανά γραμμή (≤ 8 μαθήματα). Μετά από κάθε ενότητα: σύντομο μήνυμα προόδου.

### Ενότητα 01-python — Python
- [ ] **3.01.1** Απαραίτητα (5): `_intro`, `error-handling`, `logging`, `unit-testing-pytest`, `git-and-github`
- [ ] **3.01.2** Απαραίτητα (5): `ai-coding-assistants`, `writing-a-good-brief`, `claude-md-and-context`, `breaking-work-into-steps`, `debugging-with-the-agent`
- [ ] **3.01.3** Χρήσιμα (8): `async-programming`, `oop`, `clean-code`, `type-hints`, `integration-testing`, `uv`, `ruff`, `linux-and-terminal`
- [ ] **3.01.4** Για προχωρημένους (2): `mypy`, `blocking-calls-in-async`
- [ ] **3.01.5** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

### Ενότητα 02-llms — LLMs
- [ ] **3.02.1** Απαραίτητα (5): `_intro`, `tokenization`, `context-windows`, `prompt-engineering`, `system-prompts`
- [ ] **3.02.2** Απαραίτητα (4): `structured-outputs`, `token-pricing`, `hallucinations`, `model-selection`
- [ ] **3.02.3** Χρήσιμα (5): `temperature-top-p`, `few-shot-prompting`, `prompt-caching`, `token-estimation`, `grounding-with-ids`
- [ ] **3.02.4** Χρήσιμα (5): `chain-of-thought`, `reasoning-models`, `multimodal-inputs`, `open-vs-closed-models`, `free-llm-apis`
- [ ] **3.02.5** Για προχωρημένους (8): `transformer-architecture`, `self-attention`, `cache-friendly-prompt-order`, `kv-cache`, `fine-tuning-lora`, `qlora`, `quantization`, `distillation`
- [ ] **3.02.6** Έλεγχος ενότητας (validator, δειγματοληπτικός έλεγχος στον browser), commit, push, σύντομο μήνυμα προόδου στον χρήστη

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

## Φάση 4 — Supabase (λογαριασμοί και συγχρονισμός)
- [ ] **4.1** Οδηγίες βήμα-βήμα στον χρήστη (επαληθευμένες στην τρέχουσα τεκμηρίωση Supabase/Google): νέο Supabase project, Google OAuth client στο Google Cloud Console, ενεργοποίηση Google provider, Site URL και Redirect URLs (`https://thanosalex8.github.io/vibe-coding-zero-to-hero/` και `http://localhost:8000/`). Ο χρήστης δίνει: Project URL και anon/publishable key. ⏸ ΣΤΑΣΗ μέχρι να δοθούν.
- [ ] **4.2** `supabase/schema.sql` (πίνακες + RLS του CLAUDE.md §8). Ο χρήστης το επικολλά στο SQL Editor με οδηγίες. Επαλήθευση ότι το RLS είναι ενεργό σε κάθε πίνακα.
- [ ] **4.3** `sync.js` + `config.js`: σύνδεση/αποσύνδεση με Google, merge προς τα πάνω, outbox, ήσυχη αποτυχία όταν η βάση είναι σε παύση. Επαλήθευση έκδοσης supabase-js.
- [ ] **4.4** Έλεγχος: σύνδεση, πρόοδος σε δύο συσκευές/browsers, ανώνυμο αίτημα με anon key δεν επιστρέφει γραμμές, η εφαρμογή δουλεύει με τη βάση εκτός. Commit, push.

## Φάση 5 — Τελικός έλεγχος στο live site
- [ ] **5.1** Πλήρης έλεγχος σε Android viewport στο live URL (όλες οι ενότητες, σύνδεση, συγχρονισμός), README με το link.

## Σημειώσεις υλοποίησης (αποφάσεις του orchestrator όπου το αίτημα άφηνε περιθώριο)
1. «Ολοκληρωμένο» = ο χρήστης πάτησε «✓ Το ολοκλήρωσα»· «επίπεδο που έφτασε» = το βαθύτερο που άνοιξε (CLAUDE.md §6.5).
2. Τα εισαγωγικά μετράνε ως Απαραίτητα για το «Μάθημα της ημέρας» και το φίλτρο.
3. Η αναζήτηση ψάχνει μόνο στο catalog (τίτλος, summary, keywords), όχι στο σώμα των μαθημάτων, για να μη φορτώνονται 268 αρχεία στο κινητό.
4. Το πεδίο απάντησης στις ασκήσεις δεν αποθηκεύεται.
5. Repo-local git email = GitHub noreply (το global email του Mac είναι χαλασμένο: `you@example.com8.alexandris@gmail.com`).

Δεν έγιναν: —
