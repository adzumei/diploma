import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import { useAuth } from '../../context/AuthContext';
import type {
    AuthResponse,
    ResendVerificationCodeRequest,
    VerifyEmailRequest,
} from '../../types/auth';
import './VerifyEmailPage.css';

const VerifyEmailPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [searchParams] = useSearchParams();

    const emailFromUrl = searchParams.get('email') || '';

    const [form, setForm] = useState<VerifyEmailRequest>({
        email: emailFromUrl,
        code: '',
    });

    const [error, setError] = useState('');
    const [info, setInfo] = useState('');

    const changeForm = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;

        setForm({
            ...form,
            [name]: value,
        });
    };

    const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            setError('');
            setInfo('');

            const response = await axiosInstance.post<AuthResponse>('/auth/verify-email', form);

            login(
                response.data.access_token,
                response.data.refresh_token,
                response.data.user,
            );

            navigate('/');
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const status = e.response?.status;

                if (status === 400) {
                    setError(e.response?.data?.detail || 'Неверный код подтверждения');
                } else if (status === 404) {
                    setError('Пользователь не найден');
                } else if (status === 422) {
                    setError('Код должен состоять из 6 цифр');
                } else {
                    setError('Не удалось подтвердить email');
                }
            } else {
                setError('Неизвестная ошибка');
            }
        }
    };

    const resendCode = async () => {
        try {
            setError('');
            setInfo('');

            const data: ResendVerificationCodeRequest = {
                email: form.email,
            };

            await axiosInstance.post('/auth/resend-verification-code', data);

            setInfo('Новый код отправлен на email');
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                setError(e.response?.data?.detail || 'Не удалось отправить код повторно');
            } else {
                setError('Неизвестная ошибка');
            }
        }
    };

    return (
        <div className="verify-email-page">
            <Card className="verify-email-page__card">
                <div className="verify-email-page__content">
                    <div className="verify-email-page__info">
                        <h1 className="verify-email-page__title">Подтверждение email</h1>
                        <p className="verify-email-page__description">
                            Мы отправили код подтверждения на вашу почту. Введите его, чтобы завершить регистрацию.
                        </p>
                    </div>

                    <form className="verify-email-page__form" onSubmit={submitForm}>
                        <div className="verify-email-page__field">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={changeForm}
                                required
                            />
                        </div>

                        <div className="verify-email-page__field">
                            <label htmlFor="code">Код подтверждения</label>
                            <input
                                id="code"
                                name="code"
                                type="text"
                                placeholder="Введите 6-значный код"
                                value={form.code}
                                onChange={changeForm}
                                required
                            />
                        </div>

                        {error && <p className="verify-email-page__error">{error}</p>}
                        {info && <p className="verify-email-page__info-text">{info}</p>}

                        <Button type="submit" fullWidth>
                            Подтвердить email
                        </Button>

                        <Button type="button" variant="secondary" fullWidth onClick={resendCode}>
                            Отправить код повторно
                        </Button>

                        <p className="verify-email-page__bottom-text">
                            Уже подтвердили? <Link to="/login">Войти</Link>
                        </p>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default VerifyEmailPage;