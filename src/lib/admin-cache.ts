// Tiny in-memory cache for admin screens: revisiting a section shows the
// last loaded rows instantly while fresh data loads in the background.
const store = new Map<string, unknown>();
export function adminCacheGet<T>(key: string): T | undefined {
  return store.get(key) as T | undefined;
}
export function adminCacheSet(key: string, value: unknown): void {
  store.set(key, value);
}
