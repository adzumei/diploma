import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import type { ResetPasswordRequest } from '../../types/auth';
import './ResetPasswordPage.css';

const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const tokenFromUrl = searchParams.get('token') || '';

    const [form, setForm] = useState<ResetPasswordRequest>({
        token: tokenFromUrl,
        newPassword: '',
    });

    const [error, setError] = useState('');
    const [info, setInfo] = useState('');

    const changeForm = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;

        setForm((prevState) => ({
            ...prevState,
            [name]: value,
        }));
    };

    const submitForm = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        try {
            setError('');
            setInfo('');

            await axiosInstance.post('/auth/reset-password', form);

            setInfo('Пароль успешно обновлен. Сейчас вы будете перенаправлены на страницу входа.');

            setTimeout(() => {
                navigate('/login');
            }, 1200);
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const status = e.response?.status;

                if (status === 400) {
                    setError(e.response?.data?.detail || 'Недействительный токен или токен истек');
                } else if (status === 422) {
                    setError('Новый пароль должен быть не меньше 6 символов');
                } else {
                    setError('Не удалось обновить пароль');
                }
            } else {
                setError('Неизвестная ошибка');
            }
        }
    };

    return (
        <div className="reset-password-page">
            <Card className="reset-password-page__card">
                <div className="reset-password-page__content">
                    <div className="reset-password-page__info">
                        <h1 className="reset-password-page__title">Сброс пароля</h1>
                        <p className="reset-password-page__description">
                            Укажите токен и новый пароль.
                        </p>
                    </div>

                    <form className="reset-password-page__form" onSubmit={submitForm}>
                        <div className="reset-password-page__field">
                            <label htmlFor="token">Токен</label>
                            <input
                                id="token"
                                name="token"
                                type="text"
                                placeholder="Введите токен"
                                value={form.token}
                                onChange={changeForm}
                                required
                            />
                        </div>

                        <div className="reset-password-page__field">
                            <label htmlFor="newPassword">Новый пароль</label>
                            <input
                                id="newPassword"
                                name="newPassword"
                                type="password"
                                placeholder="Введите новый пароль"
                                value={form.newPassword}
                                onChange={changeForm}
                                required
                            />
                        </div>

                        {error && <p className="reset-password-page__error">{error}</p>}
                        {info && <p className="reset-password-page__info-text">{info}</p>}

                        <Button type="submit" fullWidth>
                            Сохранить новый пароль
                        </Button>

                        <p className="reset-password-page__bottom-text">
                            <Link to="/login">Вернуться ко входу</Link>
                        </p>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default ResetPasswordPage;