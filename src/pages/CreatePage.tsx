import { useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../store/store';
import { addField, deleteField, moveField, updateField } from '../store/builderSlice';
import { saveForm } from '../store/savedFormsSlice';
import type { FieldSchema, FieldType, OptionItem } from '../types/form';
import { Box, Button, Divider, IconButton, MenuItem, Select, Stack, Switch, TextField, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';

const fieldTypes: { label: string; value: FieldType }[] = [
  { label: 'Text', value: 'text' },
  { label: 'Number', value: 'number' },
  { label: 'Textarea', value: 'textarea' },
  { label: 'Select', value: 'select' },
  { label: 'Radio', value: 'radio' },
  { label: 'Checkbox', value: 'checkbox' },
  { label: 'Date', value: 'date' },
];

function CreatePage() {
  const dispatch = useDispatch();
  const schema = useSelector((s: RootState) => s.builder.schema);
  const fields = schema.fields;

  const handleAddField = useCallback((type: FieldType) => {
    const base: Omit<FieldSchema, 'id' | 'name'> = {
      label: 'New Field',
      type,
      placeholder: '',
      defaultValue: type === 'checkbox' ? false : '',
      validations: {},
      options: type === 'select' || type === 'radio' ? [] : undefined,
      derived: { isDerived: false, parentFieldIds: [], formula: '' },
    };
    dispatch(addField(base));
  }, [dispatch]);

  const handleSave = async () => {
    const name = window.prompt('Enter a name for this form');
    if (!name) return;
    // Save current builder schema
    dispatch(saveForm({ name, schema }));
    alert('Form saved! See it in My Forms and Preview');
  };

  const updateFieldValue = (id: string, changes: Partial<FieldSchema>) => {
    dispatch(updateField({ id, changes }));
  };

  const addOption = (id: string) => {
    const field = fields.find(f => f.id === id);
    if (!field) return;
    const options = field.options ? [...field.options] : [];
    const newOption: OptionItem = { id: `${Date.now()}`, label: 'Option', value: 'option' };
    options.push(newOption);
    updateFieldValue(id, { options });
  };

  const updateOption = (id: string, optId: string, key: 'label' | 'value', value: string) => {
    const field = fields.find(f => f.id === id);
    if (!field || !field.options) return;
    const options = field.options.map(o => o.id === optId ? { ...o, [key]: value } : o);
    updateFieldValue(id, { options });
  };

  const removeOption = (id: string, optId: string) => {
    const field = fields.find(f => f.id === id);
    if (!field || !field.options) return;
    const options = field.options.filter(o => o.id !== optId);
    updateFieldValue(id, { options });
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>Form Builder</Typography>

      <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap' }}>
        {fieldTypes.map(ft => (
          <Button key={ft.value} variant="contained" onClick={() => handleAddField(ft.value)}>
            Add {ft.label}
          </Button>
        ))}
        <Button variant="outlined" onClick={handleSave}>Save Form</Button>
      </Stack>

      <Divider sx={{ my: 2 }} />

      <Stack spacing={3}>
        {fields.map((f, index) => (
          <Box key={f.id} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
            <Stack spacing={2}>
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'center' }}>
                <TextField fullWidth label="Label" value={f.label} onChange={(e) => updateFieldValue(f.id, { label: e.target.value })} />
                <TextField fullWidth label="Name" value={f.name} onChange={(e) => updateFieldValue(f.id, { name: e.target.value })} />
                <Select fullWidth value={f.type} onChange={(e) => updateFieldValue(f.id, { type: e.target.value as any })}>
                  {fieldTypes.map(ft => (<MenuItem key={ft.value} value={ft.value}>{ft.label}</MenuItem>))}
                </Select>
                <TextField fullWidth label="Placeholder" value={f.placeholder ?? ''} onChange={(e) => updateFieldValue(f.id, { placeholder: e.target.value })} />
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2">Required</Typography>
                  <Switch checked={!!f.validations?.required} onChange={(e) => updateFieldValue(f.id, { validations: { ...f.validations, required: e.target.checked } })} />
                  <IconButton disabled={index === 0} onClick={() => dispatch(moveField({ id: f.id, direction: 'up' }))}><ArrowUpwardIcon /></IconButton>
                  <IconButton disabled={index === fields.length - 1} onClick={() => dispatch(moveField({ id: f.id, direction: 'down' }))}><ArrowDownwardIcon /></IconButton>
                  <IconButton color="error" onClick={() => dispatch(deleteField(f.id))}><DeleteIcon /></IconButton>
                </Stack>
              </Stack>

              {f.type === 'checkbox' ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2">Default Checked</Typography>
                  <Switch
                    checked={Boolean(f.defaultValue)}
                    onChange={(e) => updateFieldValue(f.id, { defaultValue: e.target.checked })}
                  />
                </Stack>
              ) : f.type === 'number' ? (
                <TextField fullWidth type="number" label="Default Value" value={(f.defaultValue as any) ?? ''} onChange={(e) => updateFieldValue(f.id, { defaultValue: e.target.value === '' ? '' : Number(e.target.value) })} />
              ) : f.type === 'date' ? (
                <TextField fullWidth type="date" label="Default Value" InputLabelProps={{ shrink: true }} value={(f.defaultValue as any) ?? ''} onChange={(e) => updateFieldValue(f.id, { defaultValue: e.target.value })} />
              ) : (f.type === 'select' || f.type === 'radio') ? (
                <Select fullWidth value={(f.defaultValue as any) ?? ''} onChange={(e) => updateFieldValue(f.id, { defaultValue: e.target.value })}>
                  {(f.options ?? []).map(opt => (
                    <MenuItem key={opt.id} value={opt.value}>{opt.label}</MenuItem>
                  ))}
                </Select>
              ) : (
                <TextField fullWidth label="Default Value" value={(f.defaultValue as any) ?? ''} onChange={(e) => updateFieldValue(f.id, { defaultValue: e.target.value })} />
              )}

              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <TextField type="number" label="Min Length" value={f.validations?.minLength ?? ''} onChange={(e) => updateFieldValue(f.id, { validations: { ...f.validations, minLength: e.target.value ? Number(e.target.value) : undefined } })} />
                <TextField type="number" label="Max Length" value={f.validations?.maxLength ?? ''} onChange={(e) => updateFieldValue(f.id, { validations: { ...f.validations, maxLength: e.target.value ? Number(e.target.value) : undefined } })} />
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2">Email</Typography>
                  <Switch checked={!!f.validations?.email} onChange={(e) => updateFieldValue(f.id, { validations: { ...f.validations, email: e.target.checked } })} />
                </Stack>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2">Password Rule</Typography>
                  <Switch checked={!!f.validations?.passwordRule} onChange={(e) => updateFieldValue(f.id, { validations: { ...f.validations, passwordRule: e.target.checked } })} />
                </Stack>
              </Stack>

              {(f.type === 'select' || f.type === 'radio') && (
                <Box>
                  <Typography variant="subtitle2">Options</Typography>
                  <Stack spacing={1}>
                    {(f.options ?? []).map(opt => (
                      <Stack key={opt.id} direction={{ xs: 'column', md: 'row' }} spacing={1}>
                        <TextField label="Label" value={opt.label} onChange={(e) => updateOption(f.id, opt.id, 'label', e.target.value)} />
                        <TextField label="Value" value={opt.value} onChange={(e) => updateOption(f.id, opt.id, 'value', e.target.value)} />
                        <Button color="error" onClick={() => removeOption(f.id, opt.id)}>Remove</Button>
                      </Stack>
                    ))}
                    <Button variant="outlined" onClick={() => addOption(f.id)}>Add Option</Button>
                  </Stack>
                </Box>
              )}

              <Box>
                <Typography variant="subtitle2">Derived Field</Typography>
                <Stack spacing={1}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Typography variant="body2">Is Derived</Typography>
                    <Switch checked={!!f.derived?.isDerived} onChange={(e) => updateFieldValue(f.id, { derived: { ...(f.derived ?? { isDerived: false, parentFieldIds: [], formula: '' }), isDerived: e.target.checked } })} />
                  </Stack>
                  {f.derived?.isDerived && (
                    <>
                      <Typography variant="body2">Select Parent Fields</Typography>
                      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1}>
                        {fields.filter(p => p.id !== f.id).map(p => (
                          <Stack key={p.id} direction="row" spacing={1} alignItems="center">
                            <Switch
                              checked={f.derived?.parentFieldIds?.includes(p.id) ?? false}
                              onChange={(e) => {
                                const existing = new Set(f.derived?.parentFieldIds ?? []);
                                if (e.target.checked) existing.add(p.id); else existing.delete(p.id);
                                updateFieldValue(f.id, { derived: { ...(f.derived ?? { isDerived: true, parentFieldIds: [], formula: '' }), parentFieldIds: Array.from(existing) } });
                              }}
                            />
                            <Typography variant="body2">{p.label} ({p.name})</Typography>
                          </Stack>
                        ))}
                      </Stack>
                      <TextField
                        fullWidth
                        label="Formula (use parent field names, e.g., E(dob))"
                        value={f.derived?.formula ?? ''}
                        onChange={(e) => updateFieldValue(f.id, { derived: { ...(f.derived ?? { isDerived: true, parentFieldIds: [], formula: '' }), formula: e.target.value } })}
                      />
                    </>
                  )}
                </Stack>
              </Box>
            </Stack>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

export default CreatePage;
