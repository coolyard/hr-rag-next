import { OnModuleInit } from '@nestjs/common';
import { EmbeddingService } from "../embed/embed.service";
import { KeywordSearchService } from "../rag/keyword-search.service";
import { VectorStoreService } from "../vector/vector-store.service";
interface DocumentChunk {
    id: string;
    content: string;
    documentName: string;
    documentTitle: string;
    category: string;
    categoryName: string;
    heading: string;
    headingLevel: number;
    index: number;
    charCount: number;
}
export declare const DOCUMENTS_DIR: string;
export declare class DocumentLoader implements OnModuleInit {
    private readonly embeddingService;
    private readonly vectorStore;
    private readonly keywordSearch;
    private readonly logger;
    constructor(embeddingService: EmbeddingService, vectorStore: VectorStoreService, keywordSearch: KeywordSearchService);
    onModuleInit(): Promise<void>;
    loadDocuments(): {
        chunks: DocumentChunk[];
        docCount: number;
    };
    private extractTitle;
    private detectCategory;
    private splitDocument;
    private splitBySize;
    private buildChunk;
    private toDocumentMeta;
}
export {};
