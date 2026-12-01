# Vibe Coding: From Zero to Hero — μόνιμη μνήμη του project

> Το διαβάζει κάθε agent (orchestrator και subagents) πριν από οποιαδήποτε δουλειά. Κράτα το ενημερωμένο.

## 1. Σκοπός

Web εφαρμογή εκπαίδευσης για ανθρώπους που φτιάχνουν λογισμικό με AI coding agents (Claude Code, Codex) **χωρίς να γράφουν κώδικα**.
Στόχος δεν είναι να μάθουν προγραμματισμό, αλλά να σκέφτονται σαν αρχιτέκτονες λογισμικού:
- να καταλαβαίνουν τι γίνεται,
- να παίρνουν σωστές αρχιτεκτονικές αποφάσεις,
- να δίνουν σωστές οδηγίες στον agent,
- να ελέγχουν αυτό που τους έφτιαξε ο agent.

Πρώτος χρήστης: ο ιδιοκτήτης του project. Η εφαρμογή είναι ανοιχτή για όλους.

Δύο βασικές αρχές:
- **Zero → Hero σε κάθε μάθημα** (§6.5): αρχικό τεστ κατάταξης, ανεβαίνεις με διάβασμα και ασκήσεις, πέφτεις μόνο όταν το μάθημα αλλάξει και δεν έχεις μάθει τα νέα.
- **Ζωντανό, επίκαιρο περιεχόμενο** (§10): τα μαθήματα εμπλουτίζονται συνεχώς από νέες εκδόσεις, release notes, φόρουμ και συζητήσεις, με μηνιαίο κύκλο ενημέρωσης.

## 2. Κοινό

- Άνθρωποι επιχειρήσεων που φτιάχνουν εφαρμογές με Claude Code. Ο πρώτος χρήστης δουλεύει με ERP (SoftOne), WordPress/WooCommerce, Google Apps Script.
- Παραδείγματα και σενάρια **από πραγματικές επιχειρήσεις**: τιμολόγια, πελάτες, παραγγελίες, ισοζύγια, δεδομένα εταιρειών (ΑΦΜ, ΓΕΜΗ), emails, eshop.
- Γλώσσα: **Ελληνικά**, με τους τεχνικούς όρους στα **Αγγλικά** (π.χ. «το API επιστρέφει JSON»). Κάθε όρος εξηγείται απλά την πρώτη φορά που εμφανίζεται σε ένα μάθημα.
- Χρήση κυρίως από **κινητό Android**.

## 3. Κανόνες (ισχύουν για όλους τους agents)

1. Commit και push μετά από κάθε ολοκληρωμένο βήμα του PLAN.md. Ο orchestrator κάνει τα commits, όχι οι subagents.
2. Ο χρήστης **δεν** χρησιμοποιεί Terminal. Ό,τι χρειάζεται εκτέλεση το κάνει ο agent. Ό,τι πρέπει να κάνει ο χρήστης (π.χ. σε dashboard) εξηγείται βήμα-βήμα.
3. Mobile-first σε όλα (σχεδίαση από 360px πλάτος και πάνω, κουμπιά ≥ 44px).
4. **Καμία κλήση σε AI μέσα στην εφαρμογή.** Όλο το περιεχόμενο είναι γραμμένο από πριν σε JSON.
5. Ό,τι δεν ξέρουμε σίγουρα (εκδόσεις βιβλιοθηκών, URLs CDN, τρέχουσες τιμές, όρια δωρεάν πλάνων) **ελέγχεται** στην πηγή, δεν μαντεύεται. Στο περιεχόμενο, τιμές και όρια που αλλάζουν γράφονται με ημερομηνία («τιμές Δεκεμβρίου 2026») ή γενικά («κάποια cents ανά εκατομμύριο tokens»).
6. Το περιεχόμενο ζει σε αρχεία JSON στο `content/`, **ποτέ** μέσα στον κώδικα.
7. Στο front-end μπαίνουν μόνο το Supabase URL και το **anon key**. Ποτέ το service role key, πουθενά στο repo.
8. Οι subagents επιστρέφουν **σύντομη αναφορά**: τι έκαναν, ποια αρχεία άλλαξαν, τι έμεινε ανοιχτό. Όχι ολόκληρο περιεχόμενο.
9. Τα IDs των μαθημάτων (§7) είναι **μόνιμα**. Η πρόοδος των χρηστών κρατιέται με αυτά. Μετονομασία = χαμένη πρόοδος.
10. Μετά από κάθε αλλαγή περιεχομένου τρέχει `python3 tools/validate_content.py` και πρέπει να περνάει. Αλλαγή στον κατάλογο §9 (νέο θέμα, ετικέτα) → πρώτα το §9 και τα σύνολα §9.1, μετά `python3 tools/build_catalog_from_claude_md.py`.
11. Κάθε αλλαγή σε **ήδη δημοσιευμένο** μάθημα γίνεται μέσω του κύκλου ενημέρωσης (§10): νέα `version`, εγγραφή στο `updates[]` με πηγές, ερώτηση επανάληψης. Ποτέ σιωπηλή αλλαγή (εκτός από διόρθωση τυπογραφικού).
12. **Επαλήθευση ευμετάβλητου υλικού** (απόφαση χρήστη 2026-12-02): μετά το γράψιμο κάθε ομάδας μαθημάτων που αγγίζει πράγματα που αλλάζουν (Claude Code/Codex και τα εργαλεία τους, MCP, SDKs και API παρόχων, εκδόσεις, τιμές, όρια, cloud/deployment υπηρεσίες, frameworks), τρέχει **ξεχωριστός agent επαλήθευσης**: ελέγχει τους ισχυρισμούς σε επίσημη τεκμηρίωση/release notes (WebSearch/WebFetch), διορθώνει ό,τι είναι παλιό ή αβέβαιο (ή το γράφει γενικά με ημερομηνία) και επιστρέφει λίστα «ισχυρισμός → πηγή → διόρθωση». Οι πηγές καταγράφονται στο `updates/sources.md`. Δεν χρειάζεται για σταθερές έννοιες (variables, SQL, git βασικά, REST).

## 4. Τεχνικές επιλογές

