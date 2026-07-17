import { type FC, useCallback, useRef, useState } from 'react';

const MAX_FILE_SIZE = 1 * 1024 * 1024; // 1MB

interface DocumentUploaderProps {
  onSuccess: () => void;
}

export const DocumentUploader: FC<DocumentUploaderProps> = ({ onSuccess }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const showMessage = useCallback((msg: string, error: boolean) => {
    setMessage(msg);
    setIsError(error);
  }, []);

  const handleClick = useCallback(() => fileInputRef.current?.click(), []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!file.name.toLowerCase().endsWith('.md')) {
        showMessage('仅支持 .md 格式的文件', true);
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        showMessage('文件大小不能超过 1MB', true);
        return;
      }

      setUploading(true);
      showMessage('', false);

      try {
        const formData = new FormData();
        formData.append('file', file);
        const token = typeof window !== 'undefined' ? localStorage.getItem('hr_rag_token') : null;
        const response = await fetch('/api/documents/upload', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token ?? ''}` },
          body: formData,
        });
        if (!response.ok) {
          const errText = await response.text().catch(() => '');
          let errMsg = '上传失败';
          try {
            const parsed = JSON.parse(errText) as { message?: string };
            if (parsed.message) errMsg = parsed.message;
          } catch {
            /* ignore parse errors */
          }
          throw new Error(errMsg);
        }
        showMessage(`「${file.name}」上传成功，索引已更新`, false);
        onSuccess();
      } catch (err) {
        showMessage(err instanceof Error ? err.message : '上传失败，请重试', true);
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    },
    [showMessage, onSuccess],
  );

  return (
    <div className="flex items-center gap-3">
      <button
        className="px-5 py-2 bg-accent text-white border-none rounded-lg text-sm cursor-pointer transition-colors hover:bg-accent-hover disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
        onClick={handleClick}
        disabled={uploading}
        type="button"
      >
        {uploading ? '上传中...' : '📄 上传文档'}
      </button>
      <input
        ref={fileInputRef}
        className="hidden"
        type="file"
        accept=".md"
        onChange={(e) => {
          void handleFileChange(e);
        }}
      />
      {message && (
        <span className={`text-sm ${isError ? 'text-error' : 'text-success'}`}>{message}</span>
      )}
    </div>
  );
};
