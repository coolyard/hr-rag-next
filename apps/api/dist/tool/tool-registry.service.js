"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ToolRegistryService = void 0;
const common_1 = require("@nestjs/common");
function generateId(prefix) {
    const ts = Date.now();
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${String(ts)}-${rand}`;
}
let ToolRegistryService = class ToolRegistryService {
    constructor() {
        this.tools = [
            {
                name: 'apply_leave',
                title: '申请年假',
                triggers: ['申请年假', '我要请假', '帮我请假', '帮我申请', '想休假'],
                buildArgs: (_query) => ({
                    days: 3,
                    startDate: '2026-06-20',
                    endDate: '2026-06-22',
                    leaveType: 'annual',
                }),
                execute: (args) => ({
                    id: generateId('tc'),
                    result: `年假申请已提交：${String(args.days)}天（${String(args.startDate)} 至 ${String(args.endDate)}），等待直属上级审批。`,
                }),
                confirmRequired: true,
            },
            {
                name: 'query_reimbursement',
                title: '查询报销记录',
                triggers: ['查询报销', '我的报销', '报销记录', '帮我查报销'],
                buildArgs: (_query) => ({
                    statusFilter: 'all',
                }),
                execute: (_args) => ({
                    id: generateId('tc'),
                    result: JSON.stringify({
                        total: 2,
                        records: [
                            { id: 'r-1', title: '差旅报销', amount: 1200, status: '已批准', date: '2026-06-10' },
                            { id: 'r-2', title: '办公用品', amount: 350, status: '待审批', date: '2026-06-14' },
                        ],
                    }),
                }),
                confirmRequired: false,
            },
            {
                name: 'query_overtime',
                title: '查询加班/调休',
                triggers: ['查询加班', '加班记录', '调休余额', '我的加班'],
                buildArgs: (_query) => ({
                    dateRange: 'currentMonth',
                }),
                execute: (_args) => ({
                    id: generateId('tc'),
                    result: JSON.stringify({
                        overtimeHours: 8,
                        usedCompLeave: 3,
                        remainingCompLeave: 5,
                    }),
                }),
                confirmRequired: false,
            },
        ];
    }
    detectTool(query) {
        return this.tools.find((t) => t.triggers.some((trigger) => query.includes(trigger))) ?? null;
    }
    executeTool(name, args) {
        const tool = this.tools.find((t) => t.name === name);
        if (!tool) {
            return { id: generateId('tc'), result: '', error: `Unknown tool: ${name}` };
        }
        return tool.execute(args);
    }
};
exports.ToolRegistryService = ToolRegistryService;
exports.ToolRegistryService = ToolRegistryService = __decorate([
    (0, common_1.Injectable)()
], ToolRegistryService);
//# sourceMappingURL=tool-registry.service.js.map