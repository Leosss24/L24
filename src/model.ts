export const colors = ['menta', 'arena', 'lila', 'cielo', 'rosa'] as const;
export type Tone = typeof colors[number];
export type Kind = 'note' | 'list';
export type Item = { id: string; text: string; done: boolean };
export type Entry = {
  id: string;
  kind: Kind;
  title: string;
  body: string;
  items: Item[];
  tone: Tone;
  pinned: boolean;
  updated: number;
  example?: boolean;
  deleted?: number;
};

export type Notebook = { name: string; entries: Entry[] };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
export const item = (text = '', done = false): Item => ({ id: uid(), text, done });
export const makeEntry = (kind: Kind): Entry => ({
  id: uid(), title: '', body: '', items: kind === 'list' ? [item()] : [],
  kind, pinned: false, tone: kind === 'note' ? 'menta' : 'arena', updated: Date.now(),
});

export function initialNotebook(now = Date.now()): Notebook {
  const example = (title: string, tone: Tone, age: number, content: string | Item[], pinned = false): Entry => ({
    ...makeEntry(typeof content === 'string' ? 'note' : 'list'), title, tone, pinned, example: true,
    body: typeof content === 'string' ? content : '', items: Array.isArray(content) ? content : [],
    updated: now - age * 60000,
  });
  return { name: 'Leo', entries: [
    example('Ideas de viaje', 'menta', 1, 'Una ruta en tren por el norte de Italia.\n\nMilán, el lago de Como y las Dolomitas. Buscar alojamientos cerca de los senderos.', true),
    example('La compra', 'arena', 2, [item('Café', true), item('Pan', true), item('Tomates'), item('Aguacates'), item('Yogur natural')], true),
    example('Ideas para Leos', 'lila', 3, 'Un widget con mis notas favoritas y un modo oscuro para leer por la noche.'),
    example('Rutina de mañana', 'cielo', 4, [item('Beber agua', true), item('Salir a caminar'), item('Leer diez minutos'), item('Revisar el día')]),
    example('Libros pendientes', 'rosa', 5, 'El camino · Miguel Delibes\nLa sombra del viento · Carlos Ruiz Zafón\nNada · Carmen Laforet'),
  ] };
}

export const titleOf = (e: Entry) => e.title.trim() || (e.kind === 'list' ? 'Lista sin título' : 'Nota sin título');
export const progress = (e: Entry) => {
  const items = e.items.filter(row => row.text.trim());
  const done = items.filter(row => row.done).length;
  return { total: items.length, done, ratio: items.length ? done / items.length : 0 };
};
export const preview = (e: Entry) => {
  if (e.kind === 'note') return e.body.trim().replace(/\s+/g, ' ') || 'Sin contenido';
  const { done, total } = progress(e);
  return done + ' de ' + total + (total === 1 ? ' completado' : ' completados');
};
export const hasContent = (e: Entry) => !!(e.title.trim() || e.body.trim() || e.items.some(i => i.text.trim()));

export function saveEntry(book: Notebook, draft: Entry): Notebook {
  const entry = { ...draft, example: false, items: draft.items.filter(i => i.text.trim()) };
  return { ...book, entries: [entry, ...book.entries.filter(e => e.id !== draft.id)] };
}

export const activeEntries = (book: Notebook) =>
  book.entries.filter(e => !e.deleted).sort((a,b) => b.updated - a.updated);

const normalize = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function search(entries: Entry[], query: string) {
  const words = normalize(query).trim().split(/\s+/);
  return entries.filter(e => {
    const haystack = normalize([titleOf(e), e.body, ...e.items.map(i => i.text)].join(' '));
    return words.every(w => haystack.includes(w));
  });
}

export function parseBook(raw: string): Notebook {
  const value = JSON.parse(raw);
  if (!value || typeof value.name !== 'string' || !Array.isArray(value.entries) ||
      !value.entries.every((e: Entry) => e && typeof e.id === 'string' &&
        (e.kind === 'list' || e.kind === 'note') && typeof e.title === 'string' &&
        typeof e.body === 'string' && typeof e.updated === 'number' &&
        typeof e.pinned === 'boolean' && colors.includes(e.tone) && Array.isArray(e.items) &&
        e.items.every(i => i && typeof i.id === 'string' && typeof i.text === 'string' && typeof i.done === 'boolean'))) {
    throw Error('Datos de Leos no reconocidos');
  }
  return value;
}

export const dateLine = (when: Date) => {
  const text = when.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return text[0].toUpperCase() + text.slice(1);
};
export function shortDate(timestamp: number, now: Date) {
  const date = new Date(timestamp);
  if (date.toDateString() === now.toDateString()) return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Ayer';
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}
