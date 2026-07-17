"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var VectorStoreService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VectorStoreService = void 0;
const common_1 = require("@nestjs/common");
const VECTOR_DIMENSION = 768;
let VectorStoreService = VectorStoreService_1 = class VectorStoreService {
    constructor() {
        this.logger = new common_1.Logger(VectorStoreService_1.name);
        this.vectors = new Map();
    }
    add(id, embedding, metadata) {
        if (embedding.length !== VECTOR_DIMENSION) {
            throw new Error(`Dimension mismatch: expected ${String(VECTOR_DIMENSION)}, got ${String(embedding.length)}`);
        }
        if (embedding.some((v) => !Number.isFinite(v))) {
            throw new Error('Embedding contains invalid values (NaN or Infinity)');
        }
        this.vectors.set(id, { embedding, metadata });
    }
    search(queryEmbedding, topK) {
        if (this.vectors.size === 0) {
            return [];
        }
        const results = [];
        for (const [id, data] of this.vectors) {
            const similarity = this.cosineSimilarity(queryEmbedding, data.embedding);
            results.push({
                chunkId: id,
                content: data.metadata.content,
                documentName: data.metadata.documentName,
                documentTitle: data.metadata.documentTitle,
                category: data.metadata.category,
                categoryName: data.metadata.categoryName,
                heading: data.metadata.heading,
                similarity,
                metadata: data.metadata,
            });
        }
        results.sort((a, b) => b.similarity - a.similarity);
        return results.slice(0, topK);
    }
    clear() {
        this.vectors.clear();
    }
    count() {
        return this.vectors.size;
    }
    get(id) {
        return this.vectors.get(id) ?? null;
    }
    getAll() {
        const results = [];
        for (const [id, data] of this.vectors) {
            results.push({
                chunkId: id,
                content: data.metadata.content,
                documentName: data.metadata.documentName,
                documentTitle: data.metadata.documentTitle,
                category: data.metadata.category,
                categoryName: data.metadata.categoryName,
                heading: data.metadata.heading,
                similarity: 0,
                metadata: data.metadata,
            });
        }
        return results;
    }
    logIndexSummary() {
        this.logger.log(`[VectorStore] 已建立 ${String(this.vectors.size)} 条 Embedding 索引`);
    }
    cosineSimilarity(a, b) {
        if (a.length !== b.length) {
            throw new Error(`Dimension mismatch: ${String(a.length)} vs ${String(b.length)}`);
        }
        let dotProduct = 0;
        let magA = 0;
        let magB = 0;
        for (let i = 0; i < a.length; i++) {
            dotProduct += a[i] * b[i];
            magA += a[i] * a[i];
            magB += b[i] * b[i];
        }
        const magnitude = Math.sqrt(magA) * Math.sqrt(magB);
        return magnitude === 0 ? 0 : dotProduct / magnitude;
    }
};
exports.VectorStoreService = VectorStoreService;
exports.VectorStoreService = VectorStoreService = VectorStoreService_1 = __decorate([
    (0, common_1.Injectable)()
], VectorStoreService);
//# sourceMappingURL=vector-store.service.js.map