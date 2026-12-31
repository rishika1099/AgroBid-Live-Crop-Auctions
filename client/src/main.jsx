import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import '@fontsource/merriweather/latin-400.css';
import { LanguageProvider } from './i18n.jsx';
import App from './App.jsx';

const heading = { fontFamily: 'Merriweather, Georgia, serif', color: '#1b5e20' };
const theme = createTheme({
  palette: {
    primary: { main: '#aed581', dark: '#8bbf56', contrastText: '#1b3d1d' },
    secondary: { main: '#ffb300', contrastText: '#3b2a00' },
    success: { main: '#1b5e20' },
    background: { default: '#fafcf7' },
  },
  typography: {
    h3: { ...heading, fontSize: '2rem' },
    h4: { ...heading, fontSize: '1.6rem' },
    h5: { ...heading, fontSize: '1.25rem' },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    // The light green is too pale for text, so focused fields use the dark one.
    MuiTextField: { defaultProps: { color: 'success' } },
  },
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LanguageProvider>
        <BrowserRouter><App /></BrowserRouter>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>,
);
