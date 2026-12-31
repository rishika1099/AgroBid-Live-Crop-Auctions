import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  AppBar, Avatar, Box, Button, Divider, Drawer, IconButton, List, ListItemButton, ListItemIcon,
  ListItemText, MenuItem, Select, Toolbar, Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/AccountCircle';
import GavelIcon from '@mui/icons-material/Gavel';
import AddIcon from '@mui/icons-material/AddCircle';
import ReceiptIcon from '@mui/icons-material/ReceiptLong';
import { api } from './api.js';
import { LANGUAGES, useLanguage } from './i18n.jsx';
import { Loading, initials } from './parts.jsx';
import Landing from './pages/Landing.jsx';
import Auctions from './pages/Auctions.jsx';
import Auction from './pages/Auction.jsx';
import NewAuction from './pages/NewAuction.jsx';
import Mine from './pages/Mine.jsx';
import Profile from './pages/Profile.jsx';

const WIDTH = 220;

function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <Select size="small" variant="standard" disableUnderline value={language}
      onChange={(e) => setLanguage(e.target.value)}
      slotProps={{ input: { 'aria-label': t('language') } }}>
      {LANGUAGES.map(([code, label]) => <MenuItem key={code} value={code} lang={code}>{label}</MenuItem>)}
    </Select>
  );
}

function Sidebar({ user, onSignOut, onNavigate }) {
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const farmer = user.role === 'farmer';
  const links = [
    ['/profile', 'profile', PersonIcon],
    ['/', 'auctions', GavelIcon],
    ...(farmer ? [['/new', 'create', AddIcon]] : []),
    ['/mine', farmer ? 'my_sales' : 'my_bids', ReceiptIcon],
  ];
  return (
    <>
      <Toolbar />
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', p: 2 }}>
        <Avatar>{initials(user.name)}</Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap variant="body2" sx={{ color: 'success.main' }}>{user.name}</Typography>
          <Typography variant="caption">{t(user.role)}</Typography>
        </Box>
      </Box>
      <Divider />
      <List component="nav" sx={{ flex: 1 }}>
        {links.map(([to, key, Icon]) => (
          <ListItemButton key={to} component={Link} to={to} selected={pathname === to} onClick={onNavigate}>
            <ListItemIcon sx={{ minWidth: 40 }}><Icon fontSize="small" /></ListItemIcon>
            <ListItemText primary={t(key)} />
          </ListItemButton>
        ))}
      </List>
      <Button variant="contained" onClick={onSignOut} sx={{ m: 1 }}>{t('signout')}</Button>
    </>
  );
}

export default function App() {
  const { t } = useLanguage();
  const [session, setSession] = useState({ loading: true });
  const [open, setOpen] = useState(false);
  const { user } = session;
  const setUser = (u) => setSession((s) => ({ ...s, user: u }));

  useEffect(() => {
    Promise.all([
      api('/config'),
      api('/me').catch((e) => { if (e.code === 'login_required') return null; throw e; }),
    ]).then(([config, u]) => setSession({ config, user: u }), (error) => setSession({ error }));
  }, []);

  const signOut = async () => {
    try { await api('/logout', { method: 'POST' }); setOpen(false); setUser(null); } catch (error) { setSession({ error }); }
  };

  if (!session.config) return <Box sx={{ p: 4 }}><Loading error={session.error} /></Box>;

  const paper = { width: WIDTH, display: 'flex', flexDirection: 'column' };
  const sidebar = user && <Sidebar user={user} onSignOut={signOut} onNavigate={() => setOpen(false)} />;
  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar position="fixed" elevation={1} sx={{ zIndex: (th) => th.zIndex.drawer + 1 }}>
        <Toolbar sx={{ gap: 1 }}>
          {user && (
            <IconButton aria-label={t('menu')} onClick={() => setOpen(!open)} sx={{ display: { md: 'none' } }}><MenuIcon /></IconButton>
          )}
          <Box component="img" src="/logo.svg" alt="" sx={{ width: 32, height: 32 }} />
          <Typography component={Link} to="/" variant="h6" sx={{ flex: 1, color: 'inherit', textDecoration: 'none' }}>AgroBid</Typography>
          <LanguagePicker />
        </Toolbar>
      </AppBar>
      {user && (
        <>
          <Drawer variant="permanent" sx={{ width: WIDTH, flexShrink: 0, display: { xs: 'none', md: 'block' } }} slotProps={{ paper: { sx: paper } }}>{sidebar}</Drawer>
          <Drawer open={open} onClose={() => setOpen(false)} sx={{ display: { md: 'none' } }} slotProps={{ paper: { sx: paper } }}>{sidebar}</Drawer>
        </>
      )}
      <Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, sm: 3 } }}>
        <Toolbar />
        {user ? (
          <Routes>
            <Route path="/" element={<Auctions crops={session.config.crops} />} />
            <Route path="/auction/:id" element={<Auction user={user} />} />
            {user.role === 'farmer' && <Route path="/new" element={<NewAuction config={session.config} />} />}
            <Route path="/mine" element={<Mine user={user} />} />
            <Route path="/profile" element={<Profile user={user} setUser={setUser} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : <Landing onUser={setUser} />}
      </Box>
    </Box>
  );
}
