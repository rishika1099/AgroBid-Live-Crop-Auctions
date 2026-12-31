import { Link } from 'react-router-dom';
import {
  Alert, Avatar, Box, Card, CardActionArea, CardContent, CardHeader, CircularProgress, Typography,
} from '@mui/material';
import { useLanguage } from './i18n.jsx';
import { statusOf } from './api.js';

const EMOJI = {
  wheat: '🌾', rice: '🍚', maize: '🌽', potato: '🥔', onion: '🧅', tomato: '🍅', banana: '🍌', mango: '🥭', grapes: '🍇',
};

export const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase();

export function Photo({ auction, height }) {
  if (auction.image) {
    return (
      <Box component="img" src={`/api/images/${auction.image}`} alt={auction.title} loading="lazy"
        sx={{ width: '100%', height, objectFit: 'cover', display: 'block' }} />
    );
  }
  return (
    <Box aria-hidden sx={{
      height, display: 'grid', placeItems: 'center', fontSize: height / 2.2,
      background: 'linear-gradient(#cfe8f5 55%, #c5e1a5 55%)',
    }}>
      {EMOJI[auction.crop]}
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
        <Photo auction={auction} height={130} />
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
