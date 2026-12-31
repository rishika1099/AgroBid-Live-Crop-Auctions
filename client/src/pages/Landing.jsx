import { useState } from 'react';
import {
  Alert, Box, Button, Tab, Tabs, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import { api } from '../api.js';
import { LANGUAGES, useLanguage } from '../i18n.jsx';
import { INK, board } from '../theme.js';
import { Panel, Pixel, Sign } from '../parts.jsx';

const wide = { maxWidth: 1240, mx: 'auto', px: { xs: 2, sm: 3 } };

function AccountForm({ onUser, demo }) {
  const { t, error: show } = useLanguage();
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('farmer');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const signup = mode === 'signup';

  const send = async (path, data) => {
    setBusy(true);
    setError(null);
    try {
      onUser(await api(path, { method: 'POST', data }));
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };
  const submit = (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    send(`/${mode}`, signup ? { ...data, role } : data);
  };

  return (
    <Panel>
      {demo && (
        <Box sx={{ mb: 2 }}>
          <Typography sx={{ mb: 1.5 }}>{t('demo_note')}</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {['farmer', 'buyer'].map((who) => (
              <Button key={who} variant="contained" color="secondary" disabled={busy} sx={{ flex: '1 1 160px' }}
                onClick={() => send('/login', demo[who])}>{t(`demo_${who}`)}</Button>
            ))}
          </Box>
        </Box>
      )}
      <Tabs value={mode} onChange={(e, v) => { setMode(v); setError(null); }} variant="fullWidth" sx={{ mb: 2.5 }}>
        <Tab value="login" label={t('login')} />
        <Tab value="signup" label={t('signup')} />
      </Tabs>
      <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        {signup && (
          <>
            <ToggleButtonGroup exclusive fullWidth color="primary" value={role} onChange={(e, v) => v && setRole(v)}>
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
    </Panel>
  );
}

// The farm follows the visitor's clock.
const scene = () => {
  const hour = new Date().getHours();
  if (hour < 5 || hour >= 20) return 'night';
  return hour >= 17 ? 'evening' : 'day';
};

export default function Landing({ onUser, config }) {
  const { t, language, setLanguage } = useLanguage();
  const steps = [['step_list', 'maize'], ['step_bid', 'tomato'], ['step_sell', 'coin', { p: config.feeRate * 100 }]];
  return (
    <>
      <Box sx={{ backgroundImage: `url(/pixel/farm-${scene()}.png)`, backgroundSize: 'cover', backgroundPosition: { xs: '62% bottom', md: 'center bottom' }, imageRendering: 'pixelated' }}>
        <Box component="header" sx={{ ...wide, py: 2, display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
          <Sign variant="h3" component="p" sx={{ mr: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}><Pixel name="wheat" size={34} />AgroBid</Sign>
          <Box role="group" aria-label={t('language')} sx={{ display: 'flex', gap: 0.5, width: { xs: '100%', sm: 'auto' } }}>
            {LANGUAGES.map(([code, label]) => (
              <Button key={code} lang={code} variant="contained" color={language === code ? 'secondary' : 'inherit'} aria-pressed={language === code} onClick={() => setLanguage(code)}
                sx={{ minWidth: 0, flex: { xs: 1, sm: 'none' }, px: { xs: 0.5, sm: 1.5 }, fontSize: { xs: '1.15rem', sm: '1.35rem' }, ...(language !== code && { bgcolor: '#fff6dd', color: INK }) }}>
                {label}
              </Button>
            ))}
          </Box>
        </Box>
        <Box component="main" sx={{ ...wide, pt: { xs: 1, md: 3 }, pb: { xs: 22, md: 26 }, display: 'grid', gap: { xs: 2.5, md: 6 }, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.2fr) minmax(0, 1fr)' }, alignItems: 'start' }}>
          <Panel>
            <Typography variant="h1" sx={{ mb: 1.5 }}>{t('tagline')}</Typography>
            <Typography sx={{ fontSize: '1.2rem' }}>{t('intro')}</Typography>
          </Panel>
          <AccountForm onUser={onUser} demo={config.demo} />
        </Box>
      </Box>
      <Box sx={{ ...board, borderBlock: `4px solid ${INK}` }}>
        <Box component="ol" sx={{ ...wide, my: 0, listStyle: 'none', py: { xs: 4, md: 5 }, display: 'grid', gap: 3, gridTemplateColumns: { md: 'repeat(3, minmax(0, 1fr))' } }}>
          {steps.map(([key, icon, values]) => (
            <Panel component="li" key={key} sx={{ display: 'flex', gap: 2, color: INK }}>
              <Pixel name={icon} size={60} />
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h3" component="h2" sx={{ mb: 0.5 }}>{t(key)}</Typography>
                <Typography>{t(`${key}_text`, values)}</Typography>
              </Box>
            </Panel>
          ))}
        </Box>
      </Box>
    </>
  );
}
