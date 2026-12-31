import React, { type ComponentProps, type ReactNode } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Entry, Tone } from './model';

export const ink = '#162F30', dim = '#637272', green = '#12685D', paper = '#FAF9F5', red = '#B3403D', line = '#E5E8E3';
export const medium = 'ManropeMedium', bold = 'ManropeBold', heavy = 'ManropeExtra';
export const palette = {
  menta: { bg: '#DDEFE4', fg: '#236958', tint: '#AFD5BE' },
  arena: { bg: '#FCEACF', fg: '#A3551C', tint: '#F1CD9F' },
  lila: { bg: '#EDE6FA', fg: '#7757AB', tint: '#D6C6F0' },
  cielo: { bg: '#E1EEFA', fg: '#396C9C', tint: '#B9D7F2' },
  rosa: { bg: '#FBE2DC', fg: '#A8483D', tint: '#F2BFB4' },
} satisfies Record<Tone, object>;

export type Glyph = ComponentProps<typeof Ionicons>['name'];
export type FeatherName = ComponentProps<typeof Feather>['name'];
export { Feather, Ionicons };

export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  center: { alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  page: { flex: 1, backgroundColor: paper },
  content: { paddingHorizontal: 21, paddingBottom: 26 },
  h1: { fontFamily: heavy, fontSize: 33, color: ink, letterSpacing: -1.35, lineHeight: 44 },
  section: { fontFamily: heavy, fontSize: 21, color: ink, letterSpacing: -0.75 },
  title: { fontFamily: bold, fontSize: 16, color: ink, letterSpacing: -0.38 },
  body: { fontFamily: medium, color: ink, fontSize: 16, lineHeight: 24 },
  sub: { fontFamily: medium, color: dim, fontSize: 14, lineHeight: 21 },
  link: { fontFamily: bold, color: green, fontSize: 14 },
  caption: { fontFamily: bold, color: dim, fontSize: 12, letterSpacing: 0.6, textTransform: 'uppercase' },
  back: { height: 44, width: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  field: { backgroundColor: '#FFF', borderWidth: 1, borderColor: line, borderRadius: 16, paddingHorizontal: 16, minHeight: 54 },
  button: { minHeight: 51, borderRadius: 16, backgroundColor: green, paddingHorizontal: 22, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 8 },
  panel: { paddingHorizontal: 17, backgroundColor: 'white', borderRadius: 20, borderColor: line, borderWidth: 1 },
  shadow: Platform.select({ web: { boxShadow: '0px 4px 18px rgba(30,52,48,.09)' }, default: { shadowColor: '#163531', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.10, shadowRadius: 11, elevation: 3 } })!,
});

export function Hit({ label, press, children, style, selected, disabled, testID }: {
  label: string; press: () => void; children: ReactNode; style?: StyleProp<ViewStyle>;
  selected?: boolean; disabled?: boolean; testID?: string;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} testID={testID}
    accessibilityState={{ selected, disabled }} disabled={disabled} onPress={press}
    style={({ pressed }) => [style, pressed && { opacity: 0.58 }, disabled && { opacity: 0.42 }]}>
    {children}
  </Pressable>;
}

export function Header({ title, back, children }: { title: string; back?: () => void; children?: ReactNode }) {
  const { top } = useSafeAreaInsets();
  return <View style={[s.between, { paddingTop: top + 16, paddingBottom: 14, paddingHorizontal: 21 }]}>
    {back && <Hit label="Volver" press={back} style={[s.back, { marginLeft: -12, marginRight: 4 }]}><Feather name="arrow-left" size={23} color={ink} /></Hit>}
    <Text numberOfLines={1} style={[s.flex, back ? s.section : s.h1]}>{title}</Text>
    {children}
  </View>;
}

export function Brand() {
  return <View style={[s.row, { gap: 8 }]}>
    <Image source={require('../assets/icon.png')} style={{ width: 32, height: 32, borderRadius: 10 }} />
    <Text style={{ fontFamily: heavy, fontSize: 23, letterSpacing: -1, color: ink }}>Leos</Text>
  </View>;
}

export function Empty({ icon, title, detail, action, press }: {
  icon: Glyph; title: string; detail: string; action?: string; press?: () => void;
}) {
  return <View style={[s.center, { paddingVertical: 36, paddingHorizontal: 15, gap: 10 }]}>
    <View style={[s.center, { borderRadius: 26, width: 72, height: 72, backgroundColor: palette.menta.bg, marginBottom: 4 }]}>
      <Ionicons name={icon} size={34} color={green} />
    </View>
    <Text style={[s.section, { textAlign: 'center' }]}>{title}</Text>
    <Text style={[s.sub, { textAlign: 'center', maxWidth: 300 }]}>{detail}</Text>
    {action && press && <Hit label={action} press={press} style={[s.button, { marginTop: 10 }]}>
      <Feather name="plus" color="white" size={19} /><Text style={[s.title, { color: 'white' }]}>{action}</Text>
    </Hit>}
  </View>;
}

export function Sheet({ close, title, children }: { close: () => void; title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return <Modal animationType="fade" transparent visible onRequestClose={close}>
    <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
      <Pressable accessibilityLabel="Cerrar panel" onPress={close} style={[StyleSheet.absoluteFill, { backgroundColor: '#0A222665' }]} />
      <View style={{ width: '100%', maxWidth: 640, maxHeight: '90%', backgroundColor: paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 22, paddingTop: 15, paddingBottom: Math.max(insets.bottom, 20) }}>
        <View style={[s.between, { marginBottom: 14 }]}>
          <Text style={s.section}>{title}</Text>
          <Hit label="Cerrar" press={close} style={[s.back, { backgroundColor: '#EEEFE9', width: 38, height: 38 }]}><Feather name="x" size={20} color={ink} /></Hit>
        </View>
        <ScrollView keyboardShouldPersistTaps="handled">{children}</ScrollView>
      </View>
    </View>
  </Modal>;
}

export function Action({ label, icon, press, danger, detail, tone }: {
  label: string; icon: FeatherName; press: () => void; danger?: boolean; detail?: string; tone?: Tone;
}) {
  const color = danger ? red : tone ? palette[tone].fg : green;
  return <Hit label={label} press={press} style={[s.row, { gap: 14, minHeight: 64, paddingVertical: 10 }]}>
    <View style={[s.center, { width: 42, height: 42, borderRadius: 14, backgroundColor: danger ? '#FDE9E7' : palette[tone ?? 'menta'].bg }]}>
      <Feather name={icon} size={20} color={color} />
    </View>
    <View style={s.flex}>
      <Text style={[s.title, danger && { color: red }]}>{label}</Text>
      {detail && <Text style={s.sub}>{detail}</Text>}
    </View>
    <Feather name="chevron-right" size={18} color={dim} />
  </Hit>;
}

export function entryIcon(e: Entry): Glyph {
  switch (e.title.toLowerCase().trim()) {
    case 'ideas de viaje': return 'paper-plane-outline';
    case 'la compra': return 'basket-outline';
    case 'ideas para leos': return 'bulb-outline';
    case 'rutina de mañana': return 'sunny-outline';
    case 'libros pendientes': return 'book-outline';
    default: return e.kind === 'note' ? 'document-text-outline' : 'list-outline';
  }
}