| Θέμα | Επιλογή | Γιατί |
|---|---|---|
| Front-end | Στατικό HTML/CSS/vanilla JS (ES modules), **χωρίς build step** | Απλό, δωρεάν hosting, τίποτα να σπάσει |
| Hosting | **GitHub Pages** από το branch `main`, φάκελος root | Ζητήθηκε ρητά (όχι Netlify) |
| Routing | **Hash routing**: `#/`, `#/s/03-rag`, `#/l/03-rag/chunking-strategies`, `#/search?q=...` | Το Pages δεν κάνει URL rewrites· άλλα deep links δίνουν 404 |
| Paths | **Μόνο σχετικά** (`content/catalog.json`, όχι `/content/...`) | Το site ζει κάτω από `/vibe-coding-zero-to-hero/` |
| `.nojekyll` | Υπάρχει στη ρίζα | Χωρίς αυτό το Pages (Jekyll) πετάει αρχεία που ξεκινούν με `_`, δηλαδή τα `_intro.json` |
| Εκτέλεση κώδικα | **Pyodide** από CDN, φορτώνεται **μόνο όταν ο χρήστης πατήσει «Τρέξε»** (είναι μεγάλο για mobile data) | Χωρίς εγκατάσταση |
| Λογαριασμοί/πρόοδος | **Supabase** (Auth με Google, Postgres, RLS) μέσω supabase-js από CDN | Δωρεάν πλάνο, RLS |
| Τοπική πρόοδος | `localStorage`, πάντα πρώτα. Συγχρονισμός με Supabase όταν υπάρχει σύνδεση | Δουλεύει και χωρίς λογαριασμό ή όταν η βάση είναι σε παύση |
| Θέμα | Φωτεινό/σκοτεινό, προεπιλογή από το σύστημα, επιλογή αποθηκεύεται | |
| Τοπικός έλεγχος | `python3 -m http.server 8010` (η 8000 είναι πιασμένη από άλλη εφαρμογή του Mac· config `static` στο `.claude/launch.json`) (το `fetch` JSON και τα ES modules δεν δουλεύουν από `file://`) | |

Εκδόσεις Pyodide και supabase-js: **επαληθεύονται** στο βήμα που τις υλοποιεί και γράφονται εδώ.
- Pyodide: **314.0.8** (latest stable στο GitHub releases `pyodide/pyodide`, ελέγχθηκε 2026-12-01), CDN `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/` (`pyodide.mjs`, φορτώνεται σε module Web Worker· ~13 MB την πρώτη φορά)
- supabase-js: _(συμπληρώνεται στο βήμα 4.3)_

Live URL (μετά την ενεργοποίηση): `https://thanosalex8.github.io/vibe-coding-zero-to-hero/`

## 5. Δομή φακέλων

```
/
├── index.html              # το μοναδικό app shell
├── privacy.html            # πολιτική απορρήτου (placeholder)
├── .nojekyll
├── CLAUDE.md  PLAN.md  README.md
├── assets/
│   ├── css/app.css
│   └── js/
│       ├── app.js          # εκκίνηση, router
│       ├── views/          # home.js, section.js, lesson.js, search.js
│       ├── render.js       # blocks → HTML (με escape)
│       ├── progress.js     # τοπική πρόοδος (localStorage) + ουρά συγχρονισμού
│       ├── mastery.js      # Zero→Hero: πόντοι, σκαλιά, ποινές από νέα (§6.5) — όλοι οι αριθμοί σε ένα αντικείμενο ρυθμίσεων
│       ├── sync.js         # Supabase auth + συγχρονισμός
│       ├── pyrunner.js     # Pyodide, lazy load
│       ├── search.js       # αναζήτηση στο catalog
│       └── config.js       # Supabase URL + anon key (δημόσια τιμή)
├── content/
│   ├── catalog.json        # ΜΟΝΑΔΙΚΗ πηγή για τίτλους, ετικέτες, σειρά, εκδόσεις
│   ├── updates.json        # ροή «Τι νέο» (όλες οι ενημερώσεις, νεότερη πρώτη)
│   ├── 00-reading-code/
│   │   ├── _intro.json
│   │   └── variables.json ...
│   └── 01-python/ ... 09-deployment/
├── supabase/schema.sql     # πίνακες + RLS (το τρέχει ο χρήστης στο SQL Editor)
├── updates/
│   ├── sources.md          # έμπιστες πηγές νέων ανά ενότητα
│   └── proposals/2027-01.md ...  # μηνιαίες προτάσεις αλλαγών προς έγκριση
└── tools/
    ├── validate_content.py            # έλεγχος περιεχομένου (τρέχει μετά από κάθε αλλαγή)
    ├── build_catalog_from_claude_md.py # §9 → catalog.json (merge: κρατά status/summary/version/updates)
    ├── fixtures/                      # δείγματα μαθημάτων για δοκιμές (sample-lesson, bad-lesson)
    └── pyrunner-test.html             # σελίδα δοκιμής Pyodide
```

## 6. Δομή μαθήματος (η πιο σημαντική ενότητα)

### 6.1 Ενότητα
- Ξεκινάει με **εισαγωγικό μάθημα** (`_intro.json`): τι πρόβλημα λύνει η ενότητα, πώς δένουν τα θέματα, **χάρτης** της ενότητας.
- Μετά ένα μάθημα ανά θέμα, με την προτεινόμενη σειρά (§9).
- Κάθε θέμα έχει ετικέτα σημασίας: **Απαραίτητο** (`essential`) / **Χρήσιμο** (`useful`) / **Για προχωρημένους** (`advanced`). Κριτήριο: «πόσο το χρειάζεται κάποιος που φτιάχνει εφαρμογές με AI agent χωρίς να γράφει κώδικα;». Τα Απαραίτητα γράφονται πρώτα και προτείνονται πρώτα. Τα εισαγωγικά μετράνε ως Απαραίτητα.

### 6.2 Τα τέσσερα σημεία (σε κάθε μάθημα, εισαγωγικό ή θέματος, σε κάθε επίπεδο)
1. **Τι είναι** (`whatIs`): με απλά λόγια.
2. **Πότε το χρειάζεσαι** (`whenNeeded`): η αρχιτεκτονική απόφαση. Πότε το επιλέγεις, πότε όχι, trade-offs.
3. **Τι λες στο Code** (`tellCode`): έτοιμες φράσεις/prompts για τον agent (block `prompt`, με κουμπί αντιγραφής).
4. **Τι ελέγχεις** (`check`): τι κοιτάς σε αυτό που έφτιαξε ο agent + red flags (block `redflag`).

### 6.3 Τρία επίπεδα σε ΜΙΑ σελίδα
Τα επίπεδα είναι **συνέχεια** το ένα του άλλου, όχι τρεις εκδοχές. Η σελίδα ανοίγει στο 1. Το κουμπί **«Πάμε πιο βαθιά ↓»** αποκαλύπτει το επόμενο **κάτω** από το προηγούμενο. Το επίπεδο 2 δεν ξαναλέει όσα είπε το 1· τα προεκτείνει.

