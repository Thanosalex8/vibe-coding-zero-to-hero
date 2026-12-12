// state.js — το μοναδικό σημείο όπου τα views μιλούν με την πρόοδο (progress.js).
import * as progress from './progress.js?v=f1401363';

export const isDone = (id) => progress.isDone(id);
export const markDone = (id) => progress.markDone(id);
export const levelsDone = (id) => progress.levelsDone(id);
export const markLevel = (id, n) => progress.markLevel(id, n);
export const lastOpened = () => progress.last();
export const setLastOpened = (id) => progress.setLast(id);
export const seenVersion = (id) => progress.seenVersion(id);
export const setSeen = (id, v) => progress.setSeen(id, v);
export const subscribe = (fn) => progress.subscribe(fn);

/** Όλα τα μαθήματα μιας ενότητας κατά σειρά: το εισαγωγικό είναι το Μάθημα 1, μετά τα θέματα κατά order. */
export function sectionEntries(section) {
  const topics = [...(section.topics || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return section.intro ? [section.intro, ...topics] : topics;
}

/** Σύνοψη για ενότητα ή όλη την εφαρμογή: { done, total }. */
export function summary(entries) {
  return { done: entries.filter((e) => isDone(e.id)).length, total: entries.length };
}
