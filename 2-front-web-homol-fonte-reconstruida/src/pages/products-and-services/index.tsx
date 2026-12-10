import Grid from '@mui/material/Grid';
import Box from '@mui/material/Box';
import MainCard from 'components/MainCard';

import ProductsTab from 'sections/products/ProductsTab';

export default function ProductsAndServicesPage() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <MainCard title="Produtos e Serviços" contentSX={{ p: 0 }}>
          <Box sx={{ pt: 0 }}>
            <ProductsTab />
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
}
