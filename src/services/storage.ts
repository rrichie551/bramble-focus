import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, sanitize } from '../state/model';

const KEY = 'bramble:state:v1';

export async function loadState(): Promise<AppState | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? sanitize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
export function saveState(state: AppState, immediate = false) {
  const write = () => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => undefined);
  if (timer) clearTimeout(timer);
  if (immediate) return write();
  timer = setTimeout(write, 300);
}

export async function clearState() {
  await AsyncStorage.removeItem(KEY);
}
