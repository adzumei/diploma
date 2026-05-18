import { Link } from 'react-router-dom';

import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import './PasswordResetSuccessPage.css';

const PasswordResetSuccessPage = () => {
    return (
        <div className="password-reset-success-page">
            <Card className="password-reset-success-page__card">
                <h1 className="password-reset-success-page__title">
                    Пароль успешно изменен
                </h1>

                <p className="password-reset-success-page__description">
                    Теперь вы можете войти в систему с новым паролем.
                </p>

                <Link to="/login" className="password-reset-success-page__link">
                    <Button>Перейти ко входу</Button>
                </Link>
            </Card>
        </div>
    );
};

export default PasswordResetSuccessPage;