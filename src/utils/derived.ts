import { Parser } from 'expr-eval';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
dayjs.extend(customParseFormat);
import type { FieldSchema } from '../types/form';

export function evaluateDerivedFields(
  fields: FieldSchema[],
  values: Record<string, any>
): Record<string, any> {
  const result: Record<string, any> = { ...values };
  const parser = new Parser({ allowMemberAccess: false });

  // add helper function ageFromDob(dateStr)
  const helpers = {
    now: () => Date.now(),
    msInYear: 365.25 * 24 * 60 * 60 * 1000,
    ageFromDob: (dateStr: string) => {
      if (!dateStr) return null;
      // Try strict known formats first, then fallback
      const formats = ['YYYY-MM-DD', 'MM/DD/YYYY', 'DD/MM/YYYY'];
      let d = dayjs(dateStr, formats, true);
      if (!d.isValid()) d = dayjs(dateStr); // loose parse fallback
      if (!d.isValid()) return null;
      const years = Math.floor(dayjs().diff(d, 'year', true));
      return years;
    },
  } as Record<string, any>;

  // Build a permissive scope exposing all fields by name as a fallback
  const allByName: Record<string, any> = {};
  for (const f of fields) {
    allByName[f.name] = result[f.name];
  }

  for (const field of fields) {
    const cfg = field.derived;
    if (!cfg?.isDerived || !cfg.formula) continue;
    try {
      const expr = parser.parse(cfg.formula);
      // Scope variables by field names. Prefer declared parents, but include all as fallback
      const scope: Record<string, any> = { ...helpers, ...allByName };
      if (Array.isArray(cfg.parentFieldIds) && cfg.parentFieldIds.length > 0) {
        for (const parentId of cfg.parentFieldIds) {
          const parent = fields.find((f) => f.id === parentId);
          if (!parent) continue;
          const variableName = parent.name;
          scope[variableName] = result[variableName];
        }
      }
      const computed = expr.evaluate(scope);
      result[field.name] = computed;
    } catch (e) {
      // if formula fails, set undefined to avoid breaking UI
      result[field.name] = undefined;
    }
  }
  return result;
}
