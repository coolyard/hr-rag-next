import { PrismaService } from "../prisma/prisma.service";
import { RAGService } from "../rag/rag.service";
import { EvalJudgeService } from './eval-judge.service';
import type { TestQuestion } from './eval.interface';
export declare class EvalService {
    private readonly ragService;
    private readonly judgeService;
    private readonly prisma;
    private readonly logger;
    constructor(ragService: RAGService, judgeService: EvalJudgeService, prisma: PrismaService);
    loadQuestions(): TestQuestion[];
    createRun(judgeModel?: string): Promise<string>;
    processRun(runId: string): Promise<void>;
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
}
