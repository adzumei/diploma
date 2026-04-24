import Card from '../../ui/Card/Card';
import './RecentAnalyses.css';
import type { RecentAnalysisItem } from '../../../types/common';

interface Props {
    items: RecentAnalysisItem[];
}

const RecentAnalyses = ({ items }: Props) => {
    return (
        <Card>
            <div className="recent-analyses">
                <div className="recent-analyses__header">
                    <h2 className="recent-analyses__title">Последние анализы</h2>
                </div>

                <div className="recent-analyses__list">
                    {items.map((item) => (
                        <div key={item.id} className="recent-analyses__item">
                            <div>
                                <p className="recent-analyses__file">{item.fileName}</p>
                                <p className="recent-analyses__date">{item.date}</p>
                            </div>

                            <div className="recent-analyses__meta">
                                <span className="recent-analyses__score">{item.totalScore} / 100</span>
                                <span
                                    className={`recent-analyses__status recent-analyses__status--${item.status.toLowerCase()}`}
                                >
                  {item.status}
                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
    );
};

export default RecentAnalyses;