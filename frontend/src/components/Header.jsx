import {
    AppBar,
    Toolbar,
    IconButton,
    Badge,
    Button,
    Box,
    Typography,
    Container,
    Divider,
    Avatar,
    Collapse,
    TextField,
    InputAdornment,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import LanguageIcon from '@mui/icons-material/Language';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { getUserDisplayName } from '../constants';

const Header = ({
    lang,
    setLang,
    cartCount,
    isSearchOpen,
    setIsSearchOpen,
    searchQuery,
    setSearchQuery,
    onOpenCart,
    onOpenLogin,
    onOpenAdmin,
    user,
    onLogout,
    storeSettings,
}) => {
    const displayName = getUserDisplayName(user);
    const initial = displayName ? displayName.charAt(0).toUpperCase() : '?';

    return (
        <AppBar
            position='sticky'
            color='default'
            elevation={0}
            sx={{
                borderBottom: 1,
                borderColor: 'divider',
                bgcolor: 'rgba(255,255,255,0.88)',
                backdropFilter: 'blur(8px)',
            }}
        >
            <Container maxWidth='lg'>
                <Toolbar disableGutters sx={{ height: 80, justifyContent: 'space-between', gap: 1 }}>
                    {/* Language & Auth */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Button
                            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                            startIcon={<LanguageIcon sx={{ fontSize: 18 }} />}
                            sx={{
                                color: 'text.secondary',
                                '&:hover': { color: 'primary.main' },
                                fontWeight: 700,
                                fontSize: '0.75rem',
                                minWidth: 0,
                            }}
                        >
                            {lang === 'ar' ? 'English' : 'عربي'}
                        </Button>

                        <Divider orientation='vertical' flexItem sx={{ mx: 0.5, my: 2 }} />

                        {user ? (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Button
                                    onClick={onOpenLogin}
                                    variant='outlined'
                                    color='secondary'
                                    startIcon={
                                        <Avatar src={user.profile_picture || undefined} alt={displayName} sx={{ width: 24, height: 24, fontSize: '0.75rem' }}>
                                            {initial}
                                        </Avatar>
                                    }
                                    sx={{
                                        py: 0.5,
                                        px: 1.5,
                                        display: { xs: 'none', md: 'inline-flex' },
                                    }}
                                >
                                    <Typography variant='caption' fontWeight={700} noWrap sx={{ maxWidth: 120 }}>
                                        {displayName}
                                    </Typography>
                                </Button>

                                <IconButton onClick={onOpenLogin} sx={{ display: { xs: 'flex', md: 'none' } }}>
                                    <Avatar src={user.profile_picture || undefined} alt={displayName} sx={{ width: 28, height: 28, fontSize: '0.8rem' }}>
                                        {initial}
                                    </Avatar>
                                </IconButton>

                                {user.is_staff && (
                                    <IconButton
                                        onClick={onOpenAdmin}
                                        title={lang === 'ar' ? 'لوحة التحكم' : 'Admin Dashboard'}
                                        sx={{ color: 'primary.main' }}
                                        size='small'
                                    >
                                        <AdminPanelSettingsIcon fontSize='small' />
                                    </IconButton>
                                )}

                                <IconButton onClick={onLogout} color='error' size='small' title={lang === 'ar' ? 'تسجيل الخروج' : 'Logout'}>
                                    <LogoutIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                            </Box>
                        ) : (
                            <Button
                                onClick={onOpenLogin}
                                variant='contained'
                                startIcon={<LoginIcon sx={{ fontSize: 16 }} />}
                                sx={{
                                    bgcolor: 'rgba(212, 175, 55, 0.12)',
                                    color: 'primary.main',
                                    boxShadow: 'none',
                                    '&:hover': { bgcolor: 'primary.main', color: 'black' },
                                    fontWeight: 700,
                                    fontSize: '0.75rem',
                                    px: 2,
                                }}
                            >
                                {lang === 'ar' ? 'تسجيل دخول' : 'Login'}
                            </Button>
                        )}
                    </Box>

                    {/* Brand Logo */}
                    <Box
                        sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 1.5 }}
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        {storeSettings.logo?.startsWith('http') ? (
                            <Box component='img' src={storeSettings.logo} alt={storeSettings.name} sx={{ height: 40, width: 'auto' }} />
                        ) : (
                            <Avatar sx={{ bgcolor: 'primary.main', color: 'black', fontWeight: 700, width: 40, height: 40 }}>
                                {storeSettings.logo || 'M'}
                            </Avatar>
                        )}
                        <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
                            {storeSettings.name}
                        </Typography>
                    </Box>

                    {/* Search & Cart */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <IconButton
                            onClick={() => setIsSearchOpen(!isSearchOpen)}
                            sx={{ color: isSearchOpen ? 'primary.main' : 'text.secondary', '&:hover': { color: 'primary.main' } }}
                        >
                            {isSearchOpen ? <CloseIcon /> : <SearchIcon />}
                        </IconButton>
                        <IconButton onClick={onOpenCart} sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}>
                            <Badge badgeContent={cartCount} color='error'>
                                <ShoppingBagIcon />
                            </Badge>
                        </IconButton>
                    </Box>
                </Toolbar>

                {/* Collapsible Search Bar */}
                <Collapse in={isSearchOpen}>
                    <Box sx={{ pb: 2 }}>
                        <TextField
                            fullWidth
                            size='small'
                            autoFocus={isSearchOpen}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder={lang === 'ar' ? 'ابحث عن عطر...' : 'Search for a perfume...'}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position='start'>
                                            <SearchIcon fontSize='small' color='action' />
                                        </InputAdornment>
                                    ),
                                    endAdornment: searchQuery ? (
                                        <InputAdornment position='end'>
                                            <IconButton size='small' onClick={() => setSearchQuery('')}>
                                                <CloseIcon fontSize='small' />
                                            </IconButton>
                                        </InputAdornment>
                                    ) : null,
                                    sx: { borderRadius: 999, bgcolor: 'grey.50' },
                                },
                            }}
                        />
                    </Box>
                </Collapse>
            </Container>
        </AppBar>
    );
};

export default Header;