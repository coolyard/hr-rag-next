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
var EvalService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvalService = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
const process_1 = require("process");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const rag_service_1 = require("../rag/rag.service");
const eval_judge_service_1 = require("./eval-judge.service");
function generateId(prefix) {
    const ts = Date.now();
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${String(ts)}-${rand}`;
}
let EvalService = EvalService_1 = class EvalService {
    constructor(ragService, judgeService, prisma) {
        this.ragService = ragService;
        this.judgeService = judgeService;
        this.prisma = prisma;
        this.logger = new common_1.Logger(EvalService_1.name);
    }
    loadQuestions() {
        const path = (0, path_1.join)((0, process_1.cwd)(), 'src', 'eval', 'test-questions.json');
        const raw = (0, fs_1.readFileSync)(path, 'utf-8');
        return JSON.parse(raw);
    }
    async createRun(judgeModel) {
        const questions = this.loadQuestions();
        const model = judgeModel ?? 'qwen2.5:7b-instruct';
        const run = await this.prisma.evalRun.create({
            data: {
                id: generateId('eval'),
                model,
                totalQuestions: questions.length,
                status: 'running',
                completedCount: 0,
                averageAccuracy: 0,
                averageCompleteness: 0,
                averageRelevance: 0,
                rejectionRate: 0,
                totalSources: 0,
            },
        });
        void this.processRun(run.id);
        return run.id;
    }
    async processRun(runId) {
        const questions = this.loadQuestions();
        let totalSources = 0;
        for (const q of questions) {
            let answer = '';
            const sources = [];
            let rejected = false;
            try {
                for await (const chunk of this.ragService.orchestrate(q.question)) {
                    if (chunk.token) {
                        answer += chunk.token;
                    }
                    if (chunk.done) {
                        if (chunk.confidenceLevel === 'low' || chunk.error) {
                            rejected = true;
                            answer = chunk.error || 'RAG 拒绝回答（文档相关度不足）';
                        }
                        if (chunk.sources) {
                            for (const s of chunk.sources) {
                                sources.push({
                                    documentTitle: s.documentTitle,
                                    category: s.category,
                                    similarity: s.similarity,
                                });
                            }
                        }
                        break;
                    }
                }
            }
            catch (error) {
                rejected = true;
                answer = `系统错误: ${String(error)}`;
            }
            let accuracy = null;
            let completeness = null;
            let relevance = null;
            if (!rejected && answer.length > 0) {
                try {
                    const scores = await this.judgeService.score(q.question, answer);
                    accuracy = scores.accuracy;
                    completeness = scores.completeness;
                    relevance = scores.relevance;
                }
                catch {
                }
            }
            await this.prisma.evalResult.create({
                data: {
                    id: generateId('er'),
                    runId,
                    question: q.question,
                    category: q.category,
                    answer,
                    accuracy,
                    completeness,
                    relevance,
                    sources: sources.length > 0 ? JSON.stringify(sources) : null,
                    rejected,
                },
            });
            totalSources += sources.length;
            const currentResults = await this.prisma.evalResult.findMany({
                where: { runId },
            });
            await this.prisma.evalRun.update({
                where: { id: runId },
                data: { completedCount: currentResults.length },
            });
            this.logger.log(`[${runId}] ${q.question.slice(0, 30)}... → ${rejected ? 'REJECTED' : `acc=${accuracy?.toFixed(2) ?? 'N/A'}`}`);
        }
        const results = await this.prisma.evalResult.findMany({
            where: { runId },
        });
        const scored = results.filter((r) => !r.rejected && r.accuracy != null);
        const avg = (arr) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
        await this.prisma.evalRun.update({
            where: { id: runId },
            data: {
                status: 'completed',
                completedCount: results.length,
                averageAccuracy: avg(scored.map((r) => r.accuracy)),
                averageCompleteness: avg(scored.map((r) => r.completeness)),
                averageRelevance: avg(scored.map((r) => r.relevance)),
                rejectionRate: results.length > 0 ? results.filter((r) => r.rejected).length / results.length : 0,
                totalSources,
            },
        });
        this.logger.log(`Evaluation ${runId} completed`);
    }
    async getRuns() {
        return this.prisma.evalRun.findMany({
            orderBy: { createdAt: 'desc' },
            include: { results: true },
        });
    }
};
exports.EvalService = EvalService;
exports.EvalService = EvalService = EvalService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [rag_service_1.RAGService,
        eval_judge_service_1.EvalJudgeService,
        prisma_service_1.PrismaService])
], EvalService);
//# sourceMappingURL=eval.service.js.map