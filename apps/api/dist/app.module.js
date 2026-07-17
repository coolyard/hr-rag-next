"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const ask_module_1 = require("./ask/ask.module");
const auth_module_1 = require("./auth/auth.module");
const chat_module_1 = require("./chat/chat.module");
const conversation_module_1 = require("./conversation/conversation.module");
const document_module_1 = require("./document/document.module");
const embed_module_1 = require("./embed/embed.module");
const eval_module_1 = require("./eval/eval.module");
const health_module_1 = require("./health/health.module");
const llm_module_1 = require("./llm/llm.module");
const prisma_module_1 = require("./prisma/prisma.module");
const rag_module_1 = require("./rag/rag.module");
const tool_module_1 = require("./tool/tool.module");
const user_profile_module_1 = require("./user-profile/user-profile.module");
const vector_module_1 = require("./vector/vector.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            ask_module_1.AskModule,
            auth_module_1.AuthModule,
            chat_module_1.ChatModule,
            conversation_module_1.ConversationModule,
            document_module_1.DocumentModule,
            embed_module_1.EmbeddingModule,
            prisma_module_1.PrismaModule,
            health_module_1.HealthModule,
            llm_module_1.LLMModule,
            rag_module_1.RagModule,
            tool_module_1.ToolModule,
            user_profile_module_1.UserProfileModule,
            vector_module_1.VectorModule,
            eval_module_1.EvalModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
        exports: [],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map