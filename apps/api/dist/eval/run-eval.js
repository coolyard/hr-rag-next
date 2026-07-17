"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const eval_service_1 = require("./eval.service");
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const evalService = app.get(eval_service_1.EvalService);
    console.log('Starting evaluation...\n');
    const runId = await evalService.createRun();
    console.log(`Started: ${runId}`);
    const poll = async () => {
        const runs = await evalService.getRuns();
        const run = runs.find((r) => r.id === runId);
        if (!run) {
            console.log('Run not found');
            await app.close();
            return;
        }
        if (run.status === 'completed') {
            console.log(`\nEvaluation complete!`);
            console.log(`  Avg Accuracy: ${run.averageAccuracy.toFixed(2)}`);
            console.log(`  Avg Completeness: ${run.averageCompleteness.toFixed(2)}`);
            console.log(`  Avg Relevance: ${run.averageRelevance.toFixed(2)}`);
            console.log(`  Rejection Rate: ${(run.rejectionRate * 100).toFixed(1)}%`);
            await app.close();
        }
        else {
            console.log(`Progress: ${String(run.completedCount)}/${String(run.totalQuestions)}`);
            setTimeout(() => {
                void poll();
            }, 2000);
        }
    };
    void poll();
}
void bootstrap();
//# sourceMappingURL=run-eval.js.map