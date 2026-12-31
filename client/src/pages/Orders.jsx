import { Link } from 'react-router-dom';
import { ButtonBase, Box, Typography } from '@mui/material';
import { useApi } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { panel } from '../theme.js';
import { Loading, Panel, Pixel, Sign, StatusTag } from '../parts.jsx';

export default function Orders() {
  const { t, money, time } = useLanguage();
  const { data, error } = useApi('/orders', 10);
  return (
    <>
      <Sign variant="h2" component="h1" sx={{ mb: 2 }}>{t('orders')}</Sign>
      {!data && <Loading error={error} />}
      {data?.items.length === 0 && <Panel>{t('none')}</Panel>}
      <Box sx={{ display: 'grid', gap: 2, maxWidth: 820 }}>
        {data?.items.map((o) => (
          <ButtonBase key={o.id} component={Link} to={`/orders/${o.id}`} focusRipple
            sx={{ ...panel, p: 2.5, display: 'flex', flexWrap: { xs: 'wrap', sm: 'nowrap' }, gap: 2, justifyContent: 'flex-start', textAlign: 'left', fontFamily: 'body1.fontFamily' }}>
            <Pixel name={o.crop} size={56} />
            <Box sx={{ flex: '1 1 160px', minWidth: 0 }}>
              <Typography variant="h4" component="h2" sx={{ overflowWrap: 'anywhere' }}>{o.title}</Typography>
              <Typography variant="body2" color="text.secondary">{o.quantityKg.toLocaleString('en-IN')} kg, {time(o.createdAt)}</Typography>
            </Box>
            <Box sx={{ textAlign: { sm: 'right' }, display: 'grid', gap: 0.5, justifyItems: { sm: 'end' } }}>
              <Typography variant="h4" component="p">{money(o.total)}</Typography>
              <StatusTag order={o} />
            </Box>
          </ButtonBase>
        ))}
      </Box>
    </>
  );
}
