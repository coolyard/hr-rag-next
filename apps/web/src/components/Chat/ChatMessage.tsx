'use client';

import { type FC, useCallback, useEffect, useState } from 'react';

import type { SourceCitation } from '@/api/sse';
import { ConfidenceBadge } from '@/components/Chat/ConfidenceBadge';
import { HallucinationWarning } from '@/components/Chat/HallucinationWarning';
import { RetrievalPanel } from '@/components/Chat/RetrievalPanel';
import { showToast } from '@/components/Chat/Toast';
import { ToolCallCard } from '@/components/Chat/ToolCallCard';
import type { Message } from '@/hooks/useChat';
import { renderMarkdown } from '@/utils/markdown';

interface CitationCardProps {
  citation: SourceCitation;
  confidenceLevel?: 'high' | 'medium' | 'low';
}

const CitationCard: FC<CitationCardProps> = ({ citation, confidenceLevel }) => {
  const [expanded, setExpanded] = useState(false);
  const toggle = useCallback(() => {
    setExpanded((v) => !v);
  }, []);
  const similarityPct = (citation.similarity * 100).toFixed(0);

  return (
    <div
      className="border border-border-color rounded-lg px-3 py-2.5 mb-1.5 cursor-pointer bg-card-bg hover:bg-hover-bg"
      onClick={toggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') toggle();
      }}
    >
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-semibold">{citation.documentTitle}</span>
        <ConfidenceBadge level={confidenceLevel} />
        <span className="text-xs text-text-secondary">相似度 {similarityPct}%</span>
      </div>
      <div
        className={`text-xs text-text-tertiary leading-relaxed ${expanded ? '' : 'overflow-hidden text-ellipsis line-clamp-2'}`}
      >
        {citation.chunk}
      </div>
    </div>
  );
};

interface ThinkingSectionProps {
  reasoning: string;
  isStreaming: boolean;
}

const ThinkingSection: FC<ThinkingSectionProps> = ({ reasoning, isStreaming }) => {
  const [expanded, setExpanded] = useState(isStreaming);
  useEffect(() => {
    if (isStreaming) setExpanded(true);
  }, [isStreaming]);
  useEffect(() => {
    if (!isStreaming && expanded) {
      const timer = setTimeout(() => {
        setExpanded(false);
      }, 3000);
      return () => {
        clearTimeout(timer);
      };
    }
  }, [isStreaming, expanded]);

  const toggle = useCallback(() => {
    setExpanded((v) => !v);
  }, []);
  if (reasoning.length === 0) return null;

  return (
    <div className="mb-2.5">
      <div
        className="flex items-center gap-1.5 px-2.5 py-1.5 bg-bg-secondary rounded-lg cursor-pointer select-none text-xs text-text-secondary hover:bg-hover-bg"
        onClick={toggle}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') toggle();
        }}
      >
        <span className="text-xs text-text-tertiary shrink-0">{expanded ? '▾' : '▸'}</span>
        <span className="font-medium">{isStreaming ? '思考中...' : '思考过程'}</span>
      </div>
      <div
        className={`overflow-hidden transition-all duration-200 ${
          expanded
            ? 'max-h-[600px] opacity-100 py-2.5 px-3 mt-1 bg-bg-secondary border-l-2 border-accent rounded-r-md'
            : 'max-h-0 opacity-0'
        }`}
      >
        <p className="m-0 text-xs text-text-secondary leading-relaxed whitespace-pre-wrap break-words">
          {reasoning}
        </p>
      </div>
    </div>
  );
};

interface ChatMessageProps {
  message: Message;
  onFollowUp?: (question: string) => void;
  onRegenerate?: (id: string) => void;
  onToolConfirm?: (toolCallId: string, toolName: string, args: Record<string, unknown>) => void;
  onToolCancel?: () => void;
}

