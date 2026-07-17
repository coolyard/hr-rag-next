'use client';

import { useCallback, useEffect, useRef } from 'react';

import { ChatMessage } from '@/components/Chat/ChatMessage';
import { useChat } from '@/hooks/useChat';
import { useConversationCtx } from '@/providers/ConversationProvider';

const MAX_CHARS = 500;

const QUICK_QUESTIONS = [
  '我今年还有几天年假？怎么申请？',
  '报销流程怎么走？多久能到账',
  '迟到几次开始扣钱？弹性打卡怎么算？',
  '加班调休怎么算？有加班费吗？',
  '我什么时候可以申请晋升？薪资能涨多少？',
];

export default function ChatPage() {
  const { activeConvId, fetchList } = useConversationCtx();

  const {
    messages,
    inputValue,
    setInputValue,
    isLoading,
    statusText,
    sendMessage,
    stopGeneration,
    retryMessage,
    regenerate,
    clearConversation,
    confirmToolCall,
    newConversation,
    loadConversation,
  } = useChat();

  const listRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = useCallback(() => {
    if (inputValue.trim().length === 0 || isLoading) return;
    void sendMessage(inputValue).then(() => {
      void fetchList();
    });
  }, [inputValue, isLoading, sendMessage, fetchList]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const value = e.target.value;
      if (value.length <= MAX_CHARS) setInputValue(value);
    },
    [setInputValue],
  );

  const convRef = useRef<string | null>(null);
  useEffect(() => {
    if (activeConvId && activeConvId !== convRef.current) {
      convRef.current = activeConvId;
      void loadConversation(activeConvId);
    }
    if (activeConvId === null && convRef.current !== null) {
      convRef.current = null;
      clearConversation();
    }
  }, [activeConvId, loadConversation, clearConversation]);

  const handleToolCancel = useCallback(() => {}, []);

  const handleRetry = useCallback(
    (messageId: string) => {
      retryMessage(messageId);
    },
    [retryMessage],
  );

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${String(Math.min(textareaRef.current.scrollHeight, 120))}px`;
    }
  }, [inputValue]);

  const hasMessages = messages.length > 0;
  const charCount = inputValue.length;

  return (
    <div className="flex flex-col flex-1 h-[calc(100vh-56px)] bg-bg-primary text-text-primary">
      {hasMessages && (
        <div className="flex gap-2 px-4 py-1.5 border-b border-border-color bg-bg-secondary shrink-0">
          <button
            className="px-3 py-1 border border-border-color rounded-md bg-transparent text-text-secondary text-xs cursor-pointer hover:bg-hover-bg"
            onClick={newConversation}
            type="button"
          >
            新对话
          </button>
          <button
            className="px-3 py-1 border border-border-color rounded-md bg-transparent text-text-secondary text-xs cursor-pointer hover:bg-hover-bg"
            onClick={clearConversation}
            type="button"
          >
            清除
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-5" ref={listRef}>
        {!hasMessages && (
          <div className="flex flex-col items-center justify-center h-full px-10 text-center">
            <p className="text-xl font-semibold text-text-primary m-0 mb-2">有什么可以帮您的？</p>
            <p className="text-sm text-text-secondary m-0">
              您可以询问关于年假、报销、晋升、考勤、福利等 HR 相关问题
            </p>
            <div className="flex flex-col items-center gap-2 mt-6 w-full max-w-[480px]">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q}
                  className="w-full px-4 py-2.5 border border-border-color rounded-lg bg-card-bg text-text-primary text-sm font-inherit text-left cursor-pointer transition-colors hover:bg-hover-bg hover:border-accent disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => {
                    void sendMessage(q).then(() => {
                      void fetchList();
                    });
                  }}
                  disabled={isLoading}
                  type="button"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id}>
            <ChatMessage
              message={msg}
              onFollowUp={(q) => {
                void sendMessage(q).then(() => {
                  void fetchList();
                });
              }}
              onRegenerate={(id) => {
                regenerate(id);
              }}
              onToolConfirm={(toolCallId, toolName, args) => {
                void confirmToolCall(toolCallId, toolName, args);
              }}
              onToolCancel={handleToolCancel}
            />
            {msg.status === 'error' && msg.role === 'assistant' && (
              <div className="flex justify-center -mt-2 mb-3">
                <button
                  className="px-3 py-1 border border-error rounded-md bg-transparent text-error text-xs cursor-pointer hover:bg-hover-bg"
                  onClick={() => {
                    const userMsg = messages.find((m) => m.role === 'user' && m.id < msg.id);
                    if (userMsg) handleRetry(userMsg.id);
                  }}
                  type="button"
                >
                  点击重试
                </button>
              </div>
            )}
          </div>
        ))}

        {isLoading && statusText && (
          <div className="flex items-center justify-center gap-2 text-center text-accent text-xs my-2 animate-pulse">
            <span className="inline-block w-3.5 h-3.5 border-2 border-border-color border-t-accent rounded-full animate-spin" />
            <span>{statusText}</span>
          </div>
        )}

        {(() => {
          const totalPrompt = messages.reduce((sum, m) => sum + (m.promptTokens ?? 0), 0);
          const totalCompletion = messages.reduce((sum, m) => sum + (m.completionTokens ?? 0), 0);
          if (totalCompletion > 0) {
            return (
              <div className="px-4 py-2 text-xs text-text-tertiary text-center border-t border-border-color mx-4">
                本轮 · Prompt ~{totalPrompt} | Completion ~{totalCompletion} | 总计 ~
                {String(totalPrompt + totalCompletion)} tokens
              </div>
            );
          }
          return null;
        })()}
      </div>

      <div className="border-t border-border-color px-4 pb-4 pt-3 bg-bg-primary shrink-0">
        <textarea
          ref={textareaRef}
          className="w-full min-h-[44px] max-h-[120px] px-3.5 py-2.5 border border-input-border rounded-lg text-sm font-inherit leading-relaxed resize-none outline-none transition-colors box-border bg-input-bg text-text-primary focus:border-accent disabled:bg-bg-secondary"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="输入您的问题，Enter 发送，Shift+Enter 换行"
          rows={1}
          maxLength={MAX_CHARS}
          disabled={isLoading}
        />
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-text-secondary">
            {charCount}/{MAX_CHARS}
          </span>
          {isLoading ? (
            <button
              className="inline-flex items-center justify-center px-5 py-2 border-none rounded-lg bg-error text-white text-sm font-medium cursor-pointer transition-opacity hover:opacity-85"
              onClick={stopGeneration}
              type="button"
            >
              停止生成
            </button>
          ) : (
            <button
              className="px-5 py-1.5 border-none rounded-md bg-accent text-white text-sm font-medium cursor-pointer transition-colors hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed min-w-[72px]"
              onClick={handleSend}
              disabled={inputValue.trim().length === 0}
              type="button"
            >
              发送
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
