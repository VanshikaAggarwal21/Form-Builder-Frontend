export type FieldType =
  | 'text'
  | 'number'
  | 'textarea'
  | 'select'
  | 'radio'
  | 'checkbox'
  | 'date';

export interface OptionItem {
  id: string;
  label: string;
  value: string;
}

export interface ValidationRules {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  email?: boolean;
  passwordRule?: boolean; // min 8 chars and contains number
}

export interface DerivedConfig {
  isDerived: boolean;
  parentFieldIds: string[]; // references to other field ids
  formula: string; // expression referencing parent field names or ids
}

export interface FieldSchemaBase {
  id: string;
  name: string; // used in formulas and as key for values
  label: string;
  type: FieldType;
  placeholder?: string;
  defaultValue?: string | number | boolean | string[] | null;
  options?: OptionItem[]; // for select and radio
  validations?: ValidationRules;
  derived?: DerivedConfig;
}

export type FieldSchema = FieldSchemaBase;

export interface FormSchema {
  id: string; // schema id, aligns with saved form id
  name?: string; // only present when saved
  createdAt?: string; // ISO string when saved
  fields: FieldSchema[];
}

export interface SavedFormMeta {
  id: string;
  name: string;
  createdAt: string; // ISO
}

export interface SavedForm extends FormSchema {
  name: string;
  createdAt: string;
}

export type FieldValue = string | number | boolean | string[] | null | undefined;
