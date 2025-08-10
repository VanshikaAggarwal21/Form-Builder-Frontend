const KEY = 'formBuilder.lastActiveFormId.v1';

export function getLastActiveFormId(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setLastActiveFormId(id: string) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // ignore
  }
}
