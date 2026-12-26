import { useState } from 'react';
import {
	Card,
	CardMedia,
	CardContent,
	Typography,
	Button,
	Box,
	IconButton,
	Rating,
	CardActionArea,
	Stack,
	Avatar,
	Chip,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import SearchIcon from '@mui/icons-material/Search';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';
import { getProductName, getProductDescription, getProductCategoryName } from '../constants';

const ProductCard = ({ product, onAddToCart, onViewDetails, lang, currency = 'ج.م', reviews = [], isReviewSystemActive = true }) => {
	const [currentImgIdx, setCurrentImgIdx] = useState(0);
	const [isWishlisted, setIsWishlisted] = useState(false);

	const allImages = [product.image, ...(Array.isArray(product.images) ? product.images : [])].filter(Boolean);
	const avgRating =
		reviews.length > 0 ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / reviews.length : null;

	const title = getProductName(product, lang);
	const description = getProductDescription(product, lang);
	const categoryLabel = getProductCategoryName(product, lang);

	const handleNextImg = (e) => {
		e.stopPropagation();
		if (allImages.length <= 1) return;
		setCurrentImgIdx((prev) => (prev + 1) % allImages.length);
	};

	const handlePrevImg = (e) => {
		e.stopPropagation();
		if (allImages.length <= 1) return;
		setCurrentImgIdx((prev) => (prev - 1 + allImages.length) % allImages.length);
	};

	const metaLabel = [product.concentration, product.sizeMl ? `${product.sizeMl}ml` : ''].filter(Boolean).join(' • ');

	return (
		<Card
			sx={{
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				borderRadius: 3,
				overflow: 'hidden',
				transition: 'all 0.3s ease',
				'&:hover': {
					transform: 'translateY(-6px)',
					boxShadow: (theme) => theme.shadows[10],
				},
				position: 'relative',
			}}
		>
			<Box sx={{ position: 'relative', pt: '130%', overflow: 'hidden', bgcolor: 'grey.100' }}>
				<CardActionArea onClick={() => onViewDetails(product)} sx={{ position: 'absolute', inset: 0 }}>
					<CardMedia
						component='img'
						image={allImages[currentImgIdx] || ''}
						alt={title}
						sx={{
							height: '100%',
							width: '100%',
							objectFit: 'cover',
							transition: 'transform 0.6s ease',
							'.MuiCard-root:hover &': { transform: 'scale(1.05)' },
						}}
					/>
				</CardActionArea>

				{/* Quick View Overlay */}
				<Box
					sx={{
						position: 'absolute',
						inset: 0,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						bgcolor: 'rgba(0,0,0,0.2)',
						opacity: 0,
						pointerEvents: 'none',
						transition: 'opacity 0.25s ease',
						'.MuiCard-root:hover &': { opacity: 1 },
					}}
				>
					<Avatar sx={{ bgcolor: 'rgba(255,255,255,0.92)', color: 'black', width: 46, height: 46, boxShadow: 2 }}>
						<SearchIcon sx={{ fontSize: 20 }} />
					</Avatar>
				</Box>

				{/* Gallery Arrows */}
				{allImages.length > 1 && (
					<Stack
						direction='row'
						justifyContent='space-between'
						sx={{
							position: 'absolute',
							top: '50%',
							left: 0,
							right: 0,
							transform: 'translateY(-50%)',
							px: 1,
							opacity: 0,
							transition: 'opacity 0.25s ease',
							'.MuiCard-root:hover &': { opacity: 1 },
							zIndex: 2,
						}}
					>
						<IconButton
							size='small'
							onClick={handlePrevImg}
							sx={{ bgcolor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(4px)', '&:hover': { bgcolor: 'white' } }}
						>
							<ChevronLeftIcon sx={{ fontSize: 16 }} />
						</IconButton>
						<IconButton
							size='small'
							onClick={handleNextImg}
							sx={{ bgcolor: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(4px)', '&:hover': { bgcolor: 'white' } }}
						>
							<ChevronRightIcon sx={{ fontSize: 16 }} />
						</IconButton>
					</Stack>
				)}

				{/* Wishlist Toggle */}
				<IconButton
					size='small'
					sx={{
						position: 'absolute',
						top: 12,
						right: 12,
						bgcolor: 'rgba(255,255,255,0.85)',
						backdropFilter: 'blur(4px)',
						color: isWishlisted ? 'error.main' : 'grey.500',
						'&:hover': { color: 'error.main', bgcolor: 'white' },
						zIndex: 2,
					}}
					onClick={(e) => {
						e.stopPropagation();
						setIsWishlisted((prev) => !prev);
					}}
				>
					{isWishlisted ? <FavoriteIcon sx={{ fontSize: 20 }} /> : <FavoriteBorderIcon sx={{ fontSize: 20 }} />}
				</IconButton>

				{/* Out-of-Stock / Add to Cart Overlay */}
				<Box
					sx={{
						position: 'absolute',
						bottom: 0,
						left: 0,
						right: 0,
						p: 1.5,
						transform: 'translateY(100%)',
						transition: 'transform 0.25s ease',
						'.MuiCard-root:hover &': { transform: 'translateY(0)' },
						zIndex: 2,
					}}
				>
					<Button
						fullWidth
						variant='contained'
						color='secondary'
						disabled={Number(product.stock ?? 1) <= 0}
						startIcon={<ShoppingBagIcon sx={{ fontSize: 18 }} />}
						onClick={(e) => {
							e.stopPropagation();
							onAddToCart(product);
						}}
						sx={{ borderRadius: 2, py: 1.25, fontWeight: 700, '&:hover': { bgcolor: 'primary.main', color: 'black' } }}
					>
						{Number(product.stock ?? 1) <= 0
							? lang === 'ar'
								? 'نفد المخزون'
								: 'Out of Stock'
							: lang === 'ar'
								? 'أضف للسلة'
								: 'Add to Cart'}
					</Button>
				</Box>
			</Box>

			<CardContent sx={{ textAlign: 'center', p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
				{categoryLabel && (
					<Typography variant='overline' sx={{ color: 'primary.main', fontWeight: 700, mb: 0.25 }}>
						{categoryLabel}
					</Typography>
				)}

				<Typography variant='h6' component='h4' sx={{ mb: 0.75, fontWeight: 700 }}>
					{title}
				</Typography>

				{metaLabel && (
					<Box sx={{ mb: 1 }}>
						<Chip label={metaLabel} size='small' variant='outlined' sx={{ fontSize: '0.7rem', height: 22 }} />
					</Box>
				)}

				{isReviewSystemActive && avgRating !== null && (
					<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5, mb: 1 }}>
						<Rating value={avgRating} readOnly size='small' precision={0.5} />
						<Typography variant='caption' color='text.secondary' sx={{ fontWeight: 700 }}>
							({reviews.length})
						</Typography>
					</Box>
				)}

				<Typography
					variant='body2'
					color='text.secondary'
					sx={{
						mb: 2,
						display: '-webkit-box',
						WebkitLineClamp: 2,
						WebkitBoxOrient: 'vertical',
						overflow: 'hidden',
						minHeight: '2.8em',
					}}
				>
					{description}
				</Typography>

				<Box sx={{ mt: 'auto', pt: 1.5, borderTop: 1, borderColor: 'grey.100' }}>
					<Typography variant='subtitle1' sx={{ fontWeight: 800 }}>
						{product.price} {currency}
					</Typography>
				</Box>
			</CardContent>
		</Card>
	);
};

export default ProductCard;