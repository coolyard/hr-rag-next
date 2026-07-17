import { type FC, useCallback, useState } from 'react';

interface ToolCallCardProps {
  toolCall: {
    id: string;
    name: string;
    title: string;
    args: Record<string, unknown>;
    confirmRequired: boolean;
  };
  onConfirm: () => void;
  onCancel: () => void;
}

export const ToolCallCard: FC<ToolCallCardProps> = ({ toolCall, onConfirm, onCancel }) => {
  const [status, setStatus] = useState<'idle' | 'executing' | 'completed' | 'cancelled'>('idle');

  const handleConfirm = useCallback(() => {
    setStatus('executing');
    try {
      onConfirm();
      setStatus('completed');
    } catch {
      setStatus('idle');
    }
  }, [onConfirm]);

  const handleCancel = useCallback(() => {
    setStatus('cancelled');
    onCancel();
  }, [onCancel]);

  const icon = status === 'completed' ? '✓' : status === 'cancelled' ? '✗' : '🔧';

  return (
    <div className="max-w-[85%] bg-bg-secondary rounded-lg border-l-[3px] border-accent px-4 py-3 mx-4 mb-4">
      <div className="flex items-center gap-2 mb-2.5">
        <span className="text-base shrink-0">{icon}</span>
        <span className="font-semibold text-sm flex-1">{toolCall.title}</span>
        {status === 'completed' && (
          <span className="text-xs text-[#22c55e] bg-[rgba(34,197,94,0.1)] px-2 py-0.5 rounded">
            已完成
          </span>
        )}
        {status === 'cancelled' && (
          <span className="text-xs text-error bg-error/10 px-2 py-0.5 rounded">已取消</span>
        )}
      </div>
      <div className="mb-2.5">
        {Object.entries(toolCall.args).map(([key, value]) => (
          <div key={key} className="flex gap-3 py-1 border-b border-border-color last:border-b-0">
            <span className="text-xs text-text-tertiary min-w-[80px] capitalize">{key}</span>
            <span className="text-xs text-text-primary">{String(value)}</span>
          </div>
        ))}
      </div>
      {status === 'idle' && (
        <div className="flex gap-2 mt-2.5">
          <button
            className="px-4 py-1.5 bg-accent text-white border-none rounded-md text-xs font-inherit cursor-pointer hover:opacity-90"
            onClick={handleConfirm}
            type="button"
          >
            {toolCall.confirmRequired ? '确认执行' : '执行'}
          </button>
          {toolCall.confirmRequired && (
            <button
              className="px-4 py-1.5 bg-transparent text-text-secondary border border-border-color rounded-md text-xs font-inherit cursor-pointer hover:bg-hover-bg hover:border-text-secondary"
              onClick={handleCancel}
              type="button"
            >
              取消
            </button>
          )}
        </div>
      )}
      {status === 'executing' && <p className="mt-2 text-xs text-text-secondary">执行中...</p>}
    </div>
  );
};
