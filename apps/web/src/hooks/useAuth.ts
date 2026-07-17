import { useContext } from 'react';

import type { AuthContextType } from '@/lib/auth-context';
import { AuthContext } from '@/lib/auth-context';

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
