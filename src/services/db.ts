import type { AnnotationItem, TextHighlight } from '../types/course';

const DB_NAME = 'int312_learning_hub_db';
const DB_VERSION = 1;
const STORE_HIGHLIGHTS = 'highlights';
const STORE_ANNOTATIONS = 'annotations';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_HIGHLIGHTS)) {
        const hl = db.createObjectStore(STORE_HIGHLIGHTS, { keyPath: 'id' });
        hl.createIndex('topicId', 'topicId', { unique: false });
        hl.createIndex('unitId', 'unitId', { unique: false });
      }
      if (!db.objectStoreNames.contains(STORE_ANNOTATIONS)) {
        const an = db.createObjectStore(STORE_ANNOTATIONS, { keyPath: 'id' });
        an.createIndex('topicId', 'topicId', { unique: false });
        an.createIndex('unitId', 'unitId', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    const req = fn(store);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    tx.oncomplete = () => db.close();
  });
}

// Highlights API
export async function getAllHighlights(): Promise<TextHighlight[]> {
  try {
    return await runTx<TextHighlight[]>(STORE_HIGHLIGHTS, 'readonly', (s) => s.getAll());
  } catch {
    return [];
  }
}

export async function getHighlightsForTopic(topicId: string): Promise<TextHighlight[]> {
  try {
    return await runTx<TextHighlight[]>(STORE_HIGHLIGHTS, 'readonly', (s) =>
      s.index('topicId').getAll(topicId)
    );
  } catch {
    return [];
  }
}

export async function saveHighlight(item: TextHighlight): Promise<void> {
  await runTx(STORE_HIGHLIGHTS, 'readwrite', (s) => s.put(item));
}

export async function deleteHighlight(id: string): Promise<void> {
  await runTx(STORE_HIGHLIGHTS, 'readwrite', (s) => s.delete(id));
}

export async function clearAllHighlights(): Promise<void> {
  await runTx(STORE_HIGHLIGHTS, 'readwrite', (s) => s.clear());
}

// Annotations API
export async function getAllAnnotations(): Promise<AnnotationItem[]> {
  try {
    return await runTx<AnnotationItem[]>(STORE_ANNOTATIONS, 'readonly', (s) => s.getAll());
  } catch {
    return [];
  }
}

export async function getAnnotationsForTopic(topicId: string): Promise<AnnotationItem[]> {
  try {
    return await runTx<AnnotationItem[]>(STORE_ANNOTATIONS, 'readonly', (s) =>
      s.index('topicId').getAll(topicId)
    );
  } catch {
    return [];
  }
}

export async function saveAnnotation(item: AnnotationItem): Promise<void> {
  await runTx(STORE_ANNOTATIONS, 'readwrite', (s) => s.put(item));
}

export async function deleteAnnotation(id: string): Promise<void> {
  await runTx(STORE_ANNOTATIONS, 'readwrite', (s) => s.delete(id));
}

export async function replaceAnnotationsForTopic(
  topicId: string,
  items: AnnotationItem[]
): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ANNOTATIONS, 'readwrite');
    const store = tx.objectStore(STORE_ANNOTATIONS);
    const idx = store.index('topicId');
    const cursorReq = idx.openKeyCursor(IDBKeyRange.only(topicId));
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (cursor) {
        store.delete(cursor.primaryKey);
        cursor.continue();
      } else {
        for (const item of items) {
          store.put(item);
        }
      }
    };
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export async function clearAllAnnotations(): Promise<void> {
  await runTx(STORE_ANNOTATIONS, 'readwrite', (s) => s.clear());
}
