import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { type Notebook, type Entry, type Kind, makeEntry, activeEntries, saveEntry } from './src/model';
import { readBook, writeBook } from './src/storage';
import { Action, Feather, Hit, Ionicons, Sheet, bold, heavy, medium, green, red, s } from './src/ui';
import { Home, Library, Navigation, type Tab } from './src/Overview';
import { Settings } from './src/Settings';
import { Editor } from './src/Editor';

const fonts = { [medium]: Manrope_500Medium, [bold]: Manrope_700Bold, [heavy]: Manrope_800ExtraBold, ...Feather.font, ...Ionicons.font };

export default function App() {
  const [loaded, fontError] = useFonts(fonts);
  const [book, setBook] = useState<Notebook | null>(null);
  const [failed, setFailed] = useState(false);
  const seq = useRef(0);

  const read = useCallback(() => {
    setFailed(false);
    readBook().then(setBook).catch(() => setFailed(true));
  }, []);
  useEffect(read, [read]);
  function update(next: Notebook) {
    setBook(next);
    const version = ++seq.current;
    writeBook(next).then(() => {
      if (version === seq.current) setFailed(false);
    }).catch(() => {
      if (version === seq.current) setFailed(true);
    });
  }

  return <SafeAreaProvider style={{ backgroundColor: '#E2E9E6' }}>
    <StatusBar style="dark" />
    <View style={[s.page, { width: '100%', maxWidth: 580, alignSelf: 'center' }]}>
      {book && (loaded || fontError) ? <>
        <Workspace book={book} update={update} failed={failed} />
        {failed && <Hit label="Reintentar guardado" press={() => update(book)} style={{ backgroundColor: red, padding: 14 }}>
          <Text style={{ textAlign: 'center', color: 'white' }}>No se han guardado los cambios. Toca para reintentar.</Text>
        </Hit>}
      </> : <View style={[s.center, s.flex, { padding: 30, gap: 16 }]}>
        {failed ? <>
          <Text>No se puede acceder a las notas. Revisa el almacenamiento disponible y vuelve a intentarlo.</Text>
          <Hit press={read} label="Reintentar" style={s.button}><Text style={{ color: 'white' }}>Reintentar</Text></Hit>
        </> : <ActivityIndicator size="large" color={green} />}
      </View>}
    </View>
  </SafeAreaProvider>;
}

function Workspace({ book, update, failed }: { book: Notebook; update: (book: Notebook) => void; failed: boolean }) {
  const [tab, setTab] = useState<Tab>('Inicio');
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const [settings, setSettings] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editor, setEditor] = useState<{ source: Entry; isNew: boolean } | null>(null);
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  function go(next: Tab) {
    Keyboard.dismiss();
    setTab(next);
    setAll(false);
    setQuery('');
    setNow(new Date());
  }
  function create(kind: Kind) {
    setCreating(false);
    setEditor({ source: makeEntry(kind), isNew: true });
  }
  function close() {
    if (editor?.isNew && tab !== 'Inicio') go(editor.source.kind === 'note' ? 'Notas' : 'Listas');
    setEditor(null);
    setNow(new Date());
  }
  if (editor) return <Editor {...editor} close={close} failed={failed}
    change={entry => update(entry ? saveEntry(book, entry) : { ...book, entries: book.entries.filter(e => e.id !== editor.source.id) })}
    remove={entry => { update(saveEntry(book, { ...entry, deleted: Date.now() })); close(); }} />;
  if (settings) return <Settings now={now} book={book} update={update} back={() => setSettings(false)} />;
  const props = { entries: activeEntries(book), now, create, open: (source: Entry) => setEditor({ source, isNew: false }) };
  return <>
    {tab === 'Inicio' && !all ? <Home {...props} name={book.name} settings={() => setSettings(true)} all={() => setAll(true)} /> :
      <Library key={all ? 'all' : tab} {...props} tab={tab === 'Inicio' ? 'Buscar' : tab} query={query} setQuery={setQuery}
        back={all ? () => go('Inicio') : undefined} />}
    <Navigation tab={tab} go={go} add={() => { Keyboard.dismiss(); setCreating(true); }} />
    {creating && <Sheet title="Crear" close={() => setCreating(false)}>
      <Action icon="edit-3" label="Nueva nota" detail="Escribe una idea o un apunte" press={() => create('note')} />
      <Action icon="check-square" label="Nueva lista" detail="Añade tareas y marca las que termines" tone="arena" press={() => create('list')} />
    </Sheet>}
  </>;
}
