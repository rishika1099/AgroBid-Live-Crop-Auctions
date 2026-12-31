import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, TextField, Typography } from '@mui/material';
import LockIcon from '@mui/icons-material/Lock';
import { api } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { INK } from '../theme.js';
import { Panel, Row, TwoColumns } from '../parts.jsx';
import { DECLINED_CARD, TEST_CARD, TEST_UPI, checkCard, checkUpi, formatCard, formatCvv, formatExpiry, isDeclined } from '../payment.js';

const EMPTY = { number: '', expiry: '', cvv: '', name: '', upi: '' };
const FORMAT = { number: formatCard, expiry: formatExpiry, cvv: formatCvv };

// The order is only created once the payment succeeds.
export default function Pay({ user }) {
  const { state } = useLocation();
  const { t, money, error: show } = useLanguage();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [wrong, setWrong] = useState({});
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!state?.order) return <Navigate to="/shop" replace />;
  const { order, title, price, deliveryCost } = state;
  const card = order.payment === 'card';
  const total = price + deliveryCost;

  const field = (name, label, inputMode, extra) => ({
    label: t(label),
    value: form[name],
    onChange: (e) => {
      setForm({ ...form, [name]: (FORMAT[name] ?? String)(e.target.value) });
      setWrong({ ...wrong, [name]: undefined });
    },
    error: !!wrong[name],
    helperText: wrong[name] && t(wrong[name]),
    disabled: busy,
    // Stops the browser offering a saved card.
    autoComplete: 'off',
    slotProps: { htmlInput: { inputMode, maxLength: 60, ...extra } },
  });

  const useTestDetails = () => {
    const year = String((new Date().getFullYear() + 3) % 100).padStart(2, '0');
    setForm({ number: TEST_CARD, expiry: `12/${year}`, cvv: '123', name: user.name, upi: TEST_UPI });
    setWrong({});
    setError(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    const problems = card ? checkCard(form) : checkUpi(form);
    setWrong(problems);
    setError(null);
    if (Object.keys(problems).length) return;
    setBusy(true);
    // A short wait, as a real bank would take.
    await new Promise((done) => setTimeout(done, 1500));
    if (card && isDeclined(form)) {
      setError(t('declined'));
      setBusy(false);
      return;
    }
    try {
      const { id } = await api('/orders', { method: 'POST', data: order });
      navigate(`/orders/${id}`, { replace: true });
    } catch (err) {
      setError(show(err));
      setBusy(false);
    }
  };

  return (
    <TwoColumns>
      <Panel component="form" noValidate onSubmit={submit} sx={{ display: 'grid', gap: 2 }}>
        <Typography variant="h2" component="h1">{t(card ? 'pay_by_card' : 'pay_by_upi')}</Typography>
        <Box sx={{ bgcolor: '#fff8e6', border: `3px solid ${INK}`, p: 2 }}>
          <Typography sx={{ mb: 0.5, fontWeight: 600 }}>{t('no_real_money')} {t('test_only')}</Typography>
          {card ? (
            <>
              <Row label={t('card_works')}>{TEST_CARD}</Row>
              <Row label={t('card_fails')}>{DECLINED_CARD}</Row>
            </>
          ) : <Row label={t('upi_id')}>{TEST_UPI}</Row>}
          <Button variant="outlined" onClick={useTestDetails} disabled={busy} sx={{ mt: 1 }}>{t('fill_test')}</Button>
        </Box>
        {card ? (
          <>
            <TextField {...field('number', 'card_number', 'numeric')} placeholder="0000 0000 0000 0000" />
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, alignItems: 'start' }}>
              <TextField {...field('expiry', 'expiry', 'numeric')} placeholder="MM/YY" />
              <TextField {...field('cvv', 'cvv', 'numeric')} placeholder="123" />
            </Box>
            <TextField {...field('name', 'card_name', 'text')} />
          </>
        ) : <TextField {...field('upi', 'upi_id', 'email', { autoCapitalize: 'none' })} placeholder={TEST_UPI} />}
        {error && <Alert severity="error">{error}</Alert>}
        <Button type="submit" size="large" variant="contained" color="secondary" disabled={busy}
          startIcon={busy ? <CircularProgress size={20} color="inherit" /> : <LockIcon />}>
          {busy ? t('processing') : t('pay_amount', { x: money(total) })}
        </Button>
        <Button onClick={() => navigate(-1)} disabled={busy}>{t('go_back')}</Button>
      </Panel>
      <Panel>
        <Typography variant="h3" component="h2" sx={{ mb: 1, overflowWrap: 'anywhere' }}>{title}</Typography>
        {order.quantityKg && <Row label={t('quantity')}>{order.quantityKg.toLocaleString('en-IN')} kg</Row>}
        <Row label={t('goods')}>{money(price)}</Row>
        <Row label={t('delivery')}>{order.delivery === 'pickup' ? t('pickup') : money(deliveryCost)}</Row>
        {order.delivery === 'delivery' && <Row label={t('address')}>{order.address}, {order.city}</Row>}
        <Typography variant="h3" component="p" sx={{ mt: 1 }}>{t('total')}: {money(total)}</Typography>
      </Panel>
    </TwoColumns>
  );
}