| Επίπεδο | Όνομα | Υποχρεωτικό περιεχόμενο |
|---|---|---|
| 1 | Από το μηδέν | Χωρίς ορολογία ή κάθε όρος εξηγείται. `analogy` (καθημερινή αναλογία), τα 4 σημεία απλά, **1** παράδειγμα, **1** εύκολη άσκηση, quiz **2** ερωτήσεων |
| 2 | Κανονικό | Η κανονική εξήγηση των 4 σημείων, **2–3** παραδείγματα, **2–3** ασκήσεις αυξανόμενης δυσκολίας, quiz **3** ερωτήσεων |
| 3 | Αναλυτικό | Βάθος, `pitfalls` (παγίδες), `agentMistakes` (συνηθισμένα λάθη των agents), `bestPractices`, πιο σύνθετα σενάρια, **≥ 2** δύσκολες ασκήσεις, **1** `mission` (αποστολή με πραγματικό επιχειρηματικό σενάριο) |

### 6.4 Ασκήσεις: χωρίς γράψιμο κώδικα
Τύποι (`type`):
- `architecture` — «Ο πελάτης θέλει Χ, ποια αρχιτεκτονική διαλέγεις και γιατί;»
- `prompt` — «Γράψε το prompt που θα έδινες στο Code»
- `find-bug` — «Βρες το πρόβλημα σε αυτόν τον κώδικα»
- `ask-agent` — «Τι θα ρωτούσες τον agent πριν εγκρίνεις;»
- `predict` — «Τι θα τυπώσει αυτός ο κώδικας;» (κυρίως ενότητα 00)

Κάθε άσκηση έχει κουμπί **«Υπόδειξη»** και **«Δείξε λύση»** με παραδειγματική καλή απάντηση. Ο χρήστης μπορεί να γράψει τη σκέψη του σε πεδίο κειμένου (δεν αποθηκεύεται). Μετά το «Δείξε λύση» αυτοαξιολογείται: **«Το είχα / Περίπου / Όχι»** (μετράει για τους πόντους, §6.5).
Ο κώδικας εμφανίζεται **μόνο για ανάγνωση**, με εξήγηση γραμμή-γραμμή (`lineNotes`) όπου χρειάζεται, και κουμπί «Τρέξε» όταν `runnable: true` (Python μέσω Pyodide, μόνο stdlib, χωρίς δίκτυο, χωρίς `input()`).
Τα quiz εξηγούν **γιατί** η σωστή απάντηση είναι σωστή (`explanation`).

### 6.5 Πρόοδος: Zero → Hero
Κάθε μάθημα έχει δική του κλίμακα **0–100 πόντων** σε 5 σκαλιά:

| Πόντοι | Σκαλί |
|---|---|
| 0–19 | Zero |
| 20–39 | Αρχάριος |
| 40–59 | Ξέρω τα βασικά |
| 60–84 | Ικανός |
| 85–100 | Hero |

**Αρχικό τεστ κατάταξης** (πρώτη είσοδος στο μάθημα, παραλείπεται με «Ξεκινάω από το μηδέν»): 4 ερωτήσεις (`placement`), μία επιπέδου 1, δύο επιπέδου 2, μία επιπέδου 3.
- Σωστή επιπέδου 1: +10 · επιπέδου 2: +15 · επιπέδου 3: +20 → μέγιστο **60** (το τεστ μόνο του δεν σε κάνει ποτέ Hero).
- Η σελίδα ανοίγει στο επίπεδο που σου ταιριάζει (< 20 → επίπεδο 1, 20–59 → επίπεδο 2, 60 → επίπεδο 3). Τα προηγούμενα επίπεδα μένουν διπλωμένα από πάνω.

**Ανεβαίνεις** (κάθε πόντος δίνεται **μία φορά** ανά στοιχείο):
- Διάβασες ένα επίπεδο ως το τέλος: επίπεδο 1 +5, επίπεδο 2 +10, επίπεδο 3 +10.
- Σωστή απάντηση σε ερώτηση quiz: +5 (μόνο η πρώτη σωστή προσπάθεια).
- Άσκηση με αυτοαξιολόγηση: «Το είχα» +5, «Περίπου» +3, «Όχι» +1.
- Αποστολή (mission) του επιπέδου 3 ολοκληρωμένη: +15.
- Οροφή 100. **Hero (≥ 85) μόνο** αν έχεις διαβάσει το επίπεδο 3 **και** κάνει την αποστολή· αλλιώς οροφή 84.

**Πέφτεις μόνο όταν το μάθημα αλλάξει** (ρητή απόφαση του χρήστη: **καμία πτώση λόγω χρόνου**· αν δεν υπάρχουν αλλαγές, μένεις εκεί που είσαι, όσος καιρός κι αν περάσει):
- Κάθε ενημέρωση του μαθήματος (§10) που **δεν έχεις δει**: μικρή (`minor`) −5, σημαντική (`major`) −15.
- Αν υπάρχει έστω μία αδιάβαστη σημαντική ενημέρωση, οροφή 84 (δεν μένεις Hero).
- Όσο μαζεύονται αδιάβαστες ενημερώσεις, πέφτεις σιγά σιγά προς Zero (κατώτατο 0).
- Ποινές ισχύουν μόνο σε μαθήματα που έχεις ξεκινήσει.
- **Επαναφορά**: ανοίγεις το «Τι νέο» του μαθήματος, διαβάζεις τις αλλαγές και απαντάς τις ερωτήσεις επανάληψης τους (`review`) → οι ποινές φεύγουν (`seenVersion` = τρέχουσα έκδοση) και οι σωστές απαντήσεις δίνουν +5 η καθεμία.

**Πώς υπολογίζεται**: αποθηκεύονται μόνο τα «ακατέργαστα» (πόντοι τεστ, λίστα στοιχείων που έδωσαν πόντους, `seenVersion`). Το τελικό σκορ υπολογίζεται κάθε φορά στη συσκευή από αυτά + τις ενημερώσεις του catalog. Δεν τρέχει τίποτα σε server. Όλοι οι αριθμοί ζουν σε ένα αντικείμενο ρυθμίσεων στο `mastery.js` ώστε να αλλάζουν εύκολα.

