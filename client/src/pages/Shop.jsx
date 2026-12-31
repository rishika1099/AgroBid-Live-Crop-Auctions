import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardActionArea, CardContent, Typography } from '@mui/material';
import { useApi } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { panel } from '../theme.js';
import { Browse, CardGrid, Loading, Panel, Photo, Price, matcher } from '../parts.jsx';

function ProductCard({ product: p }) {
  const { t, money } = useLanguage();
  return (
    <Card elevation={0} sx={{ ...panel, p: '6px', height: '100%' }}>
      <CardActionArea component={Link} to={`/shop/${p.id}`} sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}>
        <Photo auction={p} height={200} sizes="(max-width: 600px) 100vw, 400px" />
        <CardContent sx={{ flex: 1 }}>
          <Typography variant="h4" component="h3">{p.title}</Typography>
          <Typography color="text.secondary" sx={{ mb: 1.5 }}>{[p.seller.name, p.seller.city].filter(Boolean).join(', ')}</Typography>
          <Price variant="h3">{t('per_kg', { x: money(p.pricePerKg) })}</Price>
          <Typography variant="body2" color="text.secondary">{t('in_stock', { n: p.stockKg.toLocaleString('en-IN') })}</Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}

export default function Shop({ crops }) {
  const { t } = useLanguage();
  const [crop, setCrop] = useState('');
  const [search, setSearch] = useState('');
  const { data, error } = useApi(`/products${crop && `?crop=${crop}`}`, 15);
  const items = data?.items.filter(matcher(search, t));
  return (
    <>
      <Browse title={t('shop')} crops={crops} crop={crop} setCrop={setCrop} search={search} setSearch={setSearch} />
      {!items ? <Loading error={error} /> : (
        <Panelled empty={!items.length} message={t(search ? 'no_match' : 'none')}>
          <CardGrid>{items.map((p) => <ProductCard key={p.id} product={p} />)}</CardGrid>
        </Panelled>
      )}
    </>
  );
}

const Panelled = ({ empty, message, children }) => (empty ? <Panel sx={{ mt: 3 }}>{message}</Panel> : <div style={{ marginTop: 24 }}>{children}</div>);
