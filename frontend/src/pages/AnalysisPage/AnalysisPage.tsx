import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import Button from '../../components/ui/Button/Button';
import Card from '../../components/ui/Card/Card';
import Loader from '../../components/ui/Loader/Loader';
import PageTitle from '../../components/ui/PageTitle/PageTitle';
import ExtractedData from '../../components/sections/ExtractedData/ExtractedData';
import CriteriaTable from '../../components/sections/CriteriaTable/CriteriaTable';
import FinalConclusion from '../../components/sections/FinalConclusion/FinalConclusion';
import type {
    DocumentDetailsResponse,
    UploadDocumentResponse,
} from '../../types/analysis';
import './AnalysisPage.css';

const AnalysisPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<DocumentDetailsResponse | null>(null);
    const [statusText, setStatusText] = useState('Не запущен');
    const [error, setError] = useState('');
    const [currentDocumentId, setCurrentDocumentId] = useState<string>('');

    const loadDocumentById = async (documentId: string) => {
        try {
            setIsAnalyzing(true);
            setError('');
            setStatusText('Загрузка сохраненного анализа...');

            const response = await axiosInstance.get<DocumentDetailsResponse>(
                `/documents/${documentId}`
            );

            setAnalysisResult(response.data);
            setCurrentDocumentId(documentId);
            setStatusText('Анализ загружен');
        } catch (e) {
            console.error(e);
            setError('Не удалось загрузить сохраненный анализ');
            setStatusText('Ошибка загрузки');
        } finally {
            setIsAnalyzing(false);
        }
    };

    useEffect(() => {
        if (id) {
            void loadDocumentById(id);
        }
    }, [id]);

    const changeFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;

        if (files && files[0]) {
            setSelectedFile(files[0]);
            setAnalysisResult(null);
            setError('');
            setStatusText('Файл выбран');
        }
    };

    const startAnalysis = async () => {
        if (!selectedFile) {
            return;
        }

        try {
            setIsAnalyzing(true);
            setError('');
            setStatusText('Загрузка и анализ документа...');

            const formData = new FormData();
            formData.append('file', selectedFile);

            const uploadResponse = await axiosInstance.post<UploadDocumentResponse>(
                '/documents/upload',
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            const documentId = uploadResponse.data.documentId;

            setCurrentDocumentId(documentId);
            setStatusText('Получение результатов анализа...');

            const documentResponse = await axiosInstance.get<DocumentDetailsResponse>(
                `/documents/${documentId}`
            );

            setAnalysisResult(documentResponse.data);
            setStatusText('Анализ завершен');
        } catch (e) {
            console.error(e);
            setError('Не удалось выполнить анализ документа');
            setStatusText('Ошибка анализа');
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="analysis-page">
            <PageTitle
                title="Анализ документа"
                subtitle="Загрузите документ в формате PDF или DOCX, чтобы получить извлеченные данные, оценку по критериям и итоговое заключение."
            />

            <Card>
                <div className="analysis-page__upload">
                    <div className="analysis-page__upload-info">
                        <h2 className="analysis-page__section-title">Загрузка документа</h2>
                        <p className="analysis-page__text">
                            Поддерживаемые форматы: PDF, DOCX.
                        </p>
                    </div>

                    <div className="analysis-page__upload-controls">
                        <label className="analysis-page__file-label" htmlFor="documentFile">
                            Выбрать файл
                        </label>

                        <input
                            id="documentFile"
                            type="file"
                            accept=".pdf,.docx"
                            onChange={changeFile}
                            className="analysis-page__file-input"
                        />

                        <p className="analysis-page__file-name">
                            {selectedFile ? `Выбран файл: ${selectedFile.name}` : 'Файл еще не выбран'}
                        </p>

                        <Button onClick={startAnalysis} disabled={!selectedFile || isAnalyzing}>
                            Запустить анализ
                        </Button>

                        {error && <p className="analysis-page__error">{error}</p>}
                    </div>
                </div>
            </Card>

            <Card>
                <div className="analysis-page__status">
                    <h2 className="analysis-page__section-title">Статус анализа</h2>
                    <div className="analysis-page__status-badge">{statusText}</div>
                </div>
            </Card>

            {isAnalyzing && (
                <Card>
                    <Loader />
                </Card>
            )}

            {analysisResult && !isAnalyzing && (
                <>
                    <div className="analysis-page__top-actions">
                        <Button
                            variant="secondary"
                            onClick={() => navigate(`/report/${currentDocumentId}`)}
                        >
                            Открыть отчет
                        </Button>
                    </div>

                    <section className="analysis-page__content-section">
                        <h2 className="analysis-page__section-title">Извлеченные данные</h2>
                        <ExtractedData extractedData={analysisResult.extractedData} />
                    </section>

                    <section className="analysis-page__content-section">
                        <h2 className="analysis-page__section-title">Оценка по 10 критериям</h2>
                        <CriteriaTable criteria={analysisResult.analysis.criteria} />
                    </section>

                    <section className="analysis-page__content-section">
                        <FinalConclusion
                            decision={{
                                totalScore: analysisResult.analysis.totalScore,
                                maxScore: 100,
                                status: analysisResult.analysis.finalDecision,
                                summary: `По результатам автоматического анализа документ получил итоговое решение: ${analysisResult.analysis.finalDecision}.`,
                            }}
                        />
                    </section>
                </>
            )}
        </div>
    );
};

export default AnalysisPage;