**Άλλες ενδείξεις**:
- **Επίπεδο που έφτασε** (`maxLevel` 1–3) και **σκορ quiz** (καλύτερο ανά επίπεδο), όπως πριν.
- **Ολοκληρωμένο** = σκαλί «Ικανός» ή πάνω. Εμφανίζεται ως ✓ στη λίστα.
- Ανά ενότητα και συνολικά: μέσος όρος πόντων → «πόσο Hero είσαι», μαζί με μπάρα προόδου (μαθήματα ≥ Ικανός / σύνολο, μαζί με το εισαγωγικό).
- **Μάθημα της ημέρας**, με σειρά: (1) μάθημα που είχες ξεκινήσει και έχει αδιάβαστη σημαντική ενημέρωση, (2) το πρώτο μη ολοκληρωμένο Απαραίτητο (εισαγωγικά μαζί) κατά σειρά ενότητας/θέματος, (3) Χρήσιμα, (4) Για προχωρημένους.

### 6.6 Συμβόλαιο των JS modules (για να δουλεύουν agents παράλληλα)
**Κλειδιά στοιχείων που δίνουν πόντους** (`awarded`, ένα string ανά στοιχείο, μία φορά):
- `read-1`, `read-2`, `read-3` — διάβασε το επίπεδο ως το τέλος
- `q:l2-0` — σωστή (με την πρώτη) η ερώτηση quiz με δείκτη 0 του επιπέδου 2
- `ex:l2-e1=got|partial|no` — αυτοαξιολόγηση άσκησης (μετράει η πρώτη)
- `mission` — ολοκληρωμένη αποστολή
- `rv:2-0` — σωστή ερώτηση επανάληψης 0 της ενημέρωσης έκδοσης 2
- `qx:l2-0` / `rvx:2-0` — **αποτυχημένη πρώτη προσπάθεια** στην αντίστοιχη ερώτηση (ίδιο id με `q:`/`rv:`). Δεν δίνει πόντους (το mastery.js τα αγνοεί)· κρατιέται ώστε μετά από reload μια σωστή δεύτερη προσπάθεια να μην δίνει πόντους. Το τεστ κατάταξης δεν χρειάζεται (γίνεται μία φορά, αποθηκεύεται συνολικά)

**`assets/js/progress.js`** (localStorage, κλειδί `vczh.progress.v1`):
`getLessonState(id)` → `{ placementPoints: number|null, placementSkipped: bool, awarded: string[], seenVersion: number, maxLevel: 1|2|3, lastActivityAt: ISO|null }` (προεπιλογές αν δεν υπάρχει) ·
`startLesson(id, currentVersion)` (πρώτη είσοδος, ΠΡΙΝ από κάθε άλλη εγγραφή· ορίζει seenVersion ώστε ο νέος χρήστης να μην τιμωρείται για παλιές ενημερώσεις) · `recordPlacement(id, points|null)` (null = «Ξεκινάω από το μηδέν») · `award(id, key)` · `setMaxLevel(id, level)` · `markSeen(id, version)` · `recordQuiz(id, level, score, total)` · `getQuizBest(id, level)` · `getAllStates()` · `subscribe(fn)` → unsubscribe · `getOutbox()` / `clearOutbox(upToIndex)` · `exportAll()` / `importMerge(data)` (merge προς τα πάνω, §8).

**`assets/js/mastery.js`** (καθαρές συναρτήσεις, χωρίς DOM):
`MASTERY_CONFIG` (όλοι οι αριθμοί του §6.5) · `STAGES` (`[{ key: "zero", label: "Zero", min: 0 }, …]`) ·
`computeLesson(state, catalogEntry)` → `{ points, rawPoints, stage, started, completed, penalty, unseenUpdates: [{version, importance}], heroLocked: bool, suggestedLevel: 1|2|3 }` ·
`summarize(entries, getState)` → `{ avgPoints, stage, completedCount, total }` (για ενότητα ή όλη την εφαρμογή) ·
`placementScore(answers)` όπου `answers = [{ level, correct }]` → πόντοι (μέγιστο 60).

## 7. Schema περιεχομένου

### 7.1 IDs και αρχεία
- Ενότητα: `NN-slug` (π.χ. `03-rag`). Φάκελος `content/03-rag/`.
- Μάθημα: `NN-slug/topic-slug` (π.χ. `03-rag/chunking-strategies`) → αρχείο `content/03-rag/chunking-strategies.json`.
- Εισαγωγικό: `NN-slug/_intro` → `content/03-rag/_intro.json`.
- Slugs: πεζά αγγλικά με παύλες. Είναι **μόνιμα** (κανόνας 9).

### 7.2 `content/catalog.json`
Η μοναδική πηγή για τίτλους, ετικέτες, σειρά. Η αρχική, η σελίδα ενότητας, η αναζήτηση, το φίλτρο και το «Μάθημα της ημέρας» διαβάζουν **μόνο** αυτό.
```json
{
  "version": 1,
  "sections": [
    {
      "id": "03-rag",
      "order": 3,
      "title": "RAG",
      "subtitle": "Πώς απαντά ένα AI με βάση τα δικά σου έγγραφα",
      "intro": { "id": "03-rag/_intro", "title": "Τι είναι το RAG", "status": "empty" },
      "topics": [
        {
          "id": "03-rag/chunking-strategies",
          "title": "Chunking Strategies",
          "importance": "essential",
          "order": 3,
          "status": "empty",
          "summary": "",
          "keywords": [],
          "version": 1,
          "lastReviewed": "2026-12-01",
          "updates": [ { "version": 2, "importance": "major" } ]
        }
      ]
    }
  ]
}
```
`status`: `empty` (δεν υπάρχει αρχείο ακόμα, η σελίδα δείχνει «Έρχεται σύντομα») | `ready` (το αρχείο υπάρχει και περνάει τον validator).
`summary` (μία πρόταση) και `keywords` (ελληνικά + αγγλικά) συμπληρώνονται όταν γραφτεί το μάθημα· τα χρησιμοποιεί η αναζήτηση.
`version`, `lastReviewed` και η σύντομη λίστα `updates` (μόνο έκδοση + σημασία) αντιγράφονται από το αρχείο του μαθήματος, ώστε η αρχική να υπολογίζει Zero→Hero χωρίς να φορτώνει 272 αρχεία. Ο validator ελέγχει ότι συμφωνούν. Το ίδιο σχήμα (`version`, `lastReviewed`, `updates`) έχει και το `intro`.
Νέα θέματα προστίθενται στο τέλος ή ανάμεσα (με `order`)· υπάρχοντα IDs δεν αλλάζουν ποτέ.

