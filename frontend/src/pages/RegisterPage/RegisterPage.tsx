import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import type { RegisterRequest, RegisterResponse } from '../../types/auth';
import './RegisterPage.css';

const RegisterPage = () => {
    const navigate = useNavigate();

    const [form, setForm] = useState<RegisterRequest>({
        fullName: '',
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

            const response = await axiosInstance.post<RegisterResponse>('/auth/register', form);

            navigate(`/verify-email?email=${response.data.email}`);
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const status = e.response?.status;

                if (status === 400) {
                    setError(e.response?.data?.detail || 'Пользователь с таким email уже существует');
                } else if (status === 422) {
                    setError('Проверьте корректность ФИО, email и пароля.');
                } else {
                    setError('Не удалось зарегистрироваться');
                }
            } else {
                setError('Неизвестная ошибка');
            }
        }
    };

    return (
        <div className="register-page">
            <Card className="register-page__card">
                <div className="register-page__content">
                    <div className="register-page__info">
                        <h1 className="register-page__title">Регистрация</h1>
                        <p className="register-page__description">
                            Создайте аккаунт, чтобы сохранять свои анализы и просматривать историю.
                        </p>
                    </div>

                    <form className="register-page__form" onSubmit={submitForm}>
                        <div className="register-page__field">
                            <label htmlFor="fullName">ФИО</label>
                            <input
                                id="fullName"
                                name="fullName"
                                type="text"
                                placeholder="Введите ФИО"
                                value={form.fullName}
                                onChange={changeForm}
                                required
                            />
                        </div>

                        <div className="register-page__field">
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

                        <div className="register-page__field">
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

                        {error && <p className="register-page__error">{error}</p>}

                        <Button type="submit" fullWidth>
                            Зарегистрироваться
                        </Button>

                        <p className="register-page__bottom-text">
                            Уже есть аккаунт? <Link to="/login">Войти</Link>
                        </p>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default RegisterPage;