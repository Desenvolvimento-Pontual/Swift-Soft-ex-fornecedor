import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';

import type { Profile360PeriodPreset } from 'api/customerProfile360';

const OPTIONS: Array<{ value: Profile360PeriodPreset; label: string }> = [
  { value: '3m', label: 'Últimos 3 meses' },
  { value: '6m', label: 'Últimos 6 meses' },
  { value: '12m', label: 'Últimos 12 meses' }
];

type PeriodPresetPickerProps = {
  value: Profile360PeriodPreset;
  onChange: (value: Profile360PeriodPreset) => void;
  disabled?: boolean;
};

export default function PeriodPresetPicker({ value, onChange, disabled }: PeriodPresetPickerProps) {
  return (
    <FormControl size="small" sx={{ minWidth: 200 }} disabled={disabled}>
      <InputLabel id="profile-360-period-label">Período</InputLabel>
      <Select
        labelId="profile-360-period-label"
        label="Período"
        value={value}
        onChange={(e) => onChange(e.target.value as Profile360PeriodPreset)}
      >
        {OPTIONS.map((opt) => (
          <MenuItem key={opt.value} value={opt.value}>
            {opt.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}