### 7.2β `content/updates.json` (ροή «Τι νέο»)
```json
[ { "date": "2027-01-15", "lessonId": "01-python/ai-coding-assistants", "version": 2, "importance": "major",
    "summary": "Νέα λειτουργία X στο Claude Code αλλάζει το πώς δίνεις οδηγίες για Y." } ]
```
Νεότερη πρώτη. Εμφανίζεται στη σελίδα `#/news` και ως ένδειξη στην αρχική.

### 7.3 Αρχείο μαθήματος
```json
{
  "id": "03-rag/chunking-strategies",
  "kind": "topic",
  "title": "Chunking Strategies",
  "importance": "essential",
  "summary": "Πώς κόβεις τα έγγραφα σε κομμάτια ώστε το AI να βρίσκει τη σωστή πληροφορία.",
  "version": 1,
  "lastReviewed": "2026-12-01",
  "placement": [ /* 4 ερωτήσεις quiz με "level": 1, 2, 2, 3 */ ],
  "updates": [
    /* κενό στην έκδοση 1. Κάθε ενημέρωση (§10):
    { "version": 2, "date": "2027-01-15", "importance": "major",
      "summary": "...", "changes": [ /* blocks: τι άλλαξε και γιατί σε αφορά */ ],
      "sources": [ { "title": "Claude Code release notes", "url": "https://..." } ],
      "review": [ /* 1–2 ερωτήσεις quiz για την επαναφορά πόντων */ ] } */
  ],
  "levels": [
    {
      "level": 1,
      "analogy": [ /* blocks */ ],
      "whatIs": [ /* blocks */ ],
      "whenNeeded": [ /* blocks */ ],
      "tellCode": [ /* blocks */ ],
      "check": [ /* blocks */ ],
      "examples": [ { "title": "...", "blocks": [ /* blocks */ ] } ],
      "exercises": [ /* exercise */ ],
      "quiz": [ /* question */ ]
    },
    { "level": 2, "whatIs": [], "whenNeeded": [], "tellCode": [], "check": [], "examples": [], "exercises": [], "quiz": [] },
    {
      "level": 3,
      "whatIs": [], "whenNeeded": [], "tellCode": [], "check": [],
      "pitfalls": [], "agentMistakes": [], "bestPractices": [],
      "examples": [], "exercises": [], "quiz": [],
      "mission": { "title": "...", "scenario": [ /* blocks */ ], "tasks": ["..."], "solution": [ /* blocks */ ] }
    }
  ]
}
```
- Εισαγωγικό: `"kind": "intro"` και επιπλέον `"sectionMap": [ { "id": "03-rag/embeddings", "role": "μία φράση: τι ρόλο παίζει στην ενότητα" } ]` στο επίπεδο 1 (ο χάρτης της ενότητας).
- Quiz στο επίπεδο 3: προαιρετικό.

### 7.4 Blocks (το κείμενο)
Επιτρέπεται μόνο `**έντονα**` και `` `κώδικας` `` μέσα στο `text`. Ο renderer κάνει πρώτα HTML escape. Ποτέ raw HTML στο JSON.
Κάθε block μπορεί να έχει `"sinceVersion": N`: αν ο χρήστης έχει δει παλαιότερη έκδοση, το block δείχνει σήμα **«Νέο»**.
| `type` | Πεδία | Εμφάνιση |
|---|---|---|
| `p` | `text` | παράγραφος |
| `list` | `items[]`, `ordered?` | λίστα |
| `term` | `term`, `text` | ορισμός όρου |
| `tip` | `text` | πλαίσιο συμβουλής |
| `prompt` | `text`, `label?` | έτοιμο prompt για τον agent, κουμπί «Αντιγραφή» |
| `redflag` | `text` | 🚩 καμπανάκι κινδύνου |
| `tradeoff` | `pros[]`, `cons[]`, `title?` | κερδίζεις / χάνεις |
| `table` | `headers[]`, `rows[][]` | πίνακας (οριζόντιο scroll στο κινητό) |
| `code` | `lang`, `code`, `runnable?`, `lineNotes?: [{ "line": 1, "note": "..." }]`, `caption?` | μόνο ανάγνωση· «Τρέξε» αν `runnable` και `lang: "python"` |
| `diff` | `code` (unified diff) | χρωματισμένο diff |

### 7.5 Άσκηση και ερώτηση quiz
```json
{ "id": "l2-e1", "type": "architecture", "difficulty": 2,
  "question": "...", "code": { /* προαιρετικό block code */ },
  "hint": "...", "solution": [ /* blocks */ ] }
```
```json
{ "q": "...", "options": ["...", "...", "..."], "correct": 1, "explanation": "..." }
```
`difficulty`: 1 εύκολη, 2 μέτρια, 3 δύσκολη. 3–4 επιλογές ανά ερώτηση.
Στις ερωτήσεις `placement` προστίθεται `"level": 1|2|3`. Τα IDs ασκήσεων (π.χ. `l2-e1`) είναι σταθερά μέσα στο μάθημα· τα κλειδιά πόντων ορίζονται στο §6.6.

## 8. Βάση (Supabase)

Πίνακες (όλοι με `user_id` και **RLS ενεργό**):
```sql
create table public.lesson_progress (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id  text not null,
  max_level  smallint not null default 1 check (max_level between 1 and 3),
  placement_points smallint check (placement_points between 0 and 60),  -- null = δεν έκανε τεστ
  awarded    text[] not null default '{}',   -- στοιχεία που έδωσαν ήδη πόντους, π.χ. {read-1,q:l1-0,ex:l2-e1=got} (§6.6)
  seen_version integer not null default 0,   -- μέχρι ποια έκδοση του μαθήματος έχει δει
  last_activity_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

create table public.quiz_scores (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lesson_id  text not null,
  level      smallint not null check (level between 1 and 3),
  best_score smallint not null check (best_score >= 0),
  total      smallint not null check (total > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id, level)
);
```
RLS: σε κάθε πίνακα 4 policies (select/insert/update/delete) για τον ρόλο `authenticated`:
- select/delete: `using ((select auth.uid()) = user_id)`
- insert: `with check ((select auth.uid()) = user_id)`
- update: `using (...)` **και** `with check ((select auth.uid()) = user_id)` — χωρίς το `with check` κάποιος θα μπορούσε να «μεταφέρει» μια γραμμή του σε άλλον χρήστη.
- Ο ρόλος `anon` δεν έχει καμία policy → δεν βλέπει τίποτα.

