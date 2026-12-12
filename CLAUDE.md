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

Τρεις βασικές αρχές:
- **Όλα ξεκινούν από το μηδέν** (απόφαση 2026-12-02): κάθε μάθημα ξεκινά από το επίπεδο 1 και ο χρήστης βαθαίνει όταν θέλει. Δεν υπάρχει τεστ κατάταξης, πόντοι ή σκαλιά.
- **Ερωτήσεις και λογαριασμοί με Supabase** (απόφαση 2026-12-02, αντιστρέφει την πρώτη απόφαση της ίδιας μέρας «χωρίς λογαριασμούς/server»): ο αναγνώστης συνδέεται (Google), επιλέγει απόσπασμα σε μάθημα και ρωτά· ο ιδιοκτήτης απαντά από το Claude Code. Η εφαρμογή μένει στατική, το περιεχόμενο μαθημάτων μένει σε JSON. Αναλυτικά §8.
- **Ζωντανό, επίκαιρο περιεχόμενο** (§10): τα μαθήματα εμπλουτίζονται συνεχώς από νέες εκδόσεις, release notes, φόρουμ και συζητήσεις, με μηνιαίο κύκλο ενημέρωσης.

## 2. Κοινό

- Άνθρωποι επιχειρήσεων που φτιάχνουν εφαρμογές με Claude Code. Ο πρώτος χρήστης δουλεύει με ERP (SoftOne), WordPress/WooCommerce, Google Apps Script.
- Παραδείγματα και σενάρια **από πραγματικές επιχειρήσεις**: τιμολόγια, πελάτες, παραγγελίες, ισοζύγια, δεδομένα εταιρειών (ΑΦΜ, ΓΕΜΗ), emails, eshop.
- Γλώσσα: **Ελληνικά**, με τους τεχνικούς όρους στα **Αγγλικά** (π.χ. «το API επιστρέφει JSON»). Κάθε όρος εξηγείται απλά την πρώτη φορά που εμφανίζεται σε ένα μάθημα.
- Χρήση κυρίως από **κινητό Android**.

## 3. Κανόνες (ισχύουν για όλους τους agents)

1. Commit και push μετά από κάθε ολοκληρωμένη αλλαγή (βήμα του PLAN.md ή αίτημα του χρήστη, ακόμα και μικρό), **χωρίς να ρωτάς πρώτα** (απόφαση χρήστη 2026-12-02): ο χρήστης βλέπει το live site μετά από κάθε αλλαγή και θέλει δυνατότητα rollback με `git revert`. Το να ρωτάς κάθε φορά κοστίζει περισσότερο από ένα πιθανό rollback. Μικρά, ξεχωριστά commits με καθαρό μήνυμα. Ο orchestrator κάνει τα commits, όχι οι subagents. **Συνεργάτης** (απόφαση 2026-12-03): δουλεύει μόνο σε δικό του branch και ανοίγει pull request· ο ιδιοκτήτης κάνει το merge στο `main`. Ένα μάθημα = ένας συγγραφέας· οι ενότητες μοιράζονται. Μετά από κάθε merge ξαναχτίζεται το `catalog.json` (`tools/sync_catalog.py`) και τρέχει ο validator. Λεπτομέρειες στο `HANDOFF-content.md` §9.
2. Ο χρήστης **δεν** χρησιμοποιεί Terminal. Ό,τι χρειάζεται εκτέλεση το κάνει ο agent. Ό,τι πρέπει να κάνει ο χρήστης (π.χ. σε dashboard) εξηγείται βήμα-βήμα.
3. Mobile-first σε όλα (σχεδίαση από 360px πλάτος και πάνω, κουμπιά ≥ 44px).
4. **Καμία κλήση σε AI μέσα στην εφαρμογή.** Όλο το περιεχόμενο είναι γραμμένο από πριν σε JSON.
5. Ό,τι δεν ξέρουμε σίγουρα (εκδόσεις βιβλιοθηκών, URLs CDN, τρέχουσες τιμές, όρια δωρεάν πλάνων) **ελέγχεται** στην πηγή, δεν μαντεύεται. Στο περιεχόμενο, τιμές και όρια που αλλάζουν γράφονται με ημερομηνία («τιμές Δεκεμβρίου 2026») ή γενικά («κάποια cents ανά εκατομμύριο tokens»).
6. Το περιεχόμενο ζει σε αρχεία JSON στο `content/`, **ποτέ** μέσα στον κώδικα.
7. Δεν υπάρχουν μυστικά στο repo. Το front-end έχει **μόνο** το Supabase Project URL και το δημόσιο key (`publishable`, `sb_publishable_…`· παλιά ονομασία `anon`, legacy, ελέγχθηκε 2026-12-12), που είναι σχεδιασμένα να είναι δημόσια· η προστασία των δεδομένων είναι τα RLS policies (§8). Το μυστικό key (`secret`, `sb_secret_…`· παλιά ονομασία `service_role`) **ποτέ** στο repo ή στο chat· μένει μόνο τοπικά στον Mac του ιδιοκτήτη (env var ή αρχείο εκτός repo, στο `.gitignore`).
8. Οι subagents επιστρέφουν **σύντομη αναφορά**: τι έκαναν, ποια αρχεία άλλαξαν, τι έμεινε ανοιχτό. Όχι ολόκληρο περιεχόμενο.
9. Τα IDs των μαθημάτων (§7) είναι **μόνιμα**. Η πρόοδος των χρηστών κρατιέται με αυτά. Μετονομασία = χαμένη πρόοδος.
10. Μετά από κάθε αλλαγή περιεχομένου τρέχει `python3 tools/validate_content.py` και πρέπει να περνάει. Αλλαγή στον κατάλογο §9 (νέο θέμα, ετικέτα) → πρώτα το §9 και τα σύνολα §9.1, μετά `python3 tools/build_catalog_from_claude_md.py`.
11. Κάθε αλλαγή σε **ήδη δημοσιευμένο** μάθημα γίνεται μέσω του κύκλου ενημέρωσης (§10): νέα `version`, εγγραφή στο `updates[]` με πηγές, ερώτηση επανάληψης. Ποτέ σιωπηλή αλλαγή (εκτός από διόρθωση τυπογραφικού).
12. **Επαλήθευση ευμετάβλητου υλικού** (απόφαση χρήστη 2026-12-02): μετά το γράψιμο κάθε ομάδας μαθημάτων που αγγίζει πράγματα που αλλάζουν (Claude Code/Codex και τα εργαλεία τους, MCP, SDKs και API παρόχων, εκδόσεις, τιμές, όρια, cloud/deployment υπηρεσίες, frameworks), τρέχει **ξεχωριστός agent επαλήθευσης**: ελέγχει τους ισχυρισμούς σε επίσημη τεκμηρίωση/release notes (WebSearch/WebFetch), διορθώνει ό,τι είναι παλιό ή αβέβαιο (ή το γράφει γενικά με ημερομηνία) και επιστρέφει λίστα «ισχυρισμός → πηγή → διόρθωση». Οι πηγές καταγράφονται στο `updates/sources.md`. Δεν χρειάζεται για σταθερές έννοιες (variables, SQL, git βασικά, REST).
13. **Cache-busting**: πριν από κάθε commit που αγγίζει `assets/` ή `index.html` τρέχει `python3 tools/stamp_assets.py` (βάζει `?v=<hash>` στα CSS/JS και στα imports). Χωρίς αυτό ο browser μπορεί να κρατά παλιά modules (το Pages στέλνει `max-age=600` και το Shift+R δεν ξαναελέγχει πάντα τα imports) και ο χρήστης βλέπει παλιά έκδοση. Το περιεχόμενο JSON δεν το χρειάζεται (φορτώνεται με `cache: 'no-cache'`).
14. **Αρκτικόλεξα και αγγλικοί όροι** (απόφαση χρήστη 2026-12-02): στην πρώτη εμφάνιση σε κάθε μάθημα, κάθε αρκτικόλεξο (API, OOP, JSON…) γράφεται με την αγγλική του ανάπτυξη και ελληνική απόδοση, και κάθε αγγλικός όρος με ελληνική μετάφραση σε παρένθεση, π.χ. «class (κλάση, καλούπι)». Όχι σε κάθε σημείο, μόνο την πρώτη φορά. Μετά το γράψιμο τρέχουν `python3 tools/expand_acronyms.py` και `python3 tools/translate_terms.py` (με `--write` για εφαρμογή· πρόσθεσε νέους όρους στα λεξικά τους).
15. **Εικόνα και ζωή** (απόφαση χρήστη 2026-12-02): όπου βοηθά, τα μαθήματα έχουν διαγράμματα (`flow`) ή διαλόγους (`chat`) με emoji, κυρίως στην αναλογία του επιπέδου 1. Όχι εικόνες-αρχεία: μένουν στο JSON και δουλεύουν σε κάθε συσκευή.
16. **Χρήση του todo.md** (απόφαση χρήστη 2026-12-10): Σε κάθε συνεδρία διάβασε το todo.md και στο τέλος ενημέρωσέ το με ό,τι ολοκληρώθηκε και με ό,τι νέο προέκυψε.

