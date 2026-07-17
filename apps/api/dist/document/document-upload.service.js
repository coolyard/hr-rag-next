"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var DocumentUploadService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentUploadService = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const common_1 = require("@nestjs/common");
const document_loader_service_1 = require("./document-loader.service");
const embed_service_1 = require("../embed/embed.service");
const keyword_search_service_1 = require("../rag/keyword-search.service");
const vector_store_service_1 = require("../vector/vector-store.service");
const MAX_FILE_SIZE = 1024 * 1024;
let DocumentUploadService = DocumentUploadService_1 = class DocumentUploadService {
    constructor(documentLoader, embeddingService, vectorStore, keywordSearch) {
        this.documentLoader = documentLoader;
        this.embeddingService = embeddingService;
        this.vectorStore = vectorStore;
        this.keywordSearch = keywordSearch;
        this.logger = new common_1.Logger(DocumentUploadService_1.name);
    }
    saveFile(file) {
        const safeName = (0, node_path_1.basename)(file.originalname);
        const ext = (0, node_path_1.extname)(safeName).toLowerCase();
        if (ext !== '.md') {
            throw new common_1.BadRequestException('仅支持 .md 格式的文件');
        }
        if (file.size > MAX_FILE_SIZE) {
            throw new common_1.BadRequestException('文件大小不能超过 1MB');
        }
        const destPath = (0, node_path_1.resolve)(document_loader_service_1.DOCUMENTS_DIR, safeName);
        (0, node_fs_1.writeFileSync)(destPath, file.buffer);
        this.logger.log(`[DocumentUpload] 保存文件: ${safeName} (${String(file.size)} bytes)`);
        return safeName;
    }
    async rebuildIndex() {
        this.logger.log('[DocumentUpload] 开始重建索引...');
        this.vectorStore.clear();
        const { chunks, docCount } = this.documentLoader.loadDocuments();
        if (chunks.length === 0) {
            this.logger.warn('[DocumentUpload] 无文档可索引');
            return { chunks: 0, docs: 0 };
        }
        const texts = chunks.map((c) => c.content);
        const embeddings = await this.embeddingService.embedBatch(texts);
        for (let i = 0; i < chunks.length; i++) {
            const meta = {
                chunkId: chunks[i].id,
                content: chunks[i].content,
                documentName: chunks[i].documentName,
                documentTitle: chunks[i].documentTitle,
                category: chunks[i].category,
                categoryName: chunks[i].categoryName,
                heading: chunks[i].heading,
                charCount: chunks[i].charCount,
            };
            this.vectorStore.add(chunks[i].id, embeddings[i], meta);
        }
        this.vectorStore.logIndexSummary();
        const allChunks = this.vectorStore.getAll();
        this.keywordSearch.buildIndex(allChunks);
        this.logger.log(`[DocumentUpload] 索引重建完成: ${String(docCount)} 个文档, ${String(chunks.length)} 个片段`);
        return { chunks: chunks.length, docs: docCount };
    }
    getFileInfo(filename) {
        const safeName = (0, node_path_1.basename)(filename);
        const filePath = (0, node_path_1.resolve)(document_loader_service_1.DOCUMENTS_DIR, safeName);
        const stats = (0, node_fs_1.statSync)(filePath);
        return {
            size: stats.size,
            createdAt: stats.birthtime.toISOString(),
            updatedAt: stats.mtime.toISOString(),
        };
    }
};
exports.DocumentUploadService = DocumentUploadService;
exports.DocumentUploadService = DocumentUploadService = DocumentUploadService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [document_loader_service_1.DocumentLoader,
        embed_service_1.EmbeddingService,
        vector_store_service_1.VectorStoreService,
        keyword_search_service_1.KeywordSearchService])
], DocumentUploadService);
//# sourceMappingURL=document-upload.service.js.map