Συγχρονισμός: **merge μόνο προς τα πάνω** (μέγιστο `max_level`, μέγιστο `placement_points`, ένωση του `awarded`, μέγιστο `seen_version`, πιο πρόσφατο `last_activity_at`, καλύτερο σκορ quiz). Έτσι κινητό και υπολογιστής δεν συγκρούονται ποτέ. Οι πόντοι και το σκαλί **δεν αποθηκεύονται**· υπολογίζονται (§6.5). Οι αλλαγές μπαίνουν σε ουρά (outbox) στο localStorage και στέλνονται όταν η βάση απαντήσει· αν η βάση είναι σε παύση, η εφαρμογή συνεχίζει κανονικά.

## 9. Κατάλογος (10 ενότητες)

Ετικέτες: **Α** = Απαραίτητο (`essential`), **Χ** = Χρήσιμο (`useful`), **Π** = Για προχωρημένους (`advanced`).
Μορφή γραμμής: `- Ετικέτα | slug | Τίτλος`. Η σειρά είναι η προτεινόμενη σειρά μελέτης.
Κάθε ενότητα έχει επιπλέον εισαγωγικό μάθημα (`_intro`).

### 00-reading-code — Διαβάζω κώδικα
Εισαγωγικό: «Γιατί να διαβάζεις κώδικα αφού δεν τον γράφεις»
- Α | what-is-a-program | Τι είναι ένα πρόγραμμα και πώς τρέχει
- Α | variables | Variables
- Α | data-types | Data Types
- Α | lists | Lists
- Α | dictionaries | Dictionaries
- Α | conditions | Conditions (if/else)
- Α | loops | Loops
- Α | functions | Functions
- Χ | modules-and-imports | Modules and Imports
- Α | files-and-json | Files and JSON
- Α | what-is-an-api | Τι είναι ένα API και πώς το καλείς
- Α | reading-error-messages | Πώς διαβάζω ένα error message
- Α | reading-a-diff | Πώς διαβάζω ένα diff

### 01-python — Python
Εισαγωγικό: «Τι πρέπει να ξέρεις για την Python ως αρχιτέκτονας»
- Χ | async-programming | Async Programming
- Χ | oop | OOP
- Α | error-handling | Error Handling
- Χ | clean-code | Clean Code
- Χ | type-hints | Type Hints
- Α | logging | Logging
- Α | unit-testing-pytest | Unit Testing with pytest
- Χ | integration-testing | Integration Testing
- Α | git-and-github | Git and GitHub
- Χ | uv | uv
- Χ | ruff | Ruff
- Π | mypy | mypy
- Α | ai-coding-assistants | AI Coding Assistants (Claude Code)
- Α | writing-a-good-brief | Πώς δίνω καλό brief στον agent
- Α | claude-md-and-context | CLAUDE.md και context
- Α | breaking-work-into-steps | Σπάω τη δουλειά σε βήματα
- Α | debugging-with-the-agent | Debug μαζί με τον agent
- Π | blocking-calls-in-async | Blocking Calls in Async Code
- Χ | linux-and-terminal | Linux and the Terminal

### 02-llms — LLMs
Εισαγωγικό: «Τι είναι ένα LLM και τι όχι»
- Α | tokenization | Tokenization
- Π | transformer-architecture | Transformer Architecture
- Π | self-attention | Self-Attention
- Α | context-windows | Context Windows
- Χ | temperature-top-p | Temperature and Top-p
- Α | prompt-engineering | Prompt Engineering
- Α | system-prompts | System Prompts
- Χ | few-shot-prompting | Few-shot Prompting
- Α | structured-outputs | Structured Outputs
- Χ | prompt-caching | Prompt Caching
- Π | cache-friendly-prompt-order | Cache-friendly Prompt Order
- Α | token-pricing | Token Pricing
- Χ | token-estimation | Token Estimation
- Α | hallucinations | Hallucinations
- Χ | grounding-with-ids | Grounding with IDs
- Α | model-selection | Model Selection
- Π | kv-cache | KV Cache
- Χ | chain-of-thought | Chain of Thought
- Χ | reasoning-models | Reasoning Models
- Χ | multimodal-inputs | Multimodal Inputs
- Χ | open-vs-closed-models | Open vs Closed Models
- Χ | free-llm-apis | Free LLM APIs
- Π | fine-tuning-lora | Fine-tuning with LoRA
- Π | qlora | QLoRA
- Π | quantization | Quantization
- Π | distillation | Distillation

### 03-rag — RAG
Εισαγωγικό: «Τι είναι το RAG»
- Α | data-collection-ingestion | Data Collection and Ingestion
- Α | document-parsing | Document Parsing
- Α | chunking-strategies | Chunking Strategies
- Α | embeddings | Embeddings
- Χ | cosine-similarity | Cosine Similarity
- Α | vector-databases | Vector Databases
- Χ | pgvector | pgvector
- Α | metadata-filtering | Metadata Filtering
- Χ | bm25-keyword-search | BM25 Keyword Search
- Χ | hybrid-search | Hybrid Search
- Χ | reranking | Reranking
- Π | agentic-rag | Agentic RAG
- Α | citations | Citations
- Χ | recall-at-k | Recall@k
- Π | hnsw-indexes | HNSW Indexes
- Χ | query-rewriting | Query Rewriting
- Π | hyde | HyDE
- Χ | contextual-retrieval | Contextual Retrieval
- Π | parent-child-chunking | Parent-Child Chunking
- Π | graphrag | GraphRAG
- Π | mrr-and-ndcg | MRR and nDCG

### 04-system-design — System Design
Εισαγωγικό: «Τι είναι το System Design για εφαρμογές με AI»
- Χ | load-balancing | Load Balancing
- Χ | model-routing | Model Routing
- Α | streaming-responses | Streaming Responses
- Χ | time-to-first-token | Time to First Token
- Α | token-budgets | Token Budgets
- Α | context-window-management | Context Window Management
- Α | provider-rate-limits | Provider Rate Limits
- Α | timeouts | Timeouts
- Χ | circuit-breakers | Circuit Breakers
- Χ | async-job-pipelines | Async Job Pipelines
- Χ | multi-tenant-design | Multi-tenant Design
- Α | rag-vs-fine-tuning | RAG vs Fine-tuning
- Α | cost-optimization | Cost Optimization
- Χ | cdns | CDNs
- Χ | model-fallbacks | Model Fallbacks
- Π | llm-gateways-litellm | LLM Gateways (LiteLLM)
- Π | semantic-caching | Semantic Caching
- Π | prefix-caching | Prefix Caching
- Π | load-shedding | Load Shedding
- Π | single-flight-locks | Single-flight Locks
- Χ | throughput-vs-latency | Throughput vs Latency
- Π | inference-serving-vllm | Inference Serving with vLLM
- Π | continuous-batching | Continuous Batching
- Π | pagedattention | PagedAttention
- Π | speculative-decoding | Speculative Decoding
- Χ | gpu-vs-api-cost | GPU vs API Cost
- Χ | batch-inference | Batch Inference