## 4. Τεχνικές επιλογές

| Θέμα | Επιλογή | Γιατί |
|---|---|---|
| Front-end | Στατικό HTML/CSS/vanilla JS (ES modules), **χωρίς build step** | Απλό, δωρεάν hosting, τίποτα να σπάσει |
| Hosting | **GitHub Pages** από το branch `main`, φάκελος root | Ζητήθηκε ρητά (όχι Netlify) |
| Routing | **Hash routing**: `#/`, `#/s/03-rag`, `#/l/03-rag/chunking-strategies`, `#/search?q=...` | Το Pages δεν κάνει URL rewrites· άλλα deep links δίνουν 404 |
| Paths | **Μόνο σχετικά** (`content/catalog.json`, όχι `/content/...`) | Το site ζει κάτω από `/vibe-coding-zero-to-hero/` |
| `.nojekyll` | Υπάρχει στη ρίζα | Χωρίς αυτό το Pages (Jekyll) πετάει αρχεία που ξεκινούν με `_`, δηλαδή τα `_intro.json` |
| Εκτέλεση κώδικα | **Pyodide** από CDN, φορτώνεται **μόνο όταν ο χρήστης πατήσει «Τρέξε»** (είναι μεγάλο για mobile data) | Χωρίς εγκατάσταση |
| Πρόοδος | Μόνο ✓ «διαβάστηκε» ανά μάθημα. Χωρίς login: `localStorage` της συσκευής (κλειδί `vczh.progress.v2`). Με login: πίνακας `progress` στο Supabase, με συγχώνευση της τοπικής προόδου στο πρώτο login (§6.5, §8) | Δουλεύει χωρίς λογαριασμό, συγχρονίζεται με λογαριασμό |
| Backend | **Supabase** (Postgres + Auth), δωρεάν πλάνο· το front-end μιλά μόνο με anon key + RLS (απόφαση 2026-12-02). Τα τρέχοντα όρια **επαληθεύονται** στην επίσημη τεκμηρίωση πριν γραφτούν εδώ | Σωστή βάση για ερωτήσεις/λογαριασμούς χωρίς δικό μας server |
| Cookies/storage | Το Supabase Auth κρατά το session στο `localStorage`· δεν χρησιμοποιούμε cookies | Δεν χρειάζεται banner συγκατάθεσης |
| Θέμα | Φωτεινό/σκοτεινό, προεπιλογή από το σύστημα, επιλογή αποθηκεύεται | |
| Τοπικός έλεγχος | `python3 -m http.server 8010` (η 8000 είναι πιασμένη από άλλη εφαρμογή του Mac· config `static` στο `.claude/launch.json`) (το `fetch` JSON και τα ES modules δεν δουλεύουν από `file://`) | |

