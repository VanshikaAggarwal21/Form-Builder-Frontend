import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FieldSchema, FormSchema } from '../types/form';

interface BuilderState {
  schema: FormSchema;
}

const createId = () => `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const initialState: BuilderState = {
  schema: {
    id: createId(),
    fields: [],
  },
};

export const builderSlice = createSlice({
  name: 'builder',
  initialState,
  reducers: {
    resetBuilder(state) {
      state.schema = { id: createId(), fields: [] };
    },
    setFields(state, action: PayloadAction<FieldSchema[]>) {
      state.schema.fields = action.payload;
    },
    addField(state, action: PayloadAction<Omit<FieldSchema, 'id' | 'name'>>) {
      const id = createId();
      const label = action.payload.label || 'Untitled';
      const autoNameBase = label.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'field';
      let name = autoNameBase;
      const existingNames = new Set(state.schema.fields.map((f) => f.name));
      let suffix = 1;
      while (existingNames.has(name)) {
        name = `${autoNameBase}_${suffix++}`;
      }
      state.schema.fields.push({ ...action.payload, id, name });
    },
    updateField(state, action: PayloadAction<{ id: string; changes: Partial<FieldSchema> }>) {
      const index = state.schema.fields.findIndex((f) => f.id === action.payload.id);
      if (index !== -1) {
        state.schema.fields[index] = { ...state.schema.fields[index], ...action.payload.changes };
      }
    },
    deleteField(state, action: PayloadAction<string>) {
      state.schema.fields = state.schema.fields.filter((f) => f.id !== action.payload);
    },
    moveField(state, action: PayloadAction<{ id: string; direction: 'up' | 'down' }>) {
      const index = state.schema.fields.findIndex((f) => f.id === action.payload.id);
      if (index === -1) return;
      const targetIndex = action.payload.direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= state.schema.fields.length) return;
      const fields = state.schema.fields;
      const temp = fields[index];
      fields[index] = fields[targetIndex];
      fields[targetIndex] = temp;
    },
  },
});

export const { resetBuilder, setFields, addField, updateField, deleteField, moveField } = builderSlice.actions;
export default builderSlice.reducer;