### 05-agents — Agents
Εισαγωγικό: «Τι είναι ένας AI agent»
- Α | tool-calling | Tool Calling
- Χ | tool-execution-workflows | Tool Execution Workflows
- Α | tool-design | Tool Design
- Α | the-agent-loop | The Agent Loop
- Χ | react-pattern | ReAct Pattern
- Α | stop-conditions | Stop Conditions
- Χ | intent-classification | Intent Classification
- Α | fallback-bad-model-output | Fallback for Bad Model Output
- Χ | web-search-tool | Web Search Tool
- Α | external-api-integration | External API Integration
- Α | mcp-servers | MCP Servers
- Χ | mcp-clients | MCP Clients
- Π | langgraph | LangGraph
- Χ | state-and-checkpoints | State and Checkpoints
- Α | human-in-the-loop | Human in the Loop
- Α | context-engineering | Context Engineering
- Χ | context-compaction | Context Compaction
- Χ | short-term-memory | Short-term Memory
- Χ | long-term-memory | Long-term Memory
- Π | memory-extraction | Memory Extraction
- Π | memory-updates-conflicts | Memory Updates and Conflicts
- Π | memory-retrieval | Memory Retrieval
- Χ | planning | Planning
- Χ | reflection | Reflection
- Χ | research-writer-split | Research/Writer Split
- Χ | orchestrator-worker | Orchestrator-Worker Pattern
- Π | multi-agent-handoffs | Multi-agent Handoffs
- Χ | parallel-steps | Parallel Steps
- Α | skip-the-llm | Skip the LLM When You Can
- Α | tool-call-validation | Tool Call Validation
- Α | mcp-vs-api-vs-tool-call | MCP vs API vs Tool Call
- Χ | agent-skills | Agent Skills
- Π | openai-agents-sdk | OpenAI Agents SDK
- Π | a2a-protocol | A2A Protocol
- Χ | harness-engineering | Harness Engineering
- Π | memory-consolidation | Memory Consolidation
- Π | async-memory-writes | Async Memory Writes
- Χ | explicit-memory | Explicit Memory ("Remember This")
- Π | time-aware-memory | Time-aware Memory
- Π | conversation-history-search | Conversation History Search
- Π | memory-cold-start | Memory Cold Start
- Χ | validate-memory-before-saving | Validate Memory Before Saving
- Π | checkpoint-pruning | Checkpoint Pruning

### 06-backend — Backend
Εισαγωγικό: «Τι είναι το backend»
- Α | rest-apis | REST APIs
- Χ | fastapi | FastAPI
- Α | http-status-codes | HTTP and Status Codes
- Χ | async-and-await | Async and Await
- Χ | streaming-sse | Streaming with SSE
- Α | sql | SQL
- Χ | database-indexing | Database Indexing
- Α | transactions-acid | Transactions and ACID
- Χ | orm-sqlalchemy | ORM with SQLAlchemy
- Α | database-migrations-alembic | Database Migrations with Alembic
- Χ | caching-redis | Caching with Redis
- Χ | authentication-jwt | Authentication with JWT
- Α | input-validation-pydantic | Input Validation with Pydantic
- Χ | rate-limiting | Rate Limiting
- Χ | idempotency-keys | Idempotency Keys
- Χ | retries-with-backoff | Retries with Backoff
- Χ | background-jobs | Background Jobs
- Α | webhooks | Webhooks
- Α | logging-and-monitoring | Logging and Monitoring
- Χ | error-tracking | Error Tracking
- Χ | oauth2 | OAuth 2.0
- Χ | rest-api-design | REST API Design
- Χ | layered-architecture | Layered Architecture
- Α | sql-vs-nosql | SQL vs NoSQL
- Χ | pagination | Pagination
- Χ | file-uploads-s3 | File Uploads to S3
- Π | websockets | WebSockets
- Π | message-queues | Message Queues
- Α | row-level-security | Row Level Security

### 07-evals — Evals
Εισαγωγικό: «Τι είναι τα evals και γιατί δεν αρκεί το "μου φαίνεται καλό"»
- Α | golden-datasets | Golden Datasets
- Α | error-analysis | Error Analysis
- Α | failure-handling | Failure Handling
- Χ | llm-as-a-judge | LLM as a Judge
- Χ | synthetic-test-data | Synthetic Test Data
- Χ | regression-evals-ci | Regression Evals in CI
- Π | multi-turn-evals | Multi-turn Evals
- Π | multi-session-evals | Multi-session Evals
- Χ | faithfulness | Faithfulness
- Χ | hallucination-detection | Hallucination Detection
- Χ | ab-testing-prompts | A/B Testing Prompts
- Χ | ab-testing-models | A/B Testing Models
- Α | tracing | Tracing
- Χ | langfuse | Langfuse
- Π | opik | Opik
- Α | cost-per-request | Cost per Request
- Χ | p95-latency | P95 Latency
- Π | judge-calibration | Judge Calibration
- Χ | repeat-runs-flaky | Repeat Runs for Flaky Results
- Π | pairwise-comparison | Pairwise Comparison
- Χ | rubric-scoring | Rubric Scoring
- Χ | answer-relevance | Answer Relevance
- Π | context-precision | Context Precision
- Χ | tool-call-accuracy | Tool Call Accuracy
- Π | trajectory-evals | Trajectory Evals
- Χ | human-labeling | Human Labeling
- Χ | prompt-drift-checks | Prompt Drift Checks
- Π | opentelemetry-llms | OpenTelemetry for LLMs
- Α | user-feedback-loops | User Feedback Loops
- Π | interleaving | Interleaving
- Π | multi-armed-bandits | Multi-armed Bandits
- Π | data-drift | Data Drift
- Χ | model-drift | Model Drift

