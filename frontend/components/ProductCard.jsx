'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { cartAPI } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { isAuthenticated } = useAuthStore();
  const { setCart } = useCartStore();

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      const response = await cartAPI.add({
        productId: product._id,
        quantity: 1,
      });

      if (response.data.success) {
        const cartData = response.data.cart;

        const totalItems = cartData.items.reduce(
          (sum, item) => sum + item.quantity,
          0
        );

        const totalPrice = cartData.items.reduce(
          (sum, item) => sum + (item.product.currentPrice * item.quantity),
          0
        );

        setCart(cartData.items, totalItems, totalPrice);
        toast.success('Added to cart!');
      }
    } catch (error) {
      toast.error('Failed to add to cart');
      console.error(error);
    }
  };

  // Format price to Indian currency format comma separated
  const formatPrice = (price) => {
    return price.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const productUrl = `/products/${product._id}`;
  const hasImage = product.images && product.images.length > 0;

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <Link href={productUrl}>
        <div className="relative h-64 bg-gray-100">
          {hasImage ? (
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              No Image
            </div>
          )}
          {!product.inStock && (
            <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm">
              Out of Stock
            </div>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link href={productUrl}>
          <h3 className="text-lg font-semibold text-gray-800 mb-2 hover:text-amber-600 transition">
            {product.name}
          </h3>
        </Link>

        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {product.description}
        </p>

        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-gray-500">
            <span className="capitalize">{product.metal}</span>
            {product.karat && ` ${product.karat}K`} • {product.weight}g
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-2xl font-bold text-amber-600">
            ₹{formatPrice(product.currentPrice)}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!product.inStock}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition ${
              product.inStock
                ? 'bg-amber-600 text-white hover:bg-amber-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
