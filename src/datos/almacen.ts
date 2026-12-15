// Almacén local (IndexedDB). Todo queda en el dispositivo.
const NOMBRE = 'isla-mila';
const VERSION = 1;
export type Tienda = 'grabaciones' | 'estado';

let db: Promise<IDBDatabase> | null = null;

function abrir(): Promise<IDBDatabase> {
  if (!db) {
    db = new Promise((ok, mal) => {
      const r = indexedDB.open(NOMBRE, VERSION);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains('grabaciones')) d.createObjectStore('grabaciones');
        if (!d.objectStoreNames.contains('estado')) d.createObjectStore('estado');
      };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => mal(r.error);
    });
  }
  return db;
}

function pedir<T>(tienda: Tienda, modo: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  return abrir().then((d) => new Promise<T>((ok, mal) => {
    const tx = d.transaction(tienda, modo);
    const r = f(tx.objectStore(tienda));
    tx.oncomplete = () => ok(r.result as T);
    tx.onerror = () => mal(tx.error);
    tx.onabort = () => mal(tx.error);
  }));
}

export const leer = <T>(t: Tienda, k: string) => pedir<T | undefined>(t, 'readonly', (s) => s.get(k));
export const guardar = (t: Tienda, k: string, v: unknown) => pedir<IDBValidKey>(t, 'readwrite', (s) => s.put(v, k));
export const borrar = (t: Tienda, k: string) => pedir<undefined>(t, 'readwrite', (s) => s.delete(k));
export const claves = (t: Tienda) => pedir<IDBValidKey[]>(t, 'readonly', (s) => s.getAllKeys()).then((k) => k.map(String));
