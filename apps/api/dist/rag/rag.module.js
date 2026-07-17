"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RagModule = void 0;
const common_1 = require("@nestjs/common");
const chat_module_1 = require("../chat/chat.module");
const embed_module_1 = require("../embed/embed.module");
const llm_module_1 = require("../llm/llm.module");
const keyword_search_service_1 = require("./keyword-search.service");
const query_classifier_1 = require("./query-classifier");
const rag_service_1 = require("./rag.service");
const tool_module_1 = require("../tool/tool.module");
const user_profile_module_1 = require("../user-profile/user-profile.module");
const vector_module_1 = require("../vector/vector.module");
let RagModule = class RagModule {
};
exports.RagModule = RagModule;
exports.RagModule = RagModule = __decorate([
    (0, common_1.Module)({
        imports: [embed_module_1.EmbeddingModule, vector_module_1.VectorModule, llm_module_1.LLMModule, chat_module_1.ChatModule, tool_module_1.ToolModule, user_profile_module_1.UserProfileModule],
        providers: [keyword_search_service_1.KeywordSearchService, query_classifier_1.QueryClassifier, rag_service_1.RAGService],
        exports: [rag_service_1.RAGService],
    })
], RagModule);
//# sourceMappingURL=rag.module.js.map