Η έκδοση του Pyodide **επαληθεύεται** στο βήμα που την υλοποιεί και γράφεται εδώ.
- Pyodide: **314.0.8** (latest stable στο GitHub releases `pyodide/pyodide`, ελέγχθηκε 2026-12-01), CDN `https://cdn.jsdelivr.net/pyodide/v314.0.8/full/` (`pyodide.mjs`, φορτώνεται σε module Web Worker· ~13 MB την πρώτη φορά)

Live URL (μετά την ενεργοποίηση): `https://thanosalex8.github.io/vibe-coding-zero-to-hero/`

## 5. Δομή φακέλων

```
/
├── index.html              # το μοναδικό app shell
├── privacy.html            # πολιτική απορρήτου (placeholder)
├── .nojekyll
├── CLAUDE.md  PLAN.md  README.md
├── todo.md                 # εκκρεμότητες κατά προτεραιότητα (κανόνας 16. Χρήση του todo.md)
├── assets/
│   ├── css/app.css
│   └── js/
│       ├── app.js          # εκκίνηση, router
│       ├── views/          # home.js, section.js, lesson.js, search.js
│       ├── render.js       # blocks → HTML (με escape)
│       ├── progress.js     # ✓ «διαβάστηκε» στο localStorage (§6.5)
│       ├── state.js        # λεπτό περιτύλιγμα της προόδου για τα views
│       ├── pyrunner.js     # Pyodide, lazy load
│       ├── search.js       # αναζήτηση στο catalog
├── content/
│   ├── catalog.json        # ΜΟΝΑΔΙΚΗ πηγή για τίτλους, ετικέτες, σειρά, εκδόσεις
│   ├── updates.json        # ροή «Τι νέο» (όλες οι ενημερώσεις, νεότερη πρώτη)
│   ├── qa/<ενότητα>/<θέμα>.json  # απαντημένες ερωτήσεις χρηστών (§8), εξαγωγή από τη βάση
│   ├── 00-reading-code/
│   │   ├── _intro.json
│   │   └── variables.json ...
│   └── 01-python/ ... 12-frontend-product/
├── updates/
│   ├── sources.md          # έμπιστες πηγές νέων ανά ενότητα
│   └── proposals/2027-01.md ...  # μηνιαίες προτάσεις αλλαγών προς έγκριση
└── tools/
    ├── validate_content.py            # έλεγχος περιεχομένου (τρέχει μετά από κάθε αλλαγή)
    ├── next_batch.py                  # επόμενο πακέτο μαθημάτων προς γράψιμο / πρόοδος ανά επίπεδο (§6.7)
    ├── build_catalog_from_claude_md.py # §9 → catalog.json (merge: κρατά status/summary/version/updates)
    ├── fixtures/                      # δείγματα μαθημάτων για δοκιμές (sample-lesson, bad-lesson)
    └── pyrunner-test.html             # σελίδα δοκιμής Pyodide
```

## 6. Δομή μαθήματος (η πιο σημαντική ενότητα)

### 6.1 Ενότητα
- Ξεκινάει με **εισαγωγικό μάθημα** (`_intro.json`): τι πρόβλημα λύνει η ενότητα και πώς δένουν τα θέματα. Τον «χάρτη» της ενότητας τον δείχνει η λίστα μαθημάτων της ενότητας, που ανοίγει μέσα στην αρχική (δεν υπάρχει ξεχωριστή σελίδα ενότητας· το `#/s/<id>` ανοίγει την ενότητα στην αρχική)· **δεν** υπάρχει ξεχωριστός χάρτης μέσα στο εισαγωγικό.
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

Κάθε άσκηση έχει κουμπί **«Υπόδειξη»** και **«Δείξε λύση»** με παραδειγματική καλή απάντηση. Ο χρήστης μπορεί να γράψει τη σκέψη του σε πεδίο κειμένου (δεν αποθηκεύεται).
Ο κώδικας εμφανίζεται **μόνο για ανάγνωση**, με εξήγηση γραμμή-γραμμή (`lineNotes`) όπου χρειάζεται, και κουμπί «Τρέξε» όταν `runnable: true` (Python μέσω Pyodide, μόνο stdlib, χωρίς δίκτυο, χωρίς `input()`).
Τα quiz εξηγούν **γιατί** η σωστή απάντηση είναι σωστή (`explanation`).

