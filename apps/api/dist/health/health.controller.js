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
var HealthController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = __importDefault(require("axios"));
const public_decorator_1 = require("../auth/public.decorator");
const llm_config_1 = require("../llm/llm.config");
let HealthController = HealthController_1 = class HealthController {
    constructor(llmConfig) {
        this.llmConfig = llmConfig;
        this.logger = new common_1.Logger(HealthController_1.name);
    }
    getHealth() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            service: 'hr-rag-assistant-api',
            version: '0.1.0',
        };
    }
    async getOllamaHealth() {
        try {
            const [tagsResponse, versionResponse] = await Promise.all([
                axios_1.default.get(`${this.llmConfig.ollamaBaseUrl}/api/tags`, {
                    timeout: 5000,
                }),
                axios_1.default.get(`${this.llmConfig.ollamaBaseUrl}/api/version`, {
                    timeout: 5000,
                }),
            ]);
            const models = tagsResponse.data.models.map((m) => m.name);
            const ollamaVersion = versionResponse.data.version;
            return { status: 'ok', models, ollamaVersion };
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.warn(`Ollama health check failed: ${message}`);
            throw new common_1.HttpException({ status: 'error', message: 'Ollama 服务未连接' }, common_1.HttpStatus.SERVICE_UNAVAILABLE);
        }
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], HealthController.prototype, "getHealth", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Get)('ollama'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getOllamaHealth", null);
exports.HealthController = HealthController = HealthController_1 = __decorate([
    (0, common_1.Controller)('api/health'),
    __param(0, (0, common_1.Inject)(llm_config_1.LLM_CONFIG)),
    __metadata("design:paramtypes", [Object])
], HealthController);
//# sourceMappingURL=health.controller.js.map