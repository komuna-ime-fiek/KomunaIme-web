/**
 * theme.js — Tema e Material UI me ngjyrat e Komuna Ime
 * Përgjegjës: Anëtari 1
 *
 * Të njëjtat ngjyra si variablat në css/style.css, që versioni React
 * të duket si pjesë e së njëjtës platformë. Edhe breakpoint-et janë ato të
 * ligjëratës 5 si te style.css: sm = tablet (521px), md = desktop (801px).
 */
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  breakpoints: {
    values: { xs: 0, sm: 521, md: 801, lg: 1200, xl: 1536 }
  },
  palette: {
    primary: { main: '#1f4e8c', dark: '#173b6a', light: '#e8eef7' },
    success: { main: '#2e8b57' },
    warning: { main: '#e08a1e' },
    error: { main: '#c0392b' },
    background: { default: '#f6f7f9', paper: '#ffffff' },
    text: { primary: '#1d232b', secondary: '#55606e' }
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    h1: { fontSize: '2rem', fontWeight: 700 },
    h2: { fontSize: '1.375rem', fontWeight: 700 },
    h3: { fontSize: '1.0625rem', fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 }
  },
  components: {
    MuiCard: { defaultProps: { variant: 'outlined' } },
    // Në telefon dhe tablet butonat janë së paku 44px, si te faqja kryesore
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: ({ theme }) => ({ [theme.breakpoints.down('md')]: { minHeight: 44 } }) }
    },
    MuiLinearProgress: { styleOverrides: { root: { height: 10, borderRadius: 999 } } }
  }
});

export default theme;
