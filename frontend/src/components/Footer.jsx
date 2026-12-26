import { Box, Container, Grid, Typography, Link, IconButton, Divider, Stack, Button, Chip } from '@mui/material';
import MailIcon from '@mui/icons-material/Mail';
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import PhoneIcon from '@mui/icons-material/Phone';

const Footer = ({ onAdminClick, isStaff, lang, storeSettings }) => {
    const currentYear = new Date().getFullYear();

    return (
        <Box component='footer' sx={{ bgcolor: 'white', pt: 10, pb: 5, borderTop: 1, borderColor: 'grey.100' }}>
            <Container maxWidth='lg'>
                <Grid container spacing={6} sx={{ mb: 8 }}>
                    <Grid size={{ xs: 12, md: 3 }}>
                        <Typography variant='h5' sx={{ color: 'primary.main', fontWeight: 700, mb: 2.5 }}>
                            {storeSettings.name}
                        </Typography>
                        <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.8, mb: 3 }}>
                            {storeSettings.policy}
                        </Typography>
                        <Stack direction='row' spacing={1.5}>
                            <IconButton
                                href='#'
                                size='small'
                                sx={{
                                    border: 1,
                                    borderColor: 'divider',
                                    color: 'text.secondary',
                                    '&:hover': { bgcolor: 'primary.main', color: 'black', borderColor: 'primary.main' },
                                }}
                            >
                                <InstagramIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                            <IconButton
                                href='#'
                                size='small'
                                sx={{
                                    border: 1,
                                    borderColor: 'divider',
                                    color: 'text.secondary',
                                    '&:hover': { bgcolor: 'primary.main', color: 'black', borderColor: 'primary.main' },
                                }}
                            >
                                <FacebookIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                        </Stack>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                        <Typography
                            variant='subtitle1'
                            sx={{ fontWeight: 700, mb: 3, borderBottom: 2, borderColor: 'primary.main', pb: 1, display: 'inline-block' }}
                        >
                            {lang === 'ar' ? 'روابط سريعة' : 'Quick Links'}
                        </Typography>
                        <Stack spacing={1.75} alignItems='flex-start'>
                            <Link href='#' underline='none' color='text.secondary' sx={{ fontSize: '0.875rem', '&:hover': { color: 'primary.main' } }}>
                                {lang === 'ar' ? 'الرئيسية' : 'Home'}
                            </Link>
                            <Link href='#collection' underline='none' color='text.secondary' sx={{ fontSize: '0.875rem', '&:hover': { color: 'primary.main' } }}>
                                {lang === 'ar' ? 'المجموعات' : 'Collections'}
                            </Link>
                            {isStaff && (
                                <Button
                                    onClick={onAdminClick}
                                    sx={{
                                        p: 0,
                                        justifyContent: 'flex-start',
                                        color: 'text.secondary',
                                        fontSize: '0.875rem',
                                        minWidth: 0,
                                        '&:hover': { color: 'primary.main', bgcolor: 'transparent' },
                                    }}
                                >
                                    {lang === 'ar' ? 'إدارة المتجر' : 'Store Management'}
                                </Button>
                            )}
                        </Stack>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                        <Typography
                            variant='subtitle1'
                            sx={{ fontWeight: 700, mb: 3, borderBottom: 2, borderColor: 'primary.main', pb: 1, display: 'inline-block' }}
                        >
                            {lang === 'ar' ? 'تواصل معنا' : 'Contact Us'}
                        </Typography>
                        <Stack spacing={2.5}>
                            <Stack direction='row' spacing={1.5} alignItems='flex-start'>
                                <PhoneIcon sx={{ fontSize: 18, color: 'primary.main', mt: 0.3 }} />
                                <Box>
                                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block', fontWeight: 600 }}>
                                        {lang === 'ar' ? 'خدمة العملاء' : 'Customer Service'}
                                    </Typography>
                                    <Typography variant='body2' sx={{ fontWeight: 700 }}>
                                        {storeSettings.whatsapp}
                                    </Typography>
                                </Box>
                            </Stack>
                            <Stack direction='row' spacing={1.5} alignItems='flex-start'>
                                <MailIcon sx={{ fontSize: 18, color: 'primary.main', mt: 0.3 }} />
                                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                                    {storeSettings.email}
                                </Typography>
                            </Stack>
                        </Stack>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4, md: 3 }}>
                        <Typography
                            variant='subtitle1'
                            sx={{ fontWeight: 700, mb: 3, borderBottom: 2, borderColor: 'primary.main', pb: 1, display: 'inline-block' }}
                        >
                            {lang === 'ar' ? 'موقعنا' : 'Our Location'}
                        </Typography>
                        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', lineHeight: 2 }}>
                            {lang === 'ar' ? 'جمهورية مصر العربية، القاهرة' : 'Egypt, Cairo'}
                            <br />
                            {lang === 'ar' ? 'التجمع الخامس - القاهرة الجديدة' : '5th Settlement - New Cairo'}
                        </Typography>
                    </Grid>
                </Grid>

                <Divider sx={{ mb: 4 }} />

                <Stack direction={{ xs: 'column', md: 'row' }} justifyContent='space-between' alignItems='center' spacing={3}>
                    <Typography variant='caption' color='text.secondary'>
                        &copy; {currentYear} {storeSettings.name}. {lang === 'ar' ? 'جميع الحقوق محفوظة.' : 'All rights reserved.'}
                    </Typography>
                    <Chip
                        icon={<SmartphoneIcon sx={{ fontSize: '14px !important', color: 'primary.main !important' }} />}
                        label='InstaPay'
                        size='small'
                        sx={{ bgcolor: 'grey.50', fontWeight: 700, px: 1 }}
                    />
                </Stack>
            </Container>
        </Box>
    );
};

export default Footer;