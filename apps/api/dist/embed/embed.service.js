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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var EmbeddingService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbeddingService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const embed_config_1 = require("./embed.config");
const MARKDOWN_SYMBOLS_PATTERN = /[#*`[\]()]/g;
let EmbeddingService = EmbeddingService_1 = class EmbeddingService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(EmbeddingService_1.name);
    }
    async embed(text) {
        const cleaned = this.preprocessText(text);
        if (cleaned.length === 0) {
            return new Array(this.config.dimensions).fill(0);
        }
        return this.callEmbeddingApi(cleaned);
    }
    async embedBatch(texts) {
        const results = [];
        const totalBatches = Math.ceil(texts.length / this.config.batchSize);
        for (let i = 0; i < texts.length; i += this.config.batchSize) {
            const batchNumber = Math.floor(i / this.config.batchSize) + 1;
            const batch = texts.slice(i, i + this.config.batchSize);
            this.logger.log(`[Embedding] Processing batch ${String(batchNumber)}/${String(totalBatches)} (${String(Math.round((batchNumber / totalBatches) * 100))}%)...`);
            const batchResults = await Promise.all(batch.map((t) => this.embed(t)));
            results.push(...batchResults);
        }
        this.logger.log(`[Embedding] Completed ${String(results.length)}/${String(texts.length)} embeddings generated`);
        return results;
    }
    async healthCheck() {
        try {
            const result = await this.embed('health check');
            return { available: result.length === this.config.dimensions, model: this.config.model };
        }
        catch {
            return { available: false, model: this.config.model };
        }
    }
    preprocessText(text) {
        return text.trim().replace(/\s+/g, ' ').replace(MARKDOWN_SYMBOLS_PATTERN, '').slice(0, 4000);
    }
    async callEmbeddingApi(input) {
        const url = `${this.config.ollamaBaseUrl}/api/embeddings`;
        const body = { model: this.config.model, prompt: input };
        let lastError;
        for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
            try {
                const response = await axios_1.default.post(url, body, {
                    timeout: this.config.timeout,
                    headers: { 'Content-Type': 'application/json' },
                });
                const embedding = response.data.embedding;
                if (embedding.length !== this.config.dimensions) {
                    throw new Error(`Dimension mismatch: expected ${String(this.config.dimensions)}, got ${String(embedding.length)}`);
                }
                return embedding;
            }
            catch (error) {
                lastError = error;
                if (attempt < this.config.maxRetries) {
                    const delay = Math.pow(2, attempt) * 1000;
                    this.logger.warn(`Embedding API attempt ${String(attempt + 1)} failed, retrying in ${String(delay)}ms`);
                    await new Promise((resolve) => setTimeout(resolve, delay));
                }
            }
        }
        throw lastError;
    }
};
exports.EmbeddingService = EmbeddingService;
exports.EmbeddingService = EmbeddingService = EmbeddingService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(embed_config_1.EMBEDDING_CONFIG)),
    __metadata("design:paramtypes", [Object])
], EmbeddingService);
//# sourceMappingURL=embed.service.js.map