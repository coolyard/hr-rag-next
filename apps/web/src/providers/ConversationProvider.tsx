'use client';

import { createContext, useContext, type FC, type ReactNode } from 'react';

import { useConversations, type ConversationItem } from '@/hooks/useConversations';

interface ConversationContextType {
  conversations: ConversationItem[];
  activeConvId: string | null;
  isLoading: boolean;
  fetchList: () => Promise<void>;
  createConversation: () => Promise<ConversationItem | null>;
  renameConversation: (id: string, title: string) => Promise<void>;
  deleteConversation: (id: string) => Promise<void>;
  selectConversation: (id: string) => void;
}

const ConversationCtx = createContext<ConversationContextType | null>(null);

export const useConversationCtx = () => {
  const ctx = useContext(ConversationCtx);
  if (!ctx) throw new Error('useConversationCtx must be used within ConversationProvider');
  return ctx;
};

export const ConversationProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const conv = useConversations();
  return <ConversationCtx.Provider value={conv}>{children}</ConversationCtx.Provider>;
};
