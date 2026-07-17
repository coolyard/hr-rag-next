'use client';

import {
  type ChangeEvent,
  type FC,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import type { ConversationItem } from '@/hooks/useConversations';

interface SidebarProps {
  conversations: ConversationItem[];
  activeConvId: string | null;
  isLoading: boolean;
  onNew: () => void;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  isOpen?: boolean;
}

export const Sidebar: FC<SidebarProps> = ({
  conversations,
  activeConvId,
  isLoading,
  onNew,
  onSelect,
  onRename,
  onDelete,
  isOpen,
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const editRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editingId]);

  useEffect(() => {
    if (!menuOpenId) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-menu]')) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => {
      document.removeEventListener('mousedown', handleClick);
    };
  }, [menuOpenId]);

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()),
  );

  const handleStartRename = useCallback((id: string, currentTitle: string) => {
    setEditingId(id);
    setEditTitle(currentTitle);
    setMenuOpenId(null);
  }, []);

  const handleConfirmRename = useCallback(
    (id: string) => {
      const trimmed = editTitle.trim();
      if (trimmed.length > 0) {
        onRename(id, trimmed);
      }
      setEditingId(null);
    },
    [editTitle, onRename],
  );

  const handleRenameKey = useCallback(
    (e: KeyboardEvent<HTMLInputElement>, id: string) => {
      if (e.key === 'Enter') {
        handleConfirmRename(id);
      } else if (e.key === 'Escape') {
        setEditingId(null);
      }
    },
    [handleConfirmRename],
  );

  const handleDelete = useCallback(
    (id: string) => {
      setMenuOpenId(null);
      onDelete(id);
    },
    [onDelete],
  );

  return (
    <div
      className="w-72 bg-sidebar-bg border-r border-border-color flex flex-col shrink-0 overflow-hidden max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:z-50 max-md:shadow-lg"
      data-open={isOpen ? 'true' : undefined}
    >
      <div className="p-3 flex flex-col gap-2 border-b border-border-color">
        <button
          className="w-full py-2 px-3 rounded bg-accent text-white text-sm font-medium hover:bg-accent-hover border-none cursor-pointer"
          onClick={onNew}
          type="button"
        >
          + 新建对话
        </button>
        <input
          className="w-full px-3 py-1.5 rounded border border-input-border bg-input-bg text-text-primary text-sm outline-none focus:border-accent"
          value={search}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setSearch(e.target.value);
          }}
          placeholder="搜索对话..."
        />
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && (
          <p className="text-center text-text-tertiary text-sm py-8">加载中...</p>
        )}
        {!isLoading && filtered.length === 0 && (
          <p className="text-center text-text-tertiary text-sm py-8">
            {search.length > 0 ? '无匹配结果' : '暂无对话'}
          </p>
        )}
        {filtered.map((conv) => (
          <div
            key={conv.id}
              className={`relative flex items-center px-3 py-2.5 cursor-pointer text-sm border-b border-border-color/50 group ${
                activeConvId === conv.id
                  ? 'bg-accent/10 text-text-primary'
                  : 'text-text-primary hover:bg-hover-bg'
            }`}
            onClick={() => {
              if (editingId !== conv.id) {
                onSelect(conv.id);
              }
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && editingId !== conv.id) {
                onSelect(conv.id);
              }
            }}
          >
            {editingId === conv.id ? (
              <input
                ref={editRef}
                className="flex-1 px-2 py-1 rounded border border-input-border bg-input-bg text-text-primary text-sm outline-none focus:border-accent"
                value={editTitle}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setEditTitle(e.target.value);
                }}
                onBlur={() => {
                  handleConfirmRename(conv.id);
                }}
                onKeyDown={(e) => {
                  handleRenameKey(e, conv.id);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                }}
              />
            ) : (
              <span
                className="flex-1 truncate"
                onDoubleClick={() => {
                  handleStartRename(conv.id, conv.title);
                }}
              >
                {conv.title || '新对话'}
              </span>
            )}
            <button
              className="ml-auto w-6 h-6 flex items-center justify-center rounded text-text-tertiary hover:bg-hover-bg opacity-0 group-hover:opacity-100 border-none cursor-pointer text-sm"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpenId(menuOpenId === conv.id ? null : conv.id);
              }}
              type="button"
            >
              ⋯
            </button>
            {menuOpenId === conv.id && (
              <div
                className="absolute right-2 top-[calc(100%+2px)] bg-card-bg border border-border-color rounded shadow-md z-50"
                data-menu="true"
              >
                <button
                  className="block w-full text-left px-4 py-2 text-sm text-text-primary hover:bg-hover-bg border-none bg-transparent cursor-pointer whitespace-nowrap min-w-[100px]"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleStartRename(conv.id, conv.title);
                  }}
                  type="button"
                >
                  重命名
                </button>
                <button
                  className="block w-full text-left px-4 py-2 text-sm text-error hover:bg-hover-bg border-none bg-transparent cursor-pointer whitespace-nowrap"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(conv.id);
                  }}
                  type="button"
                >
                  删除
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
