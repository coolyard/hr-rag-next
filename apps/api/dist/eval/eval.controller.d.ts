import { EvalService } from './eval.service';
export declare class EvalController {
    private readonly evalService;
    constructor(evalService: EvalService);
    getRuns(): Promise<({
        results: {
            id: string;
            timestamp: Date;
            sources: string | null;
            category: string;
            accuracy: number | null;
            completeness: number | null;
            relevance: number | null;
            question: string;
            answer: string;
            rejected: boolean;
            runId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        status: string;
        model: string;
        totalQuestions: number;
        completedCount: number;
        averageAccuracy: number;
        averageCompleteness: number;
        averageRelevance: number;
        rejectionRate: number;
        totalSources: number;
    })[]>;
    getStatus(): Promise<{
        status: string;
        completedCount?: undefined;
        totalQuestions?: undefined;
    } | {
        status: string;
        completedCount: number;
        totalQuestions: number;
    }>;
    runEval(): Promise<{
        runId: string;
    }>;
}
