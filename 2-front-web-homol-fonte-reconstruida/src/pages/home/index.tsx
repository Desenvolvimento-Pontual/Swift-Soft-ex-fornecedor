import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTheme, alpha } from '@mui/material/styles';

import loginImage from 'assets/images/cases/login.png';

// ================================|| HOME ||================================ //

export default function HomePage() {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: 'calc(100vh - 120px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 3, md: 4 }
      }}
    >
      <Container maxWidth="xl">
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            maxWidth: 1100,
            mx: 'auto',
            borderRadius: 3,
            overflow: 'hidden',
            boxShadow: theme.shadows[8]
          }}
        >
          {/* Imagem maior */}
          <Box
            component="img"
            src={loginImage}
            alt="Pontual Petróleo"
            sx={{
              display: 'block',
              width: '100%',
              height: 'auto',
              minHeight: { xs: 420, sm: 520, md: 640 },
              maxHeight: { xs: 500, md: 720 },
              objectFit: 'cover',
              objectPosition: 'center'
            }}
          />

          {/* Overlay escuro leve para legibilidade + texto no centro */}
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'flex-start',
              textAlign: 'left',
              bgcolor: alpha(theme.palette.common.black, 0.35),
              px: 3,
              py: 4
            }}
          >
            <Box sx={{ maxWidth: 640 }}>
              <Typography
                component="h1"
                variant="h3"
                fontWeight={700}
                sx={{
                  color: 'common.white',
                  fontSize: { xs: '1.65rem', sm: '2rem', md: '2.5rem' },
                  lineHeight: 1.2,
                  mb: 2,
                  textShadow: '0 2px 8px rgba(0,0,0,0.5)'
                }}
              >
                Desde 1998
                <br />
                distribuindo
                <br />
                combustíveis para
                <br />
                o Brasil
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: alpha(theme.palette.common.white, 0.95),
                  mb: 1.5,
                  lineHeight: 1.7,
                  textShadow: '0 1px 4px rgba(0,0,0,0.5)'
                }}
              >
                Atuamos na distribuição, comercialização e armazenagem de combustíveis, derivados de
                petróleo e ARLA 32.
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: alpha(theme.palette.common.white, 0.95),
                  mb: 1.5,
                  lineHeight: 1.7,
                  textShadow: '0 1px 4px rgba(0,0,0,0.5)'
                }}
              >
                Localizada em Araucária-PR, temos uma grande estrutura totalmente automatizada para
                operações de combustíveis, laboratório químico e indústria de ARLA 32.
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: alpha(theme.palette.common.white, 0.95),
                  lineHeight: 1.7,
                  textShadow: '0 1px 4px rgba(0,0,0,0.5)'
                }}
              >
                Temos como marca na nossa identidade a competência, agilidade e pontualidade na
                entrega dos nossos produtos.
              </Typography>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}
