import { EvalService } from './eval.service';
export declare class EvalController {
    private readonly evalService;
    constructor(evalService: EvalService);
    getRuns(): Promise<any>;
    getStatus(): Promise<{
        status: string;
        completedCount?: undefined;
        totalQuestions?: undefined;
    } | {
        status: any;
        completedCount: number;
        totalQuestions: number;
    }>;
    runEval(): Promise<{
        runId: string;
    }>;
}
