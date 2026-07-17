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
var AskController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AskController = void 0;
const common_1 = require("@nestjs/common");
const chat_service_1 = require("../chat/chat.service");
const rag_service_1 = require("../rag/rag.service");
const tool_registry_service_1 = require("../tool/tool-registry.service");
const HEARTBEAT_INTERVAL = 15000;
let AskController = AskController_1 = class AskController {
    constructor(ragService, chatService, toolRegistry) {
        this.ragService = ragService;
        this.chatService = chatService;
        this.toolRegistry = toolRegistry;
        this.logger = new common_1.Logger(AskController_1.name);
    }
    async ask(body, req, res) {
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders();
        const heartbeat = setInterval(() => {
            res.write(': heartbeat\n\n');
        }, HEARTBEAT_INTERVAL);
        req.on('close', () => {
            clearInterval(heartbeat);
        });
        try {
            const user = req.user;
            const stream = this.ragService.orchestrate(body.question, body.conversationId, user.sub);
            for await (const chunk of stream) {
                const data = {
                    chunk: chunk.token,
                    done: chunk.done,
                    status: chunk.status,
                    reasoning: chunk.reasoning,
                    followUps: chunk.followUps,
                    sources: chunk.sources,
                    confidenceLevel: chunk.confidenceLevel,
                    hallucinationWarning: chunk.hallucinationWarning,
                    error: chunk.error,
                    toolCallStart: chunk.toolCallStart,
                    toolResult: chunk.toolResult,
                    promptTokens: chunk.promptTokens,
                    completionTokens: chunk.completionTokens,
                    retrievalDetail: chunk.retrievalDetail,
                    conversationId: body.conversationId,
                };
                res.write(`data: ${JSON.stringify(data)}\n\n`);
            }
        }
        catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            this.logger.error(`SSE stream error: ${message}`);
            const data = {
                chunk: '',
                done: true,
                error: '系统错误，请稍后重试',
                conversationId: body.conversationId,
            };
            res.write(`data: ${JSON.stringify(data)}\n\n`);
        }
        finally {
            clearInterval(heartbeat);
            res.end();
        }
    }
    executeTool(body) {
        return this.toolRegistry.executeTool(body.toolName, body.args);
    }
    getHistory(conversationId) {
        const messages = this.chatService.getHistory(conversationId);
        return { conversationId, messages };
    }
    clearHistory(conversationId) {
        this.logger.log(`Clearing history for conversation: ${conversationId}`);
        return { success: true, conversationId };
    }
};
exports.AskController = AskController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, Object]),
    __metadata("design:returntype", Promise)
], AskController.prototype, "ask", null);
__decorate([
    (0, common_1.Post)('tool/execute'),
    (0, common_1.Post)('tool/execute'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AskController.prototype, "executeTool", null);
__decorate([
    (0, common_1.Get)('history/:conversationId'),
    __param(0, (0, common_1.Param)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AskController.prototype, "getHistory", null);
__decorate([
    (0, common_1.Delete)('history/:conversationId'),
    __param(0, (0, common_1.Param)('conversationId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AskController.prototype, "clearHistory", null);
exports.AskController = AskController = AskController_1 = __decorate([
    (0, common_1.Controller)('api/ask'),
    __metadata("design:paramtypes", [rag_service_1.RAGService,
        chat_service_1.ChatService,
        tool_registry_service_1.ToolRegistryService])
], AskController);
//# sourceMappingURL=ask.controller.js.map