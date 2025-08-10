import { configureStore } from '@reduxjs/toolkit';
import builderReducer from './builderSlice';
import savedFormsReducer from './savedFormsSlice';
import { loadSavedFormsFromStorage, persistSavedFormsToStorage } from '../utils/localStorage';

export const store = configureStore({
  reducer: {
    builder: builderReducer,
    savedForms: savedFormsReducer,
  },
  preloadedState: {
    savedForms: {
      forms: loadSavedFormsFromStorage(),
    },
  },
});

// Persist saved forms to localStorage on changes
let previousFormsJson = JSON.stringify(store.getState().savedForms.forms);
store.subscribe(() => {
  const currentForms = store.getState().savedForms.forms;
  const currentJson = JSON.stringify(currentForms);
  if (currentJson !== previousFormsJson) {
    persistSavedFormsToStorage(currentForms);
    previousFormsJson = currentJson;
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