### 6.5 Πρόοδος και αρίθμηση (απόφαση 2026-12-02)
- **Αρίθμηση**: μέσα σε κάθε ενότητα τα μαθήματα είναι μία λίστα που ξεκινά από το 1. **Το εισαγωγικό είναι το Μάθημα 1**, μετά τα θέματα (2, 3, …). Οι ενότητες εμφανίζονται ως Ενότητα 1, 2, … (το `order` και τα IDs `00-…` δεν αλλάζουν, είναι μόνιμα).
- **Χωρίς τεστ κατάταξης, πόντους, σκαλιά ή ποινές.** Κάθε μάθημα ανοίγει στο επίπεδο 1· το «Πάμε πιο βαθιά ↓» αποκαλύπτει το επόμενο.
- **✓ «διαβάστηκε»**: μπαίνει όταν ο χρήστης φτάσει στο τέλος του επιπέδου 1. Χωρίς login αποθηκεύεται στο `localStorage` (`vczh.progress.v2`, σχήμα `{ done: { "<lessonId>": "<ISO>" } }`) και χάνεται με αλλαγή συσκευής ή καθάρισμα browser. Με login (από 2026-12-02, όταν υλοποιηθεί) κρατιέται και στον πίνακα `progress` ανά χρήστη· στο πρώτο login η τοπική πρόοδος **συγχωνεύεται** (ένωση, κερδίζει η παλαιότερη ημερομηνία) χωρίς να χαθεί τίποτα. Το `privacy.html` ενημερώνεται μαζί με την υλοποίηση.
- Ανά ενότητα και συνολικά: μπάρα «Χ από Υ μαθήματα διαβασμένα». Η αρχική έχει φίλτρο (Εισαγωγικό, Απαραίτητο, Χρήσιμο, Για προχωρημένους). Το παλιό «Συνέχισε από εδώ» αφαιρέθηκε.
- Οι ασκήσεις έχουν «Υπόδειξη» και «Δείξε λύση», τα quiz δείχνουν σκορ· τίποτα από αυτά δεν αποθηκεύεται.
- Οι ενημερώσεις μαθημάτων (§10) εμφανίζονται στο «Τι νέο» χωρίς ποινές ή «αδιάβαστες».

### 6.6 JS modules
- `assets/js/progress.js`: `createProgressStore({ storage, now })` → `{ isDone(id), markDone(id), levelsDone(id), markLevel(id, n), seenVersion(id), setSeen(id, v), doneIds(), subscribe(fn) }` και τα ίδια ως exports πάνω στο πραγματικό `localStorage`. Το `seen` κρατά την έκδοση κάθε μαθήματος την τελευταία φορά που άνοιξε· το `lesson.js` τη δίνει στο `renderBlocks` για το σήμα «Νέο» (§7.4). Σβήνει το παλιό κλειδί `vczh.progress.v1`.
- `assets/js/state.js`: `isDone`, `markDone`, `subscribe`, `sectionEntries(section)`, `summary(entries)` → `{ done, total }`.
- Δοκιμές: `node --test tools/tests/*.test.mjs` (JS) και `python3 -m unittest discover -s tools/tests -p "test_*.py"` (validator, `sync_catalog.py`).

### 6.7 Σταδιακή συγγραφή ανά επίπεδο (απόφαση χρήστη 2026-12-02)
Τα μαθήματα **δεν** γράφονται ένα-ένα με τα τρία επίπεδα μαζί. Γράφονται σε **τρία περάσματα**, και μέσα σε κάθε πέρασμα με σειρά σημασίας:
1. Επίπεδο 1 (Από το μηδέν): πρώτα όλα τα Απαραίτητα, μετά όλα τα Χρήσιμα, μετά όλα τα Για προχωρημένους.
2. Επίπεδο 2 (Κανονικό): με την ίδια σειρά.
3. Επίπεδο 3 (Αναλυτικό): με την ίδια σειρά.
Έτσι ο χρήστης έχει νωρίς ολόκληρο το «από το μηδέν» και βαθαίνει όσο προχωρά η συγγραφή. Το εισαγωγικό μετράει ως Απαραίτητο. Τα ήδη γραμμένα μαθήματα (00, 01 αρχικά, 02) έχουν και τα 3 επίπεδα και δεν ξαναγράφονται.
- **Κατάσταση**: `status` = `empty` | `partial` (γραμμένα τα επίπεδα 1..`levelsReady`, με `levelsReady` 1 ή 2) | `ready` (και τα 3). Το αρχείο μαθήματος έχει στο `levels` μόνο όσα επίπεδα έχουν γραφτεί και ο validator ελέγχει ότι ταιριάζουν με το `levelsReady` του catalog.
- **Εμφάνιση**: σε `partial`, στο τέλος του τελευταίου επιπέδου δεν υπάρχει «Πάμε πιο βαθιά ↓» αλλά ένδειξη «Το επόμενο επίπεδο έρχεται σύντομα». Το ✓ «διαβάστηκε» μπαίνει όπως πάντα στο τέλος του επιπέδου 1.
- **Συνέχεια**: το επίπεδο N+1 γράφεται αφού διαβαστεί το N του ίδιου μαθήματος· συνεχίζει, δεν επαναλαμβάνει.
- **Έκδοση**: η προσθήκη επιπέδου σε `partial` μάθημα **δεν** είναι ενημέρωση του κανόνα 11 (δεν ανεβαίνει `version`, δεν μπαίνει στο «Τι νέο»): ενημερώνονται `levelsReady`, `lastReviewed` και, όταν γίνει `ready`, το `status`. Αν όμως φανεί ότι κάτι που ήδη δημοσιεύτηκε είναι λάθος ή παλιό, γίνεται κανονική ενημέρωση (κανόνας 11).
- `summary` και `keywords` γράφονται μαζί με το επίπεδο 1, **στο αρχείο του μαθήματος** (και στα εισαγωγικά)· το `tools/sync_catalog.py` τα αντιγράφει στο catalog (τα χρειάζεται η αναζήτηση). Ο validator προειδοποιεί όταν λείπουν ή όταν catalog και αρχείο διαφέρουν.
- Ο έλεγχος ευμετάβλητου υλικού (κανόνας 12) τρέχει σε κάθε πακέτο, σε κάθε επίπεδο που γράφεται.
- Το επόμενο πακέτο προς γράψιμο και η πρόοδος βγαίνουν από το catalog: `python3 tools/next_batch.py --status` και `--level N --importance essential|useful|advanced`. Ο ρυθμός και τα σημεία στάσης είναι στο PLAN.md (Φάση 3) και στο `HANDOFF-content.md`.
- Η υποστήριξη του `partial` υπάρχει σε validator, builder, renderer και `tools/sync_catalog.py` (βήμα 3.0.3 του PLAN.md). Δοκιμές: `python3 -m unittest discover -s tools/tests -p "test_*.py"` (δείγματα στο `tools/fixtures/`).

