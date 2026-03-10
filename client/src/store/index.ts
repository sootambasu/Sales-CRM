import { create } from 'zustand';

interface AuthState {
    isAuthenticated: boolean;
    user: {
        id: string;
        email: string;
        displayName: string;
        role: string;
        tenantId: string;
    } | null;
    token: string | null;
    setUser: (user: AuthState['user'], token: string) => void;
    logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    isAuthenticated: true, // Dev mode default
    user: {
        id: 'dev-user-001',
        email: 'dev@salesiq360.com',
        displayName: 'Dev User',
        role: 'Admin',
        tenantId: 'dev-tenant-001',
    },
    token: 'dev-token',
    setUser: (user, token) => set({ isAuthenticated: true, user, token }),
    logout: () => set({ isAuthenticated: false, user: null, token: null }),
}));

interface UIState {
    sidebarOpen: boolean;
    themeMode: 'light' | 'dark' | 'system';
    toggleSidebar: () => void;
    setThemeMode: (mode: UIState['themeMode']) => void;
}

export const useUIStore = create<UIState>((set) => ({
    sidebarOpen: true,
    themeMode: 'system',
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
    setThemeMode: (mode) => set({ themeMode: mode }),
}));
