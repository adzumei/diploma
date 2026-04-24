import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import Loader from '../../components/ui/Loader/Loader';
import PageTitle from '../../components/ui/PageTitle/PageTitle';
import type { DocumentDetailsResponse } from '../../types/analysis';
import './ReportPage.css';

const ReportPage = () => {
    const { id } = useParams();

    const [reportData, setReportData] = useState<DocumentDetailsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadReport = async () => {
        if (!id) return;

        try {
            setLoading(true);
            setError('');

            const response = await axiosInstance.get<DocumentDetailsResponse>(`/documents/${id}`);
            setReportData(response.data);
        } catch (e) {
            console.error(e);
            setError('Не удалось загрузить отчет');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadReport();
    }, [id]);

    const printReport = () => {
        window.print();
    };

    const getDecisionLabel = (decision: string) => {
        const normalized = decision.toLowerCase();

        if (normalized === 'принять') return 'Принять';
        if (normalized === 'доработать') return 'Доработать';
        if (normalized === 'отклонить') return 'Отклонить';

        return decision;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('ru-RU');
    };

    const renderList = (title: string, items: string[]) => {
        return (
            <div className="report-page__block">
                <h3 className="report-page__block-title">{title}</h3>
                {items.length > 0 ? (
                    <ul className="report-page__list">
                        {items.map((item, index) => (
                            <li key={index} className="report-page__list-item">
                                {item}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="report-page__empty">Не обнаружено</p>
                )}
            </div>
        );
    };

    return (
        <div className="report-page">
            <div className="report-page__actions no-print">
                <Button onClick={printReport}>Печать / Сохранить PDF</Button>
            </div>

            {loading && (
                <Card>
                    <Loader />
                </Card>
            )}

            {error && !loading && (
                <Card>
                    <p className="report-page__error">{error}</p>
                </Card>
            )}

            {reportData && !loading && (
                <div className="report-page__content">
                    <PageTitle
                        title="Отчет по анализу документа"
                        subtitle="Сформированный отчет по результатам автоматического анализа документа."
                    />

                    <Card>
                        <div className="report-page__section">
                            <h2 className="report-page__section-title">Общая информация</h2>
                            <p><strong>Название файла:</strong> {reportData.document.fileName}</p>
                            <p><strong>Тип файла:</strong> {reportData.document.fileType.toUpperCase()}</p>
                            <p><strong>Дата анализа:</strong> {formatDate(reportData.document.createdAt)}</p>
                        </div>
                    </Card>

                    <Card>
                        <div className="report-page__section">
                            <h2 className="report-page__section-title">Извлеченные данные</h2>

                            <div className="report-page__grid">
                                {renderList('Цели', reportData.extractedData.goals)}
                                {renderList('Задачи', reportData.extractedData.tasks)}
                                {renderList('Показатели', reportData.extractedData.indicators)}
                                {renderList('Сроки', reportData.extractedData.deadlines)}
                                {renderList('Исполнители', reportData.extractedData.executors)}
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="report-page__section">
                            <h2 className="report-page__section-title">Оценка по критериям</h2>

                            <div className="report-page__table-wrapper">
                                <table className="report-page__table">
                                    <thead>
                                    <tr>
                                        <th>№</th>
                                        <th>Критерий</th>
                                        <th>Балл</th>
                                        <th>Комментарий</th>
                                        <th>Рекомендация</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {reportData.analysis.criteria.map((criterion) => (
                                        <tr key={criterion.id}>
                                            <td>{criterion.id}</td>
                                            <td>{criterion.name}</td>
                                            <td>{criterion.score}</td>
                                            <td>{criterion.comment}</td>
                                            <td>{criterion.recommendation}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <div className="report-page__section">
                            <h2 className="report-page__section-title">Итоговое заключение</h2>
                            <p className="report-page__total-score">
                                <strong>Общий балл:</strong> {reportData.analysis.totalScore} / 100
                            </p>
                            <p className="report-page__decision">
                                <strong>Решение:</strong> {getDecisionLabel(reportData.analysis.finalDecision)}
                            </p>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default ReportPage;