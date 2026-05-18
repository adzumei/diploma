import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';

import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import type {
    VerifyResetCodeRequest,
    VerifyResetCodeResponse,
} from '../../types/auth';

import './VerifyResetCodePage.css';

const VerifyResetCodePage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const emailFromUrl = searchParams.get('email') || '';

    const [form, setForm] = useState<VerifyResetCodeRequest>({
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

            const response = await axiosInstance.post<VerifyResetCodeResponse>(
                '/auth/verify-reset-code',
                form,
            );

            setInfo(response.data.message);

            navigate(
                `/reset-password?email=${form.email}&code=${form.code}`,
            );
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const status = e.response?.status;

                if (status === 400) {
                    setError(e.response?.data?.detail || 'Неверный код');
                } else if (status === 404) {
                    setError('Пользователь не найден');
                } else if (status === 422) {
                    setError('Введите корректный код');
                } else {
                    setError('Не удалось подтвердить код');
                }
            } else {
                setError('Неизвестная ошибка');
            }
        }
    };

    return (
        <div className="verify-reset-code-page">
            <Card className="verify-reset-code-page__card">
                <div className="verify-reset-code-page__content">
                    <div className="verify-reset-code-page__info">
                        <h1 className="verify-reset-code-page__title">
                            Подтверждение кода
                        </h1>

                        <p className="verify-reset-code-page__description">
                            Мы отправили код для сброса пароля на ваш email.
                            Введите его ниже.
                        </p>
                    </div>

                    <form
                        className="verify-reset-code-page__form"
                        onSubmit={submitForm}
                    >
                        <div className="verify-reset-code-page__field">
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

                        <div className="verify-reset-code-page__field">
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

                        {error && (
                            <p className="verify-reset-code-page__error">
                                {error}
                            </p>
                        )}

                        {info && (
                            <p className="verify-reset-code-page__info-text">
                                {info}
                            </p>
                        )}

                        <Button type="submit" fullWidth>
                            Подтвердить код
                        </Button>

                        <p className="verify-reset-code-page__bottom-text">
                            <Link to="/login">Вернуться ко входу</Link>
                        </p>
                    </form>
                </div>
            </Card>
        </div>
    );
};

export default VerifyResetCodePage;