## 7. Schema περιεχομένου

### 7.1 IDs και αρχεία
- Ενότητα: `NN-slug` (π.χ. `03-rag`). Φάκελος `content/03-rag/`.
- Μάθημα: `NN-slug/topic-slug` (π.χ. `03-rag/chunking-strategies`) → αρχείο `content/03-rag/chunking-strategies.json`.
- Εισαγωγικό: `NN-slug/_intro` → `content/03-rag/_intro.json`.
- Slugs: πεζά αγγλικά με παύλες. Είναι **μόνιμα** (κανόνας 9).

### 7.2 `content/catalog.json`
Η μοναδική πηγή για τίτλους, ετικέτες, σειρά. Η αρχική (με τις λίστες των ενοτήτων), η αναζήτηση και το φίλτρο διαβάζουν **μόνο** αυτό.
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
`status`: `empty` (δεν υπάρχει αρχείο ακόμα, η σελίδα δείχνει «Έρχεται σύντομα») | `partial` (γραμμένα τα πρώτα `levelsReady` επίπεδα, §6.7) | `ready` (το αρχείο υπάρχει με και τα 3 επίπεδα και περνάει τον validator).
`summary` (μία πρόταση) και `keywords` (ελληνικά + αγγλικά) γράφονται στο αρχείο του μαθήματος όταν γραφτεί το επίπεδο 1 και τα αντιγράφει εδώ το `tools/sync_catalog.py`, και για τα εισαγωγικά· τα χρησιμοποιεί η αναζήτηση.
`version`, `lastReviewed` και η σύντομη λίστα `updates` (μόνο έκδοση + σημασία) αντιγράφονται από το αρχείο του μαθήματος, ώστε η αρχική και οι ενημερώσεις να δουλεύουν χωρίς να φορτώνει 508 αρχεία. Ο validator ελέγχει ότι συμφωνούν. Το ίδιο σχήμα (`version`, `lastReviewed`, `updates`) έχει και το `intro`.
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
  "keywords": ["chunking", "τεμαχισμός", "κομμάτια εγγράφου", "RAG"],
  "version": 1,
  "lastReviewed": "2026-12-01",
  "updates": [
    /* κενό στην έκδοση 1. Κάθε ενημέρωση (§10):
    { "version": 2, "date": "2027-01-15", "importance": "major",
      "summary": "...", "changes": [ /* blocks: τι άλλαξε και γιατί σε αφορά */ ],
      "sources": [ { "title": "Claude Code release notes", "url": "https://..." } ],
      "review": [ /* 1–2 ερωτήσεις επανάληψης (χωρίς πόντους) */ ] } */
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
- Εισαγωγικό: `"kind": "intro"`, χωρίς άλλο πεδίο. Το παλιό `sectionMap` (χάρτης θεμάτων μέσα στο εισαγωγικό) **καταργήθηκε 2026-12-03**: δεν εμφανιζόταν πουθενά και τον ρόλο του τον έχει η λίστα της ενότητας στην αρχική. Τα παλιά αρχεία το κρατούν χωρίς πρόβλημα (ο validator το δέχεται, δεν το ζητά).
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
| `flow` | `steps[]` (`icon` emoji, `label`, `note?`), `caption?` | διάγραμμα ροής με εικονίδια και βέλη (κάθετο στο κινητό) |
| `chat` | `lines[]` (`who` emoji, `name?`, `say`, `side?`) | διάλογος με ανθρωπάκια/φυσαλίδες |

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
Τα IDs ασκήσεων (π.χ. `l2-e1`) είναι σταθερά μέσα στο μάθημα.

## 8. Βάση δεδομένων

**Supabase** (απόφαση χρήστη 2026-12-02, ακυρώνει το «χωρίς βάση» της ίδιας μέρας). Πλήρες handoff: `HANDOFF-supabase.md`. Αποφάσεις:
- **Login**: **Sign in with Google** (Supabase Auth, απόφαση χρήστη 2026-12-02). Το magic link απορρίφθηκε: το ενσωματωμένο email του Supabase στέλνει μόνο σε μέλη της ομάδας (όριο 2/ώρα) και το κοινό θα χρειαζόταν custom SMTP + δικό μας domain. Η πρόοδος (§6.5) δουλεύει και χωρίς login.
- **Ερωτήσεις**: **μόνο με login** (όχι ανώνυμες). Ο αναγνώστης επιλέγει απόσπασμα μαθήματος και γράφει ερώτηση· ο πίνακας `questions` κρατά `lesson_id`, `lesson_version`, anchor για highlight (`quote`, `context_before`, `context_after`), `question`, `status` (`pending`/`answered`/`hidden`), `answer`, `user_id`. Κάτω από κάθε μάθημα εμφανίζεται λίστα ερωτήσεων με απαντήσεις· πάτημα κάνει highlight στο απόσπασμα.
- **Απαντήσεις**: τις γράφει ο ιδιοκτήτης με το Claude Code (script στο `tools/`, με `service_role` key μόνο τοπικά) **στη βάση και σε JSON στο repo** (`content/qa/<ενότητα>/<θέμα>.json`, σύμφωνα με τον κανόνα 6). Καμία κλήση σε AI μέσα στην εφαρμογή (κανόνας 4).
- **Ασφάλεια**: RLS σε κάθε πίνακα. Ο χρήστης προσθέτει ερωτήσεις με το δικό του `user_id`, διαβάζει τις δικές του και τις `answered` όλων· δεν σβήνει ούτε αλλάζει ξένες. Όριο μήκους και ρυθμού ανά χρήστη. Ο renderer κάνει HTML escape σε κάθε κείμενο χρήστη.
- Τα μαθήματα και ο κατάλογος μένουν σε JSON (κανόνας 6)· στη βάση ζουν μόνο δεδομένα χρηστών.

