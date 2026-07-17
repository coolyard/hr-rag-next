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
exports.EvalController = void 0;
const common_1 = require("@nestjs/common");
const eval_service_1 = require("./eval.service");
let EvalController = class EvalController {
    constructor(evalService) {
        this.evalService = evalService;
    }
    getRuns() {
        return this.evalService.getRuns();
    }
    async getStatus() {
        const runs = await this.evalService.getRuns();
        const runningRun = runs.find((r) => r.status === 'running');
        if (!runningRun) {
            return { status: 'idle' };
        }
        return {
            status: runningRun.status,
            completedCount: runningRun.completedCount,
            totalQuestions: runningRun.totalQuestions,
        };
    }
    async runEval() {
        const runId = await this.evalService.createRun();
        return { runId };
    }
};
exports.EvalController = EvalController;
__decorate([
    (0, common_1.Get)('runs'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], EvalController.prototype, "getRuns", null);
__decorate([
    (0, common_1.Get)('status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EvalController.prototype, "getStatus", null);
__decorate([
    (0, common_1.Post)('run'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], EvalController.prototype, "runEval", null);
exports.EvalController = EvalController = __decorate([
    (0, common_1.Controller)('api/eval'),
    __metadata("design:paramtypes", [eval_service_1.EvalService])
], EvalController);
//# sourceMappingURL=eval.controller.js.map