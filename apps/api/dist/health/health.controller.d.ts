import { type LLMConfig } from "../llm/llm.config";
export declare class HealthController {
    private readonly llmConfig;
    private readonly logger;
    constructor(llmConfig: LLMConfig);
    getHealth(): {
        status: string;
        timestamp: string;
        service: string;
        version: string;
    };
    getOllamaHealth(): Promise<{
        status: string;
        models: string[];
        ollamaVersion: string;
    }>;
}
