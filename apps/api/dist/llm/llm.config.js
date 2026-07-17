"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LLM_CONFIG = void 0;
exports.createLLMConfig = createLLMConfig;
exports.LLM_CONFIG = 'LLM_CONFIG';
function createLLMConfig() {
    return {
        model: process.env.LLM_MODEL ?? 'qwen2.5:7b-instruct',
        temperature: 0.3,
        topP: 0.9,
        topK: 40,
        maxTokens: 1024,
        ollamaBaseUrl: process.env.OLLAMA_BASE_URL ?? 'http://127.0.0.1:11434',
        timeout: Number(process.env.LLM_TIMEOUT) || 60000,
        maxRetries: Number(process.env.LLM_MAX_RETRIES) || 2,
        stream: true,
    };
}
//# sourceMappingURL=llm.config.js.map