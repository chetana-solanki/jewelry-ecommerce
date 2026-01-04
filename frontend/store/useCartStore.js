import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Helper function - Calculate totals from items array
const calculateTotals = (items) => ({
  totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
  totalPrice: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
});

// Zustand store for shopping cart - persists in localStorage
export const useCartStore = create(
  persist(
    (set, get) => ({
      // State
      items: [],
      totalItems: 0,
      totalPrice: 0,

      // Add item to cart (or increase quantity if already exists)
      addItem: (item) => {
        const currentItems = get().items;
        const existingItem = currentItems.find((i) => i.id === item.id);

        const newItems = existingItem
          ? currentItems.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + item.quantity } : i
            )
          : [...currentItems, item];

        set({ items: newItems, ...calculateTotals(newItems) });
      },

      // Remove item from cart
      removeItem: (itemId) => {
        const newItems = get().items.filter((i) => i.id !== itemId);
        set({ items: newItems, ...calculateTotals(newItems) });
      },

      // Update item quantity
      updateQuantity: (itemId, quantity) => {
        const newItems = get().items.map((i) =>
          i.id === itemId ? { ...i, quantity } : i
        );
        set({ items: newItems, ...calculateTotals(newItems) });
      },

      // Clear entire cart
      clearCart: () => set({ items: [], totalItems: 0, totalPrice: 0 }),

      // Set cart from backend data
      setCart: (items, totalItems, totalPrice) => {
        const formattedItems = items.map((item) => ({
          id: item.product._id,
          name: item.product.name,
          price: item.product.currentPrice,
          quantity: item.quantity,
          image: item.product.images?.[0],
          metal: item.product.metal,
          karat: item.product.karat,
          customization: item.customization,
        }));

        set({ items: formattedItems, totalItems, totalPrice });
      },
    }),
    {
      name: 'cart-storage', // localStorage key name
    }
  )
);
