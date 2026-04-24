export interface FeatureItem {
    id: number;
    title: string;
    description: string;
}

export interface RecentAnalysisItem {
    id: number;
    fileName: string;
    date: string;
    status: 'Принять' | 'Доработать' | 'Отклонить';
    totalScore: number;
}