import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  Avatar, BottomNavigation, BottomNavigationAction, Box, Button, Divider, IconButton, Menu, MenuItem,
  Paper, Select, Typography,
} from '@mui/material';
import GavelIcon from '@mui/icons-material/Gavel';
import AddIcon from '@mui/icons-material/AddCircle';
import HeartIcon from '@mui/icons-material/Favorite';
import ReceiptIcon from '@mui/icons-material/ReceiptLong';
import BasketIcon from '@mui/icons-material/ShoppingBasket';
import TruckIcon from '@mui/icons-material/LocalShipping';
import { api } from './api.js';
import { LANGUAGES, useLanguage } from './i18n.jsx';
import { GOLD, INK, board } from './theme.js';
import { Loading, Pixel, initials } from './parts.jsx';
import Landing from './pages/Landing.jsx';
import Auctions from './pages/Auctions.jsx';
import Auction from './pages/Auction.jsx';
import Sell from './pages/Sell.jsx';
import Shop from './pages/Shop.jsx';
import Product from './pages/Product.jsx';
import Pay from './pages/Pay.jsx';
import Orders from './pages/Orders.jsx';
import Order from './pages/Order.jsx';
import Mine from './pages/Mine.jsx';
import Saved from './pages/Saved.jsx';
import Profile from './pages/Profile.jsx';

function Account({ user, onSignOut }) {
  const { t, language, setLanguage } = useLanguage();
  const [anchor, setAnchor] = useState(null);
  const close = () => setAnchor(null);
  return (
    <>
      <Select size="small" variant="standard" disableUnderline value={language}
        onChange={(e) => setLanguage(e.target.value)}
        slotProps={{ input: { 'aria-label': t('language') } }}
        sx={{ color: '#fff', '& .MuiSelect-icon': { color: '#fff' } }}>
        {LANGUAGES.map(([code, label]) => <MenuItem key={code} value={code} lang={code}>{label}</MenuItem>)}
      </Select>
      <IconButton aria-label={t('menu')} aria-haspopup="menu" onClick={(e) => setAnchor(e.currentTarget)}>
        <Avatar sx={{ width: 38, height: 38, fontSize: 16, borderRadius: 0, border: `3px solid ${INK}`, bgcolor: GOLD, color: INK }}>{initials(user.name)}</Avatar>
      </IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
        <Box sx={{ px: 2, pb: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>{user.name}</Typography>
          <Typography variant="body2" color="text.secondary">{t(user.role)}</Typography>
        </Box>
        <Divider />
        <MenuItem component={Link} to="/profile" onClick={close}>{t('profile')}</MenuItem>
        <MenuItem onClick={() => { close(); onSignOut(); }}>{t('signout')}</MenuItem>
      </Menu>
    </>
  );
}

export default function App() {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [session, setSession] = useState({ loading: true });
  const { user, config } = session;
  const setUser = (u) => setSession((s) => ({ ...s, user: u }));

  useEffect(() => {
    Promise.all([
      api('/config'),
      api('/me').catch((e) => { if (e.code === 'login_required') return null; throw e; }),
    ]).then(([c, u]) => setSession({ config: c, user: u }), (error) => setSession({ error }));
  }, []);
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  const signOut = async () => {
    try { await api('/logout', { method: 'POST' }); setUser(null); } catch (error) { setSession({ error }); }
  };

  if (!config) return <Box sx={{ p: 4 }}><Loading error={session.error} /></Box>;
  if (!user) return <Landing onUser={setUser} config={config} />;

  const farmer = user.role === 'farmer';
  const links = [
    ['/', 'auctions', GavelIcon],
    ['/shop', 'shop', BasketIcon],
    farmer ? ['/new', 'sell', AddIcon] : ['/saved', 'saved_auctions', HeartIcon],
    ['/orders', 'orders', TruckIcon],
    ['/mine', farmer ? 'my_sales' : 'my_bids', ReceiptIcon],
  ];
  const current = links.some(([to]) => to === pathname) ? pathname : false;
  const account = { user, setUser };

  return (
    <>
      <Box component="header" sx={{ ...board, borderBottom: `4px solid ${INK}`, position: 'sticky', top: 0, zIndex: 10 }}>
        <Box sx={{ maxWidth: 1240, mx: 'auto', px: { xs: 2, sm: 3 }, height: 68, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box component={Link} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'inherit', textDecoration: 'none', mr: 'auto' }}>
            <Pixel name="wheat" size={40} />
            <Typography variant="h3" component="span" sx={{ color: 'inherit', textShadow: `2px 2px 0 ${INK}` }}>AgroBid</Typography>
          </Box>
          <Box component="nav" sx={{ display: { xs: 'none', lg: 'flex' }, gap: 0.5, mr: 2 }}>
            {links.map(([to, key]) => (
              <Button key={to} component={Link} to={to} aria-current={current === to ? 'page' : undefined}
                sx={current === to ? { bgcolor: GOLD, color: INK, '&:hover': { bgcolor: GOLD } } : { color: '#fff', textShadow: `1px 1px 0 ${INK}` }}>
                {t(key)}
              </Button>
            ))}
          </Box>
          <Account user={user} onSignOut={signOut} />
        </Box>
      </Box>
      <Box component="main" sx={{ maxWidth: 1240, mx: 'auto', px: { xs: 2, sm: 3 }, pt: 3, pb: { xs: 13, lg: 6 } }}>
        <Routes>
          <Route path="/" element={<Auctions crops={config.crops} {...account} />} />
          <Route path="/auction/:id" element={<Auction {...account} />} />
          {farmer ? <Route path="/new" element={<Sell config={config} />} /> : <Route path="/saved" element={<Saved {...account} />} />}
          <Route path="/shop" element={<Shop crops={config.crops} />} />
          <Route path="/shop/:id" element={<Product user={user} />} />
          <Route path="/pay" element={<Pay user={user} />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<Order />} />
          <Route path="/mine" element={<Mine {...account} />} />
          <Route path="/profile" element={<Profile {...account} cities={config.cities} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
      <Paper component="nav" square elevation={0} sx={{ borderTop: `4px solid ${INK}`, display: { lg: 'none' }, position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 10, pb: 'env(safe-area-inset-bottom)' }}>
        <BottomNavigation showLabels value={current} sx={{ height: 68, bgcolor: 'transparent' }}>
          {links.map(([to, key, Icon]) => (
            <BottomNavigationAction key={to} component={Link} to={to} value={to} label={t(key)} icon={<Icon />}
              sx={{ minWidth: 0, px: 0.25, '& .MuiBottomNavigationAction-label, & .MuiBottomNavigationAction-label.Mui-selected': { fontSize: 13, lineHeight: 1.25, textAlign: 'center' } }} />
          ))}
        </BottomNavigation>
      </Paper>
    </>
  );
}
