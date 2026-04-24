import { NavLink, useNavigate } from 'react-router-dom';
import './Header.css';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../ui/Button/Button';

const Header = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="header">
            <div className="header__container">
                <NavLink to="/" className="header__logo">
                    <img
                        src="https://mineconom.gov.kg/img/logo.png"
                        alt="Логотип"
                        className="header__logo-image"
                    />
                </NavLink>

                <nav className="header__nav">
                    {isAuthenticated && (
                        <>
                            <NavLink
                                to="/"
                                className={({ isActive }) =>
                                    isActive ? 'header__link header__link--active' : 'header__link'
                                }
                            >
                                Главная
                            </NavLink>

                            <NavLink
                                to="/analysis"
                                className={({ isActive }) =>
                                    isActive ? 'header__link header__link--active' : 'header__link'
                                }
                            >
                                Анализ
                            </NavLink>

                            <NavLink
                                to="/history"
                                className={({ isActive }) =>
                                    isActive ? 'header__link header__link--active' : 'header__link'
                                }
                            >
                                История
                            </NavLink>

                            <div className="header__user-block">
                                <span className="header__user-name">{user?.fullName}</span>
                                <Button variant="secondary" onClick={handleLogout}>
                                    Выйти
                                </Button>
                            </div>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;