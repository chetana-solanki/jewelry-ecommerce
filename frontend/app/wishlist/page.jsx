'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useAuthStore } from '@/store/useAuthStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { useCartStore } from '@/store/useCartStore';
import { wishlistAPI, cartAPI } from '@/lib/api';
import { Heart, Trash2, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { setWishlist, removeItem: removeFromWishlistStore } = useWishlistStore();
  const { setCart } = useCartStore();
  const [mounted, setMounted] = useState(false);

  // Wait for hydration before checking auth
  useEffect(() => {
    setMounted(true);
  }, []);

  // Fetch wishlist
  const { data: wishlistData, isLoading: wishlistLoading, refetch: refetchWishlist } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const response = await wishlistAPI.get();
      return response.data;
    },
    enabled: isAuthenticated && mounted,
  });

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      toast.error('Please login to view your wishlist');
      router.push('/login');
      return;
    }
  }, [mounted, isAuthenticated, router]);

  useEffect(() => {
    if (wishlistData?.wishlist) {
      const productIds = wishlistData.wishlist.map((product) => product._id);
      setWishlist(productIds);
    }
  }, [wishlistData, setWishlist]);

  const handleRemoveFromWishlist = async (productId) => {
    try {
      const response = await wishlistAPI.remove(productId);
      if (response.data.success) {
        removeFromWishlistStore(productId);
        refetchWishlist();
        toast.success('Removed from wishlist');
      }
    } catch (error) {
      toast.error('Failed to remove from wishlist');
      console.error(error);
    }
  };

  const handleAddToCart = async (productId) => {
    try {
      const response = await cartAPI.add({ productId, quantity: 1 });
      if (response.data.success) {
        const cartData = response.data.cart;
        setCart(cartData.items, cartData.totalItems, cartData.totalPrice);
        toast.success('Added to cart!');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart');
      console.error(error);
    }
  };

  // Don't render until mounted to avoid hydration issues
  if (!mounted) {
    return null;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">My Wishlist</h1>
          <p className="text-gray-200">Save your favorite items for later</p>
        </div>

        {wishlistLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
            <p className="text-gray-500 mt-4">Loading wishlist...</p>
          </div>
        ) : wishlistData?.wishlist && wishlistData.wishlist.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {wishlistData.wishlist.map((product) => (
              <div key={product._id} className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition">
                <a href={`/products/${product._id}`}>
                  <div className="relative h-64 bg-gray-100">
                    {product.images && product.images.length > 0 ? (
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No Image
                      </div>
                    )}
                  </div>
                </a>
                <div className="p-4">
                  <a href={`/products/${product._id}`}>
                    <h3 className="font-semibold text-lg mb-2 hover:text-amber-600 transition">
                      {product.name}
                    </h3>
                  </a>
                  <p className="text-gray-600 text-sm mb-2">
                    {product.metal && <span className="capitalize">{product.metal}</span>}
                    {product.karat && ` ${product.karat}K`}
                    {product.weight && ` • ${product.weight}g`}
                  </p>
                  <p className="text-amber-600 font-bold text-xl mb-4">
                    ₹{product.currentPrice?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAddToCart(product._id)}
                      className="flex-1 px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition flex items-center justify-center gap-2"
                      title="Add to cart"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </button>
                    <button
                      onClick={() => handleRemoveFromWishlist(product._id)}
                      className="px-4 py-2 border border-red-500 text-red-500 rounded-lg hover:bg-red-50 transition"
                      title="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white/90 backdrop-blur-sm rounded-lg shadow-sm">
            <Heart className="w-24 h-24 text-gray-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-8">Save your favorite items for later</p>
            <a
              href="/products"
              className="inline-block bg-amber-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-amber-700 transition"
            >
              Browse Products
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

