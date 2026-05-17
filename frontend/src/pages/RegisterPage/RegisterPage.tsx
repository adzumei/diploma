import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import { useAuth } from '../../context/AuthContext';
import type { AuthResponse, RegisterRequest } from '../../types/auth';
import './RegisterPage.css';
import axios, { AxiosError } from 'axios';


const RegisterPage = () => {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [form, setForm] = useState<RegisterRequest>({
        fullName: '',
        email: '',
        password: '',
    });

    const [error, setError] = useState('');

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

            const response = await axiosInstance.post<AuthResponse>('/auth/register', form);

            login(response.data.access_token, response.data.refresh_token, response.data.user);
            navigate('/');
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const error = e as AxiosError<{ detail?: string }>;

                if (error.response?.status === 400) {
                    setError(error.response.data?.detail || 'Пользователь с таким email уже существует');
                } else if (error.response?.status === 422) {
                    setError('Проверьте корректность ФИО, email и пароля. Пароль должен быть не меньше 6 символов.');
                } else {
                    setError('Ошибка сервера');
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