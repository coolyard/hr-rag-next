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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentController = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const roles_decorator_1 = require("../auth/roles.decorator");
const roles_guard_1 = require("../auth/roles.guard");
const vector_store_service_1 = require("../vector/vector-store.service");
const document_loader_service_1 = require("./document-loader.service");
const document_upload_service_1 = require("./document-upload.service");
const FILENAME_TO_SLUG = {
    '年假制度.md': 'annual-leave',
    '员工福利.md': 'employee-welfare',
    '报销流程.md': 'reimbursement',
    '晋升规则.md': 'promotion-rules',
    '考勤制度.md': 'attendance',
};
const SLUG_TO_FILENAME = Object.fromEntries(Object.entries(FILENAME_TO_SLUG).map(([k, v]) => [v, k]));
let DocumentController = class DocumentController {
    constructor(vectorStore, uploadService) {
        this.vectorStore = vectorStore;
        this.uploadService = uploadService;
    }
    list() {
        const allResults = this.vectorStore.getAll();
        const seen = new Set();
        const documents = [];
        for (const result of allResults) {
            const name = result.documentName;
            if (seen.has(name)) {
                continue;
            }
            seen.add(name);
            let updatedAt = new Date().toISOString();
            try {
                const info = this.uploadService.getFileInfo(name);
                updatedAt = info.updatedAt;
            }
            catch {
            }
            documents.push({
                id: FILENAME_TO_SLUG[name] ?? name,
                filename: name,
                title: result.documentTitle,
                category: result.category,
                categoryName: result.categoryName,
                updatedAt,
            });
        }
        return { documents, total: documents.length };
    }
    get(id) {
        const filename = SLUG_TO_FILENAME[id] ?? `${id}.md`;
        const filePath = (0, node_path_1.resolve)(document_loader_service_1.DOCUMENTS_DIR, filename);
        let content;
        try {
            content = (0, node_fs_1.readFileSync)(filePath, 'utf-8');
        }
        catch {
            throw new common_1.NotFoundException('文档不存在');
        }
        const docResults = this.vectorStore.getAll().filter((r) => r.documentName === filename);
        const title = docResults.length > 0 ? docResults[0].documentTitle : filename;
        return { id, filename, title, content };
    }
    async upload(file) {
        const filename = this.uploadService.saveFile(file);
        const indexResult = await this.uploadService.rebuildIndex();
        return { success: true, filename, indexResult };
    }
};
exports.DocumentController = DocumentController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Object)
], DocumentController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Object)
], DocumentController.prototype, "get", null);
__decorate([
    (0, common_1.UseGuards)(roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('hr'),
    (0, common_1.Post)('upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file')),
    __param(0, (0, common_1.UploadedFile)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DocumentController.prototype, "upload", null);
exports.DocumentController = DocumentController = __decorate([
    (0, common_1.Controller)('api/documents'),
    __metadata("design:paramtypes", [vector_store_service_1.VectorStoreService,
        document_upload_service_1.DocumentUploadService])
], DocumentController);
//# sourceMappingURL=document.controller.js.map