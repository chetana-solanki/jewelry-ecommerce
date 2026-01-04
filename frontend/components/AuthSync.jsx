'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { cartAPI, wishlistAPI } from '@/lib/api';

/**
 * AuthSync component - Syncs cart and wishlist from backend when user is authenticated
 * This ensures that when a user refreshes the page or logs in, they get their data from the server
 */
export default function AuthSync() {
  const { isAuthenticated, user } = useAuthStore();
  const { setCart } = useCartStore();
  const { setWishlist } = useWishlistStore();

  useEffect(() => {
    const syncUserData = async () => {
      if (!isAuthenticated) return;

      try {
        // Fetch cart from backend
        const cartResponse = await cartAPI.get();
        if (cartResponse.data.success) {
          const cartData = cartResponse.data.cart;
          setCart(cartData.items, cartData.totalItems, cartData.totalPrice);
        }

        // Fetch wishlist from backend
        const wishlistResponse = await wishlistAPI.get();
        if (wishlistResponse.data.success) {
          const productIds = wishlistResponse.data.wishlist.map((product) => product._id);
          setWishlist(productIds);
        }
      } catch (error) {
        console.error('Error syncing user data:', error);
        // Silently fail - user will see empty cart/wishlist
      }
    };

    syncUserData();
  }, [isAuthenticated, user?.id, setCart, setWishlist]);

  return null; // This component doesn't render anything
}

