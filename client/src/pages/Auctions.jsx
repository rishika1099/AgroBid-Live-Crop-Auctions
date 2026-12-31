import { useState } from 'react';
import { Box, ButtonBase, InputAdornment, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { statusOf, useApi, useNow } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { GOLD, INK } from '../theme.js';
import { AuctionCard, CardGrid, Loading, Panel, Pixel, Sign } from '../parts.jsx';

// Pictures as well as words, for people who find reading hard.
function CropPicker({ crops, value, onChange }) {
  const { t } = useLanguage();
  return (
    <Box role="group" aria-label={t('crop')} sx={{ display: 'flex', gap: '4px', overflowX: 'auto', pb: 1, mx: { xs: -2, sm: 0 }, px: { xs: 2, sm: 0 } }}>
      {['', ...crops].map((crop) => {
        const on = crop === value;
        return (
          <ButtonBase key={crop} aria-pressed={on} onClick={() => onChange(crop)}
            sx={{ flex: 'none', width: 92, height: 88, p: 0.5, flexDirection: 'column', justifyContent: 'center', fontFamily: 'body1.fontFamily', fontSize: 14, fontWeight: 600, lineHeight: 1.2, border: `4px solid ${INK}`, bgcolor: on ? GOLD : '#f3c988', boxShadow: `inset 0 0 0 3px ${on ? '#fff3c4' : '#c98a4b'}`, color: INK, '&:focus-visible': { outline: '3px solid #fff' } }}>
            {crop && <Pixel name={crop} size={40} />}
            {t(crop ? `crop_${crop}` : 'all_crops')}
          </ButtonBase>
        );
      })}
    </Box>
  );
}

export default function Auctions({ crops, user, setUser }) {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('');
  const [search, setSearch] = useState('');
  const { data, error } = useApi(`/auctions${crop && `?crop=${crop}`}`, 15);
  const now = useNow();

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (a) => {
    const text = [a.title, a.crop, t(`crop_${a.crop}`), a.seller.name, a.seller.city].join(' ').toLowerCase();
    return words.every((w) => text.includes(w));
  };
  // Sort by the clock here too, so a card moves the second its auction starts or ends.
  const all = data ? [...data.live, ...data.upcoming, ...data.past].filter(matches) : [];
  const groups = [['live', 'live'], ['upcoming', 'upcoming'], ['ended', 'past']]
    .map(([status, title]) => [title, all.filter((a) => statusOf(a, now) === status)])
    .filter(([title, items]) => items.length || (title === 'live' && !words.length));

  return (
    <>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Sign variant="h2" component="h1">{t('auctions')}</Sign>
        <TextField type="search" size="small" placeholder={t('search')} value={search} onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: '1 1 260px', maxWidth: 420, '& .MuiOutlinedInput-root': { minHeight: 48 } }}
          slotProps={{ htmlInput: { 'aria-label': t('search') }, input: { startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> } }} />
      </Box>
      <CropPicker crops={Object.keys(crops)} value={crop} onChange={setCrop} />
      {!data && <Loading error={error} />}
      {data && !groups.length && <Panel sx={{ mt: 3 }}>{t('no_match')}</Panel>}
      {data && groups.map(([title, items]) => (
        <Box component="section" key={title} sx={{ mt: 3 }}>
          <Sign variant="h3" component="h2" sx={{ mb: 1.5 }}>{t(title)}</Sign>
          {items.length
            ? <CardGrid>{items.map((a) => <AuctionCard key={a.id} auction={a} now={now} user={user} setUser={setUser} />)}</CardGrid>
            : <Panel>{t('none')}</Panel>}
        </Box>
      ))}
    </>
  );
}
