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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const conversation_store_service_1 = require("./conversation-store.service");
function generateId(prefix) {
    const ts = Date.now();
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${String(ts)}-${rand}`;
}
let ChatService = class ChatService {
    constructor(store) {
        this.store = store;
    }
    async getOrCreateConversation(conversationId, userId) {
        if (conversationId) {
            const existing = await this.store.getConversation(conversationId);
            if (existing) {
                return existing;
            }
        }
        if (conversationId) {
            return this.store.createConversation('', userId ?? 'anonymous', conversationId);
        }
        return this.store.createConversation('', userId ?? 'anonymous');
    }
    async getHistory(conversationId) {
        return this.store.getMessages(conversationId);
    }
    async addUserMessage(convId, content) {
        const message = {
            id: generateId('msg'),
            role: 'user',
            content,
            timestamp: Date.now(),
            status: 'complete',
        };
        await this.store.addMessage(convId, message);
        const conv = await this.store.getConversation(convId);
        if (conv && conv.title.length === 0) {
            await this.store.updateConversationTitle(convId, content.slice(0, 20));
        }
        return message;
    }
    async addAssistantMessage(convId, content, sources, reasoning, retrievalDetail) {
        const message = {
            id: generateId('msg'),
            role: 'assistant',
            content,
            timestamp: Date.now(),
            sources,
            reasoning,
            retrievalDetail,
            status: 'complete',
        };
        await this.store.addMessage(convId, message);
        return message;
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [conversation_store_service_1.ConversationStoreService])
], ChatService);
//# sourceMappingURL=chat.service.js.map