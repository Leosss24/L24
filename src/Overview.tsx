import React, { useState } from 'react';
import { FlatList, Image, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Entry, type Kind, dateLine, preview, progress, search, shortDate, titleOf } from './model';
import { Brand, Empty, Feather, Header, Hit, Ionicons, bold, dim, entryIcon, green, heavy, ink, line, palette, s, type Glyph } from './ui';

export type Tab = 'Inicio' | 'Notas' | 'Listas' | 'Buscar';
type Props = {
  entries: Entry[]; now: Date; create: (kind: Kind) => void; open: (e: Entry) => void;
};
const tabs: { title: Tab; icon: Glyph; active: Glyph }[] = [
  { title: 'Inicio', icon: 'home-outline', active: 'home' },
  { title: 'Notas', icon: 'document-text-outline', active: 'document-text' },
  { title: 'Listas', icon: 'checkbox-outline', active: 'checkbox' },
  { title: 'Buscar', icon: 'search-outline', active: 'search' },
];

export function Navigation({ tab, go, add }: { tab: Tab; go: (tab: Tab) => void; add: () => void }) {
  const { bottom } = useSafeAreaInsets();
  return <View style={[s.row, css.navBar, { paddingBottom: Math.max(9, bottom) }]}>
    {tabs.map(({ title, icon, active }, i) => <React.Fragment key={title}>
      {i === 2 && <Hit label="Crear" press={add} style={[s.center, css.add]}>
        <Feather name="plus" color="white" size={29} />
      </Hit>}
      <Hit label={title} press={() => go(title)} selected={tab === title} style={[s.flex, s.center, { height: 54, gap: 4 }]}>
        <Ionicons name={tab === title ? active : icon} size={23} color={tab === title ? green : dim} />
        <Text style={{ color: tab === title ? green : dim, fontSize: 11, fontFamily: tab === title ? heavy : bold }}>{title}</Text>
      </Hit>
    </React.Fragment>)}
  </View>;
}

function Pinned({ entry, open }: { entry: Entry; open: () => void }) {
  const { bg, fg, tint } = palette[entry.tone];
  return <Hit label={'Abrir ' + titleOf(entry)} press={open} style={[css.card, { backgroundColor: bg }]}>
    <View style={s.between}>
      <Ionicons name={entryIcon(entry)} size={25} color={fg} />
      <Ionicons name="pin" size={18} color={fg} style={{ transform: [{ rotate: '32deg' }], opacity: 0.78 }} />
    </View>
    <Text numberOfLines={1} style={[s.title, { fontFamily: heavy, fontSize: 17, marginTop: 13 }]}>{titleOf(entry)}</Text>
    <Text numberOfLines={2} style={[s.sub, { color: '#475D59', fontSize: 13, lineHeight: 19, marginTop: 4 }]}>{preview(entry)}</Text>
    {entry.kind === 'list' && <View style={{ height: 6, backgroundColor: tint, borderRadius: 4, marginTop: 10 }}>
      <View style={{ width: `${progress(entry).ratio * 100}%`, height: 6, backgroundColor: fg, borderRadius: 4 }} />
    </View>}
  </Hit>;
}

export function EntryRow({ entry, now, open, showPin = false }: {
  entry: Entry; now: Date; open: () => void; showPin?: boolean;
}) {
  const { bg, fg } = palette[entry.tone];
  return <Hit label={'Abrir ' + titleOf(entry)} press={open} style={[s.row, { gap: 13 }]}>
    <View style={[s.center, { backgroundColor: bg, height: 46, width: 46, borderRadius: 15 }]}>
      <Ionicons name={entryIcon(entry)} size={23} color={fg} />
    </View>
    <View style={[s.flex, { paddingVertical: 13, borderBottomWidth: 1, borderColor: line, gap: 3 }]}>
      <View style={[s.row, { gap: 6 }]}>
        <Text style={[s.title, s.flex]} numberOfLines={1}>{titleOf(entry)}</Text>
        {entry.pinned && showPin && <Ionicons name="pin" size={15} color={green} />}
        <Text style={{ fontSize: 12, color: dim, fontFamily: bold }}>{shortDate(entry.deleted ?? entry.updated, now)}</Text>
      </View>
      <Text style={[s.sub, { fontSize: 13.5 }]} numberOfLines={1}>{preview(entry)}</Text>
    </View>
  </Hit>;
}