### 08-security — Security
Εισαγωγικό: «Γιατί η ασφάλεια σε εφαρμογές με AI είναι διαφορετική»
- Α | prompt-injection | Prompt Injection
- Α | indirect-prompt-injection | Indirect Prompt Injection
- Χ | jailbreaks | Jailbreaks
- Χ | input-guardrails | Input Guardrails
- Α | output-validation | Output Validation
- Χ | content-moderation | Content Moderation
- Α | pii-redaction | PII Redaction
- Α | data-leakage | Data Leakage
- Α | data-privacy | Data Privacy
- Α | least-privilege-tools | Least-privilege Tools
- Α | authorization-for-agents | Authorization for Agents
- Α | human-approval-for-actions | Human Approval for Actions
- Χ | access-control-in-rag | Access Control in RAG
- Α | secrets-management | Secrets Management
- Χ | audit-logging | Audit Logging
- Χ | owasp-top-10-llms | OWASP Top 10 for LLMs
- Χ | fail-open-vs-fail-closed | Fail-open vs Fail-closed
- Π | memory-poisoning | Memory Poisoning
- Χ | never-trust-client-history | Never Trust Client-sent History
- Χ | api-key-rotation | API Key Rotation
- Χ | tool-sandboxing | Tool Sandboxing
- Π | data-poisoning | Data Poisoning
- Α | mcp-server-trust | MCP Server Trust
- Π | red-teaming | Red Teaming

### 09-deployment — Deployment
Εισαγωγικό: «Από τον υπολογιστή σου στον αέρα: τι είναι το deployment»
- Χ | docker | Docker
- Χ | docker-compose | Docker Compose
- Α | ci-cd-pipelines | CI/CD Pipelines
- Α | github-actions | GitHub Actions
- Π | eval-gates-ci | Eval Gates in CI
- Α | environment-configs | Environment Configs
- Χ | cloud-deployment | Cloud Deployment (AWS/GCP/Azure)
- Χ | serverless-functions | Serverless Functions
- Π | infrastructure-as-code | Infrastructure as Code
- Χ | health-checks | Health Checks
- Χ | alerts-and-dashboards | Alerts and Dashboards
- Χ | prompt-versioning | Prompt Versioning
- Α | rollbacks | Rollbacks
- Π | canary-releases | Canary Releases
- Π | blue-green-deployments | Blue/Green Deployments
- Π | rolling-deployments | Rolling Deployments
- Π | kubernetes-basics | Kubernetes Basics
- Π | autoscaling | Autoscaling
- Π | gpu-instances | GPU Instances
- Χ | ollama-local-models | Ollama for Local Models
- Χ | feature-flags | Feature Flags
- Χ | model-versioning | Model Versioning
- Π | model-registry | Model Registry
- Π | mlflow | Experiment Tracking with MLflow
- Π | airflow | Pipeline Orchestration with Airflow
- Π | container-image-scanning | Container Image Scanning
- Χ | dependency-scanning | Dependency Scanning

### 9.1 Σύνολα (μετρημένα με script από τις παραπάνω γραμμές)
| Ενότητα | Α | Χ | Π | Θέματα | + Εισαγωγικό = Μαθήματα |
|---|---|---|---|---|---|
| 00-reading-code | 12 | 1 | 0 | 13 | 14 |
| 01-python | 9 | 8 | 2 | 19 | 20 |
| 02-llms | 8 | 10 | 8 | 26 | 27 |
| 03-rag | 7 | 8 | 6 | 21 | 22 |
| 04-system-design | 7 | 11 | 9 | 27 | 28 |
| 05-agents | 12 | 18 | 13 | 43 | 44 |
| 06-backend | 10 | 17 | 2 | 29 | 30 |
| 07-evals | 6 | 16 | 11 | 33 | 34 |
| 08-security | 11 | 10 | 3 | 24 | 25 |
| 09-deployment | 4 | 11 | 12 | 27 | 28 |
| **Σύνολο** | **86** | **110** | **66** | **262** | **272** |

Έλεγχος: 86+110+66 = 262 θέματα· 262 + 10 εισαγωγικά = 272 μαθήματα.

## 10. Κύκλος ενημέρωσης περιεχομένου (μένει επίκαιρο)

Η εφαρμογή δεν καλεί AI. Τα νέα μπαίνουν από εμάς στο repo και εμφανίζονται μόλις γίνει push.

**Πηγές**: `updates/sources.md` — έμπιστες πηγές ανά ενότητα: επίσημα release notes/changelogs (Anthropic, OpenAI, Claude Code, MCP, Supabase, Python, βιβλιοθήκες), τεκμηρίωση, και φόρουμ/συζητήσεις (GitHub discussions/issues, Hacker News, Reddit) ως **σήμα**, που επιβεβαιώνεται σε επίσημη πηγή πριν γίνει περιεχόμενο.

**Μηνιαίος κύκλος** (αυτόματος, με έγκριση του χρήστη):
1. **Έρευνα**: agent ψάχνει τι άλλαξε από την προηγούμενη φορά σε κάθε ενότητα, με βάση τις πηγές και τα θέματα του καταλόγου.
2. **Πρόταση**: γράφει `updates/proposals/YYYY-MM.md`: ανά μάθημα τι αλλάζει, γιατί, σημασία (`minor`/`major`), πηγές με links· επίσης προτάσεις για **νέα θέματα** και μαθήματα που έγιναν παρωχημένα.
3. **Έγκριση**: ο χρήστης εγκρίνει/απορρίπτει ανά γραμμή (με κουμπιά).
4. **Εφαρμογή**: subagents (ένας ανά ενότητα) αλλάζουν τα μαθήματα: `version` +1, νέα εγγραφή στο `updates[]` με `changes`, `sources` και 1–2 ερωτήσεις `review`, `sinceVersion` στα νέα blocks, `lastReviewed`· ενημερώνουν `catalog.json` και `updates.json`.
5. **Έλεγχος**: validator, commit, push, σύντομο μήνυμα «τι νέο μπήκε».

**Σημασία ενημέρωσης**:
- `major`: αλλάζει **τι αποφασίζεις, τι λες στον agent ή τι ελέγχεις** (π.χ. νέα λειτουργία που αντικαθιστά πρακτική, νέο ρίσκο ασφαλείας, κάτι που σταμάτησε να ισχύει).
- `minor`: νέο παράδειγμα, διευκρίνιση, νέα έκδοση χωρίς αλλαγή στην πρακτική.
- Αν δεν υπάρχουν αλλαγές σε ένα μάθημα, **δεν** αλλάζει η έκδοσή του (άρα κανείς δεν χάνει πόντους).

**Παλιά μαθήματα**: ο validator αναφέρει όσα έχουν `lastReviewed` πάνω από 6 μήνες, για να μπουν στην επόμενη έρευνα.

**Μηχανισμός αυτοματισμού**: μηνιαία προγραμματισμένη εργασία. Ο ακριβής μηχανισμός (τοπική προγραμματισμένη εργασία στο Mac ή cloud routine) **επαληθεύεται** στο βήμα 6.3 και γράφεται εδώ.
