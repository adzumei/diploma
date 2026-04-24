import Card from '../../ui/Card/Card';
import './FinalConclusion.css';

interface Props {
    decision: {
        totalScore: number;
        maxScore: number;
        status: string;
        summary: string;
    };
}

const FinalConclusion = ({ decision }: Props) => {
    const normalizedStatus = decision.status.toLowerCase();

    const displayStatus =
        normalizedStatus === 'принять'
            ? 'Принять'
            : normalizedStatus === 'доработать'
                ? 'Доработать'
                : normalizedStatus === 'отклонить'
                    ? 'Отклонить'
                    : decision.status;

    return (
        <Card className="final-conclusion">
            <div className="final-conclusion__top">
                <div>
                    <h2 className="final-conclusion__title">Итоговое заключение</h2>
                    <p className="final-conclusion__summary">{decision.summary}</p>
                </div>

                <div className="final-conclusion__stats">
                    <div className="final-conclusion__score">
                        {decision.totalScore} / {decision.maxScore}
                    </div>
                    <div
                        className={`final-conclusion__status final-conclusion__status--${normalizedStatus}`}
                    >
                        {displayStatus}
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default FinalConclusion;