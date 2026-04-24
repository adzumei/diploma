import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button/Button';
import PageTitle from '../../components/ui/PageTitle/PageTitle';
import FeatureCard from '../../components/sections/FeatureCard/FeatureCard';
import { mockFeatures } from '../../data/mockFeatures';
import './HomePage.css';

const HomePage = () => {
    const navigate = useNavigate();

    return (
        <div className="home-page">
            <section className="home-page__hero">
                <PageTitle
                    title="Начните анализ документа"
                    subtitle="Загрузите документ, запустите анализ и получите извлеченные данные, оценку по критериям и итоговое заключение в одном месте."
                />

                <div className="home-page__actions">
                    <Button onClick={() => navigate('/analysis')}>Начать анализ</Button>
                </div>
            </section>

            <section className="home-page__section">
                <h2 className="home-page__section-title">Возможности системы</h2>

                <div className="home-page__features">
                    {mockFeatures.map((feature) => (
                        <FeatureCard key={feature.id} feature={feature} />
                    ))}
                </div>
            </section>
        </div>
    );
};

export default HomePage;