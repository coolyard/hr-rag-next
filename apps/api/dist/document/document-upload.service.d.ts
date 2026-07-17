import { DocumentLoader } from '@/document/document-loader.service';
import { EmbeddingService } from '@/embed/embed.service';
import { KeywordSearchService } from '@/rag/keyword-search.service';
import { VectorStoreService } from '@/vector/vector-store.service';
export interface MulterFile {
    originalname: string;
    size: number;
    buffer: Buffer;
}
export declare class DocumentUploadService {
    private readonly documentLoader;
    private readonly embeddingService;
    private readonly vectorStore;
    private readonly keywordSearch;
    private readonly logger;
    constructor(documentLoader: DocumentLoader, embeddingService: EmbeddingService, vectorStore: VectorStoreService, keywordSearch: KeywordSearchService);
    saveFile(file: MulterFile): string;
    rebuildIndex(): Promise<{
        chunks: number;
        docs: number;
    }>;
    getFileInfo(filename: string): {
        size: number;
        createdAt: string;
        updatedAt: string;
    };
}
