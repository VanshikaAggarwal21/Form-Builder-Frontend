const SUBMISSIONS_KEY = 'formBuilder.submissions.v1';

interface SubmissionRecord {
  id: string;
  formId: string;
  createdAt: string; // ISO date
  data: Record<string, any>;
}

function loadAll(): Record<string, SubmissionRecord[]> {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_KEY);
    if (!raw) return {};
    const obj = JSON.parse(raw);
    return (obj && typeof obj === 'object') ? obj : {};
  } catch {
    return {};
  }
}

function saveAll(map: Record<string, SubmissionRecord[]>) {
  try {
    localStorage.setItem(SUBMISSIONS_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function saveSubmission(formId: string, data: Record<string, any>): SubmissionRecord {
  const all = loadAll();
  const record: SubmissionRecord = {
    id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
    formId,
    createdAt: new Date().toISOString(),
    data,
  };
  const list = all[formId] ?? [];
  list.unshift(record);
  all[formId] = list;
  saveAll(all);
  return record;
}

export function loadSubmissions(formId: string): SubmissionRecord[] {
  const all = loadAll();
  return all[formId] ?? [];
}
