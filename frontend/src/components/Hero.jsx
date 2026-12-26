import { Box, Typography, Button, Container } from '@mui/material';

const Hero = ({ lang, storeSettings }) => {
    const brandName = storeSettings?.name || 'Mora scent';

    return (
        <Box
            sx={{
                position: 'relative',
                height: { xs: '72vh', md: '85vh' },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
            }}
        >
            <Box
                sx={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 0,
                    '&::before': {
                        content: '""',
                        position: 'absolute',
                        inset: 0,
                        bgcolor: 'rgba(0,0,0,0.52)',
                        backdropFilter: 'blur(2px)',
                        zIndex: 1,
                    },
                }}
            >
                <Box
                    component='img'
                    src='https://images.unsplash.com/photo-1557170334-a9632e77c6e4?q=80&w=2000&auto=format&fit=crop'
                    alt={brandName}
                    sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
            </Box>

            <Container maxWidth='md' sx={{ position: 'relative', zIndex: 1, textAlign: 'center', color: 'white' }}>
                <Typography
                    variant='overline'
                    sx={{
                        display: 'block',
                        color: 'primary.main',
                        fontSize: { xs: '0.9rem', md: '1.1rem' },
                        fontWeight: 600,
                        mb: 2,
                        letterSpacing: '0.18em',
                    }}
                >
                    {lang === 'ar' ? `عالم ${brandName} للفخامة العطرية` : `${brandName} World of Aromatic Luxury`}
                </Typography>

                <Typography
                    variant='h2'
                    sx={{
                        fontSize: { xs: '2.4rem', md: '4.2rem' },
                        fontWeight: 700,
                        mb: 3,
                        lineHeight: 1.2,
                    }}
                >
                    {lang === 'ar' ? (
                        <>
                            حيث تبدأ الذكريات
                            <br />
                            برائحة لا تُنسى
                        </>
                    ) : (
                        <>
                            Where Memories Begin
                            <br />
                            with an Unforgettable Scent
                        </>
                    )}
                </Typography>

                <Typography
                    variant='h6'
                    sx={{
                        maxWidth: '40rem',
                        mx: 'auto',
                        mb: 5,
                        fontWeight: 300,
                        color: 'rgba(255,255,255,0.88)',
                        fontSize: { xs: '1rem', md: '1.15rem' },
                    }}
                >
                    {lang === 'ar'
                        ? 'نقدم لك أرقى تشكيلة من عطور النيش والزيوت العطرية، مختارة بعناية في مصر لتناسب ذوقك الرفيع وتمنحك حضوراً ملكياً.'
                        : 'We offer you the finest collection of niche perfumes and essential oils, carefully selected in Egypt to suit your refined taste.'}
                </Typography>

                <Button
                    component='a'
                    href='#collection'
                    variant='contained'
                    color='primary'
                    size='large'
                    sx={{
                        px: 5,
                        py: 1.75,
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        transition: 'all 0.25s ease',
                        '&:hover': { transform: 'translateY(-3px)', bgcolor: 'white', color: 'black' },
                    }}
                >
                    {lang === 'ar' ? 'اكتشف المجموعة' : 'Discover Collection'}
                </Button>
            </Container>
        </Box>
    );
};

export default Hero;