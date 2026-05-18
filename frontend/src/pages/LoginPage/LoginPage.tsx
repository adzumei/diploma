import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';

import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import { useAuth } from '../../context/AuthContext';
import type { AuthResponse, LoginRequest } from '../../types/auth';
import './LoginPage.css';

const LoginPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState<LoginRequest>({
        email: '',
        password: '',
    });

    const [error, setError] = useState('');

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

            const response = await axiosInstance.post<AuthResponse>('/auth/login', form);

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
                    setError(e.response?.data?.detail || 'Неверный email или пароль');
                } else if (status === 422) {
                    setError('Проверьте корректность email и пароля.');
                } else {
                    setError('Не удалось выполнить вход');
                }
            } else {
                setError('Неизвестная ошибка');
            }
        }
    };

    const loginWithGoogle = async (credential: string) => {
        try {
            setError('');

            const response = await axiosInstance.post<AuthResponse>('/auth/google', {
                credential,
            });

            login(
                response.data.access_token,
                response.data.refresh_token,
                response.data.user,
            );

            navigate('/');
        } catch (e: unknown) {
            console.error(e);
            setError('Не удалось войти через Google');
        }
    };

    return (
        <div className="login-page">
            <Card className="login-page__card">
                <div className="login-page__content">
                    <div className="login-page__info">
                        <h1 className="login-page__title">Вход в систему</h1>
                        <p className="login-page__description">
                            Введите email и пароль, чтобы продолжить работу.
                        </p>
                    </div>

                    <form className="login-page__form" onSubmit={submitForm}>
                        <div className="login-page__field">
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

                        <div className="login-page__field">
                            <label htmlFor="password">Пароль</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                placeholder="Введите пароль"
                                value={form.password}
                                onChange={changeForm}
                                required
                            />
                        </div>

                        <p className="login-page__forgot-password">
                            <Link to="/forgot-password">Забыли пароль?</Link>
                        </p>

                        {error && <p className="login-page__error">{error}</p>}

                        <Button type="submit" fullWidth>
                            Войти
                        </Button>

                        <div className="login-page__divider">или</div>

                        <GoogleLogin
                            onSuccess={(credentialResponse) => {
                                if (credentialResponse.credential) {
                                    void loginWithGoogle(credentialResponse.credential);
                                }
                            }}
                            onError={() => {
                                setError('Ошибка авторизации через Google');
                            }}
                        />

                        <p className="login-page__bottom-text">
                            Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
                        </p>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default LoginPage;