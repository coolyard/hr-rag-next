"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AskModule = void 0;
const common_1 = require("@nestjs/common");
const ask_controller_1 = require("./ask.controller");
const chat_module_1 = require("../chat/chat.module");
const rag_module_1 = require("../rag/rag.module");
const tool_module_1 = require("../tool/tool.module");
let AskModule = class AskModule {
};
exports.AskModule = AskModule;
exports.AskModule = AskModule = __decorate([
    (0, common_1.Module)({
        imports: [rag_module_1.RagModule, chat_module_1.ChatModule, tool_module_1.ToolModule],
        controllers: [ask_controller_1.AskController],
    })
], AskModule);
//# sourceMappingURL=ask.module.js.map