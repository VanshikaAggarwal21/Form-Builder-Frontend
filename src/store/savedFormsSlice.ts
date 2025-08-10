import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { SavedForm, FormSchema } from '../types/form';

interface SavedFormsState {
  forms: SavedForm[];
}

const createId = () => `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

const initialState: SavedFormsState = {
  forms: [],
};

export const savedFormsSlice = createSlice({
  name: 'savedForms',
  initialState,
  reducers: {
    saveForm(state, action: PayloadAction<{ name: string; schema: FormSchema }>) {
      const { name, schema } = action.payload;
      const id = schema.id || createId();
      const createdAt = new Date().toISOString();
      // Replace if same id exists, else push new
      const saved: SavedForm = { ...schema, id, name, createdAt } as SavedForm;
      const index = state.forms.findIndex((f) => f.id === id);
      if (index !== -1) state.forms[index] = saved;
      else state.forms.unshift(saved);
    },
    deleteSavedForm(state, action: PayloadAction<string>) {
      state.forms = state.forms.filter((f) => f.id !== action.payload);
    },
    setSavedForms(state, action: PayloadAction<SavedForm[]>) {
      state.forms = action.payload;
    },
  },
});

export const { saveForm, deleteSavedForm, setSavedForms } = savedFormsSlice.actions;
export default savedFormsSlice.reducer;
