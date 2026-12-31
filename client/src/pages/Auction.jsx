import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Alert, Box, Button, InputAdornment, Rating, TextField, Typography,
} from '@mui/material';
import { api, statusOf, useApi, useNow } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { INK, panel } from '../theme.js';
import Checkout from '../Checkout.jsx';
import { checkRecord } from '../record.js';
import { Countdown, Loading, Photo, Row, Panel, Price, SaveButton, TwoColumns, perKg } from '../parts.jsx';

function BidForm({ auction, onDone }) {
  const { t, money, error: show } = useLanguage();
  const [amount, setAmount] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const next = Math.max(auction.startPrice, auction.highestBid + 1);
  // One-tap amounts, in steps that suit the size of the lot.
  const step = 10 ** Math.max(1, Math.floor(Math.log10(next)) - 1);
  const quick = [1, 2, 5].map((n) => Math.ceil(next / step) * step + (n - 1) * step);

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
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {quick.map((n) => <Button key={n} variant="outlined" onClick={() => setAmount(String(n))}>{money(n)}</Button>)}
          </Box>
          <Button type="submit" size="large" variant="contained" color="secondary" disabled={busy}>{t('place_bid')}</Button>
        </>
      )}
    </Box>
  );
}

function Outcome({ auction, user }) {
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
          <Typography variant="subtitle2" component="h3" sx={{ mt: 2, mb: 0.5 }}>{t(mine ? 'buyer' : 'farmer')}</Typography>
          <Row label={t('name')}>{contact.name}</Row>
          <Row label={t('email')}>{contact.email}</Row>
          {contact.phone && <Row label={t('phone')}>{contact.phone}</Row>}
          {contact.city && <Row label={t('city')}>{contact.city}</Row>}
        </>
      )}
      {auction.order && <Button component={Link} to={`/orders/${auction.order}`} variant="contained" color="secondary" sx={{ mt: 2 }}>{t('view_order')}</Button>}
      {auction.leading && !auction.order && (
        <Checkout item={{ auction: auction.id }} title={auction.title} price={auction.highestBid} deliveryPrices={auction.deliveryPrices ?? []} user={user} />
      )}
      {!auction.highestBid && <Typography>{t('not_sold')}</Typography>}
    </Box>
  );
}

function BidRecord({ auction }) {
  const { t, money, time, error: show } = useLanguage();
  const [result, setResult] = useState(null);
  const check = async () => {
    try {
      const record = await api(`/auctions/${auction.id}/record`);
      setResult({ ok: await checkRecord(record), n: record.bids.length });
    } catch (error) { setResult({ error }); }
  };
  if (!auction.bids.length) return <Typography color="text.secondary">{t('no_bids')}</Typography>;
  return (
    <>
      {auction.bids.map((b, i) => (
        <Box key={b.hash} sx={{ py: 1, borderBottom: 1, borderColor: 'divider', display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography sx={{ fontWeight: 600 }}>{b.name}</Typography>
            <Typography variant="caption" color="text.secondary">{time(b.at)}</Typography>
          </Box>
          <Box sx={{ textAlign: 'right' }}>
            <Typography sx={{ fontWeight: 600, color: i ? 'text.primary' : 'primary.main' }}>{money(b.amount)}</Typography>
            <Typography variant="caption" color="text.secondary">{t('code')} {b.hash.slice(0, 8)}</Typography>
          </Box>
        </Box>
      ))}
      <Button variant="outlined" onClick={check} sx={{ mt: 2 }}>{t('check_record')}</Button>
      {result && (
        <Alert severity={result.ok ? 'success' : 'error'} sx={{ mt: 1.5 }}>
          {result.error ? show(result.error) : t(result.ok ? 'record_ok' : 'record_bad', { n: result.n })}
        </Alert>
      )}
    </>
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
    <Panel sx={{ mt: 2.5 }}>
      <Typography variant="h3" component="h2" sx={{ mb: 1 }}>{t('review')}</Typography>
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
    </Panel>
  );
}

export default function Auction({ user, setUser }) {
  const { id } = useParams();
  const { t, money, date } = useLanguage();
  const { data: a, error, setData } = useApi(`/auctions/${id}`, 3);
  const now = useNow();
  if (!a) return <Loading error={error} />;
  const status = statusOf(a, now);
  const label = a.highestBid ? (status === 'ended' ? 'sold_for' : 'current_bid') : 'start_price';

  return (
    <TwoColumns>
      <Box>
        <Box sx={{ ...panel, p: '6px', position: 'relative' }}>
          <Photo auction={a} height={{ xs: 260, md: 440 }} sizes="(max-width: 900px) 100vw, 660px" />
          <Countdown auction={a} now={now} sx={{ position: 'absolute', left: 14, top: 18, fontSize: 17 }} />
          {user.role === 'buyer' && <SaveButton id={a.id} user={user} setUser={setUser} sx={{ position: 'absolute', right: 14, top: 14 }} />}
        </Box>
        {status === 'ended' && <Review auction={a} onDone={setData} />}
      </Box>
      <Panel>
        <Typography variant="h2" component="h1" sx={{ overflowWrap: 'anywhere' }}>{a.title}</Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1, alignItems: 'center', mb: 2 }}>
          <Typography color="text.secondary">{[a.seller.name, a.seller.city].filter(Boolean).join(', ')}</Typography>
          {a.rating && (
            <>
              <Rating value={a.rating.average} precision={0.1} readOnly size="small" />
              <Typography variant="caption">({a.rating.count})</Typography>
            </>
          )}
        </Box>
        <Box sx={{ bgcolor: '#fff8e6', border: `3px solid ${INK}`, p: 2 }}>
          <Typography>{t(label)}</Typography>
          <Price variant="h1" size={48}>{money(a.highestBid || a.startPrice)}</Price>
          <Typography>{t('per_kg', { x: money(perKg(a)) })}</Typography>
        </Box>
        {status === 'live' && user.role === 'buyer' && <BidForm auction={a} onDone={setData} />}
        {status === 'ended' && <Outcome auction={a} user={user} />}
        <Box sx={{ my: 2.5 }}>
          <Typography variant="h3" component="h2" sx={{ mb: 1 }}>{t('details')}</Typography>
          <Row label={t('crop')}>{t(`crop_${a.crop}`)}</Row>
          <Row label={t('quantity')}>{a.quantityKg.toLocaleString('en-IN')} kg</Row>
          <Row label={t('harvest_date')}>{date(a.harvestDate)}</Row>
          <Row label={t('start_price')}>{money(a.startPrice)}</Row>
        </Box>
        <Typography variant="h3" component="h2" sx={{ mb: 0.5 }}>{t('last_bids')}</Typography>
        <BidRecord auction={a} />
      </Panel>
    </TwoColumns>
  );
}
