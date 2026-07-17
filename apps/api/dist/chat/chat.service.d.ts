import type { Conversation, Message } from '@/chat/chat.interface';
import { ConversationStoreService } from '@/chat/conversation-store.service';
import type { RetrievalDetail, SourceCitation } from '@/rag/rag.interface';
export declare class ChatService {
    private readonly store;
    constructor(store: ConversationStoreService);
    getOrCreateConversation(conversationId?: string, userId?: string): Promise<Conversation>;
    getHistory(conversationId: string): Promise<Message[]>;
    addUserMessage(convId: string, content: string): Promise<Message>;
    addAssistantMessage(convId: string, content: string, sources?: SourceCitation[], reasoning?: string, retrievalDetail?: RetrievalDetail): Promise<Message>;
}
