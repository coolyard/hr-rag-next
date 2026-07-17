"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentModule = void 0;
const common_1 = require("@nestjs/common");
const embed_module_1 = require("../embed/embed.module");
const keyword_search_service_1 = require("../rag/keyword-search.service");
const vector_module_1 = require("../vector/vector.module");
const document_loader_service_1 = require("./document-loader.service");
const document_upload_service_1 = require("./document-upload.service");
const document_controller_1 = require("./document.controller");
let DocumentModule = class DocumentModule {
};
exports.DocumentModule = DocumentModule;
exports.DocumentModule = DocumentModule = __decorate([
    (0, common_1.Module)({
        imports: [embed_module_1.EmbeddingModule, vector_module_1.VectorModule],
        controllers: [document_controller_1.DocumentController],
        providers: [document_loader_service_1.DocumentLoader, document_upload_service_1.DocumentUploadService, keyword_search_service_1.KeywordSearchService],
        exports: [document_loader_service_1.DocumentLoader],
    })
], DocumentModule);
//# sourceMappingURL=document.module.js.map