'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';

import { Navbar } from '@/components/Layout/Navbar';
import { Sidebar } from '@/components/Layout/Sidebar';
import { useAuth } from '@/hooks/useAuth';
import { ConversationProvider, useConversationCtx } from '@/providers/ConversationProvider';

export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConversationProvider>
      <AuthenticatedLayoutInner>{children}</AuthenticatedLayoutInner>
    </ConversationProvider>
  );
}

function AuthenticatedLayoutInner({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const conv = useConversationCtx();

  // ALL hooks must be before early returns (Rules of Hooks)
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleSidebar = useCallback(() => {
    setSidebarOpen((v) => !v);
  }, []);
  const closeSidebar = useCallback(() => {
    setSidebarOpen(false);
  }, []);
  const sidebarVisible = pathname === '/chat';

  useEffect(() => {
    if (!isLoading && !isAuthenticated && pathname !== '/login') {
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  const {
    conversations,
    activeConvId,
    isLoading: convsLoading,
    fetchList,
    createConversation,
    renameConversation,
    deleteConversation,
    selectConversation,
  } = conv;

  useEffect(() => {
    if (pathname === '/chat') {
      void fetchList();
    }
  }, [fetchList, pathname]);

  const handleNew = useCallback(async () => {
    await createConversation();
  }, [createConversation]);

  const handleSelect = useCallback(
    (id: string) => {
      selectConversation(id);
      closeSidebar();
    },
    [selectConversation, closeSidebar],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deleteConversation(id).catch(() => {});
      void fetchList();
    },
    [deleteConversation, fetchList],
  );

  if (isLoading) return null;
  if (!isAuthenticated) return null;

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebarVisible && (
        <Sidebar
          conversations={conversations}
          activeConvId={activeConvId}
          isLoading={convsLoading}
          onNew={() => {
            void handleNew();
          }}
          onSelect={(id) => {
            handleSelect(id);
          }}
          onRename={(id, title) => {
            renameConversation(id, title).catch(() => {});
          }}
          onDelete={(id) => {
            handleDelete(id);
          }}
        />
      )}
      {sidebarVisible && sidebarOpen && (
        <div className="fixed inset-0 bg-black/30 z-40" onClick={closeSidebar} />
      )}
      <main className="flex-1 overflow-y-auto flex flex-col">
        <Navbar toggleSidebar={toggleSidebar} sidebarVisible={sidebarVisible} />
        {children}
      </main>
    </div>
  );
}
