// Δοκιμές για assets/js/search.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize, buildIndex, search } from '../../assets/js/search.js';

const catalog = { sections: [{
  id: '03-rag', title: 'RAG',
  intro: { id: '03-rag/_intro', title: 'Τι είναι το RAG', summary: '', keywords: [] },
  topics: [
    { id: '03-rag/embeddings', title: 'Embeddings', summary: 'Αριθμητική αναπαράσταση κειμένου.', keywords: ['διανύσματα', 'vectors'] },
    { id: '03-rag/chunking-strategies', title: 'Chunking Strategies', summary: '', keywords: ['κομμάτια'] },
  ],
}] };

test('normalize: τόνοι, ς→σ, πεζά', () => {
  assert.equal(normalize('  ΔΙΑΝΎΣΜΑΤΑ  '), 'διανυσματα');
  assert.equal(normalize('Λόγος'), 'λογοσ');
  assert.equal(normalize('λογοσ'), normalize('ΛΌΓΟς'));
  assert.equal(normalize(null), '');
});

test('search: ελληνικά χωρίς τόνους και αγγλικά', () => {
  const idx = buildIndex(catalog);
  assert.equal(idx.length, 3);
  assert.equal(search(idx, 'διανυσματα')[0].entry.id, '03-rag/embeddings');
  assert.equal(search(idx, 'VECTORS')[0].entry.id, '03-rag/embeddings');
  assert.equal(search(idx, 'κομματια')[0].entry.id, '03-rag/chunking-strategies');
  assert.equal(search(idx, 'αριθμητικη κειμενου')[0].entry.id, '03-rag/embeddings');
});

test('search: τίτλος πρώτα, κενό/άγνωστο → []', () => {
  const idx = buildIndex(catalog);
  assert.equal(search(idx, 'rag')[0].entry.id, '03-rag/_intro');
  assert.deepEqual(search(idx, ''), []);
  assert.deepEqual(search(idx, 'ξξξ'), []);
});
