import Card from '../../ui/Card/Card';
import './ExtractedData.css';
import type { ExtractedData as ExtractedDataType } from '../../../types/analysis';

interface Props {
    extractedData: ExtractedDataType;
}

const ExtractedData = ({ extractedData }: Props) => {
    const sections: { title: string; items: string[] }[] = [
        { title: 'Цели', items: extractedData.goals },
        { title: 'Задачи', items: extractedData.tasks },
        { title: 'Показатели', items: extractedData.indicators },
        { title: 'Сроки', items: extractedData.deadlines },
        { title: 'Исполнители', items: extractedData.executors },
    ];

    return (
        <div className="extracted-data">
            {sections.map((section) => (
                <Card key={section.title}>
                    <h3 className="extracted-data__title">{section.title}</h3>

                    <ul className="extracted-data__list">
                        {section.items.map((item, index) => (
                            <li key={index} className="extracted-data__item">
                                {item}
                            </li>
                        ))}
                    </ul>
                </Card>
            ))}
        </div>
    );
};

export default ExtractedData;