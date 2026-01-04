import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Zustand store for wishlist - stores product IDs only
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      // State - array of product IDs
      items: [],
      totalItems: 0,

      // Add product to wishlist (only if not already added)
      addItem: (productId) => {
        const currentItems = get().items;
        if (!currentItems.includes(productId)) {
          const newItems = [...currentItems, productId];
          set({ items: newItems, totalItems: newItems.length });
        }
      },

      // Remove product from wishlist
      removeItem: (productId) => {
        const newItems = get().items.filter((id) => id !== productId);
        set({ items: newItems, totalItems: newItems.length });
      },

      // Set entire wishlist from backend
      setWishlist: (items) => {
        set({ items, totalItems: items.length });
      },

      // Check if product is in wishlist
      isInWishlist: (productId) => {
        return get().items.includes(productId);
      },

      // Clear entire wishlist
      clearWishlist: () => set({ items: [], totalItems: 0 }),
    }),
    {
      name: 'wishlist-storage', // localStorage key name
    }
  )
);

