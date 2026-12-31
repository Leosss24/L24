import React, { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, hasContent, item, progress, type Entry, type Item } from './model';
import { Action, Feather, Hit, Ionicons, Sheet, bold, dim, green, ink, line, medium, palette, s } from './ui';

type Props = {
  source: Entry; isNew: boolean; change: (entry: Entry | null) => void; close: () => void;
  remove: (entry: Entry) => void; failed: boolean;
};

// React Native Web implements the Enter key with blurOnSubmit. The native
// editor uses submitBehavior so moving between list items keeps the keyboard.
const nextField = Platform.OS === 'web' ? { numberOfLines: 1, blurOnSubmit: true } : {};

export function Editor({ source, isNew, change, close, remove, failed }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const [entry, setEntry] = useState(source);
  const [changed, setChanged] = useState(false);
  const [trash, setTrash] = useState(false);
  const fields = useRef(new Map<string, React.ComponentRef<typeof TextInput>>());
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const bodyRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const color = palette[entry.tone];
  const list = entry.kind === 'list';
  const empty = !hasContent(entry);
  const { done, total, ratio } = progress(entry);

  function edit(patch: Partial<Entry>) {
    const next = { ...entry, ...patch, updated: Date.now() };
    setEntry(next);
    setChanged(true);
    change(hasContent(next) ? next : isNew ? null : source);
  }
  function updateItem(id: string, patch: Partial<Item>) {
    edit({ items: entry.items.map(i => i.id === id ? { ...i, ...patch } : i) });
  }
  function addItem() {
    const last = entry.items[entry.items.length - 1];
    if (last && !last.text.trim()) {
      fields.current.get(last.id)?.focus();
      return;
    }
    const next = item();
    edit({ items: [...entry.items, next] });
    requestAnimationFrame(() => {
      fields.current.get(next.id)?.focus();
      scroll.current?.scrollToEnd({ animated: true });
    });
  }
  function openFirst() {
    if (!list) bodyRef.current?.focus();
    else if (entry.items.length) fields.current.get(entry.items[0].id)?.focus();
    else addItem();
  }
  function finish() {
    Keyboard.dismiss();
    if (changed && empty && !isNew) setTrash(true);
    else close();
  }
  return <KeyboardAvoidingView style={[s.page, { paddingTop: top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <View style={[s.row, { paddingHorizontal: 10, paddingVertical: 9 }]}>
      <Hit label="Volver" press={finish} style={s.back}><Feather name="arrow-left" size={23} color={ink} /></Hit>
      <View style={s.flex} />
      <Hit label={entry.pinned ? 'Desfijar' : 'Fijar'} press={() => edit({ pinned: !entry.pinned })} style={s.back}>
        <Ionicons name={entry.pinned ? 'pin' : 'pin-outline'} size={23} color={entry.pinned ? green : dim} style={{ transform: [{ rotate: '32deg' }] }} />
      </Hit>
      <Hit label="Mover a la papelera" disabled={empty && isNew} press={() => { Keyboard.dismiss(); setTrash(true); }} style={s.back}>
        <Feather name="trash-2" size={20} color={dim} />
      </Hit>
      <Hit label="Listo" press={finish} style={[s.center, { marginHorizontal: 8, backgroundColor: green, borderRadius: 19, minHeight: 40, paddingHorizontal: 18 }]}>
        <Text style={{ color: 'white', fontFamily: bold, fontSize: 15 }}>Listo</Text>
      </Hit>
    </View>
    <ScrollView style={s.flex} ref={scroll} contentContainerStyle={[s.content, { flexGrow: 1 }]} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive">
      <View style={[s.between, { marginTop: 12, marginBottom: 15 }]}>
        <View style={[s.row, { gap: 7, borderRadius: 13, backgroundColor: color.bg, paddingVertical: 8, paddingHorizontal: 12 }]}>
          <Ionicons name={list ? 'list' : 'document-text-outline'} size={18} color={color.fg} />
          <Text style={[s.link, { color: color.fg }]}>{list ? 'Lista' : 'Nota'}</Text>
        </View>
        <View style={s.row}>
          {colors.map(tone => <Hit key={tone} label={'Color ' + tone} press={() => edit({ tone })}
            selected={entry.tone === tone} style={[s.center, { paddingVertical: 8, paddingHorizontal: 4 }]}>
            <View style={[s.center, { height: 28, width: 28, borderRadius: 14, backgroundColor: palette[tone].bg,
              borderWidth: entry.tone === tone ? 1.5 : 1, borderColor: entry.tone === tone ? color.fg : palette[tone].tint }]}>
              {entry.tone === tone && <Feather name="check" size={14} color={color.fg} />}
            </View>
          </Hit>)}
        </View>
      </View>
      <TextInput {...nextField} autoFocus={isNew} value={entry.title} onChangeText={title => edit({ title })}
        accessibilityLabel="Título" placeholder="Título" placeholderTextColor="#86918E"
        returnKeyType="next" submitBehavior="submit" onSubmitEditing={openFirst} multiline scrollEnabled={false}
        style={[s.h1, { fontSize: 30, lineHeight: 40, padding: 0, marginBottom: 17 }]} />
      {list ? <>
        {!!total && <View style={{ marginBottom: 15 }}>
          <Text style={s.sub}>{done} de {total} {total === 1 ? 'completado' : 'completados'}</Text>
          <View style={{ height: 6, backgroundColor: color.bg, borderRadius: 4, marginTop: 9 }}>
            <View style={{ width: `${ratio * 100}%`, height: 6, backgroundColor: color.fg, borderRadius: 4 }} />
          </View>
        </View>}
        {entry.items.map((row, i) => <View style={css.item} key={row.id}>
          <Hit label={(row.done ? 'Desmarcar ' : 'Marcar ') + (row.text || 'elemento ' + (i + 1))}
            press={() => updateItem(row.id, { done: !row.done })} style={[s.back, { marginLeft: -9 }]} selected={row.done}>
            <Ionicons name={row.done ? 'checkmark-circle' : 'ellipse-outline'} color={row.done ? green : '#84918D'} size={25} />
          </Hit>
          <TextInput {...nextField} value={row.text} ref={field => { if (field) fields.current.set(row.id, field); else fields.current.delete(row.id); }}
            placeholder="Elemento" accessibilityLabel={'Elemento ' + (i + 1)} placeholderTextColor={dim}
            onChangeText={text => updateItem(row.id, { text })} returnKeyType="next" multiline scrollEnabled={false} submitBehavior="submit"
            onSubmitEditing={() => i === entry.items.length - 1 ? addItem() : fields.current.get(entry.items[i + 1].id)?.focus()}
            style={[s.flex, s.body, { paddingVertical: 12 }, row.done && { color: dim, textDecorationLine: 'line-through' }]} />
          <Hit label={'Quitar elemento ' + (i + 1)} press={() => edit({ items: entry.items.filter(x => x.id !== row.id) })}
            style={[s.back, { marginRight: -10 }]}><Feather name="x" size={17} color={dim} /></Hit>
        </View>)}
        <Hit label="Añadir elemento" press={addItem} style={[s.row, { gap: 9, paddingVertical: 17, paddingLeft: 2 }]}>
          <Feather name="plus" color={green} size={22} />
          <Text style={[s.link, { fontSize: 16 }]}>Añadir elemento</Text>
        </Hit>
      </> : <TextInput value={entry.body} onChangeText={body => edit({ body })} ref={bodyRef}
        accessibilityLabel="Contenido" placeholder="Empieza a escribir…" placeholderTextColor="#7A8885"
        textAlignVertical="top" multiline scrollEnabled={false} style={css.text} />}
    </ScrollView>
    <View style={[s.row, s.center, { gap: 6, paddingTop: 9, paddingBottom: Math.max(bottom, 12) }]}>
      {!failed && !empty && <Feather name="check" size={15} color={green} />}
      <Text style={s.sub}>{failed ? 'Error al guardar' : empty ? 'Guardado automático' : 'Guardado en este dispositivo'}</Text>
    </View>
    {trash && <Sheet title="¿Mover a la papelera?" close={() => setTrash(false)}>
      <Text style={[s.body, { marginBottom: 14 }]}>Podrás recuperar {list ? 'esta lista' : 'esta nota'} desde Ajustes.</Text>
      <Action icon="trash-2" label="Confirmar borrado" danger press={() => remove(empty ? source : entry)} />
      <Action icon="arrow-left" label="Seguir editando" press={() => setTrash(false)} />
    </Sheet>}
  </KeyboardAvoidingView>;
}

const css = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', minHeight: 54, borderBottomWidth: 1, borderColor: line },
  text: { fontFamily: medium, color: ink, fontSize: 17, lineHeight: 28, padding: 0, minHeight: 250, flexGrow: 1 },
});
