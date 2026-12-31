import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, InputAdornment, TextField, Typography } from '@mui/material';
import { api, useApi } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { INK, panel } from '../theme.js';
import { Loading, Panel, Photo, Price, Row, TwoColumns } from '../parts.jsx';
import Checkout from '../Checkout.jsx';

export default function Product({ user }) {
  const { id } = useParams();
  const { t, money, date, error: show } = useLanguage();
  const navigate = useNavigate();
  const { data: p, error } = useApi(`/products/${id}`, 10);
  const [quantity, setQuantity] = useState('5');
  const [failed, setFailed] = useState(null);
  if (!p) return <Loading error={error} />;
  const kg = Number(quantity) || 0;
  const forSale = p.active && p.stockKg > 0;

  const stop = async () => {
    try {
      await api(`/products/${id}`, { method: 'DELETE' });
      navigate('/shop');
    } catch (err) { setFailed(err); }
  };

  return (
    <TwoColumns>
      <Box sx={{ ...panel, p: '6px' }}>
        <Photo auction={p} height={{ xs: 260, md: 440 }} sizes="(max-width: 900px) 100vw, 660px" />
      </Box>
      <Panel>
        <Typography variant="h2" component="h1" sx={{ overflowWrap: 'anywhere' }}>{p.title}</Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>{[p.seller.name, p.seller.city].filter(Boolean).join(', ')}</Typography>
        <Box sx={{ bgcolor: '#fff8e6', border: `3px solid ${INK}`, p: 2, mb: 2 }}>
          <Price variant="h2" size={40}>{t('per_kg', { x: money(p.pricePerKg) })}</Price>
          <Typography>{forSale ? t('in_stock', { n: p.stockKg.toLocaleString('en-IN') }) : t('sold_out')}</Typography>
        </Box>
        <Row label={t('crop')}>{t(`crop_${p.crop}`)}</Row>
        <Row label={t('harvest_date')}>{date(p.harvestDate)}</Row>
        {forSale && user.role === 'buyer' && (
          <Checkout item={{ product: p.id, quantityKg: kg }} title={p.title} price={kg * p.pricePerKg} deliveryPrices={p.deliveryPrices} user={user}>
            <TextField type="number" required label={t('quantity')} value={quantity} onChange={(e) => setQuantity(e.target.value)}
              slotProps={{
                htmlInput: { min: 1, max: p.stockKg, step: 1, inputMode: 'numeric' },
                input: { endAdornment: <InputAdornment position="end">kg</InputAdornment> },
              }} />
          </Checkout>
        )}
        {failed && <Alert severity="error" sx={{ mt: 2 }}>{show(failed)}</Alert>}
        {p.mine && p.active && <Button variant="outlined" onClick={stop} sx={{ mt: 2 }}>{t('stop_selling')}</Button>}
      </Panel>
    </TwoColumns>
  );
}