export function Home({ name, settings, all, entries, create, open, now }: Props & {
  name: string; settings: () => void; all: () => void;
}) {
  const width = Math.min(useWindowDimensions().width, 580);
  const { top } = useSafeAreaInsets();
  const height = Math.max(239, Math.min(333, width * 0.667));
  const pinned = entries.filter(e => e.pinned);
  const recent = entries.filter(e => !e.pinned).slice(0, 5);
  return <ScrollView style={s.page} showsVerticalScrollIndicator={false} contentInsetAdjustmentBehavior="never">
    <View style={{ height: height + top, backgroundColor: '#FFE7C7' }}>
      <Image source={require('../assets/lago.png')} resizeMode="stretch" style={{ position: 'absolute', width: '100%', height, bottom: 0 }} />
      <View style={{ paddingHorizontal: 22, paddingTop: top + 14 }}>
        <View style={s.between}>
          <Brand />
          <Hit label="Ajustes" press={settings} style={[s.center, css.gear]}><Ionicons name="settings-outline" size={21} color={ink} /></Hit>
        </View>
        <View style={{ width: '71%', marginTop: height * 0.047 }}>
          <Text style={[s.h1, { fontSize: width < 360 ? 31 : 36 }]} numberOfLines={1} adjustsFontSizeToFit>Hola, {name}</Text>
          <Text style={[s.sub, { fontFamily: bold, marginTop: 2, color: '#45514A', fontSize: width < 360 ? 13 : 15 }]}>{dateLine(now)}</Text>
        </View>
      </View>
    </View>
    <View style={s.content}>
      <View style={[s.row, css.compose, s.shadow]}>
        <Hit press={() => create('note')} label="Nueva nota" style={[s.row, s.flex, { gap: 13, paddingLeft: 18, height: 60 }]}>
          <Feather name="edit-3" size={22} color={green} />
          <Text style={[s.body, { color: dim, fontSize: 15 }]}>Escribe una nota…</Text>
        </Hit>
        <View style={{ height: 24, width: 1, backgroundColor: line }} />
        <Hit press={() => create('list')} label="Nueva lista" style={[s.center, { width: 58, height: 60 }]}>
          <Ionicons name="list-outline" size={26} color={green} />
        </Hit>
      </View>
      {pinned.length > 0 && <>
        <Text style={[s.section, { marginTop: 24, marginBottom: 13 }]}>Fijadas</Text>
        <View style={css.grid}>
          {pinned.map(entry => <Pinned key={entry.id} entry={entry} open={() => open(entry)} />)}
        </View>
      </>}
      {recent.length > 0 && <>
        <View style={[s.between, { marginTop: 17, marginBottom: 1 }]}>
          <Text style={s.section}>Recientes</Text>
          <Hit label="Ver todo" press={all} style={[s.row, { gap: 2, minHeight: 44 }]}>
            <Text style={s.link}>Ver todo</Text><Feather name="chevron-right" size={16} color={green} />
          </Hit>
        </View>
        {recent.map(entry => <EntryRow entry={entry} key={entry.id} now={now} open={() => open(entry)} />)}
      </>}
      {entries.length === 0 && <Empty icon="create-outline" title="Tu primera nota" detail="Apunta una idea o crea una lista. Fija lo que quieras tener siempre a mano." action="Nueva nota" press={() => create('note')} />}
    </View>
  </ScrollView>;
}

export function Library({ tab, entries, now, create, open, query, setQuery, back }: Props & {
  tab: Exclude<Tab, 'Inicio'>; query: string; setQuery: (q: string) => void; back?: () => void;
}) {
  const [sortAZ, setSort] = useState(false);
  const kind = tab === 'Notas' ? 'note' : 'list';
  const adding = kind === 'note' ? 'Nueva nota' : 'Nueva lista';
  const data = tab === 'Buscar' ? search(entries, query) : entries.filter(e => e.kind === kind);
  if (sortAZ) data.sort((a, b) => titleOf(a).localeCompare(titleOf(b), 'es'));
  return <View style={s.page}>
    <Header title={back ? 'Todas las entradas' : tab} back={back}>
      {tab !== 'Buscar' && <Hit press={() => create(kind)} label={adding} style={[s.back, { backgroundColor: green }]}>
        <Feather name="plus" color="white" size={24} />
      </Hit>}
    </Header>
    <View style={{ paddingHorizontal: 21 }}>
      {tab === 'Buscar' && <View style={[s.row, s.field, { gap: 10 }]}>
        <Feather name="search" color={dim} size={20} />
        <TextInput autoFocus={!back} returnKeyType="search" value={query} onChangeText={setQuery}
          placeholder="Buscar notas y listas" accessibilityLabel="Buscar notas y listas" placeholderTextColor={dim}
          style={[s.flex, s.body, { height: 50, padding: 0 }]} />
        {query !== '' && <Hit press={() => setQuery('')} label="Borrar búsqueda" style={s.back}><Feather name="x" color={dim} size={18} /></Hit>}
      </View>}
      <View style={[s.between, { marginTop: 6 }]}>
        <Text style={s.sub}>{data.length} {data.length === 1 ? 'resultado' : 'resultados'}</Text>
        <Hit label="Cambiar orden" press={() => setSort(v => !v)} style={[s.row, { gap: 5, height: 44 }]}>
          <Text style={s.link}>{sortAZ ? 'De A a Z' : 'Más recientes'}</Text><Feather name="repeat" color={green} size={15} />
        </Hit>
      </View>
    </View>
    <FlatList keyboardShouldPersistTaps="handled" data={data} keyExtractor={e => e.id} contentContainerStyle={s.content}
      renderItem={({ item }) => <EntryRow entry={item} now={now} open={() => open(item)} showPin />}
      ListEmptyComponent={tab === 'Buscar' ?
        <Empty icon="search-outline" title="Sin resultados" detail={query ? 'Prueba con otras palabras.' : 'Aquí aparecerán tus notas y listas.'} /> :
        <Empty icon={kind === 'note' ? 'document-text-outline' : 'list-outline'} title={'Todavía no tienes ' + tab.toLowerCase()}
          detail={kind === 'note' ? 'Guarda una idea para más tarde.' : 'Organiza tus pendientes y marca los que termines.'} action={adding} press={() => create(kind)} />} />
  </View>;
}

const css = StyleSheet.create({
  gear: { width: 40, height: 40, borderRadius: 22, backgroundColor: '#FFFDF4B0' },
  compose: { backgroundColor: 'white', height: 60, borderRadius: 19, marginTop: -26 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexGrow: 1, flexBasis: '45%', borderRadius: 21, minHeight: 142, padding: 16 },
  navBar: { backgroundColor: '#FFF', borderTopWidth: 1, borderColor: line, paddingTop: 8, paddingHorizontal: 6 },
  add: { width: 54, height: 54, borderRadius: 27, backgroundColor: green, marginHorizontal: 10 },
});
