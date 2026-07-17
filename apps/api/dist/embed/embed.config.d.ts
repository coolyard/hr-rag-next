import type { InjectionToken } from '@nestjs/common';
export interface EmbeddingConfig {
    readonly model: string;
    readonly dimensions: number;
    readonly normalize: boolean;
    readonly ollamaBaseUrl: string;
    readonly timeout: number;
    readonly maxRetries: number;
    readonly batchSize: number;
}
export declare const EMBEDDING_CONFIG: InjectionToken;
export declare function createEmbeddingConfig(): EmbeddingConfig;
