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
exports.ConversationStoreService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const MAX_MESSAGES = 10;
function generateId(prefix) {
    const ts = Date.now();
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${String(ts)}-${rand}`;
}
let ConversationStoreService = class ConversationStoreService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createConversation(title, userId = 'anonymous', convId) {
        const id = convId ?? generateId('conv');
        const now = Date.now();
        await this.prisma.conversation.create({
            data: {
                id,
                title,
                userId,
                createdAt: new Date(now),
                updatedAt: new Date(now),
            },
        });
        return { id, title, messages: [], createdAt: now, updatedAt: now };
    }
    async getConversation(id) {
        const conv = await this.prisma.conversation.findUnique({
            where: { id },
            include: { messages: { orderBy: { timestamp: 'asc' } } },
        });
        if (!conv)
            return null;
        return {
            id: conv.id,
            title: conv.title,
            messages: conv.messages.map((m) => ({
                id: m.id,
                role: m.role,
                content: m.content,
                timestamp: m.timestamp.getTime(),
                sources: m.sources ? JSON.parse(m.sources) : undefined,
                status: m.status,
                error: m.error ?? undefined,
            })),
            createdAt: conv.createdAt.getTime(),
            updatedAt: conv.updatedAt.getTime(),
        };
    }
    async addMessage(convId, message) {
        await this.prisma.message.create({
            data: {
                id: message.id,
                conversationId: convId,
                role: message.role,
                content: message.content,
                reasoning: message.reasoning ?? '',
                sources: message.sources ? JSON.stringify(message.sources) : null,
                retrievalDetail: message.retrievalDetail
                    ? JSON.stringify(message.retrievalDetail)
                    : null,
                status: message.status ?? 'complete',
                error: message.error ?? null,
                timestamp: new Date(message.timestamp),
            },
        });
        await this.prisma.conversation.update({
            where: { id: convId },
            data: { updatedAt: new Date() },
        });
        const msgCount = await this.prisma.message.count({
            where: { conversationId: convId },
        });
        if (msgCount > MAX_MESSAGES) {
            const toDelete = msgCount - MAX_MESSAGES;
            const oldest = await this.prisma.message.findMany({
                where: { conversationId: convId },
                orderBy: { timestamp: 'asc' },
                take: toDelete,
            });
            await this.prisma.message.deleteMany({
                where: { id: { in: oldest.map((m) => m.id) } },
            });
        }
    }
    async getMessages(convId) {
        const msgs = await this.prisma.message.findMany({
            where: { conversationId: convId },
            orderBy: { timestamp: 'asc' },
        });
        return msgs.map((m) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            timestamp: m.timestamp.getTime(),
            sources: m.sources ? JSON.parse(m.sources) : undefined,
            reasoning: m.reasoning ?? undefined,
            retrievalDetail: m.retrievalDetail
                ? JSON.parse(m.retrievalDetail)
                : undefined,
            status: m.status,
            error: m.error ?? undefined,
        }));
    }
    async clearConversation(convId) {
        await this.prisma.message.deleteMany({
            where: { conversationId: convId },
        });
    }
    async findConversationsByUser(userId) {
        const convs = await this.prisma.conversation.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
        });
        return convs.map((c) => ({
            id: c.id,
            title: c.title,
            messages: [],
            createdAt: c.createdAt.getTime(),
            updatedAt: c.updatedAt.getTime(),
        }));
    }
    async updateConversationTitle(id, title) {
        await this.prisma.conversation.update({
            where: { id },
            data: { title, updatedAt: new Date() },
        });
    }
    async deleteConversation(id) {
        await this.prisma.conversation.delete({ where: { id } });
    }
};
exports.ConversationStoreService = ConversationStoreService;
exports.ConversationStoreService = ConversationStoreService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ConversationStoreService);
//# sourceMappingURL=conversation-store.service.js.map