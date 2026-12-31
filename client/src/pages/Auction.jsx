import { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, Divider, InputAdornment, Paper, Rating, TextField, Typography,
} from '@mui/material';
import { api, statusOf, useApi, useNow } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { Countdown, Loading, Photo, Row } from '../parts.jsx';

function BidForm({ auction, onDone }) {
  const { t, money, error: show } = useLanguage();
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const next = Math.max(auction.startPrice, auction.highestBid + 1);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setResult(null);
    try {
      onDone(await api(`/auctions/${auction.id}/bids`, { method: 'POST', data: { amount: Number(amount) } }));
      setAmount('');
      setResult({ ok: true });
    } catch (error) {
      setResult({ error });
    }
    setBusy(false);
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 1.5, my: 2 }}>
      {result && (
        <Alert severity={result.ok ? 'success' : 'error'} onClose={() => setResult(null)}>
          {result.ok ? t('bid_ok') : show(result.error)}
        </Alert>
      )}
      {auction.leading ? !result?.ok && <Alert severity="success">{t('winning')}</Alert> : (
        <>
          <TextField type="number" label={t('bid_amount')} value={amount} required
            onChange={(e) => setAmount(e.target.value)} helperText={t('next_bid', { x: money(next) })}
            slotProps={{ htmlInput: { min: next, step: 1, inputMode: 'numeric' }, input: { startAdornment: <InputAdornment position="start">₹</InputAdornment> } }} />
          <Button type="submit" variant="contained" color="secondary" disabled={busy}>{t('place_bid')}</Button>
        </>
      )}
    </Box>
  );
}

function Outcome({ auction }) {
  const { t, money } = useLanguage();
  const { contact, sale, mine } = auction;
  return (
    <Box sx={{ my: 2 }}>
      {auction.leading && <Alert severity="success" sx={{ mb: 1.5 }}>{t('won')}</Alert>}
      {sale && (
        <>
          <Row label={t('sold_for')}>{money(sale.price)}</Row>
          <Row label={t('fee')}>{money(sale.fee)}</Row>
          <Row label={t('earned')}>{money(sale.earned)}</Row>
        </>
      )}
      {contact && (
        <>
          <Typography variant="subtitle2" component="h3" sx={{ mt: 2, mb: 0.5 }}>{t(mine ? 'contact_buyer' : 'contact_farmer')}</Typography>
          <Row label={t('name')}>{contact.name}</Row>
          <Row label={t('email')}>{contact.email}</Row>
          {contact.phone && <Row label={t('phone')}>{contact.phone}</Row>}
          {contact.city && <Row label={t('city')}>{contact.city}</Row>}
        </>
      )}
      {!auction.highestBid && <Typography>{t('not_sold')}</Typography>}
    </Box>
  );
}

function Review({ auction, onDone }) {
  const { t, error: show } = useLanguage();
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const { review } = auction;
  const canReply = review && !review.reply && auction.mine;
  const canReview = !review && auction.leading;
  if (!review && !canReview) return null;

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      onDone(await api(`/auctions/${auction.id}/${canReply ? 'reply' : 'review'}`, {
        method: 'POST', data: canReply ? { reply: text } : { rating, comment: text },
      }));
      setText('');
    } catch (err) { setError(err); }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 1 }}>{t('review')}</Typography>
      {review && (
        <>
          <Rating value={review.rating} readOnly size="small" />
          <Typography sx={{ overflowWrap: 'anywhere' }}>{review.comment}</Typography>
          {review.reply && (
            <Box sx={{ mt: 1.5, pl: 2, borderLeft: 3, borderColor: 'primary.main' }}>
              <Typography variant="caption">{t('reply_from')}</Typography>
              <Typography sx={{ overflowWrap: 'anywhere' }}>{review.reply}</Typography>
            </Box>
          )}
        </>
      )}
      {(canReview || canReply) && (
        <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 1.5, mt: 1, justifyItems: 'start' }}>
          {canReview && <Rating name="rating" aria-label={t('rating')} value={rating} onChange={(e, v) => v && setRating(v)} />}
          <TextField fullWidth multiline required label={t(canReview ? 'write_review' : 'write_reply')} value={text}
            onChange={(e) => setText(e.target.value)} slotProps={{ htmlInput: { maxLength: 500 } }} />
          {error && <Alert severity="error">{show(error)}</Alert>}
          <Button type="submit" variant="contained">{t('submit')}</Button>
        </Box>
      )}
    </Paper>
  );
}

export default function Auction({ user }) {
  const { id } = useParams();
  const { t, money, date, time } = useLanguage();
  const { data: a, error, setData } = useApi(`/auctions/${id}`, 3);
  const now = useNow();
  if (!a) return <Loading error={error} />;
  const status = statusOf(a, now);

  return (
    <Box sx={{ maxWidth: 1000, mx: 'auto' }}>
      <Typography variant="h3" component="h1" sx={{ mb: 2, overflowWrap: 'anywhere' }}>{a.title}</Typography>
      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' }, alignItems: 'start' }}>
        <Box>
          <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
            <Photo auction={a} height={300} sizes="(max-width: 900px) 100vw, 500px" />
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Typography sx={{ fontSize: 20, color: '#a84300' }}>
                {a.highestBid ? `${t(status === 'ended' ? 'sold_for' : 'current_bid')}: ${money(a.highestBid)}` : t('no_bids')}
              </Typography>
              <Typography sx={{ fontVariantNumeric: 'tabular-nums' }}><Countdown auction={a} now={now} /></Typography>
            </Box>
          </Paper>
          {status === 'ended' && <Review auction={a} onDone={setData} />}
        </Box>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>{t('details')}</Typography>
          <Row label={t('farmer')}>{[a.seller.name, a.seller.city].filter(Boolean).join(', ')}</Row>
          {a.rating && (
            <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center', mb: 0.75 }}>
              <Rating value={a.rating.average} precision={0.1} readOnly size="small" />
              <Typography variant="caption">({a.rating.count})</Typography>
            </Box>
          )}
          <Row label={t('crop')}>{t(`crop_${a.crop}`)}</Row>
          <Row label={t('harvest_date')}>{date(a.harvestDate)}</Row>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, my: 1.5 }}>
            <Chip variant="outlined" label={`${t('start_price')}: ${money(a.startPrice)}`} />
            <Chip variant="outlined" label={`${t('quantity')}: ${a.quantityKg.toLocaleString('en-IN')} kg`} />
          </Box>
          {status === 'live' && user.role === 'buyer' && <BidForm auction={a} onDone={setData} />}
          {status === 'ended' && <Outcome auction={a} />}
          <Divider sx={{ my: 2 }} />
          <Typography variant="h5" component="h2" sx={{ mb: 1 }}>{t('last_bids')}</Typography>
          {!a.bids.length && <Typography color="text.secondary">{t('no_bids')}</Typography>}
          {a.bids.map((b) => (
            <Box key={b.amount} sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}>
              <Typography variant="body2" sx={{ color: 'success.main' }}>{b.name}</Typography>
              <Typography variant="body2">{money(b.amount)}, {time(b.at)}</Typography>
            </Box>
          ))}
        </Paper>
      </Box>
    </Box>
  );
}
