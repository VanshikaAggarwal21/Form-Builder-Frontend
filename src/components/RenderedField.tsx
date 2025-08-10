import { TextField as MuiTextField, Checkbox, FormControlLabel, RadioGroup, Radio, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import type { FieldSchema } from '../types/form';

interface Props {
  field: FieldSchema;
  value: any;
  onChange: (name: string, value: any) => void;
}

export default function RenderedField({ field, value, onChange }: Props) {
  const commonProps = {
    name: field.name,
    value: value ?? '',
    onChange: (e: any) => onChange(field.name, e.target.value),
    placeholder: field.placeholder,
    fullWidth: true,
  } as any;

  switch (field.type) {
    case 'text':
      return <MuiTextField label={field.label} {...commonProps} />;
    case 'number':
      return <MuiTextField label={field.label} type="number" {...commonProps} value={value ?? ''} onChange={(e) => onChange(field.name, e.target.value === '' ? '' : Number(e.target.value))} />;
    case 'textarea':
      return <MuiTextField label={field.label} multiline minRows={3} {...commonProps} />;
    case 'date':
      return <MuiTextField label={field.label} type="date" InputLabelProps={{ shrink: true }} {...commonProps} />;
    case 'checkbox':
      return (
        <FormControlLabel
          control={
            <Checkbox
              checked={!!value}
              onChange={(e) => onChange(field.name, e.target.checked)}
            />
          }
          label={field.label}
        />
      );
    case 'radio':
      return (
        <FormControl fullWidth>
          <RadioGroup
            row
            value={value ?? ''}
            onChange={(e) => onChange(field.name, e.target.value)}
          >
            {(field.options ?? []).map((opt) => (
              <FormControlLabel key={opt.id} value={opt.value} control={<Radio />} label={opt.label} />
            ))}
          </RadioGroup>
        </FormControl>
      );
    case 'select':
      return (
        <FormControl fullWidth>
          <InputLabel>{field.label}</InputLabel>
          <Select label={field.label} value={value ?? ''} onChange={(e) => onChange(field.name, e.target.value)}>
            {(field.options ?? []).map((opt) => (
              <MenuItem key={opt.id} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      );
    default:
      return null;
  }
}
