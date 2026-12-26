import { useEffect, useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    Box,
    Tabs,
    Tab,
    Typography,
    IconButton,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Stack,
    TextField,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Alert,
    Avatar,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import { getProductName, getProductCategoryName } from '../constants';

const emptyProductForm = {
    nameAr: '',
    nameEn: '',
    descriptionAr: '',
    descriptionEn: '',
    category: '',
    price: '',
    stock: '10',
    concentration: 'Eau de Parfum',
    sizeMl: '100',
    topNotes: '',
    heartNotes: '',
    baseNotes: '',
    imageFile: null,
};

const AdminDashboard = ({
    isOpen,
    onClose,
    lang,
    currency = 'ج.م',
    products = [],
    categories = [],
    orders = [],
    storeSettings,
    onSaveProduct,
    onDeleteProduct,
    onUpdateOrderStatus,
    onSaveSettings,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    const [tab, setTab] = useState(0);
    const [editingId, setEditingId] = useState(null);
    const [productForm, setProductForm] = useState(emptyProductForm);
    const [settingsForm, setSettingsForm] = useState({
        name: '',
        email: '',
        whatsapp: '',
        policy: '',
        shipping_fee: 0,
        instapay_handle: '',
    });
    const [feedback, setFeedback] = useState({ type: '', message: '' });
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setFeedback({ type: '', message: '' });
        setSettingsForm({
            name: storeSettings?.name || '',
            email: storeSettings?.email || '',
            whatsapp: storeSettings?.whatsapp || '',
            policy: storeSettings?.policy || '',
            shipping_fee: storeSettings?.shipping_fee ?? 0,
            instapay_handle: storeSettings?.instapay_handle || '',
        });
    }, [isOpen, storeSettings]);

    const startCreate = () => {
        setEditingId(null);
        setProductForm({
            ...emptyProductForm,
            category: categories[0]?.id ?? '',
        });
    };

    const startEdit = (product) => {
        setEditingId(product.id);
        setProductForm({
            nameAr: product.nameAr || product.name_ar || '',
            nameEn: product.nameEn || product.name_en || '',
            descriptionAr: product.descriptionAr || product.description_ar || '',
            descriptionEn: product.descriptionEn || product.description_en || '',
            category: product.category?.id ?? product.category ?? '',
            price: product.price ?? '',
            stock: product.stock ?? 0,
            concentration: product.concentration || 'Eau de Parfum',
            sizeMl: product.sizeMl ?? product.size_ml ?? 100,
            topNotes: product.topNotes || product.top_notes || '',
            heartNotes: product.heartNotes || product.heart_notes || '',
            baseNotes: product.baseNotes || product.base_notes || '',
            imageFile: null,
        });
    };

    const handleProductSubmit = async (e) => {
        e.preventDefault();
        setFeedback({ type: '', message: '' });
        setBusy(true);
        try {
            const formData = new FormData();
            formData.append('name_ar', productForm.nameAr.trim());
            formData.append('name_en', productForm.nameEn.trim());
            formData.append('description_ar', productForm.descriptionAr.trim());
            formData.append('description_en', productForm.descriptionEn.trim());
            if (productForm.category !== '') formData.append('category', productForm.category);
            formData.append('price', productForm.price);
            formData.append('stock', productForm.stock);
            formData.append('concentration', productForm.concentration.trim());
            formData.append('size_ml', productForm.sizeMl);
            if (productForm.topNotes.trim()) formData.append('top_notes', productForm.topNotes.trim());
            if (productForm.heartNotes.trim()) formData.append('heart_notes', productForm.heartNotes.trim());
            if (productForm.baseNotes.trim()) formData.append('base_notes', productForm.baseNotes.trim());
            if (productForm.imageFile) formData.append('image', productForm.imageFile);

            await onSaveProduct(formData, editingId);
            setEditingId(null);
            setProductForm(emptyProductForm);
            setFeedback({
                type: 'success',
                message: lang === 'ar' ? 'تم حفظ المنتج بنجاح.' : 'Product saved successfully.',
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message: err?.response?.data?.detail || (lang === 'ar' ? 'فشل حفظ المنتج.' : 'Failed to save product.'),
            });
        } finally {
            setBusy(false);
        }
    };

    const handleDeleteProductClick = async (id) => {
        setFeedback({ type: '', message: '' });
        setBusy(true);
        try {
            await onDeleteProduct(id);
            if (editingId === id) setEditingId(null);
            setFeedback({
                type: 'success',
                message: lang === 'ar' ? 'تم حذف المنتج.' : 'Product deleted.',
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message: err?.response?.data?.detail || (lang === 'ar' ? 'تعذر حذف المنتج.' : 'Failed to delete product.'),
            });
        } finally {
            setBusy(false);
        }
    };

    const handleSettingsSubmit = async (e) => {
        e.preventDefault();
        setFeedback({ type: '', message: '' });
        setBusy(true);
        try {
            await onSaveSettings(settingsForm);
            setFeedback({
                type: 'success',
                message: lang === 'ar' ? 'تم تحديث إعدادات المتجر.' : 'Store settings updated.',
            });
        } catch (err) {
            setFeedback({
                type: 'error',
                message: err?.response?.data?.detail || (lang === 'ar' ? 'فشل تحديث الإعدادات.' : 'Failed to update settings.'),
            });
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            maxWidth='lg'
            fullWidth
            fullScreen={isMobile}
            slotProps={{ paper: { sx: { borderRadius: { xs: 0, md: 4 }, minHeight: { md: '72vh' } } } }}
        >
            <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'secondary.main', color: 'white' }}>
                <Typography variant='h6' fontWeight={700}>
                    {lang === 'ar' ? 'لوحة إدارة المتجر' : 'Store Admin Dashboard'}
                </Typography>
                <IconButton onClick={onClose} sx={{ color: 'white' }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>

            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
                <Tabs value={tab} onChange={(_, v) => { setTab(v); setFeedback({ type: '', message: '' }); }}>
                    <Tab label={lang === 'ar' ? `المنتجات (${products.length})` : `Products (${products.length})`} />
                    <Tab label={lang === 'ar' ? `الطلبات (${orders.length})` : `Orders (${orders.length})`} />
                    <Tab label={lang === 'ar' ? 'الإعدادات' : 'Settings'} />
                </Tabs>
            </Box>

            <DialogContent sx={{ p: { xs: 2, md: 3 } }}>
                {feedback.message && (
                    <Alert severity={feedback.type || 'info'} sx={{ mb: 2.5, borderRadius: 2 }}>
                        {feedback.message}
                    </Alert>
                )}

                {/* Tab 0: Products */}
                {tab === 0 && (
                    <Stack spacing={3}>
                        <Stack direction='row' justifyContent='space-between' alignItems='center'>
                            <Typography variant='subtitle1' fontWeight={700}>
                                {editingId
                                    ? lang === 'ar'
                                        ? `تعديل المنتج #${editingId}`
                                        : `Edit Product #${editingId}`
                                    : lang === 'ar'
                                        ? 'إضافة / إدارة المنتجات'
                                        : 'Manage Products'}
                            </Typography>
                            <Button startIcon={<AddIcon />} variant='outlined' size='small' onClick={startCreate}>
                                {lang === 'ar' ? 'منتج جديد' : 'New Product'}
                            </Button>
                        </Stack>

                        <Paper component='form' onSubmit={handleProductSubmit} variant='outlined' sx={{ p: 2.5, borderRadius: 3 }}>
                            <Stack spacing={2}>
                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <TextField
                                        fullWidth
                                        required
                                        size='small'
                                        label={lang === 'ar' ? 'الاسم (عربي)' : 'Name (AR)'}
                                        value={productForm.nameAr}
                                        onChange={(e) => setProductForm((p) => ({ ...p, nameAr: e.target.value }))}
                                    />
                                    <TextField
                                        fullWidth
                                        required
                                        size='small'
                                        label={lang === 'ar' ? 'الاسم (إنجليزي)' : 'Name (EN)'}
                                        value={productForm.nameEn}
                                        onChange={(e) => setProductForm((p) => ({ ...p, nameEn: e.target.value }))}
                                    />
                                </Stack>

                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={2}
                                        size='small'
                                        label={lang === 'ar' ? 'الوصف (عربي)' : 'Description (AR)'}
                                        value={productForm.descriptionAr}
                                        onChange={(e) => setProductForm((p) => ({ ...p, descriptionAr: e.target.value }))}
                                    />
                                    <TextField
                                        fullWidth
                                        multiline
                                        rows={2}
                                        size='small'
                                        label={lang === 'ar' ? 'الوصف (إنجليزي)' : 'Description (EN)'}
                                        value={productForm.descriptionEn}
                                        onChange={(e) => setProductForm((p) => ({ ...p, descriptionEn: e.target.value }))}
                                    />
                                </Stack>

                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <FormControl fullWidth size='small'>
                                        <InputLabel>{lang === 'ar' ? 'التصنيف' : 'Category'}</InputLabel>
                                        <Select
                                            label={lang === 'ar' ? 'التصنيف' : 'Category'}
                                            value={productForm.category}
                                            onChange={(e) => setProductForm((p) => ({ ...p, category: e.target.value }))}
                                        >
                                            {categories.map((cat) => (
                                                <MenuItem key={cat.id} value={cat.id}>
                                                    {getProductCategoryName({ category_obj: cat, category_name_ar: cat.name_ar, category_name_en: cat.name_en }, lang) || cat.name || cat.id}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                    <TextField
                                        fullWidth
                                        required
                                        type='number'
                                        size='small'
                                        label={lang === 'ar' ? 'السعر' : 'Price'}
                                        value={productForm.price}
                                        onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                                    />
                                    <TextField
                                        fullWidth
                                        required
                                        type='number'
                                        size='small'
                                        label={lang === 'ar' ? 'المخزون' : 'Stock'}
                                        value={productForm.stock}
                                        onChange={(e) => setProductForm((p) => ({ ...p, stock: e.target.value }))}
                                    />
                                </Stack>

                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <TextField
                                        fullWidth
                                        size='small'
                                        label={lang === 'ar' ? 'التركيز' : 'Concentration'}
                                        value={productForm.concentration}
                                        onChange={(e) => setProductForm((p) => ({ ...p, concentration: e.target.value }))}
                                    />
                                    <TextField
                                        fullWidth
                                        type='number'
                                        size='small'
                                        label={lang === 'ar' ? 'الحجم (مل)' : 'Size (ml)'}
                                        value={productForm.sizeMl}
                                        onChange={(e) => setProductForm((p) => ({ ...p, sizeMl: e.target.value }))}
                                    />
                                </Stack>

                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                    <TextField
                                        fullWidth
                                        size='small'
                                        label={lang === 'ar' ? 'نوتات المقدمة' : 'Top Notes'}
                                        value={productForm.topNotes}
                                        onChange={(e) => setProductForm((p) => ({ ...p, topNotes: e.target.value }))}
                                    />
                                    <TextField
                                        fullWidth
                                        size='small'
                                        label={lang === 'ar' ? 'نوتات القلب' : 'Heart Notes'}
                                        value={productForm.heartNotes}
                                        onChange={(e) => setProductForm((p) => ({ ...p, heartNotes: e.target.value }))}
                                    />
                                    <TextField
                                        fullWidth
                                        size='small'
                                        label={lang === 'ar' ? 'نوتات القاعدة' : 'Base Notes'}
                                        value={productForm.baseNotes}
                                        onChange={(e) => setProductForm((p) => ({ ...p, baseNotes: e.target.value }))}
                                    />
                                </Stack>

                                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent='space-between' alignItems={{ sm: 'center' }}>
                                    <Button component='label' variant='outlined' size='small' startIcon={<UploadFileIcon />}>
                                        {productForm.imageFile
                                            ? productForm.imageFile.name
                                            : lang === 'ar'
                                                ? 'رفع صورة المنتج'
                                                : 'Upload Product Image'}
                                        <input
                                            hidden
                                            type='file'
                                            accept='image/*'
                                            onChange={(e) => setProductForm((p) => ({ ...p, imageFile: e.target.files?.[0] || null }))}
                                        />
                                    </Button>

                                    <Stack direction='row' spacing={1}>
                                        {editingId && (
                                            <Button
                                                size='small'
                                                color='inherit'
                                                onClick={() => {
                                                    setEditingId(null);
                                                    setProductForm(emptyProductForm);
                                                }}
                                            >
                                                {lang === 'ar' ? 'إلغاء التعديل' : 'Cancel'}
                                            </Button>
                                        )}
                                        <Button type='submit' variant='contained' color='primary' disabled={busy} sx={{ fontWeight: 700 }}>
                                            {editingId
                                                ? lang === 'ar'
                                                    ? 'تحديث المنتج'
                                                    : 'Update Product'
                                                : lang === 'ar'
                                                    ? 'إضافة المنتج'
                                                    : 'Add Product'}
                                        </Button>
                                    </Stack>
                                </Stack>
                            </Stack>
                        </Paper>

                        <TableContainer component={Paper} variant='outlined' sx={{ borderRadius: 3 }}>
                            <Table size='small'>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>{lang === 'ar' ? 'المنتج' : 'Product'}</TableCell>
                                        <TableCell>{lang === 'ar' ? 'السعر' : 'Price'}</TableCell>
                                        <TableCell>{lang === 'ar' ? 'المخزون' : 'Stock'}</TableCell>
                                        <TableCell align='right'>{lang === 'ar' ? 'إجراءات' : 'Actions'}</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {products.map((p) => (
                                        <TableRow key={p.id} hover>
                                            <TableCell>
                                                <Stack direction='row' spacing={1.5} alignItems='center'>
                                                    <Avatar variant='rounded' src={p.image} sx={{ width: 38, height: 38 }} />
                                                    <Typography variant='body2' fontWeight={600}>
                                                        {getProductName(p, lang)}
                                                    </Typography>
                                                </Stack>
                                            </TableCell>
                                            <TableCell>
                                                {p.price} {currency}
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={p.stock ?? 0}
                                                    size='small'
                                                    color={Number(p.stock ?? 0) > 0 ? 'default' : 'error'}
                                                />
                                            </TableCell>
                                            <TableCell align='right'>
                                                <IconButton size='small' onClick={() => startEdit(p)}>
                                                    <EditIcon fontSize='small' />
                                                </IconButton>
                                                <IconButton size='small' color='error' disabled={busy} onClick={() => handleDeleteProductClick(p.id)}>
                                                    <DeleteIcon fontSize='small' />
                                                </IconButton>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Stack>
                )}

                {/* Tab 1: Orders */}
                {tab === 1 && (
                    <TableContainer component={Paper} variant='outlined' sx={{ borderRadius: 3 }}>
                        <Table size='small'>
                            <TableHead>
                                <TableRow>
                                    <TableCell>#</TableCell>
                                    <TableCell>{lang === 'ar' ? 'العميل' : 'Customer'}</TableCell>
                                    <TableCell>{lang === 'ar' ? 'الإجمالي' : 'Total'}</TableCell>
                                    <TableCell>{lang === 'ar' ? 'الدفع' : 'Payment'}</TableCell>
                                    <TableCell>{lang === 'ar' ? 'الحالة' : 'Status'}</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {orders.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} align='center' sx={{ py: 4 }}>
                                            {lang === 'ar' ? 'لا توجد طلبات حالياً.' : 'No orders yet.'}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    orders.map((order) => (
                                        <TableRow key={order.id} hover>
                                            <TableCell>#{order.id}</TableCell>
                                            <TableCell>
                                                <Typography variant='body2' fontWeight={600}>
                                                    {order.customer_name || order.customerName || '-'}
                                                </Typography>
                                                <Typography variant='caption' color='text.secondary'>
                                                    {order.phone || ''}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                {order.total} {currency}
                                            </TableCell>
                                            <TableCell>{order.payment_method || order.paymentMethod || 'cod'}</TableCell>
                                            <TableCell>
                                                <Select
                                                    size='small'
                                                    value={order.status || 'pending'}
                                                    onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                                                >
                                                    <MenuItem value='pending'>{lang === 'ar' ? 'قيد الانتظار' : 'Pending'}</MenuItem>
                                                    <MenuItem value='confirmed'>{lang === 'ar' ? 'مؤكد' : 'Confirmed'}</MenuItem>
                                                    <MenuItem value='shipped'>{lang === 'ar' ? 'تم الشحن' : 'Shipped'}</MenuItem>
                                                    <MenuItem value='delivered'>{lang === 'ar' ? 'تم التوصيل' : 'Delivered'}</MenuItem>
                                                    <MenuItem value='cancelled'>{lang === 'ar' ? 'ملغي' : 'Cancelled'}</MenuItem>
                                                </Select>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}

                {/* Tab 2: Store Settings */}
                {tab === 2 && (
                    <Paper component='form' onSubmit={handleSettingsSubmit} variant='outlined' sx={{ p: 3, borderRadius: 3 }}>
                        <Stack spacing={2.5}>
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                <TextField
                                    fullWidth
                                    label={lang === 'ar' ? 'اسم المتجر' : 'Store Name'}
                                    value={settingsForm.name}
                                    onChange={(e) => setSettingsForm((s) => ({ ...s, name: e.target.value }))}
                                />
                                <TextField
                                    fullWidth
                                    label={lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                                    value={settingsForm.email}
                                    onChange={(e) => setSettingsForm((s) => ({ ...s, email: e.target.value }))}
                                />
                            </Stack>
                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                <TextField
                                    fullWidth
                                    label='WhatsApp'
                                    value={settingsForm.whatsapp}
                                    onChange={(e) => setSettingsForm((s) => ({ ...s, whatsapp: e.target.value }))}
                                />
                                <TextField
                                    fullWidth
                                    label='InstaPay Handle'
                                    value={settingsForm.instapay_handle}
                                    onChange={(e) => setSettingsForm((s) => ({ ...s, instapay_handle: e.target.value }))}
                                />
                                <TextField
                                    fullWidth
                                    type='number'
                                    label={lang === 'ar' ? 'رسوم الشحن' : 'Shipping Fee'}
                                    value={settingsForm.shipping_fee}
                                    onChange={(e) => setSettingsForm((s) => ({ ...s, shipping_fee: e.target.value }))}
                                />
                            </Stack>
                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label={lang === 'ar' ? 'سياسة المتجر' : 'Store Policy'}
                                value={settingsForm.policy}
                                onChange={(e) => setSettingsForm((s) => ({ ...s, policy: e.target.value }))}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button type='submit' variant='contained' color='primary' disabled={busy} sx={{ px: 4, fontWeight: 700 }}>
                                    {lang === 'ar' ? 'حفظ الإعدادات' : 'Save Settings'}
                                </Button>
                            </Box>
                        </Stack>
                    </Paper>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default AdminDashboard;