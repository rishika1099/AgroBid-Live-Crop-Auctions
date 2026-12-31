import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Alert, Box, Button, Typography } from '@mui/material';
import { api, useApi } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { GOLD, INK, LEAF } from '../theme.js';
import { Loading, Panel, Pixel, Row, StatusTag, TwoColumns, statusKey } from '../parts.jsx';

// Each stage with the time it happened. Stages still to come are pale.
function Progress({ order }) {
  const { t, time } = useLanguage();
  const cancelled = order.status === 'cancelled';
  const stages = cancelled ? order.history.map((h) => h.status) : order.stages;
  return (
    <Box component="ol" sx={{ listStyle: 'none', p: 0, m: 0 }}>
      {stages.map((stage, i) => {
        const done = order.history.find((h) => h.status === stage);
        return (
          <Box component="li" key={stage} sx={{ display: 'flex', gap: 2, pb: i < stages.length - 1 ? 2.5 : 0, position: 'relative' }}>
            {i < stages.length - 1 && <Box sx={{ position: 'absolute', left: 12, top: 26, bottom: 0, width: 4, bgcolor: order.history[i + 1] ? LEAF : 'divider' }} />}
            <Box sx={{ width: 28, height: 28, flex: 'none', border: `3px solid ${done ? INK : '#c9a06a'}`, bgcolor: done ? (order.status === stage ? GOLD : LEAF) : '#fff8e6' }} />
            <Box>
              <Typography sx={{ fontWeight: 600, color: done ? 'text.primary' : 'text.secondary' }}>{t(statusKey(stage, order.delivery.method))}</Typography>
              {done && <Typography variant="caption" color="text.secondary">{time(done.at)}</Typography>}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

export default function Order() {
  const { id } = useParams();
  const { t, money, error: show } = useLanguage();
  const { data: o, error, setData } = useApi(`/orders/${id}`, 5);
  const [failed, setFailed] = useState(null);
  const [busy, setBusy] = useState(false);
  if (!o) return <Loading error={error} />;
  const next = o.mine && o.status !== 'cancelled' && o.stages[o.stages.indexOf(o.status) + 1];
  const canCancel = !o.mine && !o.fromAuction && o.status === 'placed';

  const act = async (path, data) => {
    setBusy(true);
    setFailed(null);
    try { setData(await api(`/orders/${id}/${path}`, { method: 'POST', data })); } catch (err) { setFailed(err); }
    setBusy(false);
  };
  const paid = o.payment.refunded ? 'refunded' : (o.payment.paid && 'paid') || (o.status === 'cancelled' ? 'not_paid' : 'pay_on_arrival');

  return (
    <TwoColumns>
      <Panel>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
          <Pixel name={o.crop} size={64} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h2" component="h1" sx={{ overflowWrap: 'anywhere' }}>{o.title}</Typography>
            <StatusTag order={o} />
          </Box>
        </Box>
        <Progress order={o} />
        {failed && <Alert severity="error" sx={{ mt: 2 }}>{show(failed)}</Alert>}
        {next && (
          <Button size="large" variant="contained" color="secondary" disabled={busy} sx={{ mt: 3 }} onClick={() => act('next', { status: next })}>
            {t('mark_as', { x: t(statusKey(next, o.delivery.method)) })}
          </Button>
        )}
        {canCancel && <Button variant="outlined" disabled={busy} sx={{ mt: 3 }} onClick={() => act('cancel')}>{t('cancel_order')}</Button>}
      </Panel>
      <Panel>
        <Typography variant="h3" component="h2" sx={{ mb: 1 }}>{t('details')}</Typography>
        <Row label={t('quantity')}>{o.quantityKg.toLocaleString('en-IN')} kg</Row>
        <Row label={t('goods')}>{money(o.price)}</Row>
        <Row label={t('delivery')}>{o.delivery.method === 'pickup' ? t('pickup') : `${money(o.delivery.cost)} (${o.delivery.km} km)`}</Row>
        {o.delivery.address && <Row label={t('address')}>{o.delivery.address}, {o.delivery.city}</Row>}
        <Typography variant="h3" component="p" sx={{ my: 1 }}>{t('total')}: {money(o.total)}</Typography>
        <Row label={t('payment')}>{t(`pay_${o.payment.method}`)}, {t(paid)}</Row>
        <Row label={t('reference')}>{o.payment.reference}</Row>
        {o.mine && (
          <>
            <Row label={t('fee')}>{money(o.fee)}</Row>
            <Row label={t('earned')}>{money(o.earned)}</Row>
          </>
        )}
        <Typography variant="h3" component="h2" sx={{ mt: 3, mb: 1 }}>{t(o.mine ? 'buyer' : 'farmer')}</Typography>
        <Row label={t('name')}>{o.contact.name}</Row>
        <Row label={t('email')}>{o.contact.email}</Row>
        {o.contact.phone && <Row label={t('phone')}>{o.contact.phone}</Row>}
        {o.contact.city && <Row label={t('city')}>{o.contact.city}</Row>}
      </Panel>
    </TwoColumns>
  );
}
