import type { Request } from 'express';
import { ConversationStoreService } from "../chat/conversation-store.service";
export declare class ConversationController {
    private readonly store;
    constructor(store: ConversationStoreService);
    list(req: Request): Promise<import("../chat/chat.interface").Conversation[]>;
    create(req: Request): Promise<import("../chat/chat.interface").Conversation>;
    rename(id: string, title: string): Promise<{
        success: boolean;
    }>;
    delete(id: string): Promise<{
        success: boolean;
    }>;
    messages(id: string): Promise<import("../chat/chat.interface").Message[]>;
}
