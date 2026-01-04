// zustand store for authentication state - available in all components
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => {
        localStorage.setItem('token', token);
        set({ user, token, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('token');
        // Clear cart and wishlist from localStorage
        localStorage.removeItem('cart-storage');
        localStorage.removeItem('wishlist-storage');
        set({ user: null, token: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-storage',
      version: 1, // Increment this to force cache clear on structure changes
      storage: createJSONStorage(() => localStorage),
      skipHydration: false,
    }
  )
);
