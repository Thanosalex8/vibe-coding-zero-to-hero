// search.js — αναζήτηση στο catalog (τίτλος, summary, keywords). Καθαρές συναρτήσεις, χωρίς DOM.
// Χωρίς τόνους, ς→σ, πεζά· δουλεύει για ελληνικά και αγγλικά.

/** Κανονικοποίηση κειμένου για σύγκριση. */
export function normalize(s) {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // τόνοι, διαλυτικά
    .toLowerCase()
    .replace(/ς/g, 'σ')
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Ευρετήριο από το catalog: μία εγγραφή ανά μάθημα (εισαγωγικά και θέματα). */
export function buildIndex(catalog) {
  const out = [];
  for (const section of (catalog && catalog.sections) || []) {
    const add = (entry, isIntro) => {
      if (!entry) return;
      out.push({
        entry,
        sectionId: section.id,
        sectionTitle: section.title,
        isIntro,
        title: normalize(entry.title),
        summary: normalize(entry.summary),
        keywords: normalize((entry.keywords || []).join(' ')),
        section: normalize(section.title),
      });
    };
    add(section.intro, true);
    for (const t of section.topics || []) add(t, false);
  }
  return out;
}

/**
 * Αναζήτηση: κάθε λέξη του ερωτήματος πρέπει να βρίσκεται κάπου (title/summary/keywords/ενότητα).
 * Σκορ: τίτλος 10, keywords 5, ενότητα 2, summary 1 ανά λέξη (+ μπόνους αν ο τίτλος ξεκινά με τη λέξη).
 * Επιστρέφει ταξινομημένα (σκορ, μετά σειρά καταλόγου) τις εγγραφές του ευρετηρίου.
 */
export function search(index, query) {
  const words = normalize(query).split(' ').filter(Boolean);
  if (words.length === 0) return [];
  const results = [];
  index.forEach((it, pos) => {
    let score = 0;
    for (const w of words) {
      let s = 0;
      if (it.title.includes(w)) s += 10 + (it.title.startsWith(w) ? 3 : 0);
      if (it.keywords.includes(w)) s += 5;
      if (it.section.includes(w)) s += 2;
      if (it.summary.includes(w)) s += 1;
      if (s === 0) { score = -1; break; }
      score += s;
    }
    if (score > 0) results.push({ ...it, score, pos });
  });
  results.sort((a, b) => b.score - a.score || a.pos - b.pos);
  return results;
}
