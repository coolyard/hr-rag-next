import { VectorStoreService } from "../vector/vector-store.service";
import type { MulterFile } from './document-upload.service';
import { DocumentUploadService } from './document-upload.service';
interface DocumentItem {
    id: string;
    filename: string;
    title: string;
    category: string;
    categoryName: string;
    updatedAt: string;
}
export declare class DocumentController {
    private readonly vectorStore;
    private readonly uploadService;
    constructor(vectorStore: VectorStoreService, uploadService: DocumentUploadService);
    list(): {
        documents: DocumentItem[];
        total: number;
    };
    get(id: string): {
        id: string;
        filename: string;
        title: string;
        content: string;
    };
    upload(file: MulterFile): Promise<{
        success: boolean;
        filename: string;
        indexResult: {
            chunks: number;
            docs: number;
        };
    }>;
}
export {};
