import type { Request, Response } from 'express';
import type { AskRequest } from '@/ask/ask.interface';
import { ChatService } from '@/chat/chat.service';
import { RAGService } from '@/rag/rag.service';
import { ToolRegistryService } from '@/tool/tool-registry.service';
export declare class AskController {
    private readonly ragService;
    private readonly chatService;
    private readonly toolRegistry;
    private readonly logger;
    constructor(ragService: RAGService, chatService: ChatService, toolRegistry: ToolRegistryService);
    ask(body: AskRequest, req: Request, res: Response): Promise<void>;
    executeTool(body: {
        toolCallId: string;
        toolName: string;
        args: Record<string, unknown>;
    }): import("../rag/rag.interface").ToolResult;
    getHistory(conversationId: string): {
        conversationId: string;
        messages: Promise<import("../chat/chat.interface").Message[]>;
    };
    clearHistory(conversationId: string): {
        success: boolean;
        conversationId: string;
    };
}
