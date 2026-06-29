import { Collection, HistoryItem } from '@/types';

const COLLECTIONS_KEY = 'api_client_collections';
const HISTORY_KEY = 'api_client_history';
const THEME_KEY = 'api_client_theme';

export function getCollections(): Collection[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(COLLECTIONS_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveCollections(collections: Collection[]): void {
  localStorage.setItem(COLLECTIONS_KEY, JSON.stringify(collections));
}

export function getHistory(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export function saveHistory(history: HistoryItem[]): void {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 100)));
}

export function addToHistory(item: HistoryItem): void {
  const history = getHistory();
  history.unshift(item);
  saveHistory(history);
}

export function getDarkMode(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = localStorage.getItem(THEME_KEY);
  return saved === null ? true : saved === 'dark';
}

export function saveDarkMode(dark: boolean): void {
  localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
}

export function exportCollection(collection: Collection): void {
  const blob = new Blob([JSON.stringify(collection, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${collection.name}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importCollection(file: File): Promise<Collection> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (!data.id || !data.name || !Array.isArray(data.requests)) {
          reject(new Error('Invalid collection format'));
          return;
        }
        resolve(data as Collection);
      } catch {
        reject(new Error('Failed to parse JSON file'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
