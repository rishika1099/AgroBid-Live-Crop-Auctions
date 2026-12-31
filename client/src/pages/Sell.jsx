import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, InputAdornment, MenuItem, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { api, serverNow, shrinkPhoto } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { Panel } from '../parts.jsx';

const pad = (n) => String(n).padStart(2, '0');
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d) => `${localDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

export default function Sell({ config }) {
  const { t, money, error: show } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => {
    const now = new Date(serverNow());
    return {
      crop: 'banana', startAt: localTime(now), hours: '2', minutes: '0', title: '', harvestDate: localDate(now), quantityKg: '', startPrice: '',
    };
  });
  const [fixed, setFixed] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url); }, [photo]);

  // An auction is priced for the whole lot, a fixed price is per kg.
  const minimum = config.crops[form.crop] * (fixed ? 1 : Number(form.quantityKg) || 0);
  const price = Number(form.startPrice) || 0;
  const field = (name, label, column, extra = {}) => ({
    label: t(label),
    value: form[name],
    required: true,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
    sx: { gridColumn: { xs: '1 / -1', sm: column } },
    ...extra,
  });
  const number = (min, max, unit, position = 'end') => ({
    type: 'number',
    slotProps: {
      htmlInput: { min, max, step: 1, inputMode: 'numeric' },
      input: { [`${position}Adornment`]: <InputAdornment position={position}>{unit}</InputAdornment> },
    },
  });
  const shrink = { slotProps: { inputLabel: { shrink: true } } };

  const choosePhoto = async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const blob = await shrinkPhoto(file);
      setPhoto({ blob, url: URL.createObjectURL(blob) });
    } catch { setError({ code: 'bad_image' }); }
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const image = photo && (await api('/images', { method: 'POST', file: photo.blob })).id;
      const shared = { crop: form.crop, title: form.title, harvestDate: form.harvestDate, image };
      if (fixed) {
        const { id } = await api('/products', {
          method: 'POST', data: { ...shared, stockKg: Number(form.quantityKg), pricePerKg: price },
        });
        navigate(`/shop/${id}`);
      } else {
        const { id } = await api('/auctions', {
          method: 'POST',
          data: {
            ...shared,
            startAt: new Date(form.startAt).toISOString(),
            durationMinutes: Number(form.hours) * 60 + Number(form.minutes),
            quantityKg: Number(form.quantityKg),
            startPrice: price,
          },
        });
        navigate(`/auction/${id}`);
      }
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Panel component="form" onSubmit={submit} sx={{ maxWidth: 820, mx: 'auto', display: 'grid', gap: 2, gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', '& > *': { gridColumn: '1 / -1' } }}>
      <Typography variant="h2" component="h1">{t('sell')}</Typography>
      <ToggleButtonGroup exclusive fullWidth color="primary" value={fixed} onChange={(e, v) => v !== null && setFixed(v)}>
        <ToggleButton value={false}>{t('sell_auction')}</ToggleButton>
        <ToggleButton value>{t('sell_fixed')}</ToggleButton>
      </ToggleButtonGroup>
      <TextField select {...field('crop', 'crop', '1 / -1')}>
        {Object.keys(config.crops).map((c) => <MenuItem key={c} value={c}>{t(`crop_${c}`)}</MenuItem>)}
      </TextField>
      {!fixed && (
        <>
          <TextField {...field('startAt', 'start_date', 'span 2', { type: 'datetime-local', ...shrink })} />
          <TextField {...field('hours', 'hours', 'span 1', number(0, 720, t('h')))} />
          <TextField {...field('minutes', 'minutes', 'span 1', number(0, 59, t('m')))} />
        </>
      )}
      <TextField {...field('title', 'description', '1 / -1', { slotProps: { htmlInput: { maxLength: 100 } } })} />
      <TextField {...field('harvestDate', 'harvest_date', 'span 2', { type: 'date', ...shrink })} />
      <TextField {...field('quantityKg', 'quantity', 'span 1', number(1, 1000000, 'kg'))} />
      <TextField {...field('startPrice', fixed ? 'price_per_kg' : 'start_price', 'span 1', number(minimum || 1, undefined, '₹', 'start'))}
        helperText={minimum > 0 && t(fixed ? 'minimum_kg' : 'minimum', { x: money(minimum) })} />
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <Button component="label" variant="outlined">
          {t(photo ? 'change_photo' : 'add_photo')}
          <input type="file" accept="image/*" hidden onChange={choosePhoto} />
        </Button>
        {photo && <Box component="img" src={photo.url} alt="" sx={{ height: 80, borderRadius: 1 }} />}
      </Box>
      {price > 0 && (
        <Alert severity="info">
          {fixed ? t('fee_note_fixed', { p: config.feeRate * 100 }) : t('fee_note', { p: config.feeRate * 100, x: money(price - Math.round(price * config.feeRate)) })}
        </Alert>
      )}
      {error && <Alert severity="error">{show(error)}</Alert>}
      <Box><Button type="submit" variant="contained" disabled={busy}>{t('submit')}</Button></Box>
    </Panel>
  );
}
