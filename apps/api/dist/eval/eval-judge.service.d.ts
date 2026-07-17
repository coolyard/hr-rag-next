import { LLMService } from "../llm/llm.service";
export interface JudgeScores {
    accuracy: number;
    completeness: number;
    relevance: number;
}
export declare class EvalJudgeService {
    private readonly llmService;
    private readonly logger;
    constructor(llmService: LLMService);
    score(question: string, answer: string): Promise<JudgeScores>;
    private clamp;
}
