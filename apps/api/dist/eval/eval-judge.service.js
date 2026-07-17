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
var EvalJudgeService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvalJudgeService = void 0;
const common_1 = require("@nestjs/common");
const llm_service_1 = require("../llm/llm.service");
const JUDGE_PROMPT = `你是一个 HR 知识评估专家。请对以下 AI 回答进行质量评分。

## 用户问题
{{question}}

## AI 回答
{{answer}}

## 评分标准
- accuracy（准确性 0-1）：回答的事实是否准确，有无虚构或错误
- completeness（完整性 0-1）：是否覆盖了问题的所有关键方面
- relevance（相关性 0-1）：回答是否直接针对问题，有无跑题

## 输出格式
请严格输出 JSON，不要包含其他文字：
{"accuracy": 0.85, "completeness": 0.72, "relevance": 0.91}`;
let EvalJudgeService = EvalJudgeService_1 = class EvalJudgeService {
    constructor(llmService) {
        this.llmService = llmService;
        this.logger = new common_1.Logger(EvalJudgeService_1.name);
    }
    async score(question, answer) {
        const prompt = JUDGE_PROMPT.replace('{{question}}', question).replace('{{answer}}', answer);
        try {
            let fullResponse = '';
            for await (const token of this.llmService.generate(prompt)) {
                fullResponse += token;
            }
            const jsonMatch = /{[^}]+}/.exec(fullResponse);
            if (!jsonMatch) {
                this.logger.warn(`Judge did not return valid JSON: ${fullResponse.slice(0, 100)}`);
                return { accuracy: 0, completeness: 0, relevance: 0 };
            }
            const parsed = JSON.parse(jsonMatch[0]);
            return {
                accuracy: this.clamp(Number(parsed.accuracy ?? 0)),
                completeness: this.clamp(Number(parsed.completeness ?? 0)),
                relevance: this.clamp(Number(parsed.relevance ?? 0)),
            };
        }
        catch (error) {
            this.logger.error(`Judge scoring failed: ${String(error)}`);
            return { accuracy: 0, completeness: 0, relevance: 0 };
        }
    }
    clamp(value) {
        return Math.max(0, Math.min(1, Number.isNaN(value) ? 0 : value));
    }
};
exports.EvalJudgeService = EvalJudgeService;
exports.EvalJudgeService = EvalJudgeService = EvalJudgeService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [llm_service_1.LLMService])
], EvalJudgeService);
//# sourceMappingURL=eval-judge.service.js.map