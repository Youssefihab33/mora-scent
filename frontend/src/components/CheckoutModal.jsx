import { useEffect, useState } from 'react';
import {
	Dialog,
	DialogTitle,
	DialogContent,
	DialogActions,
	Box,
	Typography,
	TextField,
	Button,
	Stack,
	Divider,
	RadioGroup,
	FormControlLabel,
	Radio,
	Paper,
	Alert,
	IconButton,
	useMediaQuery,
	useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { getProductName, getUserDisplayName } from '../constants';

const CheckoutModal = ({
	isOpen,
	onClose,
	cart,
	total,
	lang,
	currency = 'ج.م',
	user,
	storeSettings,
	onSubmitOrder,
}) => {
	const theme = useTheme();
	const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

	const [customerName, setCustomerName] = useState('');
	const [phone, setPhone] = useState('');
	const [address, setAddress] = useState('');
	const [city, setCity] = useState('');
	const [notes, setNotes] = useState('');
	const [paymentMethod, setPaymentMethod] = useState('cod');
	const [instapayRef, setInstapayRef] = useState('');
	const [receiptFile, setReceiptFile] = useState(null);
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [completedOrder, setCompletedOrder] = useState(null);

	useEffect(() => {
		if (!isOpen) return;
		setError('');
		setCompletedOrder(null);
		if (user) {
			const fullName = getUserDisplayName(user);
			if (fullName && !customerName) setCustomerName(fullName);
			if (user.phone && !phone) setPhone(user.phone);
		}
	}, [isOpen, user]);

	const shippingFee = Number(storeSettings?.shipping_fee ?? 0);
	const grandTotal = Number(total || 0) + shippingFee;

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError('');

		if (!customerName.trim() || !phone.trim() || !address.trim()) {
			setError(
				lang === 'ar'
					? 'يرجى إدخال الاسم ورقم الهاتف والعنوان.'
					: 'Please provide your name, phone number, and address.'
			);
			return;
		}

		setSubmitting(true);
		try {
			const payload = {
				customer_name: customerName.trim(),
				phone: phone.trim(),
				address: address.trim(),
				city: city.trim(),
				notes: notes.trim(),
				payment_method: paymentMethod,
				instapay_reference: paymentMethod === 'instapay' ? instapayRef.trim() : '',
				receipt: paymentMethod === 'instapay' ? receiptFile : null,
				items: cart.map((item) => ({
					product: item.id,
					quantity: item.quantity,
					price: item.price,
				})),
				total: grandTotal,
			};

			const created = await onSubmitOrder(payload);
			setCompletedOrder(created || { id: Date.now(), total: grandTotal });
		} catch (err) {
			const msg =
				err?.response?.data?.detail ||
				(lang === 'ar' ? 'تعذر إرسال الطلب. حاول مرة أخرى.' : 'Could not place order. Please try again.');
			setError(msg);
		} finally {
			setSubmitting(false);
		}
	};

	const handleClose = () => {
		setCompletedOrder(null);
		setError('');
		onClose();
	};

	return (
		<Dialog
			open={isOpen}
			onClose={handleClose}
			maxWidth='md'
			fullWidth
			fullScreen={isMobile}
			slotProps={{ paper: { sx: { borderRadius: { xs: 0, sm: 4 } } } }}
		>
			<DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'secondary.main', color: 'white' }}>
				<Typography variant='h6' fontWeight={700}>
					{lang === 'ar' ? 'إتمام الطلب' : 'Checkout'}
				</Typography>
				<IconButton onClick={handleClose} sx={{ color: 'white' }}>
					<CloseIcon />
				</IconButton>
			</DialogTitle>

			<DialogContent dividers sx={{ p: { xs: 2.5, sm: 3.5 } }}>
				{completedOrder ? (
					<Box sx={{ textAlign: 'center', py: 5 }}>
						<CheckCircleOutlineIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
						<Typography variant='h5' fontWeight={700} gutterBottom>
							{lang === 'ar' ? 'تم استلام طلبك بنجاح' : 'Order Confirmed'}
						</Typography>
						<Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
							{lang === 'ar'
								? `رقم الطلب: #${completedOrder.id ?? ''}`
								: `Order reference: #${completedOrder.id ?? ''}`}
						</Typography>
						<Button variant='contained' color='primary' onClick={handleClose} sx={{ px: 4, fontWeight: 700 }}>
							{lang === 'ar' ? 'متابعة التصفح' : 'Continue Browsing'}
						</Button>
					</Box>
				) : (
					<Box component='form' id='checkout-form' onSubmit={handleSubmit}>
						<Stack spacing={3}>
							{error && <Alert severity='error'>{error}</Alert>}

							<Stack spacing={2}>
								<Typography variant='subtitle1' fontWeight={700}>
									{lang === 'ar' ? 'بيانات التوصيل' : 'Delivery Details'}
								</Typography>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<TextField
										fullWidth
										required
										label={lang === 'ar' ? 'الاسم الكامل' : 'Full Name'}
										value={customerName}
										onChange={(e) => setCustomerName(e.target.value)}
									/>
									<TextField
										fullWidth
										required
										label={lang === 'ar' ? 'رقم الهاتف' : 'Phone Number'}
										value={phone}
										onChange={(e) => setPhone(e.target.value)}
									/>
								</Stack>
								<Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
									<TextField
										fullWidth
										label={lang === 'ar' ? 'المدينة / المنطقة' : 'City / District'}
										value={city}
										onChange={(e) => setCity(e.target.value)}
									/>
									<TextField
										fullWidth
										required
										label={lang === 'ar' ? 'العنوان بالتفصيل' : 'Street Address'}
										value={address}
										onChange={(e) => setAddress(e.target.value)}
									/>
								</Stack>
								<TextField
									fullWidth
									multiline
									rows={2}
									label={lang === 'ar' ? 'ملاحظات إضافية' : 'Order Notes'}
									value={notes}
									onChange={(e) => setNotes(e.target.value)}
								/>
							</Stack>

							<Divider />

							<Box>
								<Typography variant='subtitle1' fontWeight={700} sx={{ mb: 1.5 }}>
									{lang === 'ar' ? 'طريقة الدفع' : 'Payment Method'}
								</Typography>
								<RadioGroup value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
									<Stack spacing={1.5}>
										<Paper variant='outlined' sx={{ p: 1.5, borderRadius: 2.5, borderColor: paymentMethod === 'cod' ? 'primary.main' : 'divider' }}>
											<FormControlLabel
												value='cod'
												control={<Radio />}
												label={
													<Stack direction='row' spacing={1} alignItems='center'>
														<LocalShippingIcon fontSize='small' color='primary' />
														<Typography variant='body2' fontWeight={700}>
															{lang === 'ar' ? 'الدفع عند الاستلام' : 'Cash on Delivery'}
														</Typography>
													</Stack>
												}
											/>
										</Paper>

										<Paper variant='outlined' sx={{ p: 1.5, borderRadius: 2.5, borderColor: paymentMethod === 'instapay' ? 'primary.main' : 'divider' }}>
											<FormControlLabel
												value='instapay'
												control={<Radio />}
												label={
													<Stack direction='row' spacing={1} alignItems='center'>
														<SmartphoneIcon fontSize='small' color='primary' />
														<Typography variant='body2' fontWeight={700}>
															InstaPay
														</Typography>
													</Stack>
												}
											/>
											{paymentMethod === 'instapay' && (
												<Stack spacing={1.5} sx={{ mt: 1.5, pl: 4 }}>
													{storeSettings?.instapay_handle && (
														<Typography variant='caption' color='text.secondary'>
															{lang === 'ar' ? 'حساب InstaPay:' : 'InstaPay Handle:'}{' '}
															<strong>{storeSettings.instapay_handle}</strong>
														</Typography>
													)}
													<TextField
														size='small'
														fullWidth
														label={lang === 'ar' ? 'رقم المرجع (اختياري)' : 'Transfer Reference (optional)'}
														value={instapayRef}
														onChange={(e) => setInstapayRef(e.target.value)}
													/>
													<Button
														component='label'
														variant='outlined'
														size='small'
														startIcon={<UploadFileIcon />}
														sx={{ alignSelf: 'flex-start' }}
													>
														{receiptFile
															? receiptFile.name
															: lang === 'ar'
																? 'رفع إيصال التحويل'
																: 'Upload Receipt'}
														<input
															hidden
															type='file'
															accept='image/*,application/pdf'
															onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
														/>
													</Button>
												</Stack>
											)}
										</Paper>
									</Stack>
								</RadioGroup>
							</Box>

							<Divider />

							<Paper variant='outlined' sx={{ p: 2, borderRadius: 3, bgcolor: 'grey.50' }}>
								<Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1.5 }}>
									{lang === 'ar' ? 'ملخص الطلب' : 'Order Summary'}
								</Typography>
								<Stack spacing={1}>
									{cart.map((item) => (
										<Stack key={item.id} direction='row' justifyContent='space-between'>
											<Typography variant='body2'>
												{getProductName(item, lang)} × {item.quantity}
											</Typography>
											<Typography variant='body2' fontWeight={700}>
												{Number(item.price) * Number(item.quantity)} {currency}
											</Typography>
										</Stack>
									))}
									{shippingFee > 0 && (
										<Stack direction='row' justifyContent='space-between'>
											<Typography variant='body2' color='text.secondary'>
												{lang === 'ar' ? 'الشحن' : 'Shipping'}
											</Typography>
											<Typography variant='body2' fontWeight={600}>
												{shippingFee} {currency}
											</Typography>
										</Stack>
									)}
									<Divider />
									<Stack direction='row' justifyContent='space-between'>
										<Typography variant='subtitle1' fontWeight={800}>
											{lang === 'ar' ? 'الإجمالي' : 'Total'}
										</Typography>
										<Typography variant='subtitle1' fontWeight={800} color='primary.main'>
											{grandTotal} {currency}
										</Typography>
									</Stack>
								</Stack>
							</Paper>
						</Stack>
					</Box>
				)}
			</DialogContent>

			{!completedOrder && (
				<DialogActions sx={{ px: 3, py: 2 }}>
					<Button onClick={handleClose} color='inherit'>
						{lang === 'ar' ? 'إلغاء' : 'Cancel'}
					</Button>
					<Button
						type='submit'
						form='checkout-form'
						variant='contained'
						color='primary'
						disabled={submitting || cart.length === 0}
						sx={{ px: 4, fontWeight: 800 }}
					>
						{submitting
							? lang === 'ar'
								? 'جاري التنفيذ...'
								: 'Placing Order...'
							: lang === 'ar'
								? 'تأكيد الطلب'
								: 'Place Order'}
					</Button>
				</DialogActions>
			)}
		</Dialog>
	);
};

export default CheckoutModal;