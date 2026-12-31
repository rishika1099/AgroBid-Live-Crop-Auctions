import { useApi, useNow } from '../api.js';
import { useLanguage } from '../i18n.jsx';
import { AuctionCard, CardGrid, Loading, Panel, Sign } from '../parts.jsx';

export default function Saved({ user, setUser }) {
  const { t } = useLanguage();
  const { data, error } = useApi('/saved', 15);
  const now = useNow();
  const items = data?.items.filter((a) => user.saved.includes(a.id));
  return (
    <>
      <Sign variant="h2" component="h1" sx={{ mb: 2 }}>{t('saved_auctions')}</Sign>
      {!items && <Loading error={error} />}
      {items?.length === 0 && <Panel>{t('none')}</Panel>}
      {items && <CardGrid>{items.map((a) => <AuctionCard key={a.id} auction={a} now={now} user={user} setUser={setUser} />)}</CardGrid>}
    </>
  );
}
