import type { RAGSearchResult } from '@/rag/rag.interface';
import type { SearchResult } from '@/vector/vector.interface';
export declare const HR_KEYWORDS: string[];
export declare class KeywordSearchService {
    private readonly logger;
    private miniSearch;
    private indexedChunks;
    buildIndex(chunks: SearchResult[]): void;
    search(query: string, topK: number): RAGSearchResult[];
    private normalizeScores;
    isReady(): boolean;
}
