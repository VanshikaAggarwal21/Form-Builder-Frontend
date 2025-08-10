const LAST_VALUES_KEY = 'formBuilder.lastValues.v1';

type ValuesMap = Record<string, Record<string, any>>; // formId -> values

function loadMap(): ValuesMap {
  try {
    const raw = localStorage.getItem(LAST_VALUES_KEY);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    return (obj && typeof obj === 'object') ? obj as ValuesMap : {};
  } catch {
    return {};
  }
}

function saveMap(map: ValuesMap) {
  try {
    localStorage.setItem(LAST_VALUES_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function loadLastValues(formId: string): Record<string, any> | null {
  const map = loadMap();
  return map[formId] ?? null;
}

export function saveLastValues(formId: string, values: Record<string, any>): void {
  const map = loadMap();
  map[formId] = values;
  saveMap(map);
}

export function clearLastValues(formId: string): void {
  const map = loadMap();
  if (formId in map) {
    delete map[formId];
    saveMap(map);
  }
}
