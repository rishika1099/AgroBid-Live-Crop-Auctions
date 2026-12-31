import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Box, Button, MenuItem, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { api } from './api.js';
import { useLanguage } from './i18n.jsx';
import { Row } from './parts.jsx';

const Choice = ({ label, value, onChange, options }) => (
  <Box>
    <Typography sx={{ fontWeight: 600, mb: 0.5 }}>{label}</Typography>
    <ToggleButtonGroup exclusive fullWidth color="primary" aria-label={label} value={value} onChange={(e, v) => v && onChange(v)}>
      {options.map(([key, text, disabled]) => <ToggleButton key={key} value={key} disabled={disabled}>{text}</ToggleButton>)}
    </ToggleButtonGroup>
  </Box>
);

// Pickup or delivery, then payment. `item` is what is being bought, and `price` is for the goods.
// UPI and card go to the payment page. Cash is ordered straight away.
export default function Checkout({ item, title, price, deliveryPrices, user, children }) {
  const { t, money, error: show } = useLanguage();
  const navigate = useNavigate();
  const canDeliver = deliveryPrices.length > 0;
  const [delivery, setDelivery] = useState(canDeliver ? 'delivery' : 'pickup');
  const [city, setCity] = useState(deliveryPrices.find((q) => q.city === user.city)?.city ?? '');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('upi');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const quote = delivery === 'delivery' ? deliveryPrices.find((q) => q.city === city) : null;

  const submit = async (e) => {
    e.preventDefault();
    const order = { ...item, delivery, city, address, payment };
    if (payment !== 'cash') {
      navigate('/pay', { state: { order, title, price, deliveryCost: quote?.cost ?? 0 } });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const { id } = await api('/orders', { method: 'POST', data: order });
      navigate(`/orders/${id}`);
    } catch (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'grid', gap: 2, my: 2 }}>
      {children}
      <Choice label={t('delivery')} value={delivery} onChange={setDelivery}
        options={[['delivery', t('deliver_it'), !canDeliver], ['pickup', t('pickup')]]} />
      {!canDeliver && <Typography variant="body2" color="text.secondary">{t('err_no_delivery')}</Typography>}
      {delivery === 'delivery' && (
        <>
          <TextField select required label={t('delivery_city')} value={city} onChange={(e) => setCity(e.target.value)}
            helperText={quote && `${quote.km.toLocaleString('en-IN')} km: ${money(quote.cost)}`}>
            {deliveryPrices.map((q) => <MenuItem key={q.city} value={q.city}>{q.city}</MenuItem>)}
          </TextField>
          <TextField required label={t('address')} value={address} onChange={(e) => setAddress(e.target.value)}
            autoComplete="street-address" slotProps={{ htmlInput: { maxLength: 200 } }} />
        </>
      )}
      <Choice label={t('payment')} value={payment} onChange={setPayment}
        options={['upi', 'card', 'cash'].map((key) => [key, t(`pay_${key}`)])} />
      <Box sx={{ pt: 1.5, borderTop: 2, borderColor: 'divider' }}>
        <Row label={t('goods')}>{money(price)}</Row>
        <Row label={t('delivery')}>{money(quote?.cost ?? 0)}</Row>
        <Typography variant="h3" component="p">{t('total')}: {money(price + (quote?.cost ?? 0))}</Typography>
      </Box>
      {error && <Alert severity="error">{show(error)}</Alert>}
      <Button type="submit" size="large" variant="contained" color="secondary" disabled={busy || !price}>
        {t(payment === 'cash' ? 'place_order' : 'go_to_payment')}
      </Button>
    </Box>
  );
}
