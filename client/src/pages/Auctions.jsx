import { useState } from 'react';
import { Box, MenuItem, TextField, Typography } from '@mui/material';
import { statusOf, useApi, useNow } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { AuctionCard, CardGrid, Loading } from '../parts.jsx';

export default function Auctions({ crops }) {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('');
  const { data, error } = useApi(`/auctions${crop && `?crop=${crop}`}`, 15);
  const now = useNow();

  // Sort by the clock here too, so a card moves the second its auction starts or ends.
  const all = data ? [...data.live, ...data.upcoming, ...data.past] : [];
  const groups = [['live', 'live'], ['upcoming', 'upcoming'], ['ended', 'past']];
  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h3" component="h1">{t('auctions')}</Typography>
        <TextField select size="small" label={t('crop')} value={crop} onChange={(e) => setCrop(e.target.value)}
          sx={{ minWidth: 160 }} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
          <MenuItem value="">{t('all_crops')}</MenuItem>
          {Object.keys(crops).map((c) => <MenuItem key={c} value={c}>{t(`crop_${c}`)}</MenuItem>)}
        </TextField>
      </Box>
      {!data ? <Loading error={error} /> : groups.map(([status, title]) => {
        const items = all.filter((a) => statusOf(a, now) === status);
        return (
          <Box component="section" key={status} sx={{ mt: 3 }}>
            <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>{t(title)}</Typography>
            {items.length ? <CardGrid>{items.map((a) => <AuctionCard key={a.id} auction={a} now={now} />)}</CardGrid>
              : <Typography color="text.secondary">{t('none')}</Typography>}
          </Box>
        );
      })}
    </>
  );
}
