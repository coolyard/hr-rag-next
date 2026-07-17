import { type EmbeddingConfig } from '@/embed/embed.config';
import type { IEmbeddingService } from '@/embed/embed.interface';
export declare class EmbeddingService implements IEmbeddingService {
    private readonly config;
    private readonly logger;
    constructor(config: EmbeddingConfig);
    embed(text: string): Promise<number[]>;
    embedBatch(texts: string[]): Promise<number[][]>;
    healthCheck(): Promise<{
        available: boolean;
        model: string;
    }>;
    private preprocessText;
    private callEmbeddingApi;
}
