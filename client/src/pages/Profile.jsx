import { useState } from 'react';
import { Alert, Box, Button, TextField, Typography } from '@mui/material';
import { api } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { Panel } from '../parts.jsx';

export default function Profile({ user, setUser, cities }) {
  const { t, error: show } = useLanguage();
  const [result, setResult] = useState(null);
  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setResult(null);
    try {
      setUser(await api('/me', { method: 'PUT', data }));
      setResult({ ok: true });
    } catch (error) { setResult({ error }); }
  };
  return (
    <Panel component="form" onSubmit={submit} sx={{ maxWidth: 480, mx: 'auto', display: 'grid', gap: 2 }}>
      <Typography variant="h2" component="h1">{t('profile')}</Typography>
      <TextField label={t('email')} value={user.email} disabled />
      <TextField name="name" label={t('name')} defaultValue={user.name} required slotProps={{ htmlInput: { maxLength: 60 } }} />
      <TextField name="phone" type="tel" label={t('phone')} defaultValue={user.phone} autoComplete="tel" />
      <TextField name="city" label={t('city')} defaultValue={user.city} slotProps={{ htmlInput: { maxLength: 80, list: 'cities' } }}
        helperText={user.role === 'farmer' && t('city_help')} />
      <datalist id="cities">{cities.map((c) => <option key={c} value={c} />)}</datalist>
      {result && <Alert severity={result.ok ? 'success' : 'error'}>{result.ok ? t('saved') : show(result.error)}</Alert>}
      <Box><Button type="submit" variant="contained">{t('save')}</Button></Box>
    </Panel>
  );
}
