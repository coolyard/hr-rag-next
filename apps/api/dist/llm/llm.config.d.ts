import type { InjectionToken } from '@nestjs/common';
export interface LLMConfig {
    readonly model: string;
    readonly temperature: number;
    readonly topP: number;
    readonly topK: number;
    readonly maxTokens: number;
    readonly ollamaBaseUrl: string;
    readonly timeout: number;
    readonly maxRetries: number;
    readonly stream: boolean;
}
export declare const LLM_CONFIG: InjectionToken;
export declare function createLLMConfig(): LLMConfig;
