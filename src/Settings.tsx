import React, { useState } from 'react';
import { Keyboard, Platform, ScrollView, Share, Text, TextInput, View } from 'react-native';
import { type Entry, type Notebook, titleOf, activeEntries } from './model';
import { Action, Empty, Header, Hit, Sheet, dim, green, s } from './ui';
import { EntryRow } from './Overview';

async function exportEntries(book: Notebook) {
  const message = activeEntries(book).map(entry => {
    const content = entry.kind === 'note' ? entry.body :
      entry.items.map(i => (i.done ? '[x] ' : '[ ] ') + i.text).join('\n');
    return titleOf(entry) + '\n' + content;
  }).join('\n\n——————————\n\n');
  if (Platform.OS === 'web') {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([message], { type: 'text/plain;charset=utf-8' }));
    link.download = 'Leos.txt';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  } else {
    await Share.share({ message });
  }
}

export function Settings({ book, update, back, now }: {
  book: Notebook; update: (book: Notebook) => void; back: () => void; now: Date;
}) {
  const [name, setName] = useState(book.name);
  const [trash, setTrash] = useState(false);
  const [selected, setSelected] = useState<Entry | null>(null);
  const [confirm, setConfirm] = useState<'examples' | 'delete' | 'exportError' | null>(null);
  const removed = book.entries.filter(e => e.deleted).sort((a,b) => b.deleted! - a.deleted!);
  const hasExamples = book.entries.some(e => e.example);
  const clean = name.trim() || book.name;
  function saveName() {
    Keyboard.dismiss();
    setName(clean);
    if (clean !== book.name) update({ ...book, name: clean });
  }
  if (trash) return <View style={s.page}>
    <Header title="Papelera" back={() => setTrash(false)} />
    <ScrollView contentContainerStyle={s.content}>
      {!removed.length && <Empty icon="trash-outline" title="La papelera está vacía" detail="Aquí podrás recuperar las notas y listas que borres." />}
      {removed.map(entry => <EntryRow key={entry.id} entry={entry} now={now} open={() => setSelected(entry)} />)}
    </ScrollView>
    {selected && <Sheet title={confirm === 'delete' ? '¿Borrar para siempre?' : 'Entrada eliminada'} close={() => { setSelected(null); setConfirm(null); }}>
      <Text style={s.title} numberOfLines={2}>{titleOf(selected)}</Text>
      {confirm !== 'delete' ? <>
        <Text style={[s.sub, { marginVertical: 8 }]} numberOfLines={5}>{selected.body || selected.items.map(i => i.text).join(', ')}</Text>
        <Action label="Restaurar" icon="rotate-ccw" press={() => {
          update({ ...book, entries: book.entries.map(e => e.id === selected.id ? { ...e, updated: Date.now(), deleted: undefined } : e) });
          setSelected(null);
        }} />
        <Action label="Borrar para siempre" icon="trash-2" danger press={() => setConfirm('delete')} />
      </> : <>
        <Text style={s.sub}>Esta acción no se puede deshacer.</Text>
        <Action label="Eliminar definitivamente" icon="trash-2" danger press={() => {
          update({ ...book, entries: book.entries.filter(e => e.id !== selected.id) });
          setSelected(null);
          setConfirm(null);
        }} />
        <Action label="Cancelar" icon="x" press={() => setConfirm(null)} />
      </>}
    </Sheet>}
  </View>;
  return <View style={s.page}>
    <Header title="Ajustes" back={() => { saveName(); back(); }} />
    <ScrollView contentContainerStyle={[s.content, { gap: 16 }]} keyboardShouldPersistTaps="handled">
      <Text style={s.caption}>Tu nombre</Text>
      <View style={[s.field, s.row, { gap: 8 }]}>
        <TextInput value={name} onChangeText={setName} placeholder="Nombre" accessibilityLabel="Nombre" placeholderTextColor={dim}
          maxLength={24} returnKeyType="done" onSubmitEditing={saveName} style={[s.flex, s.body, { minHeight: 50 }]} />
        <Hit press={saveName} label="Guardar nombre" style={[s.center, { minHeight: 44 }]}>
          <Text style={[s.link, { color: clean === book.name ? dim : green }]}>{clean === book.name ? 'Guardado' : 'Guardar'}</Text>
        </Hit>
      </View>
      <Text style={[s.caption, { marginTop: 10 }]}>Tu contenido</Text>
      <View style={s.panel}>
        <Action icon="trash" label="Papelera" detail={removed.length ? 'Entradas eliminadas · ' + removed.length : 'Vacía'} press={() => { saveName(); setTrash(true); }} />
        {!!activeEntries(book).length && <Action label="Exportar a texto" icon="download" tone="cielo" detail="Todas las notas y listas activas" press={() => exportEntries(book).catch(() => setConfirm('exportError'))} />}
        {hasExamples && <Action label="Quitar ejemplos" icon="layers" tone="arena" detail="Conserva lo que has editado" press={() => { saveName(); setConfirm('examples'); }} />}
      </View>
      <View style={[s.panel, { paddingVertical: 17, gap: 7 }]}>
        <Text style={s.title}>Guardado local</Text>
        <Text style={s.sub}>{Platform.OS === 'web'
          ? 'Tus datos se guardan en este navegador para esta dirección. Si cambia la dirección del PC o borras los datos del sitio, podrías perder el acceso a tus notas.'
          : 'Tus datos se guardan en Expo Go en este dispositivo. Si eliminas la aplicación, puedes perder las notas.'}</Text>
        <Text style={s.sub}>Safari y Expo Go guardan copias separadas. Exporta lo que quieras conservar antes de cambiar de entorno.</Text>
      </View>
      <Text style={[s.sub, { textAlign: 'center' }]}>Leos · 0.1.0</Text>
    </ScrollView>
    {confirm === 'examples' && <Sheet title="¿Quitar los ejemplos?" close={() => setConfirm(null)}>
      <Text style={[s.body, { marginBottom: 10 }]}>Se eliminarán los ejemplos originales, incluidos los de la papelera. Las notas y listas que hayas creado o editado se conservarán.</Text>
      <Action icon="layers" label="Quitar ejemplos originales" danger press={() => {
        update({ ...book, entries: book.entries.filter(e => !e.example) });
        setConfirm(null);
      }} />
      <Action icon="x" label="Cancelar" press={() => setConfirm(null)} />
    </Sheet>}
    {confirm === 'exportError' && <Sheet title="No se ha podido exportar" close={() => setConfirm(null)}>
      <Text style={s.body}>Vuelve a intentarlo desde un navegador que permita descargas o desde Expo Go.</Text>
    </Sheet>}
  </View>;
}
