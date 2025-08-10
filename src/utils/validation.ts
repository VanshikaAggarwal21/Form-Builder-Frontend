import type { FieldSchema, FieldValue, ValidationRules } from '../types/form';

export function validateValue(value: FieldValue, field: FieldSchema): string[] {
  const errors: string[] = [];
  const rules: ValidationRules | undefined = field.validations;
  const str = value === null || value === undefined ? '' : String(value);

  if (rules?.required) {
    if (field.type === 'checkbox') {
      if (!value) errors.push('This field is required');
    } else {
      if (str.trim().length === 0) errors.push('This field is required');
    }
  }

  if (typeof rules?.minLength === 'number' && str.length < rules.minLength) {
    errors.push(`Minimum length is ${rules.minLength}`);
  }
  if (typeof rules?.maxLength === 'number' && str.length > rules.maxLength) {
    errors.push(`Maximum length is ${rules.maxLength}`);
  }
  if (rules?.email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (str && !emailRegex.test(str)) errors.push('Enter a valid email');
  }
  if (rules?.passwordRule) {
    if (str.length < 8 || !/[0-9]/.test(str)) {
      errors.push('Password must be 8+ chars and include a number');
    }
  }

  return errors;
}
