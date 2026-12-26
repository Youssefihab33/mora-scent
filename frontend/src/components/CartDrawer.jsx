import {
    Drawer,
    Box,
    Typography,
    IconButton,
    List,
    ListItem,
    ListItemAvatar,
    ListItemText,
    Avatar,
    Button,
    Stack,
    useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { getProductName } from '../constants';

const CartDrawer = ({ isOpen, onClose, cart, lang, currency = 'ج.م', updateQuantity, removeFromCart, total, onCheckout }) => {
    const theme = useTheme();

    return (
        <Drawer
            anchor={lang === 'ar' ? 'right' : 'left'}
            open={isOpen}
            onClose={onClose}
            slotProps={{
                paper: {
                    sx: { width: { xs: '100%', sm: 400 }, display: 'flex', flexDirection: 'column' },
                },
            }}
        >
            <Box sx={{ p: 2.5, bgcolor: 'secondary.main', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography variant='h6' sx={{ fontWeight: 700 }}>
                    {lang === 'ar' ? 'سلة التسوق' : 'Shopping Cart'}
                </Typography>
                <IconButton onClick={onClose} sx={{ color: 'white' }}>
                    <CloseIcon />
                </IconButton>
            </Box>

            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
                {cart.length === 0 ? (
                    <Box sx={{ textAlign: 'center', py: 10, color: 'text.secondary' }}>
                        <ShoppingBagIcon sx={{ fontSize: 64, mx: 'auto', mb: 2, opacity: 0.2, display: 'block' }} />
                        <Typography variant='h6' gutterBottom>
                            {lang === 'ar' ? 'السلة فارغة حالياً' : 'Your cart is empty'}
                        </Typography>
                        <Button onClick={onClose} sx={{ color: 'primary.main', fontWeight: 600 }}>
                            {lang === 'ar' ? 'ابدأ التسوق الآن' : 'Start shopping now'}
                        </Button>
                    </Box>
                ) : (
                    <List disablePadding>
                        {cart.map((item) => {
                            const itemTitle = getProductName(item, lang);
                            return (
                                <ListItem
                                    key={item.id}
                                    sx={{
                                        mb: 2,
                                        p: 2,
                                        borderRadius: 3,
                                        bgcolor: 'background.default',
                                        border: 1,
                                        borderColor: 'divider',
                                        alignItems: 'flex-start',
                                        '&:hover': { borderColor: 'primary.main' },
                                    }}
                                    secondaryAction={
                                        <IconButton
                                            edge='end'
                                            onClick={() => removeFromCart(item.id)}
                                            size='small'
                                            sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }}
                                        >
                                            <DeleteIcon sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    }
                                >
                                    <ListItemAvatar sx={{ mr: 2 }}>
                                        <Avatar variant='rounded' src={item.image} alt={itemTitle} sx={{ width: 76, height: 76, borderRadius: 2 }} />
                                    </ListItemAvatar>
                                    <ListItemText
                                        primaryTypographyProps={{ component: 'div' }}
                                        primary={
                                            <Typography variant='subtitle1' component='div' sx={{ fontWeight: 700, mb: 0.5 }}>
                                                {itemTitle}
                                            </Typography>
                                        }
                                        secondaryTypographyProps={{ component: 'div' }}
                                        secondary={
                                            <Box component='div'>
                                                <Typography variant='body2' component='div' color='primary.main' sx={{ fontWeight: 800, mb: 1.5 }}>
                                                    {item.price} {currency}
                                                </Typography>
                                                <Stack direction='row' alignItems='center' spacing={1.25}>
                                                    <IconButton
                                                        size='small'
                                                        onClick={() => updateQuantity(item.id, -1)}
                                                        sx={{
                                                            border: 1,
                                                            borderColor: 'divider',
                                                            borderRadius: 1.5,
                                                            bgcolor: 'white',
                                                            '&:hover': { bgcolor: 'primary.main', color: 'black' },
                                                        }}
                                                    >
                                                        <RemoveIcon sx={{ fontSize: 14 }} />
                                                    </IconButton>
                                                    <Typography variant='body2' component='span' data-testid='item-quantity' sx={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
                                                        {item.quantity}
                                                    </Typography>
                                                    <IconButton
                                                        size='small'
                                                        onClick={() => updateQuantity(item.id, 1)}
                                                        sx={{
                                                            border: 1,
                                                            borderColor: 'divider',
                                                            borderRadius: 1.5,
                                                            bgcolor: 'white',
                                                            '&:hover': { bgcolor: 'primary.main', color: 'black' },
                                                        }}
                                                    >
                                                        <AddIcon sx={{ fontSize: 14 }} />
                                                    </IconButton>
                                                </Stack>
                                            </Box>
                                        }
                                    />
                                </ListItem>
                            );
                        })}
                    </List>
                )}
            </Box>

            {cart.length > 0 && (
                <Box sx={{ p: 3, borderTop: 1, borderColor: 'divider', bgcolor: 'background.default' }}>
                    <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ mb: 2.5 }}>
                        <Typography variant='h6' sx={{ fontWeight: 800 }}>
                            {lang === 'ar' ? 'المجموع' : 'Total'}
                        </Typography>
                        <Typography variant='h6' sx={{ fontWeight: 800, color: 'primary.main' }}>
                            {total} {currency}
                        </Typography>
                    </Stack>
                    <Button
                        fullWidth
                        variant='contained'
                        color='primary'
                        size='large'
                        onClick={onCheckout}
                        sx={{ py: 1.75, fontSize: '1.05rem', fontWeight: 800, boxShadow: theme.shadows[4] }}
                    >
                        {lang === 'ar' ? 'إتمام الطلب' : 'Checkout'}
                    </Button>
                    <Typography variant='caption' align='center' display='block' sx={{ mt: 1.5, color: 'text.secondary' }}>
                        {lang === 'ar' ? 'الأسعار شاملة ضريبة القيمة المضافة' : 'Prices include VAT'}
                    </Typography>
                </Box>
            )}
        </Drawer>
    );
};

export default CartDrawer;