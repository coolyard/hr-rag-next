import { type LLMConfig } from '@/llm/llm.config';
import type { ILLMService } from '@/llm/llm.interface';
export declare class LLMService implements ILLMService {
    private readonly config;
    private readonly logger;
    constructor(config: LLMConfig);
    generate(prompt: string): AsyncIterable<string>;
    healthCheck(): Promise<{
        available: boolean;
        model: string;
    }>;
}
