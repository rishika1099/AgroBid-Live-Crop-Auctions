import { createTheme } from '@mui/material';

export const INK = '#3a1d0e';
export const WOOD = '#8a4b1f';
export const PARCHMENT = '#ffe9bd';
export const LEAF = '#2f6b2a';
export const GOLD = '#ffc93c';
export const CHILLI = '#b3261e';

// A parchment sheet in a wooden frame.
export const panel = {
  backgroundColor: PARCHMENT,
  border: `4px solid ${INK}`,
  borderRadius: 0,
  boxShadow: 'inset 0 0 0 4px #d08a45, inset 0 0 0 6px #f3c27e, 0 6px 0 rgba(40,60,15,.35)',
};
// A wooden board with painted letters.
export const board = {
  color: '#fff3d6',
  backgroundImage: 'url(/pixel/planks.png)',
  backgroundSize: '128px 64px',
  imageRendering: 'pixelated',
};

const display = '"Jersey 15", "Baloo 2", "Baloo Tammudu 2", sans-serif';
const heading = { fontFamily: display, fontWeight: 600, fontSynthesis: 'none', color: INK };

export default createTheme({
  palette: {
    primary: { main: LEAF, dark: '#24541f', contrastText: '#fff' },
    secondary: { main: GOLD, dark: '#f0b52a', contrastText: INK },
    error: { main: CHILLI },
    success: { main: LEAF },
    text: { primary: INK, secondary: '#6b4423' },
    background: { default: '#7cbf4b', paper: PARCHMENT },
    divider: '#dcb377',
  },
  shape: { borderRadius: 0 },
  typography: {
    fontFamily: '"Mukta", "Hind Guntur", sans-serif',
    fontWeightMedium: 600,
    fontWeightBold: 600,
    // Telugu words are long, so its headings are smaller.
    h1: { ...heading, fontSize: 'clamp(2.7rem, 5.4vw, 4.2rem)', lineHeight: 1.1, '&:lang(te)': { fontSize: 'clamp(1.8rem, 4vw, 3rem)', lineHeight: 1.25 } },
    h2: { ...heading, fontSize: 'clamp(2.1rem, 3.8vw, 2.7rem)', lineHeight: 1.1 },
    h3: { ...heading, fontSize: '1.85rem', lineHeight: 1.2, '&:lang(te)': { fontSize: '1.4rem' } },
    h4: { ...heading, fontSize: '1.65rem', lineHeight: 1.25 },
    body1: { fontSize: '1.06rem' },
    body2: { fontSize: '1rem' },
    caption: { fontSize: '.875rem' },
    button: { textTransform: 'none', fontFamily: display, fontSize: '1.35rem', fontWeight: 600, fontSynthesis: 'none', lineHeight: 1.3 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: { backgroundImage: 'url(/pixel/grass.png)', backgroundSize: 192, imageRendering: 'pixelated' },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 44, paddingInline: 18, '&:active': { transform: 'translateY(2px)' } },
        sizeLarge: { fontSize: '1.5rem' },
        contained: { border: `3px solid ${INK}`, boxShadow: 'inset 0 3px 0 rgba(255,255,255,.35), inset 0 -4px 0 rgba(0,0,0,.22)', '&:hover': { boxShadow: 'inset 0 3px 0 rgba(255,255,255,.35), inset 0 -4px 0 rgba(0,0,0,.22)' } },
        outlined: { border: `3px solid ${WOOD}`, color: INK, backgroundColor: '#fff6dd', '&:hover': { border: `3px solid ${INK}`, backgroundColor: '#fff' } },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { backgroundColor: '#fff8e6' }, notchedOutline: { borderWidth: 2, borderColor: WOOD } },
    },
    MuiInputLabel: { styleOverrides: { shrink: { backgroundColor: '#fff8e6', paddingInline: 4, marginLeft: -4 } } },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          border: `3px solid ${WOOD}`, color: INK, backgroundColor: '#fff6dd', lineHeight: 1.2, minHeight: 48,
          '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: GOLD, color: INK },
        },
      },
    },
    MuiMenu: { styleOverrides: { paper: { border: `4px solid ${INK}` } } },
    MuiAlert: { styleOverrides: { root: { border: '2px solid currentColor' } } },
  },
});
