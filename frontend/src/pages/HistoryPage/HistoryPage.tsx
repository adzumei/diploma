import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import axiosInstance from '../../api/axiosInstance';
import Card from '../../components/ui/Card/Card';
import Loader from '../../components/ui/Loader/Loader';
import PageTitle from '../../components/ui/PageTitle/PageTitle';
import Button from '../../components/ui/Button/Button';
import type { HistoryDocumentItem } from '../../types/analysis';
import './HistoryPage.css';

const HistoryPage = () => {
    const navigate = useNavigate();

    const [documents, setDocuments] = useState<HistoryDocumentItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState('');

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await axiosInstance.get<HistoryDocumentItem[]>(
                '/documents/with-analysis/list'
            );

            setDocuments(response.data);
        } catch (e) {
            console.error(e);
            setError('Не удалось загрузить историю анализов');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void fetchDocuments();
    }, []);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);

        return date.toLocaleString('ru-RU');
    };

    const getDecisionLabel = (decision: string) => {
        const normalized = decision.toLowerCase();

        if (normalized === 'принять') return 'Принять';
        if (normalized === 'доработать') return 'Доработать';
        if (normalized === 'отклонить') return 'Отклонить';

        return decision || '—';
    };

    const deleteDocument = async (documentId: string) => {
        const confirmed = window.confirm(
            'Вы уверены, что хотите удалить этот документ? Это действие нельзя отменить.'
        );

        if (!confirmed) {
            return;
        }

        try {
            setDeletingId(documentId);
            setError('');

            await axiosInstance.delete(`/documents/${documentId}`);

            setDocuments((prevState) =>
                prevState.filter((document) => document.id !== documentId)
            );
        } catch (e: unknown) {
            console.error(e);

            if (axios.isAxiosError(e)) {
                const status = e.response?.status;

                if (status === 404) {
                    setError('Документ не найден или уже был удален');
                } else {
                    setError('Не удалось удалить документ');
                }
            } else {
                setError('Неизвестная ошибка при удалении');
            }
        } finally {
            setDeletingId('');
        }
    };

    return (
        <div className="history-page">
            <PageTitle
                title="История анализов"
                subtitle="Здесь отображаются все загруженные документы и результаты их анализа."
            />

            {loading && (
                <Card>
                    <Loader />
                </Card>
            )}

            {error && !loading && (
                <Card>
                    <p className="history-page__error">{error}</p>
                </Card>
            )}

            {!loading && !error && documents.length === 0 && (
                <Card>
                    <p className="history-page__empty">
                        Пока нет загруженных документов для отображения.
                    </p>
                </Card>
            )}

            {!loading && !error && documents.length > 0 && (
                <div className="history-page__list">
                    {documents.map((document) => (
                        <Card key={document.id}>
                            <div className="history-page__item">
                                <div className="history-page__info">
                                    <h3 className="history-page__file-name">{document.fileName}</h3>
                                    <p className="history-page__meta">
                                        Тип файла: {document.fileType.toUpperCase()}
                                    </p>
                                    <p className="history-page__meta">
                                        Дата загрузки: {formatDate(document.createdAt)}
                                    </p>
                                </div>

                                <div className="history-page__result">
                                    <p className="history-page__score">
                                        Общий балл: <strong>{document.totalScore}</strong>
                                    </p>
                                    <p
                                        className={`history-page__decision history-page__decision--${document.finalDecision.toLowerCase()}`}
                                    >
                                        {getDecisionLabel(document.finalDecision)}
                                    </p>

                                    <div className="history-page__actions">
                                        <Button onClick={() => navigate(`/analysis/${document.id}`)}>
                                            Открыть
                                        </Button>

                                        <Button
                                            variant="secondary"
                                            onClick={() => deleteDocument(document.id)}
                                            disabled={deletingId === document.id}
                                        >
                                            {deletingId === document.id ? 'Удаление...' : 'Удалить'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

export default HistoryPage;