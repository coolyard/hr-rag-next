"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvalModule = void 0;
const common_1 = require("@nestjs/common");
const llm_module_1 = require("../llm/llm.module");
const prisma_module_1 = require("../prisma/prisma.module");
const rag_module_1 = require("../rag/rag.module");
const eval_judge_service_1 = require("./eval-judge.service");
const eval_controller_1 = require("./eval.controller");
const eval_service_1 = require("./eval.service");
let EvalModule = class EvalModule {
};
exports.EvalModule = EvalModule;
exports.EvalModule = EvalModule = __decorate([
    (0, common_1.Module)({
        controllers: [eval_controller_1.EvalController],
        imports: [rag_module_1.RagModule, llm_module_1.LLMModule, prisma_module_1.PrismaModule],
        providers: [eval_service_1.EvalService, eval_judge_service_1.EvalJudgeService],
    })
], EvalModule);
//# sourceMappingURL=eval.module.js.map