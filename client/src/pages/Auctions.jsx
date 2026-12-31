import { useState } from 'react';
import { Box } from '@mui/material';
import { statusOf, useApi, useNow } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { AuctionCard, Browse, CardGrid, Loading, Panel, Sign, matcher } from '../parts.jsx';

export default function Auctions({ crops, user, setUser }) {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('');
  const [search, setSearch] = useState('');
  const { data, error } = useApi(`/auctions${crop && `?crop=${crop}`}`, 15);
  const now = useNow();

  // Sort by the clock here too, so a card moves the second its auction starts or ends.
  const all = data ? [...data.live, ...data.upcoming, ...data.past].filter(matcher(search, t)) : [];
  const groups = [['live', 'live'], ['upcoming', 'upcoming'], ['ended', 'past']]
    .map(([status, title]) => [title, all.filter((a) => statusOf(a, now) === status)])
    .filter(([title, items]) => items.length || (title === 'live' && !search.trim()));

  return (
    <>
      <Browse title={t('auctions')} crops={crops} crop={crop} setCrop={setCrop} search={search} setSearch={setSearch} />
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
