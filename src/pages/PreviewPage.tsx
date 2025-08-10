import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import type { FieldSchema } from '../types/form';
import { Box, Button, List, ListItem, ListItemButton, ListItemText, Stack, Typography } from '@mui/material';
import { validateValue } from '../utils/validation';
import { evaluateDerivedFields } from '../utils/derived';
import RenderedField from '../components/RenderedField';
import { loadLastValues, saveLastValues, clearLastValues } from '../utils/lastValues';
import { useMemo as useReactMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector as useReduxSelector } from 'react-redux';
import type { RootState as AppRootState } from '../store/store';

export default function PreviewPage() {
  // If a formId param is provided, we could in future load that schema from saved forms
  const params = useParams();
  const savedForms = useReduxSelector((s: AppRootState) => s.savedForms.forms);
  const activeFieldsFromSaved = useReactMemo(() => {
    if (!params.formId) return null;
    const found = savedForms.find(f => f.id === params.formId);
    return found?.fields ?? null;
  }, [params.formId, savedForms]);
  const fields = activeFieldsFromSaved ?? useSelector((s: RootState) => s.builder.schema.fields);
  const formId = (params.formId ?? 'builder-current');
  if (!params.formId) {
    // Always show saved forms list for bare /preview
    const forms = savedForms;
    return (
      <Box>
        <Typography variant="h5" gutterBottom>Preview</Typography>
        {forms.length === 0 ? (
          <Typography variant="body2" sx={{ mt: 2 }}>
            No forms found. Build a form in Create first.
          </Typography>
        ) : (
          <>
            <Typography variant="body2" sx={{ mt: 2, mb: 1 }}>Select a form to preview:</Typography>
            <List>
              {forms.map(f => (
                <ListItem key={f.id} disablePadding>
                  <ListItemButton component={Link} to={`/preview/${f.id}`}>
                    <ListItemText primary={f.name} secondary={new Date(f.createdAt).toLocaleString()} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </>
        )}
      </Box>
    );
  }
  if (!fields || fields.length === 0) {
    // If a :formId was provided but no fields found
    return (
      <Box>
        <Typography variant="h5" gutterBottom>Preview</Typography>
        <Typography variant="body2" sx={{ mt: 2 }}>
          Saved form not found or has no fields. Please open a valid form from My Forms.
        </Typography>
      </Box>
    );
  }
  const [values, setValues] = useState<Record<string, any>>(() => {
    let last: Record<string, any> | null = null;
    try {
      last = loadLastValues(formId);
    } catch {
      // corrupted localStorage; clear and continue
      try { clearLastValues(formId); } catch {}
    }
    if (last && typeof last === 'object') {
      // Ensure only known fields are present; drop stale keys
      const sanitized: Record<string, any> = {};
      for (const f of fields) sanitized[f.name] = last![f.name] ?? (f.defaultValue ?? '');
      return sanitized;
    }
    const init: Record<string, any> = {};
    for (const f of fields) init[f.name] = f.defaultValue ?? '';
    return init;
  });
  // Re-sanitize if schema changes or form id changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  const nonDerivedFields = useMemo(() => fields.filter(f => !f.derived?.isDerived), [fields]);
  const derivedFields = useMemo(() => fields.filter(f => f.derived?.isDerived), [fields]);

  // Compute display values (derived applied) without mutating state to avoid loops
  const displayValues = useMemo(() => evaluateDerivedFields(fields, values), [fields, values]);

  const onChange = (name: string, value: any) => {
    setValues(prev => ({ ...prev, [name]: value }));
  };

  const onSubmit = () => {
    const nextErrors: Record<string, string[]> = {};
    for (const f of fields) {
      const errs = validateValue(displayValues[f.name], f);
      if (errs.length) nextErrors[f.name] = errs;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      // Persist only known field names to avoid future shape mismatches
      const toSave: Record<string, any> = {};
      for (const f of fields) toSave[f.name] = displayValues[f.name];
      saveLastValues(formId, toSave);
      alert('Saved!');
    }
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Preview</Typography>
      <Stack spacing={2}>
        {[...nonDerivedFields, ...derivedFields].map((f: FieldSchema) => (
          <Box key={f.id}>
            <RenderedField
              field={f}
              value={displayValues[f.name]}
              onChange={(name, value) => {
                if (f.derived?.isDerived) return; // read-only in preview
                onChange(name, value);
              }}
            />
            {!!errors[f.name]?.length && (
              <Typography color="error" variant="caption">{errors[f.name].join(', ')}</Typography>
            )}
          </Box>
        ))}
      </Stack>
      <Button variant="contained" sx={{ mt: 2 }} onClick={onSubmit}>Submit</Button>
    </Box>
  );
}
