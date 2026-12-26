import { useState } from 'react';
import {
    Drawer,
    Box,
    Typography,
    IconButton,
    TextField,
    Button,
    Avatar,
    Alert,
    Stack,
    Divider,
    Chip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import LockIcon from '@mui/icons-material/Lock';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import LogoutIcon from '@mui/icons-material/Logout';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import { getUserDisplayName } from '../constants';
import { api } from '../api';

const LoginDrawer = ({ isOpen, onClose, lang, user, onLoginSuccess, onLogout }) => {
    const [isRegister, setIsRegister] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [profilePicture, setProfilePicture] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const resetForm = () => {
        setError('');
        setPassword('');
        setProfilePicture(null);
        setPreviewUrl('');
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setProfilePicture(file);
        setPreviewUrl(URL.createObjectURL(file));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            let data;
            if (isRegister) {
                const formData = new FormData();
                formData.append('email', email.trim());
                formData.append('password', password);
                if (firstName.trim()) formData.append('first_name', firstName.trim());
                if (lastName.trim()) formData.append('last_name', lastName.trim());
                if (profilePicture) formData.append('profile_picture', profilePicture);
                data = await api.register(formData);
            } else {
                data = await api.login(email.trim(), password);
            }
            resetForm();
            onLoginSuccess(data);
            onClose();
        } catch (err) {
            const msg =
                err?.response?.data?.detail ||
                err?.response?.data?.non_field_errors?.[0] ||
                err?.response?.data?.email?.[0] ||
                (lang === 'ar' ? 'تعذر إتمام العملية. تحقق من البيانات.' : 'Authentication failed. Check your credentials.');
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    const displayName = getUserDisplayName(user);

    return (
        <Drawer
            anchor={lang === 'ar' ? 'left' : 'right'}
            open={isOpen}
            onClose={onClose}
            slotProps={{
                paper: {
                    sx: { width: { xs: '100%', sm: 400 }, display: 'flex', flexDirection: 'column' },
                },
            }}
        >
            <Box
                sx={{
                    p: 2.5,
                    bgcolor: 'secondary.main',
                    color: 'white',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}
            >
                <Typography variant='h6' sx={{ fontWeight: 700 }}>
                    {user
                        ? lang === 'ar'
                            ? 'حسابي'
                            : 'My Account'
                        : isRegister
                            ? lang === 'ar'
                                ? 'إنشاء حساب'
                                : 'Create Account'
                            : lang === 'ar'
                                ? 'تسجيل الدخول'
                                : 'Sign In'}
                </Typography>
                <IconButton onClick={onClose} sx={{ color: 'white' }}>
                    <CloseIcon />
                </IconButton>
            </Box>

            <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 3 }}>
                {user ? (
                    <Stack spacing={3} alignItems='center' sx={{ pt: 2 }}>
                        <Avatar
                            src={user.profile_picture || undefined}
                            alt={displayName}
                            sx={{ width: 84, height: 84, bgcolor: 'primary.main', color: 'black', fontSize: '2rem', fontWeight: 700 }}
                        >
                            {displayName ? displayName.charAt(0).toUpperCase() : '?'}
                        </Avatar>

                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant='h6' fontWeight={700}>
                                {displayName}
                            </Typography>
                            <Typography variant='body2' color='text.secondary'>
                                {user.email}
                            </Typography>
                            {user.is_staff && (
                                <Chip
                                    label={lang === 'ar' ? 'مدير النظام' : 'Staff'}
                                    color='primary'
                                    size='small'
                                    sx={{ mt: 1, fontWeight: 700 }}
                                />
                            )}
                        </Box>

                        <Divider flexItem />

                        <Button
                            fullWidth
                            variant='outlined'
                            color='error'
                            startIcon={<LogoutIcon />}
                            onClick={() => {
                                onLogout();
                                onClose();
                            }}
                        >
                            {lang === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}
                        </Button>
                    </Stack>
                ) : (
                    <Box component='form' onSubmit={handleSubmit}>
                        <Stack spacing={2.5}>
                            {error && (
                                <Alert severity='error' sx={{ borderRadius: 2 }}>
                                    {error}
                                </Alert>
                            )}

                            {isRegister && (
                                <>
                                    <Stack direction='row' spacing={1.5} alignItems='center'>
                                        <Avatar src={previewUrl || undefined} sx={{ width: 56, height: 56, bgcolor: 'grey.100' }} />
                                        <Button
                                            component='label'
                                            variant='outlined'
                                            size='small'
                                            startIcon={<PhotoCameraIcon />}
                                            sx={{ borderColor: 'divider', color: 'text.secondary' }}
                                        >
                                            {lang === 'ar' ? 'صورة شخصية' : 'Profile Photo'}
                                            <input hidden accept='image/*' type='file' onChange={handleFileChange} />
                                        </Button>
                                    </Stack>

                                    <Stack direction='row' spacing={1.5}>
                                        <TextField
                                            fullWidth
                                            label={lang === 'ar' ? 'الاسم الأول' : 'First Name'}
                                            value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                        />
                                        <TextField
                                            fullWidth
                                            label={lang === 'ar' ? 'اسم العائلة' : 'Last Name'}
                                            value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                        />
                                    </Stack>
                                </>
                            )}

                            <TextField
                                fullWidth
                                required
                                type='email'
                                label={lang === 'ar' ? 'البريد الإلكتروني' : 'Email'}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete='email'
                            />

                            <TextField
                                fullWidth
                                required
                                type='password'
                                label={lang === 'ar' ? 'كلمة المرور' : 'Password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                autoComplete={isRegister ? 'new-password' : 'current-password'}
                            />

                            <Button
                                fullWidth
                                type='submit'
                                variant='contained'
                                color='primary'
                                size='large'
                                disabled={loading}
                                startIcon={isRegister ? <PersonAddIcon /> : <LockIcon />}
                                sx={{ py: 1.5, fontWeight: 700 }}
                            >
                                {loading
                                    ? lang === 'ar'
                                        ? 'جاري المعالجة...'
                                        : 'Please wait...'
                                    : isRegister
                                        ? lang === 'ar'
                                            ? 'إنشاء الحساب'
                                            : 'Sign Up'
                                        : lang === 'ar'
                                            ? 'دخول'
                                            : 'Sign In'}
                            </Button>

                            <Divider />

                            <Button
                                variant='text'
                                onClick={() => {
                                    setIsRegister((prev) => !prev);
                                    resetForm();
                                }}
                                sx={{ color: 'text.secondary', fontWeight: 600 }}
                            >
                                {isRegister
                                    ? lang === 'ar'
                                        ? 'لديك حساب بالفعل؟ تسجيل الدخول'
                                        : 'Already have an account? Sign in'
                                    : lang === 'ar'
                                        ? 'ليس لديك حساب؟ إنشاء حساب جديد'
                                        : "Don't have an account? Create one"}
                            </Button>
                        </Stack>
                    </Box>
                )}
            </Box>
        </Drawer>
    );
};

export default LoginDrawer;