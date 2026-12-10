import { ReactNode } from 'react';

import CloseOutlined from '@ant-design/icons/CloseOutlined';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField, { TextFieldProps } from '@mui/material/TextField';

export type FleetNativeSelectWithClearProps = Omit<TextFieldProps, 'select' | 'type'> & {
  select: true;
  children: ReactNode;
  /** Mostra o X mesmo com valor vazio (ex.: reiniciar o seletor de tanque). */
  clearAlways?: boolean;
  onClear?: () => void;
};

export default function FleetNativeSelectWithClear({
  select: _select = true,
  children,
  onClear,
  clearAlways = false,
  SelectProps,
  InputProps,
  InputLabelProps,
  size = 'small',
  disabled,
  value,
  ...rest
}: FleetNativeSelectWithClearProps) {
  const str = String(value ?? '');
  const showClear = Boolean(onClear && !disabled && (clearAlways || str.length > 0));

  return (
    <TextField
      select
      size={size}
      disabled={disabled}
      value={value}
      SelectProps={{ native: true, ...SelectProps }}
      InputLabelProps={{ shrink: true, ...InputLabelProps }}
      InputProps={{
        ...InputProps,
        endAdornment: (
          <InputAdornment
            position="end"
            sx={{
              ml: 2,
              mr: 0.5,
              maxHeight: 36,
              alignSelf: 'center'
            }}
          >
            {showClear ? (
              <IconButton
                size="small"
                color="error"
                aria-label="Limpar seleção"
                sx={{ mr: 0.25 }}
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.stopPropagation();
                  onClear?.();
                }}
              >
                <CloseOutlined />
              </IconButton>
            ) : null}
          </InputAdornment>
        )
      }}
      {...rest}
    >
      {children}
    </TextField>
  );
}
