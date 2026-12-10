// material-ui
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Theme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Notification from './Notification';
import MobileSection from './MobileSection';
import SessionTimer from 'components/SessionTimer';

import useConfig from 'hooks/useConfig';
import useAuth from 'hooks/useAuth';
import { MenuOrientation, APP_DEFAULT_PATH } from 'config';
import DrawerHeader from 'layout/Dashboard/Drawer/DrawerHeader';

import HomeOutlined from '@ant-design/icons/HomeOutlined';

// ==============================|| HEADER - CONTENT ||============================== //

export default function HeaderContent() {
  const { pathname } = useLocation();
  const { menuOrientation } = useConfig();
  const { expiresIn } = useAuth();
  const downLG = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));
  const isHome = pathname === '/home' || pathname === '/';

  return (
    <>
      {menuOrientation === MenuOrientation.HORIZONTAL && !downLG && <DrawerHeader open={true} />}
      {/* Voltar à home (visível quando não está na home) */}
      {!downLG && !isHome && (
        <Button
          component={RouterLink}
          to={APP_DEFAULT_PATH}
          startIcon={<HomeOutlined />}
          variant="text"
          size="small"
          sx={{ mr: 1, color: 'text.secondary' }}
        >
          Voltar à home
        </Button>
      )}
      {/* Spacer para empurrar os itens para a direita */}
      <Box sx={{ flexGrow: 1 }} />

      {/* Timer de sessão solto no navbar */}
      {!downLG && expiresIn && <SessionTimer expiresIn={expiresIn} variant="compact" />}

      {/* Ações à direita */}
      {/* {!downLG && <FullScreen />} */}
      {!downLG && <Notification />}
      {downLG && <MobileSection />}
    </>
  );
}
