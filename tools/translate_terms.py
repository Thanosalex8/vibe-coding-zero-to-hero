#!/usr/bin/env python3
"""Στην πρώτη εμφάνιση (σε έντονα) κάθε αγγλικού όρου ανά μάθημα, προσθέτει ελληνική μετάφραση σε παρένθεση.
Χρήση: python3 tools/translate_terms.py [--write] [-v]"""
import json, glob, re, sys
sys.path.insert(0, 'tools')
from expand_acronyms import walk, in_backticks
T = {
 'tests':'δοκιμές', 'test':'δοκιμή', 'unit test':'δοκιμή μονάδας', 'unit tests':'δοκιμές μονάδων', 'integration tests':'δοκιμές ενσωμάτωσης',
 'end-to-end tests':'δοκιμές από άκρη σε άκρη', 'standard library':'η βιβλιοθήκη που έρχεται με την Python', 'distillation':'απόσταξη',
 'token':'μονάδα κειμένου', 'tokens':'μονάδες κειμένου', 'adapter':'προσαρμογέας', 'dictionary':'λεξικό', 'dictionaries':'λεξικά',
 'pagination':'σελιδοποίηση', 'list comprehension':'συνοπτική δημιουργία λίστας', 'Off-by-one':'λάθος κατά ένα', 'interpreter':'διερμηνέας',
 'arguments':'ορίσματα', 'logging':'καταγραφή', 'Logging':'καταγραφή', 'log':'εγγραφή καταγραφής', 'logs':'εγγραφές καταγραφής',
 'Early return':'νωρίς επιστροφή', 'Boolean flags':'σημαίες ναι/όχι', 'event loop':'βρόχος γεγονότων', 'timeout':'χρονικό όριο',
 'Race conditions':'συνθήκες ανταγωνισμού', 'async':'ασύγχρονο', 'background job':'εργασία παρασκηνίου', 'class':'κλάση, καλούπι',
 'attributes':'ιδιότητες', 'methods':'μέθοδοι', 'dataclass':'κλάση δεδομένων', 'encapsulation':'ενθυλάκωση', 'polymorphism':'πολυμορφισμός',
 'abstraction':'αφαίρεση', 'God class':'υπερβολικά μεγάλη κλάση', 'Over-engineering':'υπερβολική πολυπλοκότητα', 'Mutable defaults':'μεταβλητές προεπιλογές',
 'linter':'ελεγκτής στυλ κώδικα', 'context engineering':'σχεδιασμός του context', 'Error handling':'διαχείριση σφαλμάτων', 'Tests':'δοκιμές',
 'Merge conflict':'σύγκρουση συγχώνευσης', 'context window':'παράθυρο context, η μνήμη της συζήτησης', 'Zero-shot':'χωρίς παραδείγματα',
 'zero-shot':'χωρίς παραδείγματα', 'One-shot':'με ένα παράδειγμα', 'Few-shot':'με λίγα παραδείγματα', 'few-shot':'με λίγα παραδείγματα',
 'fine-tuning':'εξειδικευμένη εκπαίδευση', 'golden dataset':'σύνολο αναφοράς με σωστές απαντήσεις', 'attention':'προσοχή', 'system prompt':'οδηγία συστήματος',
 'fallback':'εναλλακτική λύση', 'bits':'δυαδικά ψηφία', 'tokenizer':'εργαλείο κοπής σε tokens', 'prefill':'προεπεξεργασία', 'decode':'παραγωγή απάντησης',
 'Overfitting':'υπερπροσαρμογή', 'Lock-in':'εγκλωβισμός', 'Quantization':'κβαντοποίηση', 'atomic write':'ατομική εγγραφή', 'third-party':'τρίτου μέρους',
 'package':'πακέτο', 'Typosquatting':'πλαστά πακέτα με παρόμοιο όνομα', 'hash table':'πίνακας κατακερματισμού', 'immutable':'αμετάβλητο',
 'headers':'κεφαλίδες', 'body':'σώμα', 'status code':'κωδικός κατάστασης', 'rate limits':'όρια ρυθμού κλήσεων', 'authentication':'ταυτοποίηση',
 'idempotency':'ίδιο αποτέλεσμα όσες φορές κι αν το τρέξεις', 'versions':'εκδόσεις', 'condition':'συνθήκη', 'short-circuit':'βραχυκύκλωμα',
 'data type':'τύπος δεδομένων', 'type hints':'υποδείξεις τύπων', 'list':'λίστα', 'mutable':'μεταβλητό', 'sorting':'ταξινόμηση', 'variable':'μεταβλητή',
 'global':'καθολική', 'environment variables':'μεταβλητές περιβάλλοντος', 'Shadowing':'σκίαση', 'script':'σκριπτάκι, μικρό πρόγραμμα',
 'Mutable default argument':'μεταβλητό προεπιλεγμένο όρισμα', 'prompt':'οδηγία προς το μοντέλο', 'mypy':None, 'Git':None,
}
BOLD = re.compile(r'\*\*([A-Za-z][A-Za-z \-/]*)\*\*')
def process(path):
    d = json.load(open(path)); done = set(); ch = []
    for cont, key in walk(d):
        s = cont[key]; ins = []
        if isinstance(key, str) and key == 'text' and cont.get('type') == 'term': continue
        for m in BOLD.finditer(s):
            term = m.group(1).strip(); tr = T.get(term)
            if not tr or term.lower() in done: continue
            done.add(term.lower())
            after = s[m.end():m.end()+3]
            if after.startswith(' (') or after.startswith('(') or s[m.end():m.end()+2] == ' =': continue
            ins.append((m.end(), f' ({tr})')); ch.append((term, tr, s[max(0,m.start()-25):m.end()+25]))
        for pos, t in reversed(ins): s = s[:pos] + t + s[pos:]
        cont[key] = s
    return d, ch
if __name__ == '__main__':
    n = 0
    for f in sorted(glob.glob('content/*/*.json')):
        if f.endswith('catalog.json'): continue
        d, ch = process(f)
        if not ch: continue
        n += len(ch)
        if '-v' in sys.argv:
            for c in ch: print(f.split('/')[-1], '|', c[2].replace('\n',' '), '→', c[1])
        if '--write' in sys.argv:
            json.dump(d, open(f,'w'), ensure_ascii=False, indent=2); open(f,'a').write('\n')
    print(n, 'εισαγωγές')
