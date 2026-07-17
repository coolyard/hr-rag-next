"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmbeddingModule = void 0;
const common_1 = require("@nestjs/common");
const embed_config_1 = require("./embed.config");
const embed_service_1 = require("./embed.service");
let EmbeddingModule = class EmbeddingModule {
};
exports.EmbeddingModule = EmbeddingModule;
exports.EmbeddingModule = EmbeddingModule = __decorate([
    (0, common_1.Module)({
        providers: [
            {
                provide: embed_config_1.EMBEDDING_CONFIG,
                useFactory: embed_config_1.createEmbeddingConfig,
            },
            embed_service_1.EmbeddingService,
        ],
        exports: [embed_service_1.EmbeddingService, embed_config_1.EMBEDDING_CONFIG],
    })
], EmbeddingModule);
//# sourceMappingURL=embed.module.js.map