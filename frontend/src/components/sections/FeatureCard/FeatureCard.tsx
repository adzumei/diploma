import Card from '../../ui/Card/Card';
import './FeatureCard.css';
import type { FeatureItem } from '../../../types/common';

interface Props {
    feature: FeatureItem;
}

const FeatureCard = ({ feature }: Props) => {
    return (
        <Card className="feature-card">
            <h3 className="feature-card__title">{feature.title}</h3>
            <p className="feature-card__description">{feature.description}</p>
        </Card>
    );
};

export default FeatureCard;