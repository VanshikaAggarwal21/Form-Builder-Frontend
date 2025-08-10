import type { SavedForm } from '../types/form';

const STORAGE_KEY = 'formBuilder.forms.v1';

export function loadSavedFormsFromStorage(): SavedForm[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as SavedForm[];
    return [];
  } catch {
    return [];
  }
}

export function persistSavedFormsToStorage(forms: SavedForm[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(forms));
  } catch {
    // ignore
  }
}
