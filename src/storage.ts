import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { initialNotebook, parseBook, type Notebook } from './model';

const key = 'leos.notebook.v1';
export async function readBook(): Promise<Notebook> {
  const raw = Platform.OS === 'web' ? localStorage.getItem(key) : await AsyncStorage.getItem(key);
  if (raw !== null) return parseBook(raw);
  const book = initialNotebook();
  await writeBook(book);
  return book;
}

// Avoid a slow native write overtaking a newer edit. On the web save before
// returning control to Safari, including when a tab closes during typing.
let pending = Promise.resolve();
export async function writeBook(book: Notebook) {
  const json = JSON.stringify(book);
  if (Platform.OS === 'web') {
    localStorage.setItem(key, json);
    return;
  }
  pending = pending.catch(() => {}).then(() => AsyncStorage.setItem(key, json));
  return pending;
}
