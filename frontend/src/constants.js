export const EGYPT_CITIES = [
	'القاهرة',
	'الجيزة',
	'الإسكندرية',
	'الدقهلية',
	'البحر الأحمر',
	'البحيرة',
	'الفيوم',
	'الغربية',
	'الإسماعيلية',
	'المنوفية',
	'المنيا',
	'القليوبية',
	'الوادي الجديد',
	'السويس',
	'أسوان',
	'أسيوط',
	'بني سويف',
	'بورسعيد',
	'دمياط',
	'الشرقية',
	'جنوب سيناء',
	'كفر الشيخ',
	'مطروح',
	'الأقصر',
	'قنا',
	'شمال سيناء',
	'سوهاج',
];

export const ORDER_STATUSES = [
	{ value: 'جديد', ar: 'جديد', en: 'New', color: 'info' },
	{ value: 'قيد التجهيز', ar: 'قيد التجهيز', en: 'Processing', color: 'warning' },
	{ value: 'تم الشحن', ar: 'تم الشحن', en: 'Shipped', color: 'primary' },
	{ value: 'مكتمل', ar: 'مكتمل', en: 'Completed', color: 'success' },
	{ value: 'ملغي', ar: 'ملغي', en: 'Cancelled', color: 'error' },
];

export const GENDER_OPTIONS = [
	{ value: 'unisex', ar: 'للجنسين', en: 'Unisex' },
	{ value: 'men', ar: 'رجالي', en: 'Men' },
	{ value: 'women', ar: 'نسائي', en: 'Women' },
];

export const CONCENTRATION_OPTIONS = [
	{ value: 'EDP', label: 'EDP' },
	{ value: 'EDT', label: 'EDT' },
	{ value: 'Parfum', label: 'Parfum' },
	{ value: 'Extrait', label: 'Extrait' },
	{ value: 'Oil', label: 'Oil' },
];

export const getUserDisplayName = (user) => {
	if (!user) return '';
	const full = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
	return full || user.email || '';
};

export const getCategoryLabel = (category, lang) => {
	if (!category) return '';
	if (lang === 'ar') return category.ar || category.nameAr || category.name || '';
	return category.en || category.nameEn || category.name || '';
};

export const getProductName = (product, lang) => {
	if (!product) return '';
	return (lang === 'ar' ? product.nameAr : product.nameEn) || product.nameEn || product.nameAr || '';
};

export const getProductDescription = (product, lang) => {
	if (!product) return '';
	return (lang === 'ar' ? product.descriptionAr : product.descriptionEn) || product.descriptionEn || product.descriptionAr || '';
};

export const getProductCategoryName = (product, lang) => {
	if (!product) return '';
	return (lang === 'ar' ? product.category_name_ar || product.category_name : product.category_name_en || product.category_en) || '';
};

export const CURRENCY = 'ج.م';

export const DEFAULT_STORE_SETTINGS = {
	name: 'Mora scent',
	logo: 'M',
	email: 'support@morascent.com',
	whatsapp: '+20 100 000 0000',
	policy: 'عطور نيش وزيوت عطرية مختارة بعناية بجودة وثبات عالٍ.',
	shipping_fee: 0,
	instapay_handle: '',
	currency: CURRENCY,
};