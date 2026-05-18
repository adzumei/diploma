import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import type { ResetPasswordRequest } from '../../types/auth';
import './ResetPasswordPage.css';

const ResetPasswordPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const emailFromUrl = searchParams.get('email') || '';
    const codeFromUrl = searchParams.get('code') || '';

    const [form, setForm] = useState<ResetPasswordRequest>({
        email: emailFromUrl,
        code: codeFromUrl,
        newPassword: '',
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

            await axiosInstance.post('/auth/reset-password', form);

            setInfo('Пароль успешно обновлен');

            navigate('/password-reset-success');
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const status = e.response?.status;

                if (status === 400) {
                    setError(e.response?.data?.detail || 'Неверный код или срок действия кода истек');
                } else if (status === 404) {
                    setError('Пользователь не найден');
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
                        <h1 className="reset-password-page__title">Создание нового пароля</h1>
                        <p className="reset-password-page__description">
                            Укажите новый пароль для вашего аккаунта.
                        </p>
                    </div>

                    <form className="reset-password-page__form" onSubmit={submitForm}>
                        <input
                            type="hidden"
                            name="email"
                            value={form.email}
                            onChange={changeForm}
                        />

                        <input
                            type="hidden"
                            name="code"
                            value={form.code}
                            onChange={changeForm}
                        />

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