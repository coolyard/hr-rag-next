import { PrismaService } from '@/prisma/prisma.service';
import { RAGService } from '@/rag/rag.service';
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
    getRuns(): Promise<any>;
}
