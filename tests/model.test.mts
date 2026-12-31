import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activeEntries, dateLine, initialNotebook, item, makeEntry, parseBook, saveEntry,
  search, shortDate, progress, hasContent
} from '../src/model.ts';

test('La primera apertura y la lectura posterior conservan los mismos identificadores', () => {
  const book = initialNotebook();
  assert.deepEqual(parseBook(JSON.stringify(book)), book);
  assert.throws(() => parseBook('{"name": "Leo", "entries": [null]}'));
  assert.throws(() => parseBook('datos dañados'));
});

test('El guardado actualiza una sola entrada y protege los ejemplos editados', () => {
  const book = initialNotebook();
  const original = book.entries[0];
  const next = saveEntry(book, { ...original, body: 'Una idea propia' });
  assert.equal(next.entries.length, book.entries.length);
  assert.deepEqual(next.entries.filter(e => !e.example).map(e => e.id), [original.id]);
  assert.notEqual(book.entries[0].body, next.entries[0].body);
});

test('El progreso ignora las filas en blanco y nunca divide entre cero', () => {
  const empty = makeEntry('list');
  assert.equal(hasContent(empty), false);
  assert.deepEqual(progress(empty), { done: 0, total: 0, ratio: 0 });
  const entry = { ...empty, items: [item('  ', true), item('Sal'), item('Café', true)] };
  assert.deepEqual(progress(entry), { done: 1, total: 2, ratio: 0.5 });
  assert.equal(saveEntry(initialNotebook(), entry).entries[0].items.length, 2);
});

test('La búsqueda combina términos de título y contenido, sin tildes ni distinción de mayúsculas', () => {
  const entries = activeEntries(initialNotebook());
  assert.equal(search(entries, 'CAFE  compra').length, 1);
  assert.equal(search(entries, 'ideas MILAN')[0].title, 'Ideas de viaje');
  assert.equal(search(entries, '  ').length, entries.length);
});

test('Una entrada en la papelera no forma parte del contenido activo', () => {
  const book = initialNotebook();
  const entry = book.entries[2];
  const trash = saveEntry(book, { ...entry, deleted: Date.now() });
  assert.ok(!activeEntries(trash).find(e => e.id === entry.id));
  const restored = saveEntry(trash, { ...entry, updated: Date.now() + 10 });
  assert.equal(activeEntries(restored)[0].id, entry.id);
});

test('Las fechas siguen la hora local al cruzar el año', () => {
  const now = new Date(2027, 0, 1, 0, 5);
  assert.equal(shortDate(new Date(2026, 11, 31, 23, 58).getTime(), now), 'Ayer');
  assert.match(dateLine(now), /1 de enero/);
});
