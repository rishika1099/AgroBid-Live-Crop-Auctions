import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
// Pixel lettering for English, and one Indian type family per script for the rest.
import '@fontsource/jersey-15/400.css';
import '@fontsource/baloo-2/700.css';
import '@fontsource/baloo-thambi-2/700.css';
import '@fontsource/mukta/400.css';
import '@fontsource/mukta/600.css';
import '@fontsource/mukta-malar/400.css';
import '@fontsource/mukta-malar/600.css';
import { LanguageProvider } from './i18n.jsx';
import theme from './theme.js';
import App from './App.jsx';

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
