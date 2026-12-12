#!/usr/bin/env python3
"""Βάζει, στην πρώτη εμφάνιση κάθε αρκτικόλεξου ανά μάθημα, την αγγλική ανάπτυξη + ελληνική απόδοση.
Χρήση: python3 tools/expand_acronyms.py [--write]   (χωρίς --write μόνο δείχνει τι θα άλλαζε)"""
import json, glob, re, sys

G = {
 'ERP': ('Enterprise Resource Planning', 'σύστημα διαχείρισης πόρων της επιχείρησης'),
 'API': ('Application Programming Interface', 'διεπαφή προγραμματισμού εφαρμογών: ο τρόπος που ένα πρόγραμμα μιλά σε άλλο'),
 'JSON': ('JavaScript Object Notation', 'μορφή κειμένου για δεδομένα'),
 'LLM': ('Large Language Model', 'μεγάλο γλωσσικό μοντέλο'),
 'ID': ('Identifier', 'αναγνωριστικό, ο μοναδικός κωδικός ενός πράγματος'),
 'AI': ('Artificial Intelligence', 'τεχνητή νοημοσύνη'),
 'CI/CD': ('Continuous Integration / Continuous Delivery', 'συνεχής ενσωμάτωση και παράδοση: αυτόματοι έλεγχοι και δημοσίευση σε κάθε αλλαγή'),
 'CI': ('Continuous Integration', 'συνεχής ενσωμάτωση: αυτόματοι έλεγχοι σε κάθε αλλαγή'),
 'PDF': ('Portable Document Format', 'φορητή μορφή εγγράφου'),
 'URL': ('Uniform Resource Locator', 'η διεύθυνση μιας σελίδας ή πόρου'),
 'CSV': ('Comma-Separated Values', 'τιμές χωρισμένες με κόμμα, απλό αρχείο πίνακα'),
 'RAG': ('Retrieval-Augmented Generation', 'απάντηση με βάση πληροφορία που ανακτάται από τα δικά σου έγγραφα'),
 'KV': ('Key-Value', 'κλειδί-τιμή'),
 'OCR': ('Optical Character Recognition', 'οπτική αναγνώριση χαρακτήρων: διαβάζει κείμενο από εικόνα'),
 'SLA': ('Service Level Agreement', 'συμφωνία επιπέδου υπηρεσίας'),
 'CPU': ('Central Processing Unit', 'ο επεξεργαστής'),
 'GPU': ('Graphics Processing Unit', 'η κάρτα γραφικών που τρέχει και AI'),
 'OOP': ('Object-Oriented Programming', 'αντικειμενοστρεφής προγραμματισμός: οργάνωση κώδικα σε «αντικείμενα»'),
 'XML': ('eXtensible Markup Language', 'επεκτάσιμη γλώσσα σήμανσης, μορφή δεδομένων με ετικέτες'),
 'IBAN': ('International Bank Account Number', 'διεθνής αριθμός τραπεζικού λογαριασμού'),
 'DRY': ("Don't Repeat Yourself", 'μην επαναλαμβάνεσαι'),
 'SSH': ('Secure Shell', 'ασφαλής σύνδεση από απόσταση σε άλλο υπολογιστή'),
 'GDPR': ('General Data Protection Regulation', 'ο Γενικός Κανονισμός Προστασίας Δεδομένων της ΕΕ'),
 'HTTP': ('HyperText Transfer Protocol', 'το πρωτόκολλο με το οποίο μιλούν browser και servers'),
 'SDK': ('Software Development Kit', 'κιτ εργαλείων για να χρησιμοποιείς μια υπηρεσία από κώδικα'),
 'TDD': ('Test-Driven Development', 'ανάπτυξη καθοδηγούμενη από τεστ: γράφεις πρώτα το τεστ'),
 'PR': ('Pull Request', 'αίτημα συγχώνευσης αλλαγών'),
 'VAT': ('Value Added Tax', 'ΦΠΑ'),
 'SKU': ('Stock Keeping Unit', 'ο κωδικός προϊόντος στην αποθήκη'),
}
PLURAL = re.compile(r'(?<![\w`/])(CI/CD|' + '|'.join(k for k in G if k != 'CI/CD') + r')(s?)(?![\w`/])')
SKIP = {'prompt', 'code', 'diff'}

def fields(b):
    """(setter-ready) κείμενα ενός block σε σειρά εμφάνισης: (container, key)"""
    t = b.get('type')
    if t in SKIP: return
    if t == 'tradeoff':
        for k in ('pros', 'cons'):
            for i in range(len(b.get(k, []))): yield b[k], i
        return
    if t == 'table':
        for r in b.get('rows', []):
            for i in range(len(r)): yield r, i
        return
    if t == 'list':
        for i in range(len(b.get('items', []))): yield b['items'], i
        return
    if 'text' in b: yield b, 'text'

def walk(o):
    if isinstance(o, dict):
        if 'type' in o and isinstance(o['type'], str) and o['type'] in ('p','list','term','tip','redflag','tradeoff','table','prompt','code','diff'):
            yield from fields(o); return
        for k, v in o.items():
            if k in ('quiz', 'exercises', 'review'): continue
            yield from walk(v)
    elif isinstance(o, list):
        for v in o: yield from walk(v)

def in_backticks(s, pos): return s[:pos].count('`') % 2 == 1

def process(path):
    d = json.load(open(path))
    # τα keywords δεν είναι κείμενο του μαθήματος: δεν μετράνε ως «το εξηγεί ήδη»
    raw = json.dumps({k: v for k, v in d.items() if k != 'keywords'}, ensure_ascii=False).lower()
    done = set(); changes = []
    for cont, key in walk(d):
        s = cont[key]
        out = []; last = 0
        for m in PLURAL.finditer(s):
            ac = m.group(1)
            if ac in done or in_backticks(s, m.start()): continue
            en, el = G[ac]
            if en.lower() in raw: done.add(ac); continue      # το μάθημα το εξηγεί ήδη
            end = m.end()
            if s[end:end+1] == ' ' and s[end+1:end+2] == '(' or s[end:end+1] == '(': done.add(ac); continue
            if s[end:end+2] == '**': end += 2
            out.append((m.end() if False else end, f' ({en}: {el})' if False else f' ({en}, «{el}»)' if ac != 'VAT' else f' ({en}, ΦΠΑ)'))
            done.add(ac); changes.append((ac, s[max(0, m.start()-30):end+10]))
        for pos, ins in reversed(out): s = s[:pos] + ins + s[pos:]
        cont[key] = s
    return d, changes

if __name__ == '__main__':
    write = '--write' in sys.argv
    n = 0
    for f in sorted(glob.glob('content/*/*.json')):
        if f.endswith('catalog.json'): continue
        d, ch = process(f)
        if not ch: continue
        n += len(ch)
        print(f, [c[0] for c in ch])
        if '-v' in sys.argv:
            for c in ch: print('   ', c[0], '…', c[1].replace('\n', ' '))
        if write:
            json.dump(d, open(f, 'w'), ensure_ascii=False, indent=2); open(f, 'a').write('\n')
    print(n, 'εισαγωγές')
