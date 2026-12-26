import './App.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Box,
    Container,
    Typography,
    Grid,
    Stack,
    Chip,
    CircularProgress,
    Alert,
    Snackbar,
} from '@mui/material';
import ThemeCustomization from './components/ThemeCustomization';
import Header from './components/Header';
import Hero from './components/Hero';
import Footer from './components/Footer';
import ProductCard from './components/ProductCard';
import ProductDetail from './components/ProductDetail';
import CartDrawer from './components/CartDrawer';
import LoginDrawer from './components/LoginDrawer';
import CheckoutModal from './components/CheckoutModal';
import AdminDashboard from './components/AdminDashboard';
import { api } from './api';
import { setAuthToken } from './axiosInstance';
import {
    DEFAULT_STORE_SETTINGS,
    CURRENCY,
    getProductName,
    getProductDescription,
    getProductCategoryName,
} from './constants';

const CART_STORAGE_KEY = 'mora_scent_cart_v1';
const AUTH_STORAGE_KEY = 'mora_scent_auth_v1';

const App = () => {
    const [lang, setLang] = useState('ar');
    const [storeSettings, setStoreSettings] = useState(DEFAULT_STORE_SETTINGS);

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [loadingCatalog, setLoadingCatalog] = useState(true);
    const [catalogError, setCatalogError] = useState('');

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [reviewsByProduct, setReviewsByProduct] = useState({});

    const [cart, setCart] = useState(() => {
        try {
            const raw = localStorage.getItem(CART_STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : [];
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    });
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

    const [user, setUser] = useState(null);
    const [isLoginOpen, setIsLoginOpen] = useState(false);

    const [isAdminOpen, setIsAdminOpen] = useState(false);
    const [orders, setOrders] = useState([]);

    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

    useEffect(() => {
        const onUnauthorized = () => {
            setAuthToken(null);
            setUser(null);
            setIsAdminOpen(false);
            try {
                localStorage.removeItem(AUTH_STORAGE_KEY);
            } catch {
                // Ignore storage errors
            }
        };
        window.addEventListener('auth:unauthorized', onUnauthorized);
        return () => window.removeEventListener('auth:unauthorized', onUnauthorized);
    }, []);

    const showToast = useCallback((message, severity = 'success') => {
        setToast({ open: true, message, severity });
    }, []);

    // Sync RTL/LTR direction & lang attribute
    useEffect(() => {
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        document.documentElement.lang = lang;
    }, [lang]);

    // Persist cart
    useEffect(() => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch {
            // Ignore storage quota errors
        }
    }, [cart]);

    const loadCatalog = useCallback(async () => {
        setLoadingCatalog(true);
        setCatalogError('');
        try {
            const [prods, cats, settings] = await Promise.all([
                api.getProducts(),
                api.getCategories().catch(() => []),
                api.getStoreSettings().catch(() => null),
            ]);
            setProducts(Array.isArray(prods) ? prods : prods?.results || []);
            setCategories(Array.isArray(cats) ? cats : cats?.results || []);
            if (settings && typeof settings === 'object') {
                setStoreSettings((prev) => ({ ...prev, ...settings }));
            }
        } catch {
            setCatalogError(
                lang === 'ar' ? 'تعذر تحميل المنتجات من الخادم.' : 'Failed to load products from the server.'
            );
        } finally {
            setLoadingCatalog(false);
        }
    }, [lang]);

    // Restore Knox auth & fetch initial data
    useEffect(() => {
        let active = true;
        const restoreSession = async () => {
            try {
                const raw = localStorage.getItem(AUTH_STORAGE_KEY);
                const saved = raw ? JSON.parse(raw) : null;
                if (saved?.token) {
                    setAuthToken(saved.token);
                    const profile = await api.getCurrentUser().catch(() => saved.user || null);
                    if (active && profile) setUser(profile);
                }
            } catch {
                setAuthToken(null);
            }
        };

        restoreSession();
        loadCatalog();

        return () => {
            active = false;
        };
    }, [loadCatalog]);

    // Load reviews when opening a product detail modal
    useEffect(() => {
        if (!selectedProduct?.id) return;
        let active = true;
        api.getReviews(selectedProduct.id)
            .then((data) => {
                if (!active) return;
                const list = Array.isArray(data) ? data : data?.results || [];
                setReviewsByProduct((prev) => ({ ...prev, [selectedProduct.id]: list }));
            })
            .catch(() => {
                // Keep existing cached reviews if any
            });
        return () => {
            active = false;
        };
    }, [selectedProduct?.id]);

    // Load staff orders when opening AdminDashboard
    const loadOrders = useCallback(async () => {
        try {
            const data = await api.getOrders();
            setOrders(Array.isArray(data) ? data : data?.results || []);
        } catch {
            setOrders([]);
        }
    }, []);

    useEffect(() => {
        if (isAdminOpen && user?.is_staff) {
            loadOrders();
        }
    }, [isAdminOpen, user?.is_staff, loadOrders]);

    const handleLoginSuccess = (authData) => {
        const token = authData?.token || authData?.key;
        const userData = authData?.user || authData;
        if (token) {
            setAuthToken(token);
            try {
                localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user: userData }));
            } catch {
                // Ignore storage errors
            }
        }
        setUser(userData);
        showToast(lang === 'ar' ? 'تم تسجيل الدخول بنجاح' : 'Signed in successfully');
    };

    const handleLogout = async () => {
        try {
            await api.logout();
        } catch {
            // Clear client session even if token was already expired
        }
        setAuthToken(null);
        setUser(null);
        setIsAdminOpen(false);
        try {
            localStorage.removeItem(AUTH_STORAGE_KEY);
        } catch {
            // Ignore storage errors
        }
        showToast(lang === 'ar' ? 'تم تسجيل الخروج' : 'Signed out', 'info');
    };

    const handleAddToCart = (product) => {
        setCart((prev) => {
            const existing = prev.find((item) => item.id === product.id);
            if (existing) {
                return prev.map((item) =>
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        showToast(lang === 'ar' ? 'تمت إضافة العطر إلى السلة' : 'Added to cart');
    };

    const handleUpdateQuantity = (productId, delta) => {
        setCart((prev) =>
            prev
                .map((item) => (item.id === productId ? { ...item, quantity: item.quantity + delta } : item))
                .filter((item) => item.quantity > 0)
        );
    };

    const handleRemoveFromCart = (productId) => {
        setCart((prev) => prev.filter((item) => item.id !== productId));
    };

    const cartCount = useMemo(
        () => cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
        [cart]
    );

    const cartTotal = useMemo(
        () =>
            cart.reduce(
                (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
                0
            ),
        [cart]
    );

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return products.filter((product) => {
            const catId = product.category?.id ?? product.category;
            const matchesCategory = selectedCategory === 'all' || String(catId) === String(selectedCategory);
            if (!matchesCategory) return false;
            if (!q) return true;

            const name = getProductName(product, lang).toLowerCase();
            const desc = getProductDescription(product, lang).toLowerCase();
            const catName = getProductCategoryName(product, lang).toLowerCase();
            return name.includes(q) || desc.includes(q) || catName.includes(q);
        });
    }, [products, selectedCategory, searchQuery, lang]);

    const handleAddReview = async (reviewPayload) => {
        try {
            const created = await api.createReview(reviewPayload);
            setReviewsByProduct((prev) => ({
                ...prev,
                [reviewPayload.product]: [created, ...(prev[reviewPayload.product] || [])],
            }));
            showToast(lang === 'ar' ? 'تم نشر تقييمك' : 'Review submitted');
        } catch {
            showToast(lang === 'ar' ? 'تعذر إرسال التقييم' : 'Failed to submit review', 'error');
        }
    };

    const handleSubmitOrder = async (orderPayload) => {
        const created = await api.createOrder(orderPayload);
        setCart([]);
        showToast(lang === 'ar' ? 'تم إرسال طلبك بنجاح' : 'Order placed successfully');
        return created;
    };

    const handleSaveProduct = async (formData, editingId) => {
        if (editingId) {
            await api.updateProduct(editingId, formData);
        } else {
            await api.createProduct(formData);
        }
        await loadCatalog();
    };

    const handleDeleteProduct = async (id) => {
        await api.deleteProduct(id);
        await loadCatalog();
    };

    const handleUpdateOrderStatus = async (orderId, status) => {
        try {
            await api.updateOrderStatus(orderId, status);
            setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
            showToast(lang === 'ar' ? 'تم تحديث حالة الطلب' : 'Order status updated');
        } catch {
            showToast(lang === 'ar' ? 'تعذر تحديث الحالة' : 'Failed to update status', 'error');
        }
    };

    const handleSaveSettings = async (settingsPayload) => {
        const payload = storeSettings?.id ? { id: storeSettings.id, ...settingsPayload } : settingsPayload;
        const updated = await api.updateStoreSettings(payload);
        setStoreSettings((prev) => ({ ...prev, ...(updated || payload) }));
    };

    const openAdminSafely = () => {
        if (!user?.is_staff) {
            showToast(lang === 'ar' ? 'هذه الصفحة مخصصة للمشرفين فقط' : 'Staff access required', 'warning');
            return;
        }
        setIsAdminOpen(true);
    };

    return (
        <ThemeCustomization lang={lang}>
            <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
                <Header
                    lang={lang}
                    setLang={setLang}
                    cartCount={cartCount}
                    isSearchOpen={isSearchOpen}
                    setIsSearchOpen={setIsSearchOpen}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    onOpenCart={() => setIsCartOpen(true)}
                    onOpenLogin={() => setIsLoginOpen(true)}
                    onOpenAdmin={openAdminSafely}
                    user={user}
                    onLogout={handleLogout}
                    storeSettings={storeSettings}
                />

                <Box component='main' sx={{ flexGrow: 1 }}>
                    <Hero lang={lang} storeSettings={storeSettings} />

                    <Container id='collection' maxWidth='lg' sx={{ py: { xs: 7, md: 10 } }}>
                        <Stack spacing={1.5} alignItems='center' textAlign='center' sx={{ mb: 5 }}>
                            <Typography variant='overline' sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: '0.16em' }}>
                                {lang === 'ar' ? 'تشكيلة مختارة' : 'Curated Selection'}
                            </Typography>
                            <Typography variant='h3' sx={{ fontWeight: 700 }}>
                                {lang === 'ar' ? 'مجموعة العطور' : 'The Collection'}
                            </Typography>
                        </Stack>

                        {categories.length > 0 && (
                            <Stack
                                direction='row'
                                spacing={1}
                                flexWrap='wrap'
                                useFlexGap
                                justifyContent='center'
                                sx={{ mb: 5 }}
                            >
                                <Chip
                                    label={lang === 'ar' ? 'الكل' : 'All'}
                                    clickable
                                    color={selectedCategory === 'all' ? 'primary' : 'default'}
                                    variant={selectedCategory === 'all' ? 'filled' : 'outlined'}
                                    onClick={() => setSelectedCategory('all')}
                                    sx={{ fontWeight: 700 }}
                                />
                                {categories.map((cat) => {
                                    const label =
                                        getProductCategoryName({
                                            category_obj: cat,
                                            category_name_ar: cat.name_ar,
                                            category_name_en: cat.name_en,
                                        }, lang) || cat.name || cat.id;
                                    const active = String(selectedCategory) === String(cat.id);
                                    return (
                                        <Chip
                                            key={cat.id}
                                            label={label}
                                            clickable
                                            color={active ? 'primary' : 'default'}
                                            variant={active ? 'filled' : 'outlined'}
                                            onClick={() => setSelectedCategory(cat.id)}
                                            sx={{ fontWeight: 700 }}
                                        />
                                    );
                                })}
                            </Stack>
                        )}

                        {catalogError && (
                            <Alert severity='error' sx={{ mb: 4, borderRadius: 2 }}>
                                {catalogError}
                            </Alert>
                        )}

                        {loadingCatalog ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
                                <CircularProgress color='primary' />
                            </Box>
                        ) : filteredProducts.length === 0 ? (
                            <Typography align='center' color='text.secondary' sx={{ py: 8 }}>
                                {lang === 'ar' ? 'لا توجد عطور مطابقة للبحث.' : 'No perfumes match your filter.'}
                            </Typography>
                        ) : (
                            <Grid container spacing={3.5}>
                                {filteredProducts.map((product) => (
                                    <Grid key={product.id} size={{ xs: 12, sm: 6, md: 4 }}>
                                        <ProductCard
                                            product={product}
                                            lang={lang}
                                            currency={storeSettings.currency || CURRENCY}
                                            reviews={reviewsByProduct[product.id] || []}
                                            onAddToCart={handleAddToCart}
                                            onViewDetails={(prod) => setSelectedProduct(prod)}
                                        />
                                    </Grid>
                                ))}
                            </Grid>
                        )}
                    </Container>
                </Box>

                <Footer
                    lang={lang}
                    storeSettings={storeSettings}
                    isStaff={Boolean(user?.is_staff)}
                    onAdminClick={openAdminSafely}
                />

                {selectedProduct && (
                    <ProductDetail
                        product={selectedProduct}
                        onClose={() => setSelectedProduct(null)}
                        onAddToCart={handleAddToCart}
                        onSelectProduct={(prod) => setSelectedProduct(prod)}
                        lang={lang}
                        currency={storeSettings.currency || CURRENCY}
                        reviews={reviewsByProduct[selectedProduct.id] || []}
                        onAddReview={handleAddReview}
                        user={user}
                    />
                )}

                <CartDrawer
                    isOpen={isCartOpen}
                    onClose={() => setIsCartOpen(false)}
                    cart={cart}
                    lang={lang}
                    currency={storeSettings.currency || CURRENCY}
                    updateQuantity={handleUpdateQuantity}
                    removeFromCart={handleRemoveFromCart}
                    total={cartTotal}
                    onCheckout={() => {
                        setIsCartOpen(false);
                        setIsCheckoutOpen(true);
                    }}
                />

                <LoginDrawer
                    isOpen={isLoginOpen}
                    onClose={() => setIsLoginOpen(false)}
                    lang={lang}
                    user={user}
                    onLoginSuccess={handleLoginSuccess}
                    onLogout={handleLogout}
                />

                <CheckoutModal
                    isOpen={isCheckoutOpen}
                    onClose={() => setIsCheckoutOpen(false)}
                    cart={cart}
                    total={cartTotal}
                    lang={lang}
                    currency={storeSettings.currency || CURRENCY}
                    user={user}
                    storeSettings={storeSettings}
                    onSubmitOrder={handleSubmitOrder}
                />

                {user?.is_staff && (
                    <AdminDashboard
                        isOpen={isAdminOpen}
                        onClose={() => setIsAdminOpen(false)}
                        lang={lang}
                        currency={storeSettings.currency || CURRENCY}
                        products={products}
                        categories={categories}
                        orders={orders}
                        storeSettings={storeSettings}
                        onSaveProduct={handleSaveProduct}
                        onDeleteProduct={handleDeleteProduct}
                        onUpdateOrderStatus={handleUpdateOrderStatus}
                        onSaveSettings={handleSaveSettings}
                    />
                )}

                <Snackbar
                    open={toast.open}
                    autoHideDuration={3000}
                    onClose={() => setToast((prev) => ({ ...prev, open: false }))}
                    anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
                >
                    <Alert
                        severity={toast.severity}
                        onClose={() => setToast((prev) => ({ ...prev, open: false }))}
                        sx={{ width: '100%', borderRadius: 2 }}
                    >
                        {toast.message}
                    </Alert>
                </Snackbar>
            </Box>
    </ThemeCustomization>
    );
};

export default App;