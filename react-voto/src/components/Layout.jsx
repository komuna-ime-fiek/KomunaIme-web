/**
 * Layout.jsx — Koka, përmbajtja dhe fundi i faqes React
 * Përgjegjës: Anëtari 1
 *
 * Props: children — përmbajtja e faqes (App).
 */
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';

export default function Layout({ children }) {
  return (
    <>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Toolbar sx={{ gap: 2, flexWrap: 'wrap', py: { xs: 1, sm: 0 } }}>
          <Box
            component="a"
            href="../../index.html"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, minHeight: 44, color: 'text.primary', textDecoration: 'none', flexGrow: 1 }}
          >
            <Box
              aria-hidden="true"
              sx={{ width: 32, height: 32, borderRadius: 1, bgcolor: 'primary.main', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 700 }}
            >
              KI
            </Box>
            <Typography component="span" sx={{ fontWeight: 700 }}>
              Komuna Ime
            </Typography>
            <Typography component="span" variant="body2" color="text.secondary" sx={{ display: { xs: 'none', sm: 'inline' } }}>
              · Voto, versioni React
            </Typography>
          </Box>
          <Button href="../../voto.html" variant="outlined" size="small">
            Versioni klasik
          </Button>
        </Toolbar>
      </AppBar>

      <Container component="main" id="main" maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
        {children}
      </Container>

      <Box component="footer" sx={{ bgcolor: 'primary.dark', color: 'rgba(255,255,255,0.85)', py: 3, mt: 4 }}>
        <Container maxWidth="lg">
          <Typography variant="body2">
            Komuna Ime · Projekt studentor, FIEK. E njëjta faqe Voto, e ndërtuar me React dhe Material UI. Rezultati i votimit
            është këshillues.
          </Typography>
        </Container>
      </Box>
    </>
  );
}