export const ChatMessage: FC<ChatMessageProps> = ({
  message,
  onFollowUp,
  onRegenerate,
  onToolConfirm,
  onToolCancel,
}) => {
  const [showRetrieval, setShowRetrieval] = useState(false);
  const isUser = message.role === 'user';
  const isLoading = message.status === 'sending' || message.status === 'streaming';
  const isStopped = message.status === 'stopped';
  const hasContent = message.content.length > 0;

  if (message.role === 'toolCall' && message.toolCall) {
    const tc = message.toolCall;
    return (
      <div className="flex justify-start mb-4">
        <ToolCallCard
          toolCall={tc}
          onConfirm={() => onToolConfirm?.(tc.id, tc.name, tc.args)}
          onCancel={() => onToolCancel?.()}
        />
      </div>
    );
  }

  if (message.role === 'toolResult') {
    return (
      <div className="flex justify-start mb-4">
        <div className="max-w-[85%] bg-[rgba(34,197,94,0.08)] border border-[rgba(34,197,94,0.2)] rounded-lg px-4 py-2.5 mx-4 text-xs text-[#16a34a] leading-relaxed">
          {message.content}
        </div>
      </div>
    );
  }

  if (isUser) {
    return (
      <div className="flex justify-end mb-4 px-4">
        <div className="max-w-[70%] bg-user-message-bg text-user-message-text rounded-[16px_4px_16px_16px] px-4 py-3">
          <p className="m-0 leading-relaxed break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-4 px-4">
      <div className="max-w-[85%] bg-assistant-message-bg text-assistant-message-text rounded-[4px_16px_16px_16px] px-4 py-3">
        {message.reasoning && (
          <ThinkingSection reasoning={message.reasoning} isStreaming={isLoading} />
        )}
        {isLoading && !hasContent && (
          <div className="flex gap-1 py-1">
            <span className="animate-[pulse_1.4s_ease-in-out_infinite] text-xs opacity-30 [&:nth-child(2)]:animation-delay-[0.2s] [&:nth-child(3)]:animation-delay-[0.4s]">
              ●
            </span>
            <span className="animate-[pulse_1.4s_ease-in-out_infinite] text-xs opacity-30 [animation-delay:0.2s]">
              ●
            </span>
            <span className="animate-[pulse_1.4s_ease-in-out_infinite] text-xs opacity-30 [animation-delay:0.4s]">
              ●
            </span>
          </div>
        )}
        {isStopped && !hasContent && (
          <p className="m-0 text-xs text-text-tertiary italic">用户已停止生成</p>
        )}
        {isStopped && hasContent && (
          <p className="m-0 text-xs text-text-tertiary italic mb-2">
            用户已停止生成 · 以下为已生成内容
          </p>
        )}
        {hasContent && (
          <div
            className="m-0 leading-relaxed break-words [&_code]:bg-bg-tertiary [&_code]:rounded [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[0.9em] [&_pre]:bg-bg-tertiary [&_pre]:rounded-md [&_pre]:p-3 [&_pre]:overflow-x-auto [&_pre]:my-2 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:pl-5 [&_ul]:my-1"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }}
          />
        )}
        {isLoading && hasContent && (
          <span className="animate-[blink_1s_step-end_infinite] font-bold">|</span>
        )}
        {message.status === 'error' && message.error && (
          <p className="text-error text-xs mt-2 mb-0">{message.error}</p>
        )}
        {message.status === 'complete' && message.hallucinationWarning && <HallucinationWarning />}
        {message.status === 'complete' && message.sources && message.sources.length > 0 && (
          <div className="mt-3 border-t border-border-color pt-2">
            <p className="text-xs text-text-secondary m-0 mb-1.5">参考来源：</p>
            {message.sources.map((s, i) => (
              <CitationCard
                key={`${s.documentName}-${String(i)}`}
                citation={s}
                confidenceLevel={message.confidenceLevel}
              />
            ))}
          </div>
        )}
        {message.status === 'complete' && message.followUps && message.followUps.length > 0 && (
          <div className="mt-3 border-t border-border-color pt-2">
            <p className="text-xs text-text-secondary m-0 mb-1.5">猜你想问：</p>
            {message.followUps.map((q) => (
              <button
                key={q}
                className="block w-full px-3 py-1.5 mb-1.5 border border-border-color rounded-md bg-card-bg text-text-secondary text-xs font-inherit text-left cursor-pointer transition-colors hover:bg-hover-bg hover:border-accent hover:text-text-primary last:mb-0"
                onClick={() => onFollowUp?.(q)}
                type="button"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        {message.status === 'complete' && (
          <div className="flex items-center gap-2 mt-2">
            {message.promptTokens != null && message.completionTokens != null && (
              <span className="text-xs text-text-tertiary">~{message.completionTokens} tokens</span>
            )}
            {message.sources && message.sources.length > 0 && message.retrievalDetail && (
              <button
                className="px-2 py-1 text-xs text-text-tertiary bg-transparent border border-border-color rounded cursor-pointer font-inherit hover:text-text-primary hover:border-text-secondary"
                onClick={() => {
                  setShowRetrieval(true);
                }}
                type="button"
              >
                查看检索详情
              </button>
            )}
            <button
              className="px-2 py-1 text-xs text-text-tertiary bg-transparent border border-border-color rounded cursor-pointer font-inherit hover:text-text-primary hover:border-text-secondary"
              onClick={() => {
                const text = message.content.replace(/<[^>]*>/g, '');
                showToast('✓ 已复制到剪贴板');
                navigator.clipboard.writeText(text).catch(() => {});
              }}
              type="button"
            >
              复制
            </button>
            {message.role === 'assistant' && onRegenerate && (
              <button
                className="px-2 py-1 text-xs text-text-tertiary bg-transparent border border-border-color rounded cursor-pointer font-inherit hover:text-text-primary hover:border-text-secondary"
                onClick={() => {
                  onRegenerate(message.id);
                }}
                type="button"
              >
                重新生成
              </button>
            )}
          </div>
        )}
        {showRetrieval && (
          <RetrievalPanel
            message={message}
            onClose={() => {
              setShowRetrieval(false);
            }}
          />
        )}
      </div>
    </div>
  );
};
