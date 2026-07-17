"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const jwt_1 = require("@nestjs/jwt");
const rag_service_1 = require("./rag.service");
const embed_service_1 = require("../embed/embed.service");
const vector_store_service_1 = require("../vector/vector-store.service");
const keyword_search_service_1 = require("./keyword-search.service");
const query_classifier_1 = require("./query-classifier");
const chat_service_1 = require("../chat/chat.service");
const conversation_store_service_1 = require("../chat/conversation-store.service");
const prisma_service_1 = require("../prisma/prisma.service");
const llm_service_1 = require("../llm/llm.service");
const user_profile_service_1 = require("../user-profile/user-profile.service");
const tool_registry_service_1 = require("../tool/tool-registry.service");
const auth_service_1 = require("../auth/auth.service");
describe('RAGService', () => {
    let service;
    beforeEach(async () => {
        const mockPrismaService = {
            conversation: {
                create: jest.fn().mockResolvedValue({}),
                findUnique: jest.fn().mockResolvedValue(null),
                findMany: jest.fn().mockResolvedValue([]),
                update: jest.fn().mockResolvedValue({}),
                delete: jest.fn().mockResolvedValue({}),
            },
            message: {
                create: jest.fn().mockResolvedValue({}),
                findMany: jest.fn().mockResolvedValue([]),
                deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
                count: jest.fn().mockResolvedValue(0),
            },
            $connect: jest.fn().mockResolvedValue(undefined),
            $disconnect: jest.fn().mockResolvedValue(undefined),
        };
        const module = await testing_1.Test.createTestingModule({
            providers: [
                tool_registry_service_1.ToolRegistryService,
                query_classifier_1.QueryClassifier,
                rag_service_1.RAGService,
                keyword_search_service_1.KeywordSearchService,
                chat_service_1.ChatService,
                conversation_store_service_1.ConversationStoreService,
                { provide: prisma_service_1.PrismaService, useValue: mockPrismaService },
                user_profile_service_1.UserProfileService,
                auth_service_1.AuthService,
                {
                    provide: embed_service_1.EmbeddingService,
                    useValue: { embed: jest.fn().mockResolvedValue(new Array(768).fill(0.1)) },
                },
                {
                    provide: vector_store_service_1.VectorStoreService,
                    useValue: {
                        search: jest.fn().mockReturnValue([]),
                        getAll: jest.fn().mockReturnValue([]),
                    },
                },
                {
                    provide: llm_service_1.LLMService,
                    useValue: {
                        generate: jest.fn(),
                        healthCheck: jest.fn().mockResolvedValue({ available: true, model: 'test' }),
                    },
                },
                {
                    provide: jwt_1.JwtService,
                    useValue: {
                        sign: jest.fn().mockReturnValue('mock'),
                        verify: jest.fn().mockReturnValue({}),
                    },
                },
            ],
        }).compile();
        service = module.get(rag_service_1.RAGService);
    });
    function makeVectorResult(chunkId, similarity, content, heading, docTitle) {
        return {
            chunkId,
            content,
            documentName: 'test.md',
            documentTitle: docTitle,
            category: 'annual_leave',
            categoryName: '年假',
            heading,
            similarity,
            metadata: {
                chunkId,
                documentName: 'test.md',
                documentTitle: docTitle,
                category: 'annual_leave',
                categoryName: '年假',
                heading,
                content,
                charCount: content.length,
            },
            source: 'vector',
            normalizedScore: similarity,
        };
    }
    function makeKeywordResult(chunkId, score, content) {
        return {
            chunkId,
            content,
            documentName: 'test.md',
            documentTitle: '测试',
            category: 'annual_leave',
            categoryName: '年假',
            heading: '## 年假',
            similarity: 0,
            metadata: {
                chunkId,
                documentName: 'test.md',
                documentTitle: '测试',
                category: 'annual_leave',
                categoryName: '年假',
                heading: '## 年假',
                content,
                charCount: content.length,
            },
            source: 'keyword',
            normalizedScore: score,
        };
    }
    describe('mergeResults', () => {
        it('应正确合并向量和关键词结果', () => {
            const merged = service.mergeResults([makeVectorResult('c1', 0.9, '年假5天', '## 年假', '年假制度')], [makeKeywordResult('c2', 0.8, '报销')], { category: 'mixed', confidence: 0.8, vectorWeight: 0.4, keywordWeight: 0.6 }, 3);
            expect(merged).toHaveLength(2);
            expect(merged[0].chunkId).toBe('c2');
            expect(merged[0].hybridScore).toBeCloseTo(0.48, 2);
        });
        it('重叠时应累加分数', () => {
            const merged = service.mergeResults([makeVectorResult('c1', 0.9, '年假5天', '## 年假', '年假制度')], [makeKeywordResult('c1', 0.8, '年假5天')], { category: 'mixed', confidence: 0.8, vectorWeight: 0.4, keywordWeight: 0.6 }, 3);
            expect(merged).toHaveLength(1);
            expect(merged[0].hybridScore).toBeCloseTo(0.84, 2);
            expect(merged[0].sources).toEqual(['vector', 'keyword']);
        });
        it('应返回 topK 个结果', () => {
            const merged = service.mergeResults([makeVectorResult('c1', 0.9, 'a', '## a', 'a')], [makeKeywordResult('c2', 0.8, 'b'), makeKeywordResult('c3', 0.7, 'c')], { category: 'mixed', confidence: 0.8, vectorWeight: 0.4, keywordWeight: 0.6 }, 2);
            expect(merged).toHaveLength(2);
        });
    });
    describe('getConfidenceLevel', () => {
        it('score > 0.8 返回 high', () => {
            expect(service.getConfidenceLevel(0.9)).toBe('high');
        });
        it('score 0.5-0.8 返回 medium', () => {
            expect(service.getConfidenceLevel(0.6)).toBe('medium');
        });
        it('score < 0.5 返回 low', () => {
            expect(service.getConfidenceLevel(0.3)).toBe('low');
        });
    });
    describe('buildPrompt', () => {
        it('应包含所有必要部分', () => {
            const chunks = [
                {
                    ...makeVectorResult('c1', 0.9, '年假可休5天', '## 年假规则', '年假制度'),
                    hybridScore: 0.84,
                    sources: ['vector', 'keyword'],
                },
            ];
            const prompt = service.buildPrompt('年假怎么请', chunks, [], '（未提供）');
            expect(prompt).toContain('检索到的文档片段');
            expect(prompt).toContain('当前问题');
            expect(prompt).toContain('年假怎么请');
        });
        it('空 chunks 应显示无相关文档片段', () => {
            const prompt = service.buildPrompt('测试', [], [], '（未提供）');
            expect(prompt).toContain('无相关文档片段');
        });
    });
    describe('shouldReject', () => {
        it('空结果拒绝', () => {
            expect(service.shouldReject([], '年假', false)).toBe(true);
        });
        it('低分拒绝', () => {
            const chunks = [
                { ...makeVectorResult('c1', 0.3, 'x', '## x', 'x'), hybridScore: 0.3, sources: ['vector'] },
            ];
            expect(service.shouldReject(chunks, '年假', false)).toBe(true);
        });
        it('隐私拒绝', () => {
            const chunks = [
                {
                    ...makeVectorResult('c1', 0.9, 'x', '## x', 'x'),
                    hybridScore: 0.9,
                    sources: ['vector', 'keyword'],
                },
            ];
            expect(service.shouldReject(chunks, '张三的工资是多少', false)).toBe(true);
        });
        it('正常放行', () => {
            const chunks = [
                {
                    ...makeVectorResult('c1', 0.9, '年假5天', '## 年假', '年假制度'),
                    hybridScore: 0.85,
                    sources: ['vector', 'keyword'],
                },
            ];
            expect(service.shouldReject(chunks, '年假怎么请', false)).toBe(false);
        });
    });
});
//# sourceMappingURL=rag.service.spec.js.map