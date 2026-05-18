import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import type { ForgotPasswordRequest, ForgotPasswordResponse } from '../../types/auth';
import './ForgotPasswordPage.css';

const ForgotPasswordPage = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState<ForgotPasswordRequest>({
        email: '',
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

            const response = await axiosInstance.post<ForgotPasswordResponse>(
                '/auth/forgot-password',
                form,
            );

            setInfo(response.data.message);

            navigate(`/verify-reset-code?email=${response.data.email}`);
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const status = e.response?.status;

                if (status === 404) {
                    setError('Пользователь с таким email не найден');
                } else if (status === 400) {
                    setError(e.response?.data?.detail || 'Не удалось отправить код');
                } else if (status === 422) {
                    setError('Введите корректный email');
                } else {
                    setError('Не удалось отправить код для сброса пароля');
                }
            } else {
                setError('Неизвестная ошибка');
            }
        }
    };

    return (
        <div className="forgot-password-page">
            <Card className="forgot-password-page__card">
                <div className="forgot-password-page__content">
                    <div className="forgot-password-page__info">
                        <h1 className="forgot-password-page__title">Восстановление пароля</h1>
                        <p className="forgot-password-page__description">
                            Введите email, и мы отправим код для сброса пароля.
                        </p>
                    </div>

                    <form className="forgot-password-page__form" onSubmit={submitForm}>
                        <div className="forgot-password-page__field">
                            <label htmlFor="email">Email</label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Введите email"
                                value={form.email}
                                onChange={changeForm}
                                required
                            />
                        </div>

                        {error && <p className="forgot-password-page__error">{error}</p>}
                        {info && <p className="forgot-password-page__info-text">{info}</p>}

                        <Button type="submit" fullWidth>
                            Отправить код
                        </Button>

                        <p className="forgot-password-page__bottom-text">
                            <Link to="/login">Вернуться ко входу</Link>
                        </p>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default ForgotPasswordPage;