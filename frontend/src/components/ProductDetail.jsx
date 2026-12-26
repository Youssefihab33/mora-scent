import { useEffect, useState } from 'react';
import {
    Dialog,
    Box,
    IconButton,
    Typography,
    Grid,
    Button,
    Rating,
    Avatar,
    TextField,
    Stack,
    Paper,
    Chip,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import ForumIcon from '@mui/icons-material/Forum';
import SendIcon from '@mui/icons-material/Send';
import PersonIcon from '@mui/icons-material/Person';
import {
    getProductName,
    getProductDescription,
    getProductCategoryName,
    getUserDisplayName,
} from '../constants';
import { api } from '../api';

const ProductDetail = ({
    product,
    onClose,
    onAddToCart,
    onSelectProduct,
    lang,
    currency = 'ج.م',
    reviews = [],
    onAddReview,
    user,
    isReviewSystemActive = true,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const gallery = [product.image, ...(Array.isArray(product.images) ? product.images : [])].filter(Boolean);
    const [activeImage, setActiveImage] = useState(gallery[0] || '');
    const [newRating, setNewRating] = useState(5);
    const [newComment, setNewComment] = useState('');
    const [similarProducts, setSimilarProducts] = useState([]);

    useEffect(() => {
        setActiveImage(gallery[0] || '');
    }, [product?.id]);

    useEffect(() => {
        let active = true;
        if (!product?.id) return;
        api.getSimilarProducts(product.id)
            .then((data) => {
                if (active && Array.isArray(data)) setSimilarProducts(data.slice(0, 3));
            })
            .catch(() => {
                if (active) setSimilarProducts([]);
            });
        return () => {
            active = false;
        };
    }, [product?.id]);

    const title = getProductName(product, lang);
    const description = getProductDescription(product, lang);
    const categoryLabel = getProductCategoryName(product, lang);
    const userName = getUserDisplayName(user);
    const isOutOfStock = Number(product.stock ?? 1) <= 0;

    const avgRating =
        reviews.length > 0 ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length : null;

    const handleReviewSubmit = (e) => {
        e.preventDefault();
        if (!user || !newComment.trim()) return;
        onAddReview({
            product: product.id,
            rating: newRating,
            comment: newComment.trim(),
        });
        setNewComment('');
        setNewRating(5);
    };

    const notes = [
        { label: lang === 'ar' ? 'المقدمة' : 'Top', value: product.topNotes },
        { label: lang === 'ar' ? 'القلب' : 'Heart', value: product.heartNotes },
        { label: lang === 'ar' ? 'القاعدة' : 'Base', value: product.baseNotes },
    ].filter((n) => n.value);

    return (
        <Dialog
            open={true}
            onClose={onClose}
            maxWidth='lg'
            fullWidth
            fullScreen={isMobile}
            slotProps={{
                paper: {
                    sx: {
                        borderRadius: { xs: 0, md: 6 },
                        overflow: 'hidden',
                        m: { xs: 0, md: 2 },
                        maxHeight: { xs: '100%', md: '92vh' },
                    },
                },
            }}
        >
            <IconButton
                onClick={onClose}
                sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    zIndex: 10,
                    bgcolor: 'rgba(255,255,255,0.85)',
                    '&:hover': { bgcolor: 'white' },
                }}
            >
                <CloseIcon />
            </IconButton>

            <Grid container sx={{ height: '100%' }}>
                {/* Gallery */}
                <Grid size={{ xs: 12, md: 6 }} sx={{ bgcolor: 'grey.50', p: { xs: 2.5, md: 5 }, display: 'flex', flexDirection: 'column' }}>
                    <Box
                        sx={{
                            flexGrow: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: 'white',
                            borderRadius: 4,
                            p: 2,
                            minHeight: 320,
                        }}
                    >
                        {activeImage && (
                            <Box
                                component='img'
                                src={activeImage}
                                alt={title}
                                sx={{ maxWidth: '100%', maxHeight: 460, objectFit: 'contain' }}
                            />
                        )}
                    </Box>

                    {gallery.length > 1 && (
                        <Stack direction='row' spacing={1.5} sx={{ mt: 3, overflowX: 'auto', py: 1 }}>
                            {gallery.map((img, idx) => (
                                <Paper
                                    key={`${img}-${idx}`}
                                    onClick={() => setActiveImage(img)}
                                    elevation={activeImage === img ? 4 : 0}
                                    sx={{
                                        flexShrink: 0,
                                        width: 72,
                                        height: 72,
                                        borderRadius: 2.5,
                                        overflow: 'hidden',
                                        cursor: 'pointer',
                                        border: 2,
                                        borderColor: activeImage === img ? 'primary.main' : 'transparent',
                                    }}
                                >
                                    <Box component='img' src={img} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                </Paper>
                            ))}
                        </Stack>
                    )}
                </Grid>

                {/* Details */}
                <Grid size={{ xs: 12, md: 6 }} sx={{ p: { xs: 3, md: 6 }, overflowY: 'auto' }}>
                    <Box sx={{ mb: 3 }}>
                        <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap' sx={{ mb: 1.5 }}>
                            {categoryLabel && (
                                <Chip label={categoryLabel} color='primary' variant='outlined' size='small' sx={{ fontWeight: 700 }} />
                            )}
                            {product.concentration && <Chip label={product.concentration} size='small' variant='outlined' />}
                            {product.sizeMl && <Chip label={`${product.sizeMl} ml`} size='small' variant='outlined' />}
                            {isReviewSystemActive && avgRating !== null && (
                                <Stack direction='row' spacing={0.5} alignItems='center'>
                                    <Rating value={avgRating} readOnly size='small' precision={0.5} />
                                    <Typography variant='caption' color='text.secondary' fontWeight={700}>
                                        ({reviews.length})
                                    </Typography>
                                </Stack>
                            )}
                        </Stack>

                        <Typography variant='h4' sx={{ fontWeight: 700, mb: 1.5, lineHeight: 1.25 }}>
                            {title}
                        </Typography>

                        <Typography variant='h5' sx={{ fontWeight: 800, display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
                            {product.price}
                            <Typography component='span' variant='subtitle1' color='primary.main' fontWeight={700}>
                                {currency}
                            </Typography>
                        </Typography>
                    </Box>

                    <Box sx={{ mb: 4 }}>
                        <Typography variant='overline' color='text.secondary' fontWeight={800}>
                            {lang === 'ar' ? 'عن العطر' : 'About the Scent'}
                        </Typography>
                        <Typography variant='body1' color='text.secondary' sx={{ mt: 0.5, lineHeight: 1.75 }}>
                            {description}
                        </Typography>
                    </Box>

                    {notes.length > 0 && (
                        <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap sx={{ mb: 4 }}>
                            {notes.map((n) => (
                                <Chip key={n.label} label={`${n.label}: ${n.value}`} size='small' sx={{ bgcolor: 'grey.100' }} />
                            ))}
                        </Stack>
                    )}

                    <Grid container spacing={2} sx={{ mb: 4, borderTop: 1, borderColor: 'divider', pt: 3 }}>
                        <Grid size={{ xs: 6 }}>
                            <Stack direction='row' spacing={1.5} alignItems='center'>
                                <Avatar sx={{ bgcolor: 'grey.50', color: 'primary.main', borderRadius: 2 }}>
                                    <AccessTimeIcon sx={{ fontSize: 20 }} />
                                </Avatar>
                                <Box>
                                    <Typography variant='caption' color='text.secondary' fontWeight={700} display='block'>
                                        {lang === 'ar' ? 'موعد التوصيل' : 'Delivery'}
                                    </Typography>
                                    <Typography variant='body2' fontWeight={700}>
                                        {lang === 'ar' ? 'خلال 48 ساعة' : 'Within 48h'}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Grid>
                        <Grid size={{ xs: 6 }}>
                            <Stack direction='row' spacing={1.5} alignItems='center'>
                                <Avatar sx={{ bgcolor: 'grey.50', color: 'primary.main', borderRadius: 2 }}>
                                    <VerifiedUserIcon sx={{ fontSize: 20 }} />
                                </Avatar>
                                <Box>
                                    <Typography variant='caption' color='text.secondary' fontWeight={700} display='block'>
                                        {lang === 'ar' ? 'منتج أصلي' : 'Original'}
                                    </Typography>
                                    <Typography variant='body2' fontWeight={700}>
                                        {lang === 'ar' ? 'ضمان الجودة' : 'Quality Guaranteed'}
                                    </Typography>
                                </Box>
                            </Stack>
                        </Grid>
                    </Grid>

                    <Button
                        fullWidth
                        variant='contained'
                        color='secondary'
                        size='large'
                        disabled={isOutOfStock}
                        startIcon={<ShoppingBagIcon />}
                        onClick={() => onAddToCart(product)}
                        sx={{
                            py: 1.75,
                            borderRadius: 3,
                            fontWeight: 800,
                            '&:hover': { bgcolor: 'primary.main', color: 'black' },
                        }}
                    >
                        {isOutOfStock
                            ? lang === 'ar'
                                ? 'نفد المخزون'
                                : 'Out of Stock'
                            : lang === 'ar'
                                ? 'أضف لحقيبة التسوق'
                                : 'Add to Shopping Bag'}
                    </Button>

                    {/* Similar Scents */}
                    {similarProducts.length > 0 && onSelectProduct && (
                        <Box sx={{ mt: 5, pt: 4, borderTop: 1, borderColor: 'divider' }}>
                            <Typography variant='subtitle1' fontWeight={700} sx={{ mb: 2 }}>
                                {lang === 'ar' ? 'عطور مشابهة' : 'Similar Scents'}
                            </Typography>
                            <Stack spacing={1.5}>
                                {similarProducts.map((item) => (
                                    <Paper
                                        key={item.id}
                                        variant='outlined'
                                        onClick={() => onSelectProduct(item)}
                                        sx={{
                                            p: 1.5,
                                            borderRadius: 3,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            cursor: 'pointer',
                                            '&:hover': { borderColor: 'primary.main' },
                                        }}
                                    >
                                        <Stack direction='row' spacing={1.5} alignItems='center'>
                                            <Avatar variant='rounded' src={item.image} sx={{ width: 48, height: 48 }} />
                                            <Box>
                                                <Typography variant='body2' fontWeight={700}>
                                                    {getProductName(item, lang)}
                                                </Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                    {item.price} {currency}
                                                </Typography>
                                            </Box>
                                        </Stack>
                                    </Paper>
                                ))}
                            </Stack>
                        </Box>
                    )}

                    {/* Reviews */}
                    {isReviewSystemActive && (
                        <Box sx={{ mt: 6, pt: 4, borderTop: 1, borderColor: 'divider' }}>
                            <Typography variant='h6' sx={{ fontWeight: 700, mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
                                <ForumIcon sx={{ fontSize: 22, color: 'primary.main' }} />
                                {lang === 'ar' ? 'تقييمات العملاء' : 'Customer Reviews'}
                            </Typography>

                            {user ? (
                                <Paper component='form' onSubmit={handleReviewSubmit} variant='outlined' sx={{ p: 2.5, borderRadius: 4, mb: 3, bgcolor: 'grey.50' }}>
                                    <Stack direction='row' spacing={1.5} alignItems='center' sx={{ mb: 1.5 }}>
                                        <Avatar src={user.profile_picture || undefined} sx={{ width: 36, height: 36, border: 1, borderColor: 'primary.main' }}>
                                            {userName.charAt(0).toUpperCase()}
                                        </Avatar>
                                        <Box>
                                            <Typography variant='subtitle2' fontWeight={700}>
                                                {userName}
                                            </Typography>
                                            <Rating value={newRating} onChange={(_, val) => setNewRating(val || 5)} size='small' />
                                        </Box>
                                    </Stack>
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={2}
                                        placeholder={lang === 'ar' ? 'اكتب رأيك هنا...' : 'Write your review here...'}
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        slotProps={{
                                            input: {
                                                endAdornment: (
                                                    <IconButton type='submit' color='secondary' disabled={!newComment.trim()}>
                                                        <SendIcon sx={{ fontSize: 18 }} />
                                                    </IconButton>
                                                ),
                                                sx: { borderRadius: 3, bgcolor: 'white' },
                                            },
                                        }}
                                    />
                                </Paper>
                            ) : (
                                <Paper variant='outlined' sx={{ p: 3, textAlign: 'center', borderStyle: 'dashed', borderRadius: 4, mb: 3 }}>
                                    <Typography variant='body2' color='text.secondary'>
                                        {lang === 'ar' ? 'يرجى تسجيل الدخول لتتمكن من إضافة تقييم' : 'Please login to leave a review'}
                                    </Typography>
                                </Paper>
                            )}

                            <Stack spacing={2}>
                                {reviews.length === 0 ? (
                                    <Typography variant='body2' align='center' color='text.secondary' sx={{ py: 2 }}>
                                        {lang === 'ar' ? 'لا توجد تقييمات بعد. كن أول من يقيم!' : 'No reviews yet. Be the first to review!'}
                                    </Typography>
                                ) : (
                                    reviews.map((review) => (
                                        <Paper key={review.id} elevation={0} sx={{ p: 2, bgcolor: 'white', border: 1, borderColor: 'grey.100', borderRadius: 3 }}>
                                            <Stack direction='row' spacing={1.5} alignItems='flex-start'>
                                                <Avatar sx={{ bgcolor: 'grey.100', color: 'text.secondary', width: 34, height: 34 }}>
                                                    <PersonIcon sx={{ fontSize: 18 }} />
                                                </Avatar>
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                                        <Typography variant='subtitle2' fontWeight={700}>
                                                            {review.userName || review.user_name || (lang === 'ar' ? 'عميل' : 'Customer')}
                                                        </Typography>
                                                        <Typography variant='caption' color='text.secondary'>
                                                            {review.created_at || review.date || ''}
                                                        </Typography>
                                                    </Stack>
                                                    <Rating value={Number(review.rating || 0)} readOnly size='small' sx={{ my: 0.5 }} />
                                                    <Typography variant='body2' color='text.secondary'>
                                                        {review.comment}
                                                    </Typography>
                                                </Box>
                                            </Stack>
                                        </Paper>
                                    ))
                                )}
                            </Stack>
                        </Box>
                    )}
                </Grid>
            </Grid>
        </Dialog>
    );
};

export default ProductDetail;