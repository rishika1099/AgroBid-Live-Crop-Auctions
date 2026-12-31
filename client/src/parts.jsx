import { Link } from 'react-router-dom';
import {
  Alert, Avatar, Box, Card, CardActionArea, CardContent, CardHeader, CircularProgress, Typography,
} from '@mui/material';
import { useLanguage } from './i18n.jsx';
import { statusOf } from './api.js';

export const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase();

// The farmer's own photo, or a stock photo of the crop that is labelled as one.
export function Photo({ auction, height, sizes }) {
  const { t } = useLanguage();
  const stock = `/crops/${auction.crop}`;
  const source = auction.image
    ? { src: `/api/images/${auction.image}`, alt: auction.title }
    : { src: `${stock}.webp`, srcSet: `${stock}-small.webp 600w, ${stock}.webp 960w`, sizes, alt: t(`crop_${auction.crop}`) };
  return (
    <Box sx={{ position: 'relative', height, bgcolor: '#e3ecd8' }}>
      <Box component="img" loading="lazy" {...source}
        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      {!auction.image && (
        <Typography variant="caption" sx={{ position: 'absolute', right: 8, bottom: 8, px: 0.75, borderRadius: 1, color: '#fff', bgcolor: 'rgba(0,0,0,.65)' }}>
          {t('sample_photo')}
        </Typography>
      )}
    </Box>
  );
}

export const Row = ({ label, children }) => (
  <Typography variant="body2" sx={{ mb: 0.75 }}>
    <Box component="span" sx={{ color: 'text.secondary' }}>{label}: </Box>
    <Box component="span" sx={{ fontWeight: 600 }}>{children}</Box>
  </Typography>
);

export function Countdown({ auction, now }) {
  const { t, duration } = useLanguage();
  const status = statusOf(auction, now);
  if (status === 'ended') return t('completed');
  const upcoming = status === 'upcoming';
  const until = Date.parse(upcoming ? auction.startAt : auction.endAt);
  return `${t(upcoming ? 'starts_in' : 'ends_in')}: ${duration(until - now)}`;
}

export function AuctionCard({ auction, now, children }) {
  const { t, money } = useLanguage();
  const ended = statusOf(auction, now) === 'ended';
  return (
    <Card variant="outlined" sx={{ height: '100%' }}>
      <CardActionArea component={Link} to={`/auction/${auction.id}`} sx={{ height: '100%' }}>
        <CardHeader
          avatar={<Avatar sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', width: 36, height: 36, fontSize: 15 }}>{initials(auction.seller.name)}</Avatar>}
          title={`${t('posted_by')}: ${auction.seller.name}`}
          subheader={auction.seller.city}
          sx={{ py: 1.25 }}
        />
        <Photo auction={auction} height={170} sizes="(max-width: 600px) 100vw, 400px" />
        <CardContent>
          <Typography component="h3" sx={{ fontSize: 18, color: 'success.main', mb: 1 }}>{auction.title}</Typography>
          <Row label={t('quantity')}>{auction.quantityKg.toLocaleString('en-IN')} kg</Row>
          <Row label={t('start_price')}>{money(auction.startPrice)}</Row>
          {auction.highestBid > 0
            ? <Row label={t(ended ? 'sold_for' : 'current_bid')}>{money(auction.highestBid)}</Row>
            : <Typography variant="body2" sx={{ mb: 0.75 }}>{t(ended ? 'not_sold' : 'no_bids')}</Typography>}
          {children}
          <Typography variant="body2" sx={{ fontVariantNumeric: 'tabular-nums' }}><Countdown auction={auction} now={now} /></Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export const CardGrid = ({ children }) => (
  <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))' }}>{children}</Box>
);

export function Loading({ error }) {
  const { error: show } = useLanguage();
  return error ? <Alert severity="error">{show(error)}</Alert>
    : <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}><CircularProgress color="success" /></Box>;
}
