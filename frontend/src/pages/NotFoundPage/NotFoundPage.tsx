import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import './NotFoundPage.css';

const NotFoundPage = () => {
    return (
        <div className="not-found-page">
            <Card className="not-found-page__card">
                <p className="not-found-page__code">404</p>
                <h1 className="not-found-page__title">Страница не найдена</h1>
                <p className="not-found-page__text">
                    Похоже, вы перешли по неверному адресу. Вернитесь на главную страницу системы.
                </p>

                <Link to="/" className="not-found-page__link">
                    <Button>Перейти на главную</Button>
                </Link>
            </Card>
        </div>
    );
};

export default NotFoundPage;