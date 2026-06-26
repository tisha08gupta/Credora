import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (username: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  logout: () => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  
  login: async (username: string, password: string, rememberMe?: boolean) => {
    try {
      // This will be replaced with actual API call
      // For now, mock authentication
      const mockUser: User = {
        id: 1,
        username,
        role: 'Admin',
        full_name: 'System Administrator',
        email: 'admin@certificate.local',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      set({ user: mockUser, isAuthenticated: true });
      
      if (rememberMe) {
        localStorage.setItem('remembered_user', username);
      }
      
      return true;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    }
  },
  
  logout: () => {
    set({ user: null, isAuthenticated: false });
    localStorage.removeItem('remembered_user');
  },
  
  setUser: (user: User | null) => {
    set({ user, isAuthenticated: !!user });
  },
}));
