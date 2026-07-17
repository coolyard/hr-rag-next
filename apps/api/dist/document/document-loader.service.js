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
var DocumentLoader_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentLoader = exports.DOCUMENTS_DIR = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const common_1 = require("@nestjs/common");
const embed_service_1 = require("../embed/embed.service");
const keyword_search_service_1 = require("../rag/keyword-search.service");
const vector_store_service_1 = require("../vector/vector-store.service");
const CATEGORIES = [
    { id: 'annual_leave', name: '年假', color: '#E3F2FD', keywords: ['年假', '休假'] },
    { id: 'reimbursement', name: '报销', color: '#E8F5E9', keywords: ['报销'] },
    { id: 'promotion', name: '晋升', color: '#FFF3E0', keywords: ['晋升', '升职'] },
    { id: 'attendance', name: '考勤', color: '#F3E5F5', keywords: ['考勤', '打卡'] },
    { id: 'welfare', name: '福利', color: '#FFFDE7', keywords: ['福利', '待遇'] },
];
const CUSTOM_CATEGORY = {
    id: 'custom',
    name: '自定义',
    color: '#F5F5F5',
    keywords: [],
};
exports.DOCUMENTS_DIR = (0, node_path_1.resolve)(__dirname, '../../../../docs/hr-documents');
const MAX_CHUNK_SIZE = 512;
const OVERLAP = 50;
const MIN_CHUNK_SIZE = 20;
const MAX_CHUNKS_PER_DOC = 10;
let DocumentLoader = DocumentLoader_1 = class DocumentLoader {
    constructor(embeddingService, vectorStore, keywordSearch) {
        this.embeddingService = embeddingService;
        this.vectorStore = vectorStore;
        this.keywordSearch = keywordSearch;
        this.logger = new common_1.Logger(DocumentLoader_1.name);
    }
    async onModuleInit() {
        this.logger.log('Starting document indexing...');
        const { chunks, docCount } = this.loadDocuments();
        if (chunks.length === 0) {
            this.logger.warn('No documents found to index');
            return;
        }
        const texts = chunks.map((c) => c.content);
        const embeddings = await this.embeddingService.embedBatch(texts);
        for (let i = 0; i < chunks.length; i++) {
            const meta = this.toDocumentMeta(chunks[i]);
            this.vectorStore.add(chunks[i].id, embeddings[i], meta);
        }
        this.vectorStore.logIndexSummary();
        const allChunks = this.vectorStore.getAll();
        this.keywordSearch.buildIndex(allChunks);
        this.logger.log(`已加载 ${String(docCount)} 个文档，共 ${String(chunks.length)} 个片段，已建立索引`);
    }
    loadDocuments() {
        const docsDir = exports.DOCUMENTS_DIR;
        this.logger.log(`[DocumentLoader] 扫描目录: ${docsDir}`);
        let files;
        try {
            files = (0, node_fs_1.readdirSync)(docsDir).filter((f) => f.endsWith('.md'));
        }
        catch {
            this.logger.warn(`[DocumentLoader] 目录不存在: ${docsDir}`);
            return { chunks: [], docCount: 0 };
        }
        this.logger.log(`[DocumentLoader] 发现 ${String(files.length)} 个 Markdown 文件`);
        const allChunks = [];
        for (const file of files) {
            const safeName = (0, node_path_1.basename)(file);
            const filePath = (0, node_path_1.resolve)(docsDir, safeName);
            let content;
            try {
                content = (0, node_fs_1.readFileSync)(filePath, 'utf-8');
            }
            catch {
                this.logger.warn(`[DocumentLoader] 无法读取文件: ${safeName}`);
                continue;
            }
            if (content.trim().length === 0) {
                this.logger.warn(`[DocumentLoader] 空文件，跳过: ${safeName}`);
                continue;
            }
            const docTitle = this.extractTitle(content, safeName);
            const category = this.detectCategory(safeName);
            const chunkGlobals = {
                documentName: safeName,
                documentTitle: docTitle,
                category: category.id,
                categoryName: category.name,
            };
            const docChunks = this.splitDocument(content, chunkGlobals);
            allChunks.push(...docChunks);
            this.logger.log(`[DocumentLoader] 处理: ${safeName} → 分类: ${category.id}, ${String(docChunks.length)} chunks`);
        }
        const docNames = new Set(allChunks.map((c) => c.documentName));
        this.logger.log(`[DocumentLoader] 总计: ${String(docNames.size)} 个文档, ${String(allChunks.length)} 个片段`);
        return { chunks: allChunks, docCount: docNames.size };
    }
    extractTitle(content, filename) {
        const match = /^#\s+(.+)$/m.exec(content);
        return match ? match[1].trim() : filename.replace(/\.md$/u, '');
    }
    detectCategory(filename) {
        const name = filename.toLowerCase();
        for (const cat of CATEGORIES) {
            if (cat.keywords.some((kw) => name.includes(kw))) {
                return cat;
            }
        }
        return CUSTOM_CATEGORY;
    }
    splitDocument(content, globals) {
        const sections = content.split(/^##\s+/m).filter(Boolean);
        if (sections.length === 0) {
            const flat = this.splitBySize(content.trim(), MAX_CHUNK_SIZE, OVERLAP);
            return flat
                .filter((c) => c.length >= MIN_CHUNK_SIZE)
                .slice(0, MAX_CHUNKS_PER_DOC)
                .map((c, i) => this.buildChunk(c, globals, content.trim().slice(0, 40), i));
        }
        const chunks = [];
        for (const section of sections) {
            if (chunks.length >= MAX_CHUNKS_PER_DOC) {
                break;
            }
            const newlineIndex = section.indexOf('\n');
            const heading = newlineIndex > 0 ? section.slice(0, newlineIndex).trim() : section.trim();
            const body = newlineIndex > 0 ? section.slice(newlineIndex + 1).trim() : '';
            if (body.length <= MAX_CHUNK_SIZE) {
                const combined = `## ${heading}\n${body}`;
                if (combined.length >= MIN_CHUNK_SIZE) {
                    chunks.push(this.buildChunk(combined, globals, heading, chunks.length));
                }
            }
            else {
                const subChunks = this.splitBySize(body, MAX_CHUNK_SIZE, OVERLAP);
                for (let i = 0; i < subChunks.length && chunks.length < MAX_CHUNKS_PER_DOC; i++) {
                    const text = i === 0 ? `## ${heading}\n${subChunks[i]}` : subChunks[i];
                    if (text.length >= MIN_CHUNK_SIZE) {
                        chunks.push(this.buildChunk(text, globals, heading, chunks.length));
                    }
                }
            }
        }
        return chunks;
    }
    splitBySize(text, maxSize, overlap) {
        const result = [];
        let start = 0;
        while (start < text.length) {
            const end = Math.min(start + maxSize, text.length);
            result.push(text.substring(start, end));
            start = end - overlap;
        }
        return result;
    }
    buildChunk(content, globals, heading, index) {
        const id = `${globals.category}-chunk-${String(index)}`;
        return {
            id,
            content: content.trim(),
            documentName: globals.documentName,
            documentTitle: globals.documentTitle,
            category: globals.category,
            categoryName: globals.categoryName,
            heading,
            headingLevel: 2,
            index,
            charCount: content.length,
        };
    }
    toDocumentMeta(chunk) {
        return {
            chunkId: chunk.id,
            content: chunk.content,
            documentName: chunk.documentName,
            documentTitle: chunk.documentTitle,
            category: chunk.category,
            categoryName: chunk.categoryName,
            heading: chunk.heading,
            charCount: chunk.charCount,
        };
    }
};
exports.DocumentLoader = DocumentLoader;
exports.DocumentLoader = DocumentLoader = DocumentLoader_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [embed_service_1.EmbeddingService,
        vector_store_service_1.VectorStoreService,
        keyword_search_service_1.KeywordSearchService])
], DocumentLoader);
//# sourceMappingURL=document-loader.service.js.map