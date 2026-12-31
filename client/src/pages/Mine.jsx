import { Box, Paper, Typography } from '@mui/material';
import { statusOf, useApi, useNow } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { AuctionCard, CardGrid, Loading, Row } from '../parts.jsx';

export default function Mine({ user }) {
  const { t, money } = useLanguage();
  const { data, error } = useApi('/mine', 10);
  const now = useNow();
  const farmer = user.role === 'farmer';
  const groups = [['live', 'live'], ['upcoming', 'upcoming'], ['ended', 'past']];
  const standing = (a) => {
    if (statusOf(a, now) === 'ended') return a.leading ? 'won' : 'lost';
    return a.leading ? 'winning' : 'outbid';
  };

  return (
    <>
      <Typography variant="h3" component="h1" sx={{ mb: 2 }}>{t(farmer ? 'my_sales' : 'my_bids')}</Typography>
      {!data ? <Loading error={error} /> : (
        <>
          {farmer && (
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
              {[['sold_count', data.totals.sold], ['earned', money(data.totals.earned)],
                ['fee', money(data.totals.fees)], ['above_start', money(data.totals.aboveStart)]].map(([key, value]) => (
                  <Paper key={key} variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="body2" color="text.secondary">{t(key)}</Typography>
                    <Typography sx={{ fontSize: 24, color: 'success.main' }}>{value}</Typography>
                  </Paper>
              ))}
            </Box>
          )}
          {!data.items.length && <Typography color="text.secondary" sx={{ mt: 2 }}>{t('none')}</Typography>}
          {groups.map(([status, title]) => {
            const items = data.items.filter((a) => statusOf(a, now) === status);
            return items.length > 0 && (
              <Box component="section" key={status} sx={{ mt: 3 }}>
                <Typography variant="h5" component="h2" sx={{ mb: 1.5 }}>{t(title)}</Typography>
                <CardGrid>
                  {items.map((a) => (
                    <AuctionCard key={a.id} auction={a} now={now}>
                      {farmer && a.earned !== undefined && <Row label={t('earned')}>{money(a.earned)}</Row>}
                      {!farmer && (
                        <>
                          <Row label={t('my_bid')}>{money(a.myBid)}</Row>
                          <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 600, color: a.leading ? 'success.main' : '#a84300' }}>{t(standing(a))}</Typography>
                        </>
                      )}
                    </AuctionCard>
                  ))}
                </CardGrid>
              </Box>
            );
          })}
        </>
      )}
    </>
  );
}
