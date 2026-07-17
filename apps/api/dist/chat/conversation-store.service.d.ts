import type { Conversation, Message } from '@/chat/chat.interface';
import { PrismaService } from '@/prisma/prisma.service';
export declare class ConversationStoreService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createConversation(title: string, userId?: string, convId?: string): Promise<Conversation>;
    getConversation(id: string): Promise<Conversation | null>;
    addMessage(convId: string, message: Message): Promise<void>;
    getMessages(convId: string): Promise<Message[]>;
    clearConversation(convId: string): Promise<void>;
    findConversationsByUser(userId: string): Promise<Conversation[]>;
    updateConversationTitle(id: string, title: string): Promise<void>;
    deleteConversation(id: string): Promise<void>;
}
