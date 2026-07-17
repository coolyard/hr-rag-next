"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const chat_service_1 = require("./chat.service");
const conversation_store_service_1 = require("./conversation-store.service");
const prisma_service_1 = require("../prisma/prisma.service");
describe('ChatService', () => {
    let service;
    const convStore = new Map();
    const msgStore = [];
    beforeEach(async () => {
        convStore.clear();
        msgStore.length = 0;
        const mockPrismaService = {
            conversation: {
                create: jest
                    .fn()
                    .mockImplementation((args) => {
                    const now = new Date();
                    const conv = {
                        id: args.data.id,
                        title: args.data.title,
                        createdAt: now,
                        updatedAt: now,
                        userId: args.data.userId,
                    };
                    convStore.set(conv.id, conv);
                    return Promise.resolve(conv);
                }),
                findUnique: jest.fn().mockImplementation((args) => {
                    const conv = convStore.get(args.where.id);
                    return Promise.resolve(conv ? { ...conv, messages: [] } : null);
                }),
                findMany: jest.fn().mockResolvedValue([]),
                update: jest
                    .fn()
                    .mockImplementation((args) => {
                    const conv = convStore.get(args.where.id);
                    if (conv && args.data.title) {
                        conv.title = args.data.title;
                        conv.updatedAt = args.data.updatedAt ?? new Date();
                    }
                    return Promise.resolve(conv ?? {});
                }),
                delete: jest.fn().mockResolvedValue({}),
            },
            message: {
                create: jest
                    .fn()
                    .mockImplementation((args) => {
                    msgStore.push(args.data);
                    return Promise.resolve({});
                }),
                findMany: jest.fn().mockImplementation(() => Promise.resolve(msgStore.map((m) => ({
                    id: m.id,
                    conversationId: m.conversationId,
                    role: m.role,
                    content: m.content,
                    timestamp: new Date(),
                    sources: null,
                    status: 'complete',
                    error: null,
                })))),
                deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
                count: jest.fn().mockImplementation(() => Promise.resolve(msgStore.length)),
            },
            $connect: jest.fn().mockResolvedValue(undefined),
            $disconnect: jest.fn().mockResolvedValue(undefined),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                chat_service_1.ChatService,
                conversation_store_service_1.ConversationStoreService,
                { provide: prisma_service_1.PrismaService, useValue: mockPrismaService },
            ],
        }).compile();
        service = module.get(chat_service_1.ChatService);
    });
    it('getOrCreateConversation 应返回同一个 conversation', async () => {
        const conv1 = await service.getOrCreateConversation('test-conv');
        const conv2 = await service.getOrCreateConversation(conv1.id);
        expect(conv1.id).toBe(conv2.id);
    });
    it('getOrCreateConversation 无 ID 时应创建新会话', async () => {
        const conv = await service.getOrCreateConversation();
        expect(conv).toBeDefined();
        expect(conv.id).toBeDefined();
    });
    it('addUserMessage 应添加用户消息', async () => {
        const conv = await service.getOrCreateConversation('test-conv');
        await service.addUserMessage(conv.id, '年假怎么请');
        const history = await service.getHistory(conv.id);
        expect(history).toHaveLength(1);
        expect(history[0].role).toBe('user');
        expect(history[0].content).toBe('年假怎么请');
    });
    it('addUserMessage 应设置 conversation 标题', async () => {
        const conv = await service.getOrCreateConversation('test-conv');
        await service.addUserMessage(conv.id, '年假怎么请');
        const refreshedConv = await service.getOrCreateConversation(conv.id);
        expect(refreshedConv.title).toBe('年假怎么请');
    });
    it('addAssistantMessage 应添加助手消息', async () => {
        const conv = await service.getOrCreateConversation('test-conv');
        await service.addUserMessage(conv.id, '年假怎么请');
        await service.addAssistantMessage(conv.id, '根据年假制度...', []);
        const history = await service.getHistory(conv.id);
        expect(history).toHaveLength(2);
        expect(history[1].role).toBe('assistant');
        expect(history[1].content).toBe('根据年假制度...');
    });
    it('getHistory 对不存在的会话应返回空数组', async () => {
        const history = await service.getHistory('nonexist');
        expect(history).toEqual([]);
    });
});
//# sourceMappingURL=chat.service.spec.js.map