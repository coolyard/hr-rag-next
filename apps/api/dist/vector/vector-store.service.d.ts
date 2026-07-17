import type { DocumentMeta, IVectorStore, SearchResult } from '@/vector/vector.interface';
export declare class VectorStoreService implements IVectorStore {
    private readonly logger;
    private readonly vectors;
    add(id: string, embedding: number[], metadata: DocumentMeta): void;
    search(queryEmbedding: number[], topK: number): SearchResult[];
    clear(): void;
    count(): number;
    get(id: string): {
        embedding: number[];
        metadata: DocumentMeta;
    } | null;
    getAll(): SearchResult[];
    logIndexSummary(): void;
    private cosineSimilarity;
}
