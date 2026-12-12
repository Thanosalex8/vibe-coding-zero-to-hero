
## Πηγές που χρησιμοποιήθηκαν στην επαλήθευση (έλεγχος 2026-12-02)

Μαθήματα 01-python: `ai-coding-assistants`, `claude-md-and-context`, `breaking-work-into-steps`, `git-and-github` (τα `writing-a-good-brief` και `debugging-with-the-agent` δεν περιέχουν ισχυρισμούς για εργαλεία).

| Τίτλος | URL | Έλεγχος | Μαθήματα |
|---|---|---|---|
| Claude Code: How Claude remembers your project (CLAUDE.md, auto memory) | https://code.claude.com/docs/en/memory | 2026-12-02 | claude-md-and-context, ai-coding-assistants |
| Claude Code: Permission modes (default, acceptEdits, plan, auto, Shift+Tab) | https://code.claude.com/docs/en/permission-modes | 2026-12-02 | ai-coding-assistants |
| Claude Code: Overview | https://code.claude.com/docs/en/overview | 2026-12-02 | ai-coding-assistants |
| Claude Code: Best practices (/clear, /compact, auto-compaction, /rewind) | https://code.claude.com/docs/en/best-practices | 2026-12-02 | claude-md-and-context |
| Claude Code: Checkpointing (/rewind, όρια, όχι υποκατάστατο του Git) | https://code.claude.com/docs/en/checkpointing | 2026-12-02 | breaking-work-into-steps |
| GitHub Docs: About protected branches | https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches | 2026-12-02 | git-and-github |
| GitHub Docs: About push protection | https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection | 2026-12-02 | git-and-github |
| GitHub Docs: Understanding GitHub Actions | https://docs.github.com/en/actions/about-github-actions/understanding-github-actions | 2026-12-02 | git-and-github |

### Έλεγχος 2026-12-02: uv, ruff, mypy, type-hints, integration-testing, async-programming, blocking-calls-in-async, unit-testing-pytest, logging, linux-and-terminal

| Τίτλος | URL | Έλεγχος | Μαθήματα |
|---|---|---|---|
| Claude Code: Automate actions with hooks (PostToolUse, matcher Edit\|Write) | https://code.claude.com/docs/en/hooks-guide | 2026-12-02 | ruff |
| uv: Locking and syncing (uv run/sync/lock, --locked) | https://docs.astral.sh/uv/concepts/projects/sync/ | 2026-12-02 | uv |
| uv: Project layout (uv.lock στο version control, .venv εκτός) | https://docs.astral.sh/uv/concepts/projects/layout/ | 2026-12-02 | uv |
| Ruff: Configuring Ruff ([tool.ruff], check, format, --check, --fix) | https://docs.astral.sh/ruff/configuration/ | 2026-12-02 | ruff |
| mypy: The mypy configuration file ([tool.mypy], strict, overrides) | https://mypy.readthedocs.io/en/stable/config_file.html | 2026-12-02 | mypy |
| pytest: How to use fixtures | https://docs.pytest.org/en/stable/how-to/fixtures.html | 2026-12-02 | unit-testing-pytest, integration-testing |
| Python docs: Developing with asyncio (debug mode, blocking code) | https://docs.python.org/3/library/asyncio-dev.html | 2026-12-02 | async-programming, blocking-calls-in-async |
| Python docs: logging | https://docs.python.org/3/library/logging.html | 2026-12-02 | logging |

### Έλεγχος 02-llms (2026-12-02)

Το περιεχόμενο της ενότητας είναι γενικό (χωρίς ονόματα μοντέλων, τιμές ή όρια ως τρέχουσα κατάσταση). Ελέγχθηκαν οι γενικοί ισχυρισμοί. Δεν επαληθεύτηκαν: δωρεάν πλάνο/χρήση δεδομένων της Google (το όριο χρήσης του εργαλείου εξαντλήθηκε), όροι OpenAI για χρήση εξόδων.

| Τίτλος | URL | Έλεγχος | Μαθήματα |
|---|---|---|---|
| Claude API: Pricing (έξοδος ακριβότερη από είσοδο, caching με εγγραφή/ανάγνωση, Batch API έκπτωση, χωρίς δωρεάν πλάνο) | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-02 | token-pricing, prompt-caching, free-llm-apis, transformer-architecture |
| Claude API: Prompt caching (ακριβές prefix, ελάχιστο μέγεθος, διάρκεια ζωής) | https://platform.claude.com/docs/en/build-with-claude/prompt-caching | 2026-12-02 | prompt-caching, cache-friendly-prompt-order |
| Claude API: Extended thinking (tokens σκέψης μέσα στα χρεωμένα output tokens, περιλήψεις σκέψης) | https://platform.claude.com/docs/en/build-with-claude/extended-thinking | 2026-12-02 | reasoning-models |
| Claude API: Vision (οι εικόνες χρεώνονται ως tokens εισόδου) | https://platform.claude.com/docs/en/build-with-claude/vision | 2026-12-02 | multimodal-inputs |
| OpenAI: Reasoning models (reasoning tokens χρεώνονται ως έξοδος και πιάνουν χώρο στο context) | https://developers.openai.com/api/docs/guides/reasoning | 2026-12-02 | reasoning-models |
| Anthropic Commercial Terms (απαγόρευση χρήσης για εκπαίδευση ανταγωνιστικών μοντέλων) | https://www.anthropic.com/legal/commercial-terms | 2026-12-02 | distillation |
| LoRA: Low-Rank Adaptation of Large Language Models (Hu et al., 2021) | https://arxiv.org/abs/2106.09685 | 2026-12-02 | fine-tuning-lora |
| QLoRA: Efficient Finetuning of Quantized LLMs (Dettmers et al., 2023) | https://arxiv.org/abs/2305.14314 | 2026-12-02 | qlora |
| Distilling the Knowledge in a Neural Network (Hinton et al., 2015) | https://arxiv.org/abs/1503.02531 | 2026-12-02 | distillation |
| We Have a Package for You! (package hallucinations, 2024) | https://arxiv.org/abs/2406.10279 | 2026-12-02 | hallucinations |

### Έλεγχος 10-web-security (2026-12-12)

Επίπεδο 1 των: password-hashing, https-tls, cookie-flags, password-reset-flows, brute-force-protection, supply-chain-attacks, hallucinated-dependencies, owasp-top-10.

| Τίτλος | URL | Έλεγχος | Μαθήματα |
|---|---|---|---|
| OWASP Top 10:2025 (τρέχουσα έκδοση, ονόματα A01–A10) | https://top10.owasp.org/2025 | 2026-12-12 | owasp-top-10, supply-chain-attacks |
| OWASP Password Storage Cheat Sheet (Argon2id → scrypt → bcrypt για παλιά συστήματα, PBKDF2 για FIPS) | https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html | 2026-12-12 | password-hashing |
| OWASP Forgot Password Cheat Sheet (ίδιο μήνυμα, CSPRNG token, μίας χρήσης, λήξη, rate limit, ακύρωση sessions) | https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html | 2026-12-12 | password-reset-flows, brute-force-protection |
| MDN: Set-Cookie (SameSite Lax/Strict/None, None απαιτεί Secure, Secure δεκτό σε localhost) | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie | 2026-12-12 | cookie-flags |
| We Have a Package for You! (USENIX Security 2025, package hallucinations) | https://www.usenix.org/conference/usenixsecurity25/presentation/spracklen | 2026-12-12 | hallucinated-dependencies, supply-chain-attacks |
