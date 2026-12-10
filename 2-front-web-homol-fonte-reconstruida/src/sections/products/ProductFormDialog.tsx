import { useRef, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import FormHelperText from '@mui/material/FormHelperText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import InputAdornment from '@mui/material/InputAdornment';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import IconButton from '@mui/material/IconButton';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import * as Yup from 'yup';
import { Formik } from 'formik';

import AppstoreOutlined from '@ant-design/icons/AppstoreOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import CloseOutlined from '@ant-design/icons/CloseOutlined';

import { createProduct, updateProduct, type UpdateProductDTO, type Product } from 'api/products';
import { openSnackbar } from 'api/snackbar';
import { bindMask, digitsOnly, formatMoneyBR } from 'utils/mask';

type Props = {
  open: boolean;
  onClose: () => void;
  editingId?: string | null;
  initial?: Partial<Product>;
  onSaved: () => void;
};

const UNIDADES = [
  { value: 'UNIDADE', label: 'Unidade' },
  { value: 'LITRO', label: 'Litro' },
  { value: 'GALAO', label: 'Galão' }
];

const schema = Yup.object({
  name: Yup.string().required('Nome é obrigatório').min(2, 'Mínimo 2 caracteres'),
  code: Yup.string().nullable().max(50, 'Máx. 50 caracteres'),
  description: Yup.string().nullable().max(500, 'Máx. 500 caracteres'),
  defaultUnit: Yup.string().required('Unidade padrão é obrigatória'),
  costPrice: Yup.string()
    .required('Preço de custo é obrigatório')
    .test('valid-cost', 'Preço de custo inválido', (value) => !!value && digitsOnly(value).length > 0),
  salePrice: Yup.string()
    .required('Preço de venda é obrigatório')
    .test('valid-sale', 'Preço de venda inválido', (value) => !!value && digitsOnly(value).length > 0)
});

export default function ProductFormDialog({ open, onClose, editingId, initial, onSaved }: Props) {
  const isEdit = Boolean(editingId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const costPriceRef = useRef<HTMLInputElement | null>(null);
  const salePriceRef = useRef<HTMLInputElement | null>(null);

  const toMoneyBR = (value: number | undefined) => {
    if (typeof value !== 'number' || Number.isNaN(value)) return '';
    const cents = Math.round(value * 100);
    return formatMoneyBR(String(cents));
  };

  const parseMoneyBR = (value: string) => {
    const d = digitsOnly(value);
    if (!d) return NaN;
    return Number(d) / 100;
  };

  const handleClose = () => {
    if (!isSubmitting) onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              color: 'white',
              display: 'grid',
              placeItems: 'center'
            }}
          >
            {isEdit ? <EditOutlined /> : <AppstoreOutlined />}
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {isEdit ? 'Editar Produto' : 'Novo Produto'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isEdit ? 'Atualize os dados do produto' : 'Cadastre um novo produto'}
            </Typography>
          </Box>
        </Stack>
        <IconButton onClick={handleClose} disabled={isSubmitting}>
          <CloseOutlined />
        </IconButton>
      </DialogTitle>

      <Formik
        enableReinitialize
        initialValues={{
          name: initial?.name ?? '',
          code: initial?.code ?? '',
          description: initial?.description ?? '',
          active: initial?.active ?? true,
          defaultUnit: (initial as any)?.defaultUnit ?? 'UNIDADE',
          costPrice: toMoneyBR((initial as any)?.costPrice),
          salePrice: toMoneyBR((initial as any)?.salePrice)
        }}
        validationSchema={schema}
        onSubmit={async (values, { setSubmitting, setErrors }) => {
          try {
            setIsSubmitting(true);
            const costPrice = parseMoneyBR(values.costPrice as unknown as string);
            const salePrice = parseMoneyBR(values.salePrice as unknown as string);
            if (Number.isNaN(costPrice) || Number.isNaN(salePrice)) {
              setErrors({
                costPrice: Number.isNaN(costPrice) ? 'Preço de custo inválido' : undefined,
                salePrice: Number.isNaN(salePrice) ? 'Preço de venda inválido' : undefined
              } as any);
              return;
            }
            const trimmedCode = values.code?.trim();
            const basePayload: any = {
              name: values.name.trim(),
              description: values.description?.trim() || null,
              active: values.active,
              defaultUnit: values.defaultUnit,
              costPrice,
              salePrice
            };
            if (trimmedCode) {
              basePayload.code = trimmedCode;
            }
            if (isEdit && editingId) {
              await updateProduct(editingId, basePayload as UpdateProductDTO);
              openSnackbar({
                open: true,
                message: 'Produto atualizado!',
                variant: 'alert',
                alert: { color: 'success' }
              } as any);
            } else {
              const pricingBasis =
                values.defaultUnit === 'LITRO'
                  ? 'PER_LITER'
                  : 'PER_UNIT';
              await createProduct({ ...(basePayload as any), pricingBasis });
              openSnackbar({
                open: true,
                message: 'Produto criado!',
                variant: 'alert',
                alert: { color: 'success' }
              } as any);
            }
            onSaved();
            onClose();
          } catch (err: any) {
            const msg = err?.response?.data?.message || err.message || 'Falha ao salvar';
            setErrors({ name: msg });
            openSnackbar({
              open: true,
              message: msg,
              variant: 'alert',
              alert: { color: 'error' }
            } as any);
          } finally {
            setSubmitting(false);
            setIsSubmitting(false);
          }
        }}
      >
        {({ values, errors, touched, handleBlur, handleChange, handleSubmit, isSubmitting, setFieldValue }) => (
          <>
            <DialogContent dividers>
              <Stack spacing={2}>
                <Stack gap={1}>
                  <InputLabel htmlFor="product-name">Nome *</InputLabel>
                  <OutlinedInput
                    id="product-name"
                    name="name"
                    value={values.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={Boolean(touched.name && errors.name)}
                  />
                  {touched.name && errors.name && (
                    <FormHelperText error>{errors.name as string}</FormHelperText>
                  )}
                </Stack>

                <Stack gap={1}>
                  <InputLabel htmlFor="product-code">Código</InputLabel>
                  <OutlinedInput
                    id="product-code"
                    name="code"
                    value={values.code ?? ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Ex.: GAS-001"
                  />
                </Stack>

                <Stack gap={1}>
                  <InputLabel htmlFor="product-description">Descrição</InputLabel>
                  <TextField
                    id="product-description"
                    name="description"
                    value={values.description ?? ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    multiline
                    minRows={2}
                    inputProps={{ maxLength: 500 }}
                  />
                </Stack>

                <FormControl fullWidth size="small">
                  <InputLabel id="product-defaultUnit">Unidade padrão *</InputLabel>
                  <Select
                    labelId="product-defaultUnit"
                    id="product-defaultUnit"
                    name="defaultUnit"
                    value={values.defaultUnit}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    label="Unidade padrão *"
                    error={Boolean(touched.defaultUnit && errors.defaultUnit)}
                  >
                    {UNIDADES.map((u) => (
                      <MenuItem key={u.value} value={u.value}>
                        {u.label}
                      </MenuItem>
                    ))}
                  </Select>
                  {touched.defaultUnit && errors.defaultUnit && (
                    <FormHelperText error>{errors.defaultUnit as string}</FormHelperText>
                  )}
                </FormControl>

                <Stack gap={1}>
                  <InputLabel htmlFor="product-costPrice">Preço de custo *</InputLabel>
                  <OutlinedInput
                    id="product-costPrice"
                    name="costPrice"
                    inputRef={costPriceRef}
                    value={values.costPrice as any}
                    onChange={bindMask('costPrice', setFieldValue, formatMoneyBR, costPriceRef)}
                    onBlur={handleBlur}
                    error={Boolean(touched.costPrice && errors.costPrice)}
                    startAdornment={<InputAdornment position="start">R$</InputAdornment>}
                  />
                  {touched.costPrice && errors.costPrice && (
                    <FormHelperText error>{errors.costPrice as string}</FormHelperText>
                  )}
                </Stack>

                <Stack gap={1}>
                  <InputLabel htmlFor="product-salePrice">Preço de venda *</InputLabel>
                  <OutlinedInput
                    id="product-salePrice"
                    name="salePrice"
                    inputRef={salePriceRef}
                    value={values.salePrice as any}
                    onChange={bindMask('salePrice', setFieldValue, formatMoneyBR, salePriceRef)}
                    onBlur={handleBlur}
                    error={Boolean(touched.salePrice && errors.salePrice)}
                    startAdornment={<InputAdornment position="start">R$</InputAdornment>}
                  />
                  {touched.salePrice && errors.salePrice && (
                    <FormHelperText error>{errors.salePrice as string}</FormHelperText>
                  )}
                </Stack>

                <FormControlLabel
                  control={
                    <Switch
                      name="active"
                      checked={values.active}
                      onChange={handleChange}
                      color="primary"
                    />
                  }
                  label="Ativo"
                />
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleClose} color="secondary">
                Cancelar
              </Button>
              <Button onClick={() => handleSubmit()} variant="contained" disabled={isSubmitting}>
                {isEdit ? 'Salvar' : 'Criar'}
              </Button>
            </DialogActions>
          </>
        )}
      </Formik>
    </Dialog>
  );
}
