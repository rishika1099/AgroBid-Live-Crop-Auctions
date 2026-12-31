import { useState } from 'react';
import {
  Alert, Box, Button, Paper, Tab, Tabs, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import { api } from '../api.js';
import { useLanguage } from '../i18n.jsx';

export default function Landing({ onUser }) {
  const { t, error: show } = useLanguage();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('farmer');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError(null);
    try {
      onUser(await api(`/${mode}`, { method: 'POST', data: signup ? { ...data, role } : data }));
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 440, mx: 'auto', py: { xs: 2, sm: 6 } }}>
      <Typography variant="h3" component="h1" sx={{ mb: 1.5 }}>{t('tagline')}</Typography>
      <Typography sx={{ mb: 3 }}>{t('intro')}</Typography>
      <Paper variant="outlined" sx={{ p: 3 }}>
        <Tabs value={mode} onChange={(e, v) => { setMode(v); setError(null); }} variant="fullWidth" textColor="inherit" sx={{ mb: 2 }}>
          <Tab value="login" label={t('login')} />
          <Tab value="signup" label={t('signup')} />
        </Tabs>
        <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
          {signup && (
            <>
              <ToggleButtonGroup exclusive fullWidth value={role} onChange={(e, v) => v && setRole(v)}>
                <ToggleButton value="farmer">{t('as_farmer')}</ToggleButton>
                <ToggleButton value="buyer">{t('as_buyer')}</ToggleButton>
              </ToggleButtonGroup>
              <TextField name="name" label={t('name')} required autoComplete="name" slotProps={{ htmlInput: { maxLength: 60 } }} />
            </>
          )}
          <TextField name="email" type="email" label={t('email')} required autoComplete="email" />
          <TextField key={mode} name="password" type="password" label={t('password')} required
            autoComplete={signup ? 'new-password' : 'current-password'}
            helperText={signup && t('password_help')}
            slotProps={{ htmlInput: signup ? { minLength: 8, maxLength: 72 } : {} }} />
          {error && <Alert severity="error">{show(error)}</Alert>}
          <Button type="submit" variant="contained" size="large" disabled={busy}>{t(mode)}</Button>
        </Box>
      </Paper>
    </Box>
  );
}