## 9. Κατάλογος (13 ενότητες)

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
- Α | reviewing-ai-generated-code | Reviewing AI-Generated Code
- Α | pull-requests | Pull Requests
- Α | commit-messages | Commit Messages
- Α | gitignore | .gitignore
- Α | reading-documentation | Reading Documentation
- Α | writing-good-bug-reports | Writing Good Bug Reports
- Χ | reading-stack-traces | Reading Stack Traces
- Χ | code-review | Code Review
- Χ | branching-strategies | Branching Strategies
- Χ | merge-conflicts | Merge Conflicts
- Χ | git-tags-and-releases | Git Tags and Releases
- Χ | semantic-versioning | Semantic Versioning
- Χ | changelogs | Changelogs
- Χ | pre-commit-hooks | Pre-commit Hooks
- Χ | code-coverage | Code Coverage
- Χ | mocking | Mocking
- Χ | test-fixtures | Test Fixtures
- Χ | test-types | Unit vs Integration vs End-to-End Tests
- Χ | regression-testing | Regression Testing
- Χ | smoke-tests | Smoke Tests
- Χ | flaky-tests | Flaky Tests
- Χ | test-driven-development | Test-Driven Development
- Χ | refactoring | Refactoring
- Χ | separation-of-concerns | Separation of Concerns
- Χ | dry-vs-premature-abstraction | DRY vs Premature Abstraction
- Χ | yagni | YAGNI
- Χ | technical-debt | Technical Debt
- Χ | readmes | READMEs
- Χ | architecture-decision-records | Architecture Decision Records
- Χ | code-comments | Code Comments
- Χ | package-managers | Package Managers
- Χ | concurrency | Concurrency
- Χ | unix-timestamps | Unix Timestamps
- Χ | iso-8601-dates | ISO 8601 Dates
- Χ | floating-point-errors | Floating Point Errors
- Π | rebasing | Rebasing
- Π | event-loop | Event Loop
- Π | memory-leaks | Memory Leaks
- Π | profiling | Profiling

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
- Χ | event-driven-architecture | Event-Driven Architecture
- Χ | pub-sub | Pub/Sub
- Χ | microservices-vs-monoliths | Microservices vs Monoliths
- Χ | throttling | Throttling
- Χ | debouncing | Debouncing
- Χ | batch-processing | Batch Processing
- Π | dead-letter-queues | Dead Letter Queues
- Π | at-least-once-delivery | At-Least-Once Delivery
- Π | distributed-locks | Distributed Locks
- Π | service-discovery | Service Discovery
- Π | backpressure | Backpressure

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
- Α | request-response-lifecycle | Request / Response Lifecycle
- Α | http-methods | HTTP Methods
- Α | http-headers | HTTP Headers
- Α | authentication | Authentication
- Α | authorization | Authorization
- Α | session-management | Session Management
- Α | api-keys | API Keys
- Α | file-upload-security | File Upload Security
- Α | primary-keys | Primary Keys
- Α | foreign-keys | Foreign Keys
- Α | database-constraints | Database Constraints
- Α | joins | Joins
- Α | schema-design | Schema Design
- Α | race-conditions | Race Conditions
- Α | n-plus-one-queries | N+1 Queries
- Χ | two-factor-authentication | Two-Factor Authentication
- Χ | uuids-vs-auto-increment-ids | UUIDs vs Auto-Increment IDs
- Χ | unique-constraints | Unique Constraints
- Χ | database-normalization | Database Normalization
- Χ | denormalization | Denormalization
- Χ | soft-deletes | Soft Deletes
- Χ | query-plans-explain | Query Plans (EXPLAIN)
- Χ | connection-pooling | Connection Pooling
- Χ | database-locks | Database Locks
- Χ | isolation-levels | Isolation Levels
- Χ | eventual-consistency | Eventual Consistency
- Χ | full-text-search | Full-Text Search
- Χ | cursor-based-pagination | Cursor-Based Pagination
- Χ | zero-downtime-migrations | Zero-Downtime Migrations
- Χ | data-migration-scripts | Data Migration Scripts
- Χ | seed-data | Seed Data
- Χ | raw-sql | Raw SQL
- Χ | data-retention-policies | Data Retention Policies
- Χ | key-value-stores | Key-Value Stores
- Χ | object-storage | Object Storage
- Χ | presigned-urls | Presigned URLs
- Χ | compression | Compression (Gzip / Brotli)
- Χ | http-caching-headers | HTTP Caching Headers
- Χ | ttls | TTLs
- Χ | cache-invalidation | Cache Invalidation
- Χ | openapi | OpenAPI
- Χ | json-schema | JSON Schema
- Χ | api-documentation | API Documentation
- Χ | api-versioning | API Versioning
- Χ | breaking-changes | Breaking Changes
- Χ | backward-compatibility | Backward Compatibility
- Χ | deprecation | Deprecation
- Χ | graphql | GraphQL
- Χ | sdks | SDKs
- Χ | cron-jobs | Cron Jobs
- Χ | streaming-large-files | Streaming Large Files
- Π | deadlocks | Deadlocks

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

