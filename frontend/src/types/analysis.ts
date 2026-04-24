export interface CriterionResult {
    id: number;
    name: string;
    score: number;
    comment: string;
    recommendation: string;
}

export interface ExtractedData {
    goals: string[];
    tasks: string[];
    indicators: string[];
    deadlines: string[];
    executors: string[];
}

export interface AnalysisResult {
    criteria: CriterionResult[];
    totalScore: number;
    finalDecision: string;
}

export interface DocumentInfo {
    id: string;
    fileName: string;
    fileType: string;
    rawText: string;
    createdAt: string;
}

export interface DocumentDetailsResponse {
    document: DocumentInfo;
    extractedData: ExtractedData;
    analysis: AnalysisResult;
}

export interface UploadDocumentResponse {
    message: string;
    documentId: string;
    fileName: string;
    fileType: string;
    extractedData: {
        goalsCount: number;
        tasksCount: number;
        indicatorsCount: number;
        deadlinesCount: number;
        executorsCount: number;
    };
    analysis: {
        totalScore: number;
        finalDecision: string;
    };
}

export interface HistoryDocumentItem {
    id: string;
    fileName: string;
    fileType: string;
    createdAt: string;
    totalScore: number;
    finalDecision: string;
}