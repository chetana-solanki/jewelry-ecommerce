'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { ShoppingCart, ArrowLeft, Heart } from 'lucide-react';
import { productsAPI, cartAPI, wishlistAPI } from '@/lib/api';
import { useCartStore } from '@/store/useCartStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const { setCart } = useCartStore();
  const { items: wishlistItems, addItem: addToWishlistStore, removeItem: removeFromWishlistStore } = useWishlistStore();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const { data, isLoading, error } = useQuery({
    queryKey: ['product', params.id],
    queryFn: async () => {
      const response = await productsAPI.getById(params.id);
      return response.data;
    },
  });

  const product = data?.product;
  const isInWishlist = product ? wishlistItems.includes(product._id) : false;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      router.push('/login');
      return;
    }

    try {
      const response = await cartAPI.add({
        productId: product._id,
        quantity,
      });

      if (response.data.success) {
        const cartData = response.data.cart;
        const totalItems = cartData.items.reduce((sum, item) => sum + item.quantity, 0);
        const totalPrice = cartData.items.reduce(
          (sum, item) => sum + item.product.currentPrice * item.quantity,
          0
        );
        setCart(cartData.items, totalItems, totalPrice);
        toast.success(`Added ${quantity} item(s) to cart!`);
      }
    } catch (error) {
      toast.error('Failed to add to cart');
      console.error(error);
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to wishlist');
      router.push('/login');
      return;
    }

    try {
      if (isInWishlist) {
        // Remove from wishlist
        const response = await wishlistAPI.remove(product._id);
        if (response.data.success) {
          removeFromWishlistStore(product._id);
          toast.success('Removed from wishlist');
        }
      } else {
        // Add to wishlist
        const response = await wishlistAPI.add(product._id);
        if (response.data.success) {
          addToWishlistStore(product._id);
          toast.success('Added to wishlist!');
        }
      }
    } catch (error) {
      toast.error('Failed to update wishlist');
      console.error(error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-gray-200 rounded-lg h-96"></div>
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h2>
            <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
            <button
              onClick={() => router.push('/products')}
              className="bg-amber-600 text-white px-6 py-3 rounded-lg hover:bg-amber-700 transition cursor-pointer"
            >
              Back to Products
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 cursor-pointer" />
          Back to Products
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="relative h-96 lg:h-[500px] bg-white rounded-lg overflow-hidden shadow-md">
              {product.images && product.images.length > 0 ? (
                <Image
                  src={product.images[selectedImage] || product.images[0]}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400">
                  No Image Available
                </div>
              )}
              {!product.inStock && (
                <div className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                  Out of Stock
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            {product.images && product.images.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                      selectedImage === index ? 'border-amber-600' : 'border-gray-200'
                    }`}
                  >
                    <Image src={image} alt={`${product.name} ${index + 1}`} fill className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="bg-white rounded-lg shadow-md p-6 lg:p-8">
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>

            {/* Category & Metal */}
            <div className="flex items-center gap-4 mb-4">
              <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-sm font-semibold capitalize">
                {product.category}
              </span>
              <span className="text-gray-600">
                <span className="capitalize font-semibold">{product.metal}</span>
                {product.karat && ` ${product.karat}K`}
              </span>
            </div>

            {/* Price */}
            <div className="mb-6">
              <div className="text-4xl font-bold text-amber-600">
                ₹{product.currentPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <p className="text-sm text-gray-500 mt-1">Price includes all taxes</p>
            </div>

            {/* Description */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-gray-600 leading-relaxed">{product.description}</p>
            </div>

            {/* Specifications */}
            <div className="mb-6 border-t border-b border-gray-200 py-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Specifications</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Metal</p>
                  <p className="font-semibold capitalize">{product.metal}</p>
                </div>
                {product.karat && (
                  <div>
                    <p className="text-sm text-gray-500">Karat</p>
                    <p className="font-semibold">{product.karat}K</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500">Weight</p>
                  <p className="font-semibold">{product.weight}g</p>
                </div>
                {product.stoneType && product.stoneType !== 'none' && (
                  <>
                    <div>
                      <p className="text-sm text-gray-500">Stone Type</p>
                      <p className="font-semibold capitalize">{product.stoneType}</p>
                    </div>
                    {product.stoneWeight && (
                      <div>
                        <p className="text-sm text-gray-500">Stone Weight</p>
                        <p className="font-semibold">{product.stoneWeight} carat</p>
                      </div>
                    )}
                  </>
                )}
                <div>
                  <p className="text-sm text-gray-500">Stock Status</p>
                  <p className={`font-semibold ${product.inStock ? 'text-green-600' : 'text-red-600'}`}>
                    {product.inStock ? `In Stock (${product.stockQuantity})` : 'Out of Stock'}
                  </p>
                </div>
              </div>
            </div>

            {/* Quantity Selector */}
            {product.inStock && (
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 transition flex items-center justify-center cursor-pointer"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    max={product.stockQuantity}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(product.stockQuantity, parseInt(e.target.value) || 1)))}
                    className="w-20 h-10 text-center border border-gray-300 rounded-lg"
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stockQuantity, quantity + 1))}
                    className="w-10 h-10 rounded-lg border border-gray-300 hover:bg-gray-100 transition flex items-center justify-center cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className={`flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg text-lg font-semibold transition cursor-pointer ${
                  product.inStock
                    ? 'bg-amber-600 text-white hover:bg-amber-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                {product.inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button
                className={`px-6 py-4 rounded-lg border-2 transition cursor-pointer ${
                  isInWishlist
                    ? 'bg-amber-600 border-amber-600 text-white hover:bg-amber-700'
                    : 'border-amber-600 text-amber-600 hover:bg-amber-50'
                }`}
                onClick={handleToggleWishlist}
                title={isInWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Additional Info */}
            <div className="mt-6 p-4 bg-amber-50 rounded-lg">
              <ul className="space-y-2 text-sm text-gray-700">
                <li>✓ 100% Certified Jewelry</li>
                <li>✓ Free Shipping on orders above ₹10,000</li>
                <li>✓ 30-Day Easy Returns</li>
                <li>✓ Lifetime Exchange & Buyback</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