### 10-web-security — Web Security
Εισαγωγικό: «Γιατί η κλασική ασφάλεια web μετράει και όταν γράφει ο agent»
- Α | sql-injection | SQL Injection
- Α | xss | XSS (Cross-Site Scripting)
- Α | csrf | CSRF
- Α | cors | CORS
- Α | idor | IDOR (Insecure Direct Object References)
- Α | command-injection | Command Injection
- Α | mass-assignment | Mass Assignment
- Α | password-hashing | Password Hashing
- Α | https-tls | HTTPS / TLS
- Α | cookie-flags | Cookie Flags (HttpOnly, Secure, SameSite)
- Α | password-reset-flows | Password Reset Flows
- Α | brute-force-protection | Brute Force Protection
- Α | supply-chain-attacks | Supply Chain Attacks
- Α | hallucinated-dependencies | Hallucinated Dependencies
- Α | owasp-top-10 | OWASP Top 10
- Χ | content-security-policy | Content Security Policy
- Χ | security-headers | Security Headers
- Χ | clickjacking | Clickjacking
- Χ | ssrf | SSRF (Server-Side Request Forgery)
- Χ | open-redirects | Open Redirects
- Χ | path-traversal | Path Traversal
- Χ | account-lockout | Account Lockout
- Χ | email-verification | Email Verification
- Χ | magic-links | Magic Links
- Χ | passkeys | Passkeys
- Χ | single-sign-on | Single Sign-On (SSO)
- Χ | role-based-access-control | Role-Based Access Control
- Χ | token-expiration-and-refresh | Token Expiration and Refresh
- Χ | encryption-at-rest | Encryption at Rest
- Χ | encryption-in-transit | Encryption in Transit
- Χ | hashing-vs-encryption | Hashing vs Encryption
- Χ | salting | Salting
- Χ | bot-protection | Bot Protection
- Χ | captcha | CAPTCHA
- Χ | ddos-protection | DDoS Protection
- Χ | waf | WAF (Web Application Firewall)
- Χ | firewalls | Firewalls
- Χ | ssh-keys | SSH Keys
- Χ | lockfiles | Lockfiles
- Χ | dependency-pinning | Dependency Pinning
- Χ | license-compliance | License Compliance
- Π | vpcs | VPCs
- Π | penetration-testing | Penetration Testing
- Π | security-scanning-sast-dast | Security Scanning (SAST / DAST)

### 11-reliability-ops — Αξιοπιστία και λειτουργία
Εισαγωγικό: «Γιατί η εφαρμογή σου πρέπει να αντέχει και όταν κάτι χαλάσει»
- Α | backups | Backups
- Α | testing-backup-restores | Testing Backup Restores
- Α | staging-environments | Staging Environments
- Α | structured-logging | Structured Logging
- Α | uptime-monitoring | Uptime Monitoring
- Α | dns | DNS
- Α | domain-names | Domain Names
- Α | ssl-certificate-renewal | SSL Certificate Renewal
- Α | cost-monitoring | Cost Monitoring
- Χ | log-levels | Log Levels
- Χ | log-retention | Log Retention
- Χ | pii-in-logs | PII in Logs
- Χ | correlation-ids | Correlation IDs
- Χ | metrics | Metrics
- Χ | observability | Observability
- Χ | service-level-objectives | Service Level Objectives (SLOs)
- Χ | slas | SLAs
- Χ | incident-response | Incident Response
- Χ | postmortems | Postmortems
- Χ | runbooks | Runbooks
- Χ | status-pages | Status Pages
- Χ | disaster-recovery | Disaster Recovery
- Χ | point-in-time-recovery | Point-in-Time Recovery
- Χ | graceful-shutdown | Graceful Shutdown
- Χ | graceful-degradation | Graceful Degradation
- Χ | horizontal-vs-vertical-scaling | Horizontal vs Vertical Scaling
- Χ | stateless-services | Stateless Services
- Χ | reverse-proxies | Reverse Proxies
- Χ | api-gateways | API Gateways
- Χ | load-testing | Load Testing
- Χ | environment-parity | Environment Parity
- Χ | configuration-management | Configuration Management
- Χ | containers-vs-vms | Containers vs VMs
- Χ | cloud-regions-and-availability-zones | Cloud Regions and Availability Zones
- Χ | vendor-lock-in | Vendor Lock-In
- Χ | cold-starts | Cold Starts
- Π | distributed-tracing | Distributed Tracing
- Π | on-call | On-Call
- Π | read-replicas | Read Replicas
- Π | edge-computing | Edge Computing

