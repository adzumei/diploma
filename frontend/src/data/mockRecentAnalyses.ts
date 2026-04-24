import type { RecentAnalysisItem } from '../types/common';

export const mockRecentAnalyses: RecentAnalysisItem[] = [
    {
        id: 1,
        fileName: 'development-program-2026.pdf',
        date: '20.03.2026',
        status: 'Доработать',
        totalScore: 82,
    },
    {
        id: 2,
        fileName: 'regional-plan.docx',
        date: '19.03.2026',
        status: 'Принять',
        totalScore: 91,
    },
    {
        id: 3,
        fileName: 'strategy-draft.pdf',
        date: '18.03.2026',
        status: 'Отклонить',
        totalScore: 54,
    },
];