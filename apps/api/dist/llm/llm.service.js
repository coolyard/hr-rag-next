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
var LLMService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LLMService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const llm_config_1 = require("./llm.config");
let LLMService = LLMService_1 = class LLMService {
    constructor(config) {
        this.config = config;
        this.logger = new common_1.Logger(LLMService_1.name);
    }
    async *generate(prompt) {
        const url = `${this.config.ollamaBaseUrl}/api/generate`;
        const body = JSON.stringify({
            model: this.config.model,
            prompt,
            stream: true,
            options: {
                temperature: this.config.temperature,
                top_p: this.config.topP,
                top_k: this.config.topK,
                num_predict: this.config.maxTokens,
            },
        });
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body,
                signal: AbortSignal.timeout(this.config.timeout),
            });
            if (!response.ok || !response.body) {
                throw new Error(`Ollama responded with status ${String(response.status)}`);
            }
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';
            for (;;) {
                const { done, value } = await reader.read();
                if (done) {
                    break;
                }
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';
                for (const line of lines) {
                    const trimmed = line.trim();
                    if (trimmed.length === 0) {
                        continue;
                    }
                    const parsed = JSON.parse(trimmed);
                    if (parsed.response) {
                        yield parsed.response;
                    }
                    if (parsed.done) {
                        return;
                    }
                }
            }
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.error(`LLM generate failed: ${message}`);
            throw error;
        }
    }
    async healthCheck() {
        try {
            const url = `${this.config.ollamaBaseUrl}/api/tags`;
            await axios_1.default.get(url, { timeout: 5000 });
            return { available: true, model: this.config.model };
        }
        catch {
            return { available: false, model: this.config.model };
        }
    }
};
exports.LLMService = LLMService;
exports.LLMService = LLMService = LLMService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)(llm_config_1.LLM_CONFIG)),
    __metadata("design:paramtypes", [Object])
], LLMService);
//# sourceMappingURL=llm.service.js.map