### 12-frontend-product — Frontend και προϊόν
Εισαγωγικό: «Όσα βλέπει και πληρώνει ο χρήστης: το προϊόν γύρω από τον κώδικα»
- Α | mobile-responsiveness | Mobile Responsiveness
- Α | loading-states | Loading States
- Α | payment-processing | Payment Processing
- Α | payment-webhooks | Payment Webhooks
- Α | money-handling | Money Handling (Never Use Floats)
- Α | sales-tax-and-vat | Sales Tax / VAT
- Α | transactional-email | Transactional Email
- Α | email-deliverability | Email Deliverability (SPF, DKIM, DMARC)
- Α | cookie-consent | Cookie Consent
- Α | terms-of-service-and-privacy-policy | Terms of Service and Privacy Policy
- Α | data-export-and-deletion-requests | Data Export and Deletion Requests
- Α | time-zones | Time Zones
- Χ | accessibility | Accessibility
- Χ | empty-states | Empty States
- Χ | form-validation-ux | Form Validation UX
- Χ | optimistic-ui-updates | Optimistic UI Updates
- Χ | client-side-state-management | Client-Side State Management
- Χ | server-side-rendering | Server-Side Rendering
- Χ | static-site-generation | Static Site Generation
- Χ | lazy-loading | Lazy Loading
- Χ | code-splitting | Code Splitting
- Χ | bundle-size | Bundle Size
- Χ | core-web-vitals | Core Web Vitals
- Χ | seo | SEO
- Χ | meta-tags-and-open-graph | Meta Tags and Open Graph
- Χ | browser-devtools | Browser DevTools
- Χ | cross-browser-compatibility | Cross-Browser Compatibility
- Χ | image-optimization | Image Optimization
- Χ | performance-budgets | Performance Budgets
- Χ | subscriptions-and-billing | Subscriptions and Billing
- Χ | refunds-and-chargebacks | Refunds and Chargebacks
- Χ | pci-compliance | PCI Compliance
- Χ | sms-delivery | SMS Delivery
- Χ | push-notifications | Push Notifications
- Χ | analytics | Analytics
- Χ | event-tracking | Event Tracking
- Χ | product-metrics | Product Metrics
- Χ | ab-testing | A/B Testing
- Χ | admin-panels | Admin Panels
- Χ | spam-and-abuse-prevention | Spam and Abuse Prevention
- Χ | internationalization | Internationalization (i18n)
- Χ | localization | Localization (l10n)
- Χ | character-encoding | Character Encoding
- Π | video-streaming | Video Streaming
- Π | offline-support | Offline Support
- Π | deep-linking | Deep Linking
- Π | mobile-app-versioning | Mobile App Versioning and Forced Updates

### 9.1 Σύνολα (μετρημένα με script από τις παραπάνω γραμμές)
| Ενότητα | Α | Χ | Π | Θέματα | + Εισαγωγικό = Μαθήματα |
|---|---|---|---|---|---|
| 00-reading-code | 12 | 1 | 0 | 13 | 14 |
| 01-python | 15 | 37 | 6 | 58 | 59 |
| 02-llms | 8 | 10 | 8 | 26 | 27 |
| 03-rag | 7 | 8 | 6 | 21 | 22 |
| 04-system-design | 7 | 17 | 14 | 38 | 39 |
| 05-agents | 12 | 18 | 13 | 43 | 44 |
| 06-backend | 25 | 53 | 3 | 81 | 82 |
| 07-evals | 6 | 16 | 11 | 33 | 34 |
| 08-security | 11 | 10 | 3 | 24 | 25 |
| 09-deployment | 4 | 11 | 12 | 27 | 28 |
| 10-web-security | 15 | 26 | 3 | 44 | 45 |
| 11-reliability-ops | 9 | 27 | 4 | 40 | 41 |
| 12-frontend-product | 12 | 31 | 4 | 47 | 48 |
| **Σύνολο** | **143** | **265** | **87** | **495** | **508** |

Έλεγχος: 143+265+87 = 495 θέματα· 495 + 13 εισαγωγικά = 508 μαθήματα.

## 10. Κύκλος ενημέρωσης περιεχομένου (μένει επίκαιρο)

Η εφαρμογή δεν καλεί AI. Τα νέα μπαίνουν από εμάς στο repo και εμφανίζονται μόλις γίνει push.

**Πηγές**: `updates/sources.md` — έμπιστες πηγές ανά ενότητα: επίσημα release notes/changelogs (Anthropic, OpenAI, Claude Code, MCP, Python, βιβλιοθήκες), τεκμηρίωση, και φόρουμ/συζητήσεις (GitHub discussions/issues, Hacker News, Reddit) ως **σήμα**, που επιβεβαιώνεται σε επίσημη πηγή πριν γίνει περιεχόμενο.

**Μηνιαίος κύκλος** (αυτόματος, με έγκριση του χρήστη):
1. **Έρευνα**: agent ψάχνει τι άλλαξε από την προηγούμενη φορά σε κάθε ενότητα, με βάση τις πηγές και τα θέματα του καταλόγου.
2. **Πρόταση**: γράφει `updates/proposals/YYYY-MM.md`: ανά μάθημα τι αλλάζει, γιατί, σημασία (`minor`/`major`), πηγές με links· επίσης προτάσεις για **νέα θέματα** και μαθήματα που έγιναν παρωχημένα.
3. **Έγκριση**: ο χρήστης εγκρίνει/απορρίπτει ανά γραμμή (με κουμπιά).
4. **Εφαρμογή**: subagents (ένας ανά ενότητα) αλλάζουν τα μαθήματα: `version` +1, νέα εγγραφή στο `updates[]` με `changes`, `sources` και 1–2 ερωτήσεις `review`, `sinceVersion` στα νέα blocks, `lastReviewed`· ενημερώνουν `catalog.json` και `updates.json`.
5. **Έλεγχος**: validator, commit, push, σύντομο μήνυμα «τι νέο μπήκε».

**Σημασία ενημέρωσης**:
- `major`: αλλάζει **τι αποφασίζεις, τι λες στον agent ή τι ελέγχεις** (π.χ. νέα λειτουργία που αντικαθιστά πρακτική, νέο ρίσκο ασφαλείας, κάτι που σταμάτησε να ισχύει).
- `minor`: νέο παράδειγμα, διευκρίνιση, νέα έκδοση χωρίς αλλαγή στην πρακτική.
- Αν δεν υπάρχουν αλλαγές σε ένα μάθημα, **δεν** αλλάζει η έκδοσή του.

**Παλιά μαθήματα**: ο validator αναφέρει όσα έχουν `lastReviewed` πάνω από 6 μήνες, για να μπουν στην επόμενη έρευνα.

**Μηχανισμός αυτοματισμού**: μηνιαία προγραμματισμένη εργασία. Ο ακριβής μηχανισμός (τοπική προγραμματισμένη εργασία στο Mac ή cloud routine) **επαληθεύεται** στο βήμα 6.3 και γράφεται εδώ.
