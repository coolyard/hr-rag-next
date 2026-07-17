"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EMBEDDING_CONFIG = void 0;
exports.createEmbeddingConfig = createEmbeddingConfig;
exports.EMBEDDING_CONFIG = 'EMBEDDING_CONFIG';
function createEmbeddingConfig() {
    return {
        model: process.env.EMBEDDING_MODEL ?? 'nomic-embed-text',
        dimensions: 768,
        normalize: true,
        ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? 'http://127.0.0.1:11434',
        timeout: Number(process.env.EMBEDDING_TIMEOUT) || 30000,
        maxRetries: Number(process.env.EMBEDDING_MAX_RETRIES) || 3,
        batchSize: Number(process.env.EMBEDDING_BATCH_SIZE) || 10,
    };
}
//# sourceMappingURL=embed.config.js.map