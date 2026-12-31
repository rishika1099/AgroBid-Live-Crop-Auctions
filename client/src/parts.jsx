import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Alert, Box, Card, CardActionArea, CardContent, CircularProgress, IconButton, Typography,
} from '@mui/material';
import HeartIcon from '@mui/icons-material/Favorite';
import HeartOutlineIcon from '@mui/icons-material/FavoriteBorder';
import { useLanguage } from './i18n.jsx';
import { api, statusOf } from './api.js';
import { CHILLI, GOLD, INK, LEAF, board, panel } from './theme.js';

export const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => [...w][0]).join('').toUpperCase();

export const Panel = ({ children, sx, ...rest }) => (
  <Box {...rest} sx={{ ...panel, p: { xs: 2.5, sm: 3.5 }, minWidth: 0, ...sx }}>{children}</Box>
);

export const Sign = ({ children, sx, ...rest }) => (
  <Typography {...rest} sx={{ ...board, display: 'inline-block', px: 2.5, py: 0.75, border: `4px solid ${INK}`, textShadow: `2px 2px 0 ${INK}`, ...sx }}>
    {children}
  </Typography>
);

export const Pixel = ({ name, size = 40, sx }) => (
  <Box component="img" src={`/pixel/${name}.png`} alt="" sx={{ width: size, height: size, flex: 'none', imageRendering: 'pixelated', ...sx }} />
);

// A price with a gold coin next to it.
export const Price = ({ children, size = 30, ...rest }) => (
  <Typography component="p" {...rest} sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}><Pixel name="coin" size={size} />{children}</Typography>
);

export const perKg = (auction) => (auction.highestBid || auction.startPrice) / auction.quantityKg;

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
        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', imageRendering: 'auto' }} />
      {!auction.image && (
        <Typography variant="caption" sx={{ position: 'absolute', right: 10, bottom: 10, px: 1, color: '#fff', bgcolor: 'rgba(0,0,0,.65)' }}>
          {t('sample_photo')}
        </Typography>
      )}
    </Box>
  );
}

export const Row = ({ label, children }) => (
  <Typography variant="body2" sx={{ mb: 0.5 }}>
    <Box component="span" sx={{ color: 'text.secondary' }}>{label}: </Box>
    <Box component="span" sx={{ fontWeight: 600 }}>{children}</Box>
  </Typography>
);

// Green while there is time, red in the last hour, yellow before the start.
export function Countdown({ auction, now, sx }) {
  const { t, duration } = useLanguage();
  const status = statusOf(auction, now);
  const left = Date.parse(status === 'upcoming' ? auction.startAt : auction.endAt) - now;
  const [color, background] = {
    ended: ['#fff', '#6b4423'],
    upcoming: [INK, GOLD],
    live: ['#fff', left < 3600000 ? CHILLI : LEAF],
  }[status];
  return (
    <Box component="span" sx={{ display: 'inline-block', px: 1.25, border: `3px solid ${INK}`, fontWeight: 600, fontVariantNumeric: 'tabular-nums', color, bgcolor: background, ...sx }}>
      {status === 'ended' ? t('completed') : `${t(status === 'upcoming' ? 'starts_in' : 'ends_in')}: ${duration(left)}`}
    </Box>
  );
}

export function SaveButton({ id, user, setUser, sx }) {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const saved = user.saved.includes(id);
  const toggle = async () => {
    setBusy(true);
    try { setUser(await api(`/saved/${id}`, { method: saved ? 'DELETE' : 'PUT' })); } catch { /* the heart stays as it was */ }
    setBusy(false);
  };
  return (
    <IconButton aria-label={t('save_auction')} aria-pressed={saved} onClick={toggle} disabled={busy}
      sx={{ width: 44, height: 44, borderRadius: 0, border: `3px solid ${INK}`, bgcolor: '#fff6dd', color: saved ? CHILLI : INK, '&:hover, &.Mui-disabled': { bgcolor: '#fff' }, ...sx }}>
      {saved ? <HeartIcon /> : <HeartOutlineIcon />}
    </IconButton>
  );
}

export function AuctionCard({ auction, now, user, setUser, children }) {
  const { t, money } = useLanguage();
  const ended = statusOf(auction, now) === 'ended';
  const label = auction.highestBid ? (ended ? 'sold_for' : 'current_bid') : 'start_price';
  return (
    <Card elevation={0} sx={{ ...panel, p: '6px', position: 'relative', height: '100%' }}>
      <CardActionArea component={Link} to={`/auction/${auction.id}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
        <Box sx={{ position: 'relative' }}>
          <Photo auction={auction} height={200} sizes="(max-width: 600px) 100vw, 400px" />
          <Countdown auction={auction} now={now} sx={{ position: 'absolute', left: 8, top: 12, fontSize: 15 }} />
        </Box>
        <CardContent sx={{ flex: 1 }}>
          <Typography variant="h4" component="h3">{auction.title}</Typography>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>
            {[auction.seller.name, auction.seller.city].filter(Boolean).join(', ')}
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'end', columnGap: 2 }}>
            <Box>
              <Typography variant="caption" color="text.secondary">{t(label)}</Typography>
              <Price variant="h3">{money(auction.highestBid || auction.startPrice)}</Price>
            </Box>
            <Box sx={{ textAlign: 'right' }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>{auction.quantityKg.toLocaleString('en-IN')} kg</Typography>
              <Typography variant="body2" color="text.secondary">{t('per_kg', { x: money(perKg(auction)) })}</Typography>
            </Box>
          </Box>
          {!auction.highestBid && <Typography variant="body2" color="text.secondary">{t(ended ? 'not_sold' : 'no_bids')}</Typography>}
          {children && <Box sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>{children}</Box>}
        </CardContent>
      </CardActionArea>
      {user.role === 'buyer' && <SaveButton id={auction.id} user={user} setUser={setUser} sx={{ position: 'absolute', right: 14, top: 14 }} />}
    </Card>
  );
}

export const CardGrid = ({ children }) => (
  <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 290px), 1fr))' }}>{children}</Box>
);

export function Loading({ error }) {
  const { error: show } = useLanguage();
  return error ? <Alert severity="error">{show(error)}</Alert>
    : <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}><CircularProgress sx={{ color: INK }} /></Box